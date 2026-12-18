**Spec:** `docs/specs/library.md`

# Kế hoạch thực hiện: Chương trình quản lý thư viện câu lạc bộ đọc sách

### Task 1: Chuẩn hóa dữ liệu dùng chung và cài đặt lệnh `books`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Không (sử dụng các hàm sẵn có của repo: `readData` trong `src/store.js`).
- Produces: `normalizeCode(raw)`, `availableCopies(book, loans)`, `formatBookLine(book, loans)`, nhánh lệnh `books` trong `run(params)`.

**Các bước:**
1. Import `readData`, `writeData` từ `./store` và `today`, `addDays`, `daysBetween`, `formatDate` từ `./dates` ở đầu `src/app.js`.
2. Viết hàm `normalizeCode(raw)` trả về `{ rawTrimmed, upper }` (cắt khoảng trắng hai đầu bằng `.trim()`, giữ nguyên `rawTrimmed` cho câu báo lỗi "Không có ..." và `upper = rawTrimmed.toUpperCase()` để đối chiếu).
3. Viết hàm `availableCopies(book, loans)` tính `book.copies` trừ số phiếu trong `loans` có `loan.book === book.code && loan.return_date === null`.
4. Viết hàm `formatBookLine(book, loans)` trả về chuỗi `<mã> | <tên> | <tác giả> | còn <số bản còn>/<số bản>`.
5. Trong `run(params)`, xử lý lệnh `books`: đọc `books` và `loans` qua `readData`, trả về `{ code: 0, lines: books.map(b => formatBookLine(b, loans)) }`.
6. Dừng lại để người dùng đọc diff (không commit).

**Kiểm tra (Tiêu chí 1):**
- Run: `node scripts/try.js books`
- Expected: Mã thoát `0`; in ra 8 dòng từ `S01` đến `S08`, dòng đầu là `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và dòng cuối là `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`.

---

### Task 2: Cài đặt lệnh `borrow` và kiểm tra đầy đủ thứ tự lỗi

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`, `availableCopies`).
- Produces: `nextLoanCode(loans)`, nhánh lệnh `borrow` trong `run(params)`.

**Các bước:**
1. Viết hàm `nextLoanCode(loans)` tìm số lớn nhất từ phần số của `loan.code` (ví dụ `PM009` → `9`), cộng `1` và đệm `'0'` đủ 3 chữ số với tiền tố `PM` (ví dụ `PM010`).
2. Trong `run(params)`, thêm nhánh lệnh `borrow`:
   - Kiểm tra thứ tự 1 (thiếu mã sách hoặc mã bạn đọc, tức `params.length < 3` hoặc rỗng sau khi trim): trả `{ code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] }`.
   - Chuẩn hóa mã sách và mã bạn đọc qua `normalizeCode`; đọc `books`, `readers`, `loans` qua `readData`; lấy `now = today()`.
   - Kiểm tra thứ tự 2 (không có sách): nếu không tìm thấy `book.code === bookCode.upper`, trả `{ code: 1, errors: [`Không có sách ${bookCode.rawTrimmed}`] }`.
   - Kiểm tra thứ tự 3 (không có bạn đọc): nếu không tìm thấy `reader.code === readerCode.upper`, trả `{ code: 1, errors: [`Không có bạn đọc ${readerCode.rawTrimmed}`] }`.
   - Kiểm tra thứ tự 4 (bạn đọc có phiếu quá hạn): lọc các phiếu chưa trả của `reader.code`, nếu có phiếu `loan.due_date < now`, trả `{ code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] }`.
   - Kiểm tra thứ tự 5 (bạn đọc đang giữ đủ 3 cuốn): nếu số phiếu chưa trả của `reader.code` >= 3, trả `{ code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] }`.
   - Kiểm tra thứ tự 6 (sách hết bản): nếu `availableCopies(book, loans) <= 0`, trả `{ code: 1, errors: [`Sách ${book.code} đã hết bản`] }`.
