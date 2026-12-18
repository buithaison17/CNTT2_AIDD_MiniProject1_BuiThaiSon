# Quy ước repo library

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Thử lệnh trên bản sao dữ liệu (hôm nay 18/12/2026): `node scripts/try.js books`
- Thử nhiều lệnh nối nhau trên cùng bản sao: `node scripts/try.js borrow S03 BD05 + books`
- Chạy app trực tiếp (dùng `APP_DATA` khi test): `node src/app.js books`

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI (`run(params)`), xử lý lệnh và in kết quả/lỗi.
- `src/store.js`: `readData`, `writeData` đọc ghi JSON trong `data/` (hoặc `APP_DATA`).
- `src/dates.js`: `today()`, `isDate`, `addDays`, `daysBetween`, `formatDate`, `weekday`.
- `data/`: `books.json`, `readers.json`, `loans.json` (dữ liệu thật của thư viện).
- `docs/contract.md`: hợp đồng 4 lệnh cố định (`books`, `borrow`, `return`, `overdue`).
- `scripts/try.js`: chạy thử lệnh trên bản sao tạm của `data/`.
- `test/contract.test.js`: bộ test hợp đồng gốc (18 ca).

## Quy ước code
- Node.js thuần, CommonJS (`require` / `module.exports`), không cài gói npm ngoài.
- Đọc và ghi dữ liệu chỉ qua `readData` và `writeData` trong `src/store.js`.
- Lấy ngày hôm nay chỉ qua `today()` trong `src/dates.js` (không tự `new Date()`).
- Kết quả thành công in qua `console.log` (mã thoát 0); lỗi người dùng in 1 câu qua `console.error` (mã thoát 1, giữ nguyên dữ liệu).
- Câu chữ in ra, câu lỗi, thứ tự kiểm lỗi và chuẩn hóa mã phải khớp đúng `docs/contract.md`.

## Không được làm
- Không sửa tay các tệp trong `data/` (luôn thử ghi dữ liệu qua `node scripts/try.js`).
- Không sửa `docs/contract.md`, `test/contract.test.js`, `scripts/try.js`, `package.json`.
- Không cài thêm gói npm (`npm install`) hay tạo `node_modules/`.
- Không tự chạy `git add` hoặc `git commit`.
