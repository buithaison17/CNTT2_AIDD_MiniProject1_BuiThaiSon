// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khóa>               tìm sách theo tên hoặc tác giả',
];

function normalizeCode(raw) {
  const rawTrimmed = String(raw ?? '').trim();
  return { rawTrimmed, upper: rawTrimmed.toUpperCase() };
}

function normalizeText(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

function availableCopies(book, loans) {
  const borrowed = loans.filter((loan) => loan.book === book.code && loan.return_date === null).length;
  return book.copies - borrowed;
}

function formatBookLine(book, loans) {
  return `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}`;
}

function nextLoanCode(loans) {
  const maxNum = loans.reduce((max, loan) => {
    const num = parseInt(String(loan.code).replace(/\D+/g, ''), 10) || 0;
    return Math.max(max, num);
  }, 0);
  return `PM${String(maxNum + 1).padStart(3, '0')}`;
}

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  const cmd = params[0];

  if (cmd === 'books') {
    const books = readData('books');
    const loans = readData('loans');
    return { code: 0, lines: books.map((b) => formatBookLine(b, loans)) };
  }

  if (cmd === 'borrow') {
    const bookCode = normalizeCode(params[1]);
    const readerCode = normalizeCode(params[2]);
    if (params.length < 3 || !bookCode.rawTrimmed || !readerCode.rawTrimmed) {
      return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
    }

    const books = readData('books');
    const readers = readData('readers');
    const loans = readData('loans');
    const now = today();

    const book = books.find((b) => b.code === bookCode.upper);
    if (!book) {
      return { code: 1, errors: [`Không có sách ${bookCode.rawTrimmed}`] };
    }

    const reader = readers.find((r) => r.code === readerCode.upper);
    if (!reader) {
      return { code: 1, errors: [`Không có bạn đọc ${readerCode.rawTrimmed}`] };
    }

    const activeLoans = loans.filter((l) => l.reader === reader.code && l.return_date === null);
    if (activeLoans.some((l) => l.due_date < now)) {
      return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
    }

    if (activeLoans.length >= 3) {
      return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
    }

    if (availableCopies(book, loans) <= 0) {
      return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
    }

    const code = nextLoanCode(loans);
    const dueDate = addDays(now, 14);
    loans.push({
      code,
      book: book.code,
      reader: reader.code,
      borrow_date: now,
      due_date: dueDate,
      return_date: null,
    });
    writeData('loans', loans);
    return {
      code: 0,
      lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
    };
  }

  if (cmd === 'return') {
    const loanCode = normalizeCode(params[1]);
    if (params.length < 2 || !loanCode.rawTrimmed) {
      return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
    }

    const loans = readData('loans');
    const now = today();

    const loan = loans.find((l) => l.code === loanCode.upper);
    if (!loan) {
      return { code: 1, errors: [`Không có phiếu ${loanCode.rawTrimmed}`] };
    }

    if (loan.return_date !== null) {
      return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
    }

    loan.return_date = now;
    writeData('loans', loans);
    const lateDays = daysBetween(loan.due_date, now);
    const lateSuffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
    return {
      code: 0,
      lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${lateSuffix}`],
    };
  }

  if (cmd === 'overdue') {
    const loans = readData('loans');
    const now = today();
    const overdueLoans = loans
      .filter((l) => l.return_date === null && l.due_date < now)
      .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));

    if (overdueLoans.length === 0) {
      return { code: 0, lines: ['Không có phiếu quá hạn'] };
    }

    return {
      code: 0,
      lines: overdueLoans.map(
        (l) => `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${daysBetween(l.due_date, now)} ngày`,
      ),
    };
  }

  if (cmd === 'search') {
    const query = normalizeText(params.slice(1).join(' '));
    if (!query) {
      return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
    }

    const books = readData('books');
    const loans = readData('loans');
    const matched = books.filter(
      (book) => normalizeText(book.name).includes(query) || normalizeText(book.author).includes(query),
    );

    if (matched.length === 0) {
      return { code: 0, lines: ['Không tìm thấy sách phù hợp'] };
    }

    return { code: 0, lines: matched.map((b) => formatBookLine(b, loans)) };
  }

  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
