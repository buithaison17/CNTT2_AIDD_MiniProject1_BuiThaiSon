const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'src', 'app.js');

function lines(text) {
  const d = String(text || '').replace(/\r\n/g, '\n').split('\n').map((x) => x.trimEnd());
  while (d.length && d[d.length - 1] === '') d.pop();
  return d;
}

function runApp(args, today = '2026-12-18') {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'search-'));
  fs.cpSync(path.join(ROOT, 'data'), clone, { recursive: true });
  const env = { ...process.env, APP_DATA: clone, TODAY: today };
  try {
    const r = spawnSync(process.execPath, [APP, ...args], { encoding: 'utf8', env, timeout: 20000 });
    return { code: r.status, output: lines(r.stdout), errors: lines(r.stderr) };
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
}

test('search: từ khóa nhiều từ không dấu khớp tên sách', () => {
  const r = runApp(['search', 'du', 'lieu']);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.errors, []);
  assert.deepStrictEqual(r.output, [
    'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1',
    'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2',
  ]);
});

test('search: tên tác giả không dấu, không phân biệt hoa thường', () => {
  const r = runApp(['search', 'hung']);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.errors, []);
  assert.deepStrictEqual(r.output, [
    'S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2',
  ]);

  const rUpper = runApp(['search', 'DO HOANG YEN']);
  assert.strictEqual(rUpper.code, 0);
  assert.deepStrictEqual(rUpper.errors, []);
  assert.deepStrictEqual(rUpper.output, [
    'S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1',
  ]);
});

test('search: không có kết quả phù hợp', () => {
  const r = runApp(['search', 'python']);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.errors, []);
  assert.deepStrictEqual(r.output, ['Không tìm thấy sách phù hợp']);
});

test('search: thiếu từ khóa báo lỗi cách dùng', () => {
  for (const args of [['search'], ['search', '   ']]) {
    const r = runApp(args);
    assert.strictEqual(r.code, 1);
    assert.deepStrictEqual(r.output, []);
    assert.deepStrictEqual(r.errors, ['Cách dùng: node src/app.js search <từ khóa>']);
  }
});

test('unknown: in khối Cách dùng gồm đủ 5 lệnh', () => {
  const r = runApp(['unknown']);
  assert.strictEqual(r.code, 1);
  assert.deepStrictEqual(r.output, []);
  assert.strictEqual(r.errors[0], 'Cách dùng:');
  const usageText = r.errors.join('\n');
  for (const cmd of ['books', 'borrow', 'return', 'overdue', 'search']) {
    assert.ok(usageText.includes(cmd), `USAGE phải chứa lệnh ${cmd}`);
  }
});
