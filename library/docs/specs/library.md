# Đặc tả: Chương trình quản lý thư viện câu lạc bộ đọc sách

Người duyệt: Sinh viên · Trạng thái: đã duyệt

## User story

Là chị Ngọc (thủ thư câu lạc bộ đọc sách), mình muốn có một chương trình dòng lệnh để xem danh sách sách, ghi nhận mượn/trả theo quy định, lọc các phiếu quá hạn và tìm nhanh sách theo từ khóa tên sách hoặc tác giả, để không phải dò sổ tay từng dòng vào cuối tuần hay mỗi khi có bạn nhắn hỏi chủ đề sách.

## Tiêu chí chấp nhận

*(Áp dụng trên dữ liệu mẫu với ngày hôm nay `18/12/2026` khi chạy qua `node scripts/try.js`. Toàn bộ quy định và hợp đồng 4 lệnh gốc tuân theo `docs/contract.md`; phần lệnh mới `search` cài đặt theo Cách 1 trong `src/app.js`.)*

1. Xem danh sách sách: chạy `node scripts/try.js books` → in ra 8 dòng từ `S01` đến `S08`, dòng đầu `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ (hạn trả +14 ngày, mã phiếu tăng dần): chạy `node scripts/try.js borrow s03 bd05` → in ra `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách lỗi thiếu tham số: chạy `node scripts/try.js borrow S03` → in ra `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
4. Mượn sách lỗi không có sách: chạy `node scripts/try.js borrow S99 BD01` → in ra `Không có sách S99` → mã thoát 1.
5. Mượn sách lỗi không có bạn đọc: chạy `node scripts/try.js borrow S01 BD09` → in ra `Không có bạn đọc BD09` → mã thoát 1.
6. Mượn sách lỗi bạn đọc đang có phiếu quá hạn: chạy `node scripts/try.js borrow S01 BD04` → in ra `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
7. Mượn sách lỗi bạn đọc đang giữ đủ 3 cuốn: chạy `node scripts/try.js borrow S01 BD03` → in ra `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
8. Mượn sách lỗi sách đã hết bản: chạy `node scripts/try.js borrow S02 BD05` → in ra `Sách S02 đã hết bản` → mã thoát 1.
9. Trả sách đúng hạn: chạy `node scripts/try.js return pm004` → in ra `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
10. Trả sách quá hạn (kèm số ngày trễ): chạy `node scripts/try.js return PM003` → in ra `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
11. Trả sách lỗi không có phiếu: chạy `node scripts/try.js return PM999` → in ra `Không có phiếu PM999` → mã thoát 1.
12. Trả sách lỗi phiếu đã trả trước đó: chạy `node scripts/try.js return PM001` → in ra `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
13. Trả sách lỗi thiếu mã phiếu: chạy `node scripts/try.js return` → in ra `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
14. Lỗi mã viết thường giữ nguyên chữ đã gõ trong câu báo lỗi: chạy `node scripts/try.js borrow s99 bd01` → in ra `Không có sách s99` → mã thoát 1.
15. Liệt kê phiếu quá hạn (hạn sớm trước): chạy `node scripts/try.js overdue` → in ra 2 dòng `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
16. Tìm sách theo từ khóa nhiều từ không dấu trên tên sách (`search`): chạy `node scripts/try.js search du lieu` → in ra 2 dòng `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0.
17. Tìm sách theo tên tác giả không dấu, không phân biệt hoa thường (`search`): chạy `node scripts/try.js search hung` → in ra `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
18. Tìm sách không có kết quả phù hợp: chạy `node scripts/try.js search python` → in ra `Không tìm thấy sách phù hợp` → mã thoát 0.
19. Tìm sách lỗi thiếu từ khóa: chạy `node scripts/try.js search` → in ra `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.
20. Gõ lệnh không tồn tại: chạy `node scripts/try.js unknown` → in ra khối `Cách dùng:` gồm đủ 5 lệnh (`books`, `borrow`, `return`, `overdue`, `search`) qua `console.error` → mã thoát 1.

## Ngoài phạm vi

- Không sửa đổi hợp đồng 4 lệnh gốc trong `docs/contract.md`, `test/contract.test.js`, `scripts/try.js`, `package.json`, hay dữ liệu gốc trong `data/*.json`.
- Không thêm trường chủ đề/thể loại mới vào `data/books.json`.
- Không cài thêm gói npm ngoài (chỉ dùng Node.js thuần, CommonJS).
- Không xây dựng giao diện web/GUI, không thêm chức năng thêm/sửa/xóa sách, bạn đọc hoặc gia hạn phiếu mượn.