3. Khi hợp lệ: tạo phiếu mới `{ code: nextLoanCode(loans), book: book.code, reader: reader.code, borrow_date: now, due_date: addDays(now, 14), return_date: null }`, ghi `loans` qua `writeData('loans', loans)`, trả `{ code: 0, lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`] }`.
4. Dừng lại để người dùng đọc diff (không commit).

**Kiểm tra (Tiêu chí 2, 3, 4, 5, 6, 7, 8, 14):**
- Run: `node scripts/try.js borrow s03 bd05`
- Expected: Mã thoát `0`; in ra `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`.
- Run: `node scripts/try.js borrow S03`
- Expected: Mã thoát `1`; in ra `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` qua `console.error`.
- Run: `node scripts/try.js borrow S99 BD01`
- Expected: Mã thoát `1`; in ra `Không có sách S99` qua `console.error`.
- Run: `node scripts/try.js borrow s99 bd01`
- Expected: Mã thoát `1`; in ra `Không có sách s99` qua `console.error`.
- Run: `node scripts/try.js borrow S01 BD09`
- Expected: Mã thoát `1`; in ra `Không có bạn đọc BD09` qua `console.error`.
- Run: `node scripts/try.js borrow S01 BD04`
- Expected: Mã thoát `1`; in ra `BD04 có sách quá hạn, cần trả trước khi mượn` qua `console.error`.
- Run: `node scripts/try.js borrow S01 BD03`
- Expected: Mã thoát `1`; in ra `BD03 đang mượn 3 cuốn, không mượn thêm được` qua `console.error`.
- Run: `node scripts/try.js borrow S02 BD05`
- Expected: Mã thoát `1`; in ra `Sách S02 đã hết bản` qua `console.error`.

---

### Task 3: Cài đặt lệnh `return` và lệnh `overdue`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`), Task 2 (cấu trúc điều phối lệnh trong `run(params)`).
- Produces: nhánh lệnh `return` và nhánh lệnh `overdue` trong `run(params)`.

**Các bước:**
1. Trong `run(params)`, thêm nhánh lệnh `return`:
   - Kiểm tra thứ tự 1 (thiếu mã phiếu): trả `{ code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] }`.
   - Chuẩn hóa mã phiếu qua `normalizeCode`; đọc `loans` qua `readData`; lấy `now = today()`.
   - Kiểm tra thứ tự 2 (không có phiếu): nếu không tìm thấy `loan.code === loanCode.upper`, trả `{ code: 1, errors: [`Không có phiếu ${loanCode.rawTrimmed}`] }`.
   - Kiểm tra thứ tự 3 (phiếu đã trả): nếu `loan.return_date !== null`, trả `{ code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] }`.
   - Khi hợp lệ: gán `loan.return_date = now`, ghi `loans` qua `writeData('loans', loans)`. Tính `lateDays = daysBetween(loan.due_date, now)`; nếu `lateDays > 0` thì thêm ` (trễ ${lateDays} ngày)`, ngược lại không thêm phần trễ. Trả `{ code: 0, lines: [...] }`.
