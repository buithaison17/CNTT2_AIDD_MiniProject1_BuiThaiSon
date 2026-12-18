# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): library
Bản Antigravity: Antigravity
Mô hình agent đã dùng: Gemini 4 Hydrogen (Medium)
Preset quyền (Settings > General > Global Permissions > Permission preset): Request Review
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): Không

## 1. Nhật ký làm việc với agent (AI-2)

Mỗi lượt gửi cho agent một dòng, đánh số 1, 2, 3... theo thứ tự gửi. Cột Bước ghi `Brainstorm`, `Plan` hoặc `Task k` (ví dụ `Task 3`). Lượt Brainstorm là các lượt hỏi đáp tới khi agent ghi spec; lượt Plan và lượt đầu của mỗi task gửi ở một hội thoại mới. Cột "Agent đáp" tóm tắt câu agent hỏi (giữ dấu ?), điều agent đề xuất, hoặc việc agent đã làm (tệp nào, lệnh nào, kết quả agent báo). Cột "Quyết định chốt" ghi điều đã chốt sau lượt đó (để trống nếu chưa chốt gì).

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Gửi lời giao mở hỏi đáp nguyên văn cho đề `library` | Agent đọc `docs/contract.md`, `AGENTS.md`, `src/app.js`, `data/` và hỏi Câu 1: Tên lệnh mới và cách nhận từ khóa tìm kiếm sẽ như thế nào? Đề xuất A (`search <từ khóa...>`) | |
| 2 | Brainstorm | Chọn phương án A (`search <từ khóa...>`) | Agent hỏi Câu 2: Lệnh `search` sẽ tìm trên những trường nào của `books.json` và so khớp thế nào? Đề xuất A (giữ dấu), có phương án C (bỏ dấu tiếng Việt) | Dùng lệnh `search <từ khóa...>` nối các từ bằng dấu cách |
| 3 | Brainstorm | Chọn phương án C (tìm trong tên sách và tác giả, không dấu, không hoa thường) | Agent hỏi Câu 3: Định dạng kết quả in ra của lệnh `search` (khi có kết quả, khi không tìm thấy và khi thiếu từ khóa) sẽ thế nào? Đề xuất A | Tìm chuỗi con không dấu, không phân biệt hoa thường trên `name` và `author` |
| 4 | Brainstorm | Chọn phương án A (in định dạng `books`, không thấy in thông báo mã thoát 0, thiếu từ khóa mã thoát 1) | Agent nêu 2 cách làm (đề xuất Cách 1: gom trong `src/app.js`), trình bày lại toàn bộ thiết kế và hỏi: Điều gì sai hoặc còn thiếu? | Định dạng kết quả `search` giống `books`, không tìm thấy trả `Không tìm thấy sách phù hợp` (mã 0) |
| 5 | Brainstorm | Xác nhận chọn Cách 1, đồng ý thiết kế và yêu cầu ghi spec | Agent ghi xong bản đặc tả vào `docs/specs/library.md` (17 tiêu chí) và dừng, không sửa tệp khác, không commit | Chốt thiết kế theo Cách 1 trong `src/app.js` và ghi `docs/specs/library.md` |
| 6 | Plan | Gửi lời giao lập plan cho `docs/specs/library.md` đã duyệt | Agent đọc spec, `docs/contract.md`, `AGENTS.md` và ghi kế hoạch 4 task vào `docs/plans/library.md` rồi dừng | Plan 4 task: Task 1 (`books`), Task 2 (`borrow`), Task 3 (`return`, `overdue`), Task 4 (`search`, `USAGE`, `test/search.test.js`) |
| 7 | Task 1 | Giao làm Task 1 trong `docs/plans/library.md` | Agent sửa `src/app.js` thêm `normalizeCode`, `availableCopies`, `formatBookLine` và lệnh `books`; chạy `node scripts/try.js books` ra đủ 8 sách, mã thoát 0 | Hoàn thành Task 1 trong `src/app.js` |
| 8 | Task 2 | Giao làm Task 2 trong `docs/plans/library.md` | Agent sửa `src/app.js` thêm `nextLoanCode` và lệnh `borrow` với 6 bước kiểm lỗi; chạy 8 lệnh kiểm `borrow` đều đúng kết quả và mã thoát | Hoàn thành Task 2 (`borrow`) |
| 9 | Task 3 | Giao làm Task 3 trong `docs/plans/library.md` | Agent sửa `src/app.js` thêm `return` và `overdue`; chạy 6 lệnh `try.js` và `npm test` đạt 18/18 ca hợp đồng gốc | Hoàn thành Task 3 (`return`, `overdue`) |
| 10 | Task 4 | Giao làm Task 4 trong `docs/plans/library.md` | Agent thêm `normalizeText`, lệnh `search`, cập nhật `USAGE` đủ 5 lệnh trong `src/app.js` và tạo `test/search.test.js`; chạy 5 lệnh `try.js` và `npm test` đạt 23/23 ca | Hoàn thành Task 4 (`search`, `USAGE`, `test/search.test.js`) |

## 2. Duyệt spec và plan (AI-0)

