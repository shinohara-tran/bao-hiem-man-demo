# Kiểm thử mô hình

Phần "Kiểm thử mô hình" của bài tập lớn. Script kiểm tra code trong `payout.js` và `contracts/SalinityInsurance.sol`, rồi chạy lại backtest trên số đo thật. Các file của phần này nằm riêng trong thư mục `kiem_thu/` và không sửa file code của nhóm.

**Xem kết quả:** [`ket_qua_kiem_thu.md`](ket_qua_kiem_thu.md)

## Hai phần, hai loại dữ liệu

| Phần | Dữ liệu | Trả lời câu hỏi |
| --- | --- | --- |
| A. Kiểm thử chức năng | Mô phỏng | Code có tính đúng theo quy tắc đã chốt không? |
| B. Backtest Sơn Đốc 1996–2016 | Thực đo | Quy tắc đó chi trả ra sao trên số đo thật? Code có ra cùng số với tài liệu "Kiểm chứng mốc chi trả" không? |

PASS ở phần A chỉ cho biết công thức chạy đúng. PASS ở phần A không chứng minh mốc chi trả đúng với thiệt hại thực tế.

### Phần A theo từng mục trong bảng phân công

| Mục trong sheet | Nhóm ca kiểm thử |
| --- | --- |
| Kiểm thử chi trả 0%, 50%, 100% | Mức chi 0% / 50% / 100% |
| Kiểm thử giá trị đúng tại ngưỡng | Giá trị đúng tại ngưỡng |
| Kiểm thử dữ liệu bất thường từ một nguồn Oracle | Dữ liệu bất thường từ một nguồn Oracle |
| Kiểm thử trường hợp không đạt đồng thuận | Không đạt đồng thuận 2/3 |
| Kiểm thử trường hợp thiếu dữ liệu | Thiếu dữ liệu |
| Kiểm thử chuyển mức chi trả và chống chi trùng | Chuyển mức chi và chống chi trùng |
| (thêm) Ghép các bước với nhau | Tích hợp: 3 nguồn theo giờ → Oracle → 72 giờ → chi trả |
| (thêm) Smart contract | Bộ test của contract, và đối chiếu `entitlement()` trên chuỗi với `payout()` của JS tại từng giá trị S cách nhau 0,01 |
| Minh họa bằng dữ liệu lịch sử năm 2016 | Phần B, mục "Minh họa vụ hạn mặn 2016" |
| Tổng hợp kết quả PASS/FAIL | Bảng đầu file `ket_qua_kiem_thu.md` |

## Cách chạy

Cần Node.js 18 trở lên. Chạy từ thư mục gốc của repo:

```bash
npm i --no-save solc ganache ethers   # chỉ cần cho các ca smart contract
node kiem_thu/chay_kiem_thu.js > kiem_thu/log_chay.txt
```

Nếu không cài ba gói trên, các ca smart contract được ghi SKIP, các ca còn lại vẫn chạy. Script thoát mã 1 khi có ca FAIL ở phần A.

Ganache có thể in cảnh báo `This version of µWS is not compatible with your Node.js build` ra stderr. Cảnh báo này không ảnh hưởng kết quả.

## Các file

| File | Nội dung |
| --- | --- |
| `chay_kiem_thu.js` | Script kiểm thử, viết cả hai phần |
| `ket_qua_kiem_thu.md` | Bảng ca kiểm thử, kết quả PASS/FAIL, backtest. Script tự sinh, không sửa tay |
| `log_chay.txt` | Log của lần chạy gần nhất |
| `backtest_son_doc.csv` | Kết quả backtest từng vụ, mở bằng Excel |
| `du_lieu/son_doc.csv` | Độ mặn nước mặt Sơn Đốc 1996–2016, đo 2 giờ một lần, g/L |
| `du_lieu/lua_ben_tre.csv` | Diện tích, năng suất, sản lượng lúa đông xuân Bến Tre 1996–2024 |

## Nguồn dữ liệu

- Độ mặn: Apel, Khiem, Nguyen & Toan (2024), bộ dữ liệu độ mặn nước mặt tại Sơn Đốc, mùa khô 1996–2016, GFZ Data Services, https://doi.org/10.5880/GFZ.4.4.2024.004. Giấy phép CC BY 4.0. Minh chuyển từ Excel sang CSV, giữ nguyên số gốc.
- Năng suất: niên giám thống kê và số liệu kinh tế – xã hội 63 tỉnh của Tổng cục Thống kê. Minh tổng hợp; năm 2024 là số sơ bộ.

## Giới hạn

- Backtest chỉ có một trạm. Độ mặn là số của trạm, năng suất là số của cả tỉnh.
- Mốc Sơn Đốc 13,6–16,1 g/L được đặt từ chính 21 vụ này, nên backtest trên cùng 21 vụ có lợi thế.
- Chưa có chuỗi đo theo giờ năm 2020, nên chưa backtest được năm 2020.
- Smart contract chạy trên chuỗi giả lập ganache, chưa triển khai lên Sepolia.