2. Trong `run(params)`, thêm nhánh lệnh `overdue`:
   - Đọc `loans` qua `readData`; lấy `now = today()`.
   - Lọc các phiếu `loan.return_date === null && loan.due_date < now`, sắp xếp theo `due_date` tăng dần, nếu bằng nhau thì theo `code` tăng dần (`localeCompare`).
   - Nếu danh sách rỗng, trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`.
   - Ngược lại, định dạng mỗi phiếu thành `<mã phiếu> | <mã sách> | <mã bạn đọc> | hạn <dd/mm/yyyy> | trễ <n> ngày` (với `n = daysBetween(loan.due_date, now)`).
3. Dừng lại để người dùng đọc diff (không commit).

**Kiểm tra (Tiêu chí 9, 10, 11, 12, 13, 15 và bộ test hợp đồng gốc):**
- Run: `node scripts/try.js return pm004`
- Expected: Mã thoát `0`; in ra `Đã trả phiếu PM004: S03 của BD03`.
- Run: `node scripts/try.js return PM003`
- Expected: Mã thoát `0`; in ra `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`.
- Run: `node scripts/try.js return PM999`
- Expected: Mã thoát `1`; in ra `Không có phiếu PM999` qua `console.error`.
- Run: `node scripts/try.js return PM001`
- Expected: Mã thoát `1`; in ra `Phiếu PM001 đã trả ngày 02/12/2026` qua `console.error`.
- Run: `node scripts/try.js return`
- Expected: Mã thoát `1`; in ra `Cách dùng: node src/app.js return <mã phiếu>` qua `console.error`.
- Run: `node scripts/try.js overdue`
- Expected: Mã thoát `0`; in ra 2 dòng `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`.
- Run: `npm test`
- Expected: `18` ca trong `test/contract.test.js` đều qua (`pass 18`, `fail 0`).

---

### Task 4: Cài đặt lệnh `search` và cập nhật khối `USAGE` đủ 5 lệnh

**Files:**
- Modify: `src/app.js`
- Create: `test/search.test.js`

**Interfaces:**
- Consumes: Task 1 (`formatBookLine`), Task 2 & Task 3 (khung điều phối `run(params)`).
- Produces: `normalizeText(text)`, nhánh lệnh `search <từ khóa>` trong `run(params)`, hằng `USAGE` gồm đủ 5 lệnh (`books`, `borrow`, `return`, `overdue`, `search`), bộ test `test/search.test.js`.

**Các bước:**
1. Cập nhật mảng `USAGE` trong `src/app.js` để thêm dòng cho lệnh `search`:
   `  node src/app.js search <từ khóa>               tìm sách theo tên hoặc tác giả`.
2. Viết hàm `normalizeText(text)` chuyển chuỗi về dạng chuẩn để tìm kiếm: `.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim().replace(/\s+/g, ' ')`.
3. Trong `run(params)`, thêm nhánh lệnh `search`:
   - Ghép `params.slice(1).join(' ')` và chuẩn hóa bằng `normalizeText`. Nếu rỗng, trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`.
   - Đọc `books` và `loans` qua `readData`. Lọc các sách có `normalizeText(book.name).includes(query) || normalizeText(book.author).includes(query)`.
   - Nếu không có sách nào khớp, trả `{ code: 0, lines: ['Không tìm thấy sách phù hợp'] }`.
   - Ngược lại, trả `{ code: 0, lines: matched.map(b => formatBookLine(b, loans)) }`.
4. Tạo tệp `test/search.test.js` kiểm thử tự động các ca của `search` (từ khóa nhiều từ không dấu, tên tác giả không dấu/không phân biệt hoa thường, không có kết quả, thiếu từ khóa) và lệnh không tồn tại (`unknown` in đủ 5 lệnh trong `USAGE`).
5. Dừng lại để người dùng đọc diff (không commit).

**Kiểm tra (Tiêu chí 16, 17, 18, 19, 20 và toàn bộ bộ test):**
- Run: `node scripts/try.js search du lieu`
- Expected: Mã thoát `0`; in ra 2 dòng `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`.
- Run: `node scripts/try.js search hung`
- Expected: Mã thoát `0`; in ra `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`.
- Run: `node scripts/try.js search python`
- Expected: Mã thoát `0`; in ra `Không tìm thấy sách phù hợp`.
- Run: `node scripts/try.js search`
- Expected: Mã thoát `1`; in ra `Cách dùng: node src/app.js search <từ khóa>` qua `console.error`.
- Run: `node scripts/try.js unknown`
- Expected: Mã thoát `1`; in ra khối `Cách dùng:` gồm đủ 5 lệnh (`books`, `borrow`, `return`, `overdue`, `search`) qua `console.error`.
- Run: `npm test`
- Expected: Toàn bộ các ca trong `test/contract.test.js` (18 ca) và `test/search.test.js` đều qua (`fail 0`).