Mỗi chỗ đã đọc kỹ khi duyệt là một dòng: chỗ giữ nguyên vì đúng, chỗ tự sửa hoặc thêm. Cột Tài liệu ghi `Spec` hoặc `Plan`. Quyết định ghi `Giữ`, `Sửa` hoặc `Loại bỏ`. Lý do dẫn hợp đồng, dữ liệu hoặc lệnh đã chạy.

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | Dòng trạng thái đầu tệp `docs/specs/library.md` | Sửa | Đổi từ `(chờ) · Trạng thái: chờ duyệt` sang `Người duyệt: Sinh viên · Trạng thái: đã duyệt` theo quy định duyệt |
| 2 | Spec | Tiêu chí 1–10 (lệnh `books`, `borrow`, `return`) | Giữ | Đối chiếu `docs/contract.md` và `data/*.json`: `PM008` của `BD05` có `due_date` 18/12/2026 nên chưa quá hạn, `BD05` mượn `S03` tạo `PM010` hạn `01/01/2027` đúng quy định |
| 3 | Spec | Tiêu chí 11 cũ (gộp `return PM999` và `return PM001`) và thiếu trường hợp biên | Sửa | Tách thành Tiêu chí 11 (`PM999`) và Tiêu chí 12 (`PM001`), bổ sung Tiêu chí 13 (`return` thiếu mã phiếu) và Tiêu chí 14 (`borrow s99 bd01` giữ nguyên chữ thường trong câu lỗi theo `docs/contract.md`) |
| 4 | Spec | Tiêu chí 16–20 (lệnh `search` và `unknown`) và mục Ngoài phạm vi | Giữ | Khớp tin nhắn chị Ngọc (không dấu, chữ thường, hiện số bản còn) và đối chiếu `data/books.json` (`S02` còn 0/1, `S04` còn 1/2, `S01` còn 1/2) |
| 5 | Plan | Đầu plan `**Spec:** \`docs/specs/library.md\`` và thứ tự 4 task | Giữ | Đúng đường dẫn spec đã duyệt; thứ tự Task 1 (`books`, helper) → Task 2 (`borrow`) → Task 3 (`return`, `overdue`) → Task 4 (`search`, `USAGE`) đúng phụ thuộc |
| 6 | Plan | Các mục `Run:` và `Expected:` trong 4 task | Giữ | Mọi tiêu chí 1–20 của spec đều có lệnh `Run:` và kết quả `Expected:` cụ thể, không có bước commit hay sửa `data/` |

## 3. Kiểm từng task (AI-0)

Mỗi task của plan một dòng, ghi sau khi đã tự chạy lệnh kiểm và đọc diff, trước khi commit task đó. Cột Commit ghi 7 ký tự đầu mã commit `Task k` (`git log --oneline`). Cột Ai làm ghi `Agent` hoặc `Tự làm` (khi hết hạn mức). Cột Lệnh kiểm ghi lệnh đã chạy trong dấu `` ` ``. Quyết định ghi `Giữ` (nhận bản agent), `Sửa` (sửa tay hoặc gửi một lượt `Còn lỗi:`) hoặc `Loại bỏ` (bỏ phần agent làm thừa hoặc sai). Ghi chú nói đã sửa gì, bỏ gì, vì sao.

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| Task 1 | 68df94b | Agent | `node scripts/try.js books` | Mã thoát 0, in đủ 8 dòng `S01`–`S08` khớp `Expected:` | Giữ | `git diff` chỉ sửa `src/app.js`, đúng phạm vi Task 1 |
| Task 2 | b27756c | Agent | `node scripts/try.js borrow s03 bd05`, `borrow S03`, `borrow S99 BD01`, `borrow s99 bd01`, `borrow S01 BD09`, `borrow S01 BD04`, `borrow S01 BD03`, `borrow S02 BD05` | Tất cả 8 lệnh khớp `Expected:` (1 mã thoát 0 tạo `PM010`, 7 mã thoát 1 đúng thứ tự lỗi) | Giữ | Kiểm tra `git diff` thấy đủ 6 bước kiểm lỗi theo đúng thứ tự `docs/contract.md` |
| Task 3 | c19f0b3 | Agent | `node scripts/try.js return pm004`, `return PM003`, `return PM999`, `return PM001`, `return`, `overdue`, `npm test` | 6 lệnh `try.js` khớp `Expected:`, `npm test` qua 18/18 ca hợp đồng | Giữ | `git diff` chỉ thêm `return` và `overdue` trong `src/app.js`, không sửa `data/` |
| Task 4 | 08ae653 | Agent | `node scripts/try.js search du lieu`, `search hung`, `search python`, `search`, `unknown`, `npm test` | 5 lệnh `try.js` khớp `Expected:`, `npm test` qua 23/23 ca (18 ca hợp đồng + 5 ca `search`) | Giữ | `git status --short` chỉ có `src/app.js` và `test/search.test.js` mới, không chạm `data/` hay `test/contract.test.js` |

## 4. Yêu cầu đã gửi

Chép nguyên văn từng lượt đã gửi, mỗi lượt một mục `### Lượt n`.

### Lượt 1
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Ngọc: "Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/library.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.

### Lượt 2
Chọn phương án A (`search <từ khóa...>`). Nối các từ sau `search` bằng dấu cách để gõ một chữ hay nhiều chữ đều tiện.

### Lượt 3
Chọn phương án C. Tìm trong cả tên sách và tác giả, không phân biệt hoa thường và bỏ dấu tiếng Việt (ví dụ gõ `du lieu` hay `hung` đều ra).

### Lượt 4
Chọn phương án A. Giữ đúng định dạng `books` để chị Ngọc biết luôn số bản còn, không tìm thấy thì in `Không tìm thấy sách phù hợp` (mã thoát 0), thiếu từ khóa thì in cách dùng (mã thoát 1).

### Lượt 5
Chọn Cách 1. Thiết kế đúng rồi, không thiếu gì. Ghi spec vào `docs/specs/library.md` rồi dừng.

### Lượt 6
Lập plan cho spec đã duyệt docs/specs/library.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/library.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/library.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.

### Lượt 7
Làm Task 1 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 8
Làm Task 2 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 9
Làm Task 3 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 10
Làm Task 4 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
