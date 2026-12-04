# MẶN · Demo bảo hiểm lúa theo độ mặn

Bản demo giữa kỳ cho bài tập lớn môn Đổi mới sáng tạo Tài chính. Trang web mô phỏng một hợp đồng bảo hiểm tự chi trả khi độ mặn vượt ngưỡng.

## Cách mở

Mở file `index.html` bằng trình duyệt (Chrome, Edge, Firefox). Không cần cài đặt hay chạy server.

Ba file phải nằm cùng một thư mục:

| File | Nội dung |
| --- | --- |
| `index.html` | Giao diện demo |
| `data.js` | Số liệu độ mặn theo trạm (minh họa) |
| `payout.js` | Logic chi trả, mô phỏng smart contract |

Kiểm tra logic chi trả (cần Node.js):

```bash
node payout.js
```

## Quy tắc chi trả

Theo tài liệu "Kiểm chứng mốc chi trả", Bảng KC.11. Tỷ lệ chi tuyến tính từ 0% tại mốc A đến 100% tại mốc B. S là giá trị lớn nhất của trung bình trượt 72 giờ. Hợp đồng mẫu: 2 ha × 30 triệu đồng/ha = 60 triệu.

| Trạm | A | B | Ví dụ |
| --- | --- | --- | --- |
| Demo (chưa có lịch sử, mức sàn) | 3,5‰ | 6,0‰ | 4,75‰ → 30 triệu |
| Sơn Đốc | 13,6 g/L | 16,1 g/L | 14,85 g/L → 30 triệu |

Mốc của trạm khác: `mocTheoTram(lichSuS)` trong `payout.js` (mục 2.2). Mỗi vụ chỉ chi phần chênh khi S tăng, không chi trùng, không thu hồi.

## Thuật toán và vai trò Blockchain

| Việc | Ở đâu |
| --- | --- |
| Oracle 3 nguồn, đồng thuận 2/3, loại số bất thường (lệch quá 15% trung vị, giả định cần nhóm chốt) | `payout.js` → `tinhOracleDaNguon` |
| Trung bình trượt 72 giờ | `payout.js` → `tinhChiSoVu` |
| Lưu hợp đồng, tính và ghi nhận mức chi, chống chi trùng | `contracts/SalinityInsurance.sol` |

Đồng thuận và trung bình trượt chạy ngoài chuỗi; hợp đồng tin một địa chỉ Oracle. Chống chi trùng có 4 lớp: một HTX một hợp đồng mỗi trạm mỗi vụ, mỗi bản tin chỉ xử lý một lần, chỉ chi phần chênh, mỗi lệnh chi chỉ xác nhận ngân hàng một lần.

Kiểm tra smart contract: `npm i --no-save solc ganache ethers && node contracts/SalinityInsurance.test.js`

## Kịch bản thuyết trình

Mỗi trạm đo đại diện cho một hợp tác xã có hợp đồng riêng.

1. Bấm **Phát lại mùa khô**. Nước mặn tiến dần từ cửa sông vào nội đồng. Hợp đồng bắt đầu chi khi mặn vượt 3,5‰ và chi thêm phần chênh khi mặn tăng, đủ 100% từ 6,0‰. Sổ chi trả ghi từng lần chi.
2. Hết mùa, bấm vào trạm **Giồng Trôm** trên dòng sông. Đỉnh 3,6‰ nên hợp tác xã này được chi 4% (2,4 triệu đồng). Trạm Chợ Lách không được chi.
3. Dùng ô **Thử một chỉ số khác** để trả lời câu hỏi kiểu "nếu mặn 5,0‰ thì sao".

## Giới hạn

- Số liệu là **minh họa**, không phải số đo thật. Hình dạng mô phỏng một mùa khô: mặn tăng từ tháng 1, đỉnh tháng 3, giảm trong tháng 4.
- Trang web chưa nối blockchain: logic chạy trên trình duyệt, smart contract chưa triển khai lên mạng nào. Khi triển khai, logic này chạy trên blockchain được cấp quyền (mục 4.1.2).
- Oracle trong demo chỉ mô phỏng thuật toán bằng dữ liệu kịch bản, chưa kết nối trạm KTTV hoặc cảm biến IoT thật.
- Chuyển tiền VNĐ qua ngân hàng chỉ được ghi vào nhật ký, không chuyển thật.
- Tên trạm là tên khu vực thuộc Bến Tre cũ (nay thuộc tỉnh Vĩnh Long). Đây không phải tên trạm quan trắc chính thức.

## Giao diện 2.0 (01/11)

- **Phong cách dashboard môi trường – tài chính:** ảnh ruộng lúa làm nền hero, hệ màu xanh nước cửa sông – vàng mặn – đỏ cảnh báo, typography Be Vietnam Pro phân cấp lại và các khu vực dữ liệu được tổ chức lại.
- **Sơ đồ dòng sông:** giữ 5 trạm và ranh mặn 3,5‰ / 6,0‰; bấm vào trạm để đổi vùng đang xem. Trên màn hình nhỏ có thể kéo ngang sơ đồ.
- **Hợp đồng và mô phỏng nhanh:** nhập diện tích, số tiền bảo hiểm/ha, xem biểu chi trả tuyến tính rồi thử một chỉ số khác.
- **Oracle đa nguồn:** hiển thị ba nguồn đo thành thẻ độc lập. Có thể thử tình huống bình thường, đổ muối vào cảm biến HTX, mất kết nối hai nguồn hoặc các nguồn mâu thuẫn. Thiết kế yêu cầu tối thiểu 3 nguồn độc lập; không đủ nguồn hoặc không đủ đồng thuận thì chuyển sang chờ kiểm tra.
- **Tin nhắn cho HTX:** khung điện thoại hiển thị thông báo khi phát sinh khoản chi hoặc hồ sơ chờ kiểm tra. Bấm vào tin để mở biên lai.
- **Sổ chi trả và kiểm tra tính toàn vẹn:** mỗi bản ghi nối mã băm với bản ghi trước. Trình duyệt có Web Crypto dùng SHA-256; trường hợp không hỗ trợ sẽ dùng FNV-1a cho mục đích minh họa và được ghi nhãn rõ. Nút **Thử sửa một bản ghi cũ** nhân đôi số tiền của lần chi đầu tiên để minh họa chuỗi bị gãy; bấm lại để hoàn tác.
- **Phím tắt khi thuyết trình:** `Space` phát hoặc dừng mùa khô, `←` `→` đổi đợt đang xem, `1`–`5` chọn trạm.
- Font Be Vietnam Pro nằm trong thư mục `font/`, ảnh nằm trong thư mục `anh/`. Mở `index.html` trực tiếp, không cần kết nối mạng.

## Kiểm thử

Chạy `node payout.js` (39 kiểm tra: giá trị Bảng KC.5, KC.8, KC.11, trung bình trượt, Oracle, chống chi trùng).

Kịch bản hỏi đáp đề xuất: phát lại mùa khô; chọn Giồng Trôm; thử chỉ số 3,5‰ và 4,75‰; thử tình huống đổ muối vào cảm biến; thử mất kết nối hai nguồn; cuối cùng dùng **Thử sửa một bản ghi cũ** để minh họa khả năng phát hiện thay đổi dữ liệu.
