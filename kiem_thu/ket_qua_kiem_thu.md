# Kết quả kiểm thử mô hình

Sinh tự động bởi `node kiem_thu/chay_kiem_thu.js` lúc 15:11 ngày 5/12/2026. Không sửa tay file này; chạy lại script để cập nhật.

Code được kiểm thử: `payout.js` và `contracts/` tại commit 5daa978 05/12/2026 04:37. Node v22.23.5; solc 0.8.39, ganache 7.9.2, ethers 6.17.0.

| Phần | Dữ liệu | PASS | FAIL | SKIP | LỆCH nhỏ |
| --- | --- | --- | --- | --- | --- |
| A. Kiểm thử chức năng | Mô phỏng | 51 | 0 | 0 | — |
| B. Backtest Sơn Đốc, đối chiếu tài liệu kiểm chứng | Thực đo 1996–2016 | 12 | 0 | — | 2 |

LỆCH nhỏ: số của code khác số trong tài liệu ở chữ số làm tròn hoặc cách tính, đã rõ nguyên nhân và không đổi kết luận (xem cột Ghi chú).

Hai phần dùng dữ liệu khác nhau và trả lời hai câu hỏi khác nhau. Phần A cho biết code tính **đúng theo quy tắc**. Phần B cho biết quy tắc đó **chi trả ra sao trên số đo thật**. PASS ở phần A không chứng minh mốc chi trả đúng.

## A. Kiểm thử chức năng (dữ liệu mô phỏng)

Hợp đồng mẫu 2 ha × 30 triệu đồng/ha = 60 triệu đồng. Mốc theo Bảng KC.11: demo A = 3,5‰, B = 6,0‰; Sơn Đốc A = 13,6 g/L, B = 16,1 g/L. Oracle: tối thiểu 3 nguồn, đồng thuận 2/3, lệch không quá ±15% quanh trung vị.

| Mã | Nhóm | Ca kiểm thử | Đầu vào | Mong đợi | Thực tế | Kết quả |
| --- | --- | --- | --- | --- | --- | --- |
| TC01 | Mức chi 0% / 50% / 100% | Dưới mốc A: không chi | S = 3,0‰, mốc demo 3,5–6,0 | 0 đ | 0 đ | PASS |
| TC02 | Mức chi 0% / 50% / 100% | Giữa A và B: chi 50% | S = 4,75‰ (KC.11) | 30.000.000 đ | 30.000.000 đ | PASS |
| TC03 | Mức chi 0% / 50% / 100% | Tại B: chi 100% | S = 6,0‰ (KC.11) | 60.000.000 đ | 60.000.000 đ | PASS |
| TC04 | Mức chi 0% / 50% / 100% | Trên B: không chi quá số tiền bảo hiểm | S = 9,0‰ | 60.000.000 đ | 60.000.000 đ | PASS |
| TC05 | Mức chi 0% / 50% / 100% | Mốc riêng Sơn Đốc: chi 50% | S = 14,85 g/L, mốc 13,6–16,1 (KC.5) | 30.000.000 đ | 30.000.000 đ | PASS |
| TC06 | Mức chi 0% / 50% / 100% | Mốc riêng Sơn Đốc: chi 76% | S = 15,5 g/L (KC.5) | 45.600.000 đ | 45.600.000 đ | PASS |
| TC07 | Mức chi 0% / 50% / 100% | Tổng 5 vùng demo khớp Bảng KC.8 | Đỉnh 7,1 / 6,0 / 4,9 / 3,6 / 1,4‰ | 156.000.000 đ | 156.000.000 đ | PASS |
| TC08 | Giá trị đúng tại ngưỡng | Sát dưới A | S = 3,49‰ | 0 đ | 0 đ | PASS |
| TC09 | Giá trị đúng tại ngưỡng | Đúng tại A: chưa chi (KC.5: "từ A trở xuống 0") | S = 3,50‰ | 0 đ | 0 đ | PASS |
| TC10 | Giá trị đúng tại ngưỡng | Sát trên A: chi rất nhỏ, không có bước nhảy | S = 3,51‰ | 240.000 đ | 240.000 đ | PASS |
| TC11 | Giá trị đúng tại ngưỡng | Sát dưới B | S = 5,99‰ | 59.760.000 đ | 59.760.000 đ | PASS |
| TC12 | Giá trị đúng tại ngưỡng | Đúng tại B | S = 6,00‰ | 60.000.000 đ | 60.000.000 đ | PASS |
| TC13 | Giá trị đúng tại ngưỡng | Đúng tại A Sơn Đốc | S = 13,6 g/L | 0 đ | 0 đ | PASS |
| TC14 | Giá trị đúng tại ngưỡng | Đúng tại B Sơn Đốc | S = 16,1 g/L | 60.000.000 đ | 60.000.000 đ | PASS |
| TC15 | Giá trị đúng tại ngưỡng | Sai số dấu phẩy động tại A không làm phát sinh chi | S = 3,5000000001‰ (làm tròn 0,01 như contract) | 0 đ | 0 đ | PASS |
| TC16 | Giá trị đúng tại ngưỡng | Bước nhảy lớn nhất khi S lệch 0,01‰ (bản cũ: 30 triệu) | Mọi S từ 0 đến 10‰, bước 0,01 | 240.000 đ | 240.000 đ | PASS |
| TC17 | Giá trị đúng tại ngưỡng | Độ mặn âm bị từ chối | S = −1 | lỗi RangeError | lỗi RangeError | PASS |
| TC18 | Giá trị đúng tại ngưỡng | Độ mặn không phải số bị từ chối | S = NaN | lỗi RangeError | lỗi RangeError | PASS |
| TC19 | Giá trị đúng tại ngưỡng | Hợp đồng có B ≤ A bị từ chối | A = B = 5,0 | lỗi RangeError | lỗi RangeError | PASS |
| TC20 | Giá trị đúng tại ngưỡng | Tính lại mốc Sơn Đốc từ 21 chỉ số vụ (mục 2.2) | S 72 giờ các vụ 1996–2016 (Phần B) | a: 13,6; b: 16,1 | a: 13,6; b: 16,1 | PASS |
| TC21 | Dữ liệu bất thường từ một nguồn Oracle | Đổ muối vào cảm biến: trung vị không bị kéo lên | 3,6 / 15,0 / 3,5‰ | trangThai: HOP_LE; giaTri: 3,6; nguon: hop-le,lech,hop-le | trangThai: HOP_LE; giaTri: 3,6; nguon: hop-le,lech,hop-le | PASS |
| TC22 | Dữ liệu bất thường từ một nguồn Oracle | Một nguồn bị kéo xuống: vẫn ra đúng chỉ số | 3,6 / 0,2 / 3,5‰ | trangThai: HOP_LE; giaTri: 3,5; nguon: hop-le,lech,hop-le | trangThai: HOP_LE; giaTri: 3,5; nguon: hop-le,lech,hop-le | PASS |
| TC23 | Dữ liệu bất thường từ một nguồn Oracle | Một nguồn sai chữ ký số: bị loại | 4,6 / 4,7 / 9,9‰ (N3 sai chữ ký) | trangThai: HOP_LE; giaTri: 4,65; nguon: hop-le,hop-le,loai | trangThai: HOP_LE; giaTri: 4,65; nguon: hop-le,hop-le,loai | PASS |
| TC24 | Dữ liệu bất thường từ một nguồn Oracle | Một nguồn gửi giá trị âm: bị loại | 3,6 / 3,7 / −1‰ | trangThai: HOP_LE; giaTri: 3,65; nguon: hop-le,hop-le,loai | trangThai: HOP_LE; giaTri: 3,65; nguon: hop-le,hop-le,loai | PASS |
| TC25 | Dữ liệu bất thường từ một nguồn Oracle | Một nguồn gửi giá trị rỗng: bị loại | 3,6 / NaN / 3,5‰ | trangThai: HOP_LE; giaTri: 3,55; nguon: hop-le,loai,hop-le | trangThai: HOP_LE; giaTri: 3,55; nguon: hop-le,loai,hop-le | PASS |
| TC26 | Dữ liệu bất thường từ một nguồn Oracle | Lệch đúng ±15% vẫn được tính là đồng thuận | 10,0 / 11,5 / 8,5 | trangThai: HOP_LE; giaTri: 10; nguon: hop-le,hop-le,hop-le | trangThai: HOP_LE; giaTri: 10; nguon: hop-le,hop-le,hop-le | PASS |
| TC27 | Không đạt đồng thuận 2/3 | Ba nguồn mâu thuẫn | 3,0 / 4,5 / 6,0‰ | CHO_KIEM_TRA | CHO_KIEM_TRA | PASS |
| TC28 | Không đạt đồng thuận 2/3 | Hai nguồn lệch về hai phía, chỉ 1/3 đồng thuận | 10,0 / 11,6 / 8,4 | CHO_KIEM_TRA | CHO_KIEM_TRA | PASS |
| TC29 | Không đạt đồng thuận 2/3 | Chờ kiểm tra thì không phát sinh chi trả | Hợp đồng 60 tr, bản tin 3,0 / 4,5 / 6,0‰ | trangThai: CHO_KIEM_TRA; chiThem: 0; daTra: 0 | trangThai: CHO_KIEM_TRA; chiThem: 0; daTra: 0 | PASS |
| TC30 | Thiếu dữ liệu | Mất kết nối 2/3 nguồn | 3,6 / — / — (N2, N3 mất kết nối) | CHO_KIEM_TRA | CHO_KIEM_TRA | PASS |
| TC31 | Thiếu dữ liệu | Chỉ cấu hình 2 nguồn | 3,6 / 3,7‰ | CHO_KIEM_TRA | CHO_KIEM_TRA | PASS |
| TC32 | Thiếu dữ liệu | Không có nguồn nào | [] | CHO_KIEM_TRA | CHO_KIEM_TRA | PASS |
| TC33 | Thiếu dữ liệu | Chưa đủ cửa sổ 72 giờ: chưa có chỉ số | 71 giờ, mỗi giờ 5,0‰ | null | null | PASS |
| TC34 | Thiếu dữ liệu | Vừa đủ 72 giờ | 72 giờ, mỗi giờ 5,0‰ | 5 | 5 | PASS |
| TC35 | Thiếu dữ liệu | Mất 1 giờ ở giữa: không có cửa sổ đủ, báo thiếu | 100 giờ 5,0‰, thiếu giờ thứ 51 | S: null; cuaSoThieu: 29 | S: null; cuaSoThieu: 29 | PASS |
| TC36 | Thiếu dữ liệu | Chuỗi rỗng không gây lỗi | [] | S: null; cuaSoThieu: 0 | S: null; cuaSoThieu: 0 | PASS |
| TC37 | Thiếu dữ liệu | Gai nhiễu 1 giờ bị trung bình 72 giờ làm phẳng | 72 giờ 4,0‰, một giờ vọt lên 30‰ | 4,36 | 4,36 | PASS |
| TC38 | Thiếu dữ liệu | Chuỗi đo 2 giờ/lần: cửa sổ 72 giờ = 36 mẫu | 36 mẫu 5,0‰ | 5 | 5 | PASS |
| TC39 | Chuyển mức chi và chống chi trùng | Lên 50%: chi lần đầu | Bản tin r1, S = 4,75‰ | chiThem: 30.000.000 đ; daTra: 30.000.000 đ; trung: false | chiThem: 30.000.000 đ; daTra: 30.000.000 đ; trung: false | PASS |
| TC40 | Chuyển mức chi và chống chi trùng | Lên 100%: chỉ chi phần chênh | Bản tin r2, S = 6,0‰ | chiThem: 30.000.000 đ; daTra: 60.000.000 đ; trung: false | chiThem: 30.000.000 đ; daTra: 60.000.000 đ; trung: false | PASS |
| TC41 | Chuyển mức chi và chống chi trùng | Gửi lại đúng bản tin cũ | Bản tin r2 lần hai | chiThem: 0 đ; daTra: 60.000.000 đ; trung: true | chiThem: 0 đ; daTra: 60.000.000 đ; trung: true | PASS |
| TC42 | Chuyển mức chi và chống chi trùng | Bản tin cũ bị sửa số: vẫn bị chặn | Bản tin r1, S sửa thành 9,0‰ | chiThem: 0 đ; daTra: 60.000.000 đ; trung: true | chiThem: 0 đ; daTra: 60.000.000 đ; trung: true | PASS |
| TC43 | Chuyển mức chi và chống chi trùng | Mặn giảm: không thu hồi | Bản tin r3, S = 3,0‰ | chiThem: 0 đ; daTra: 60.000.000 đ; trung: false | chiThem: 0 đ; daTra: 60.000.000 đ; trung: false | PASS |
| TC44 | Chuyển mức chi và chống chi trùng | Mặn tăng tiếp khi đã chi đủ: không chi thêm | Bản tin r4, S = 9,0‰ | chiThem: 0 đ; daTra: 60.000.000 đ; trung: false | chiThem: 0 đ; daTra: 60.000.000 đ; trung: false | PASS |
| TC45 | Chuyển mức chi và chống chi trùng | Chi nhiều bước cộng lại đúng bằng chi một lần | S tăng dần 3,6 / 4,0 / 4,75 / 5,5 / 5,9‰ (5,9‰ = 96%) | 57.600.000 đ | 57.600.000 đ | PASS |
| TC46 | Chuyển mức chi và chống chi trùng | Mã bản tin của hợp đồng này không chặn hợp đồng khác | Hai hợp đồng cùng nhận bản tin r1, S = 4,75‰ | 30.000.000 đ; 30.000.000 đ | 30.000.000 đ; 30.000.000 đ | PASS |
| TC47 | Tích hợp: 3 nguồn theo giờ → Oracle → 72 giờ → chi trả | Lỗi rời rạc: hệ thống vẫn ra S đúng và chi đúng | N3 đổ muối giờ 10–19, N2 mất kết nối giờ 40–44 | S: 5; cuaSoThieu: 0; chi: 36.000.000 đ | S: 5; cuaSoThieu: 0; chi: 36.000.000 đ | PASS |
| TC48 | Tích hợp: 3 nguồn theo giờ → Oracle → 72 giờ → chi trả | Hai lỗi trùng giờ: giờ đó chờ kiểm tra, cửa sổ chứa nó bị báo thiếu | N3 đổ muối và N2 mất kết nối cùng giờ 15 | S: 5; cuaSoThieu: 16 | S: 5; cuaSoThieu: 16 | PASS |
| TC49 | Smart Contract (Solidity, chuỗi giả lập ganache) | Bộ test của contract: tạo hợp đồng, trùng vụ, sai quyền, bản tin trùng, phần chênh, không thu hồi, chờ kiểm tra, xác nhận ngân hàng một lần | node contracts/SalinityInsurance.test.js | SalinityInsurance: tất cả kiểm tra đều đạt | SalinityInsurance: tất cả kiểm tra đều đạt | PASS |
| TC50 | Smart Contract (Solidity, chuỗi giả lập ganache) | entitlement() trên chuỗi khớp payout() của JS, Mốc demo 3,5–6,0‰ | 801 giá trị S từ 0 đến 8, bước 0,01 | khớp toàn bộ | khớp toàn bộ | PASS |
| TC51 | Smart Contract (Solidity, chuỗi giả lập ganache) | entitlement() trên chuỗi khớp payout() của JS, Mốc Sơn Đốc 13,6–16,1 g/L | 601 giá trị S từ 12 đến 18, bước 0,01 | khớp toàn bộ | khớp toàn bộ | PASS |

## B. Backtest bằng dữ liệu thực đo Sơn Đốc, 1996–2016

### Dữ liệu và cách tính

- Độ mặn nước mặt tại Sơn Đốc (Giồng Trôm), Apel, Khiem, Nguyen & Toan (2024), GFZ Data Services, CC BY 4.0, https://doi.org/10.5880/GFZ.4.4.2024.004. File `du_lieu/son_doc.csv` có 18336 dòng, đo 2 giờ một lần, đơn vị g/L. Loại 12 thời điểm lặp (cả hai bản ghi) và 12 ô trống. Số giá trị trong kỳ nằm lệch lưới 2 giờ: 0.
- Năng suất lúa đông xuân toàn tỉnh Bến Tre, file `du_lieu/lua_ben_tre.csv` (niên giám thống kê, do Minh tổng hợp).
- Kỳ bảo hiểm 01/02 đến hết 30/04. S = giá trị lớn nhất của trung bình trượt 72 giờ (36 mẫu liên tiếp đủ). Ngưỡng ‰ so trực tiếp với g/L, coi là xấp xỉ bằng nhau.
- Mức giảm năng suất = 1 − năng suất vụ / trung vị năng suất 3 vụ trước. "Giảm nặng" là giảm từ 30% (Thông tư liên tịch 43/2015).

### Tổng hợp theo biểu chi trả (hợp đồng 60 triệu đồng)

| Biểu chi trả | Số vụ có chi | Số vụ chi 100% | Chi trung bình/vụ | Tổng 21 vụ |
| --- | --- | --- | --- | --- |
| Bản cũ: bậc thang 4,0 / 5,5‰ | 20/21 | 16/21 | 51,43 tr | 1.080 tr |
| Tuyến tính mức sàn 3,5–6,0‰ | 21/21 | 15/21 | 52,54 tr | 1.103,28 tr |
| Mốc theo trạm 13,6–16,1 g/L | 5/21 | 1/21 | 7,29 tr | 153,12 tr |

### Kết quả từng vụ

| Vụ | S 72 giờ (g/L) | Lúc đạt đỉnh | Độ phủ số đo | Năng suất tỉnh (tạ/ha) | Giảm so với TV 3 vụ trước | Bản cũ 4,0/5,5 | Sàn 3,5–6,0 | Mốc trạm 13,6–16,1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1996 | 7,38 | 1996-02-24 01:00 | 100% | 43,6 | — | 60 tr | 60 tr | 0 tr |
| 1997 | 3,68 | 1997-03-29 05:00 | 45% | 43,9 | — | 0 tr | 4,32 tr | 0 tr |
| 1998 | 14,83 | 1998-04-15 23:00 | 37% | 43 | — | 60 tr | 60 tr | 29,52 tr |
| 1999 | 7,79 | 1999-02-27 23:00 | 40% | 38,4 | 12% | 60 tr | 60 tr | 0 tr |
| 2000 | 4,93 | 2000-04-09 23:00 | 40% | 48,5 | 0% | 30 tr | 34,32 tr | 0 tr |
| 2001 | 5,31 | 2001-03-11 23:00 | 44% | 46,3 | 0% | 30 tr | 43,44 tr | 0 tr |
| 2002 | 6,43 | 2002-04-30 23:00 | 43% | 46,7 | 0% | 60 tr | 60 tr | 0 tr |
| 2003 | 7,22 | 2003-03-27 23:00 | 40% | 48,5 | 0% | 60 tr | 60 tr | 0 tr |
| 2004 | 10,92 | 2004-03-16 23:00 | 27% | 50,8 | 0% | 60 tr | 60 tr | 0 tr |
| 2005 | 16,09 | 2005-04-04 23:00 | 42% | 44,2 | 9% | 60 tr | 60 tr | 59,76 tr |
| 2006 | 6,98 | 2006-04-22 23:00 | 44% | 50,3 | 0% | 60 tr | 60 tr | 0 tr |
| 2007 | 10,16 | 2007-04-12 23:00 | 40% | 54,4 | 0% | 60 tr | 60 tr | 0 tr |
| 2008 | 5,65 | 2008-04-30 23:00 | 41% | 57,4 | 0% | 60 tr | 51,6 tr | 0 tr |
| 2009 | 4,64 | 2009-04-28 23:00 | 38% | 58,9 | 0% | 30 tr | 27,36 tr | 0 tr |
| 2010 | 13,63 | 2010-04-02 23:00 | 43% | 57,4 | 0% | 60 tr | 60 tr | 0,72 tr |
| 2011 | 9,65 | 2011-03-23 23:00 | 40% | 52,3 | 9% | 60 tr | 60 tr | 0 tr |
| 2012 | 8,9 | 2012-04-10 23:00 | 42% | 57,8 | 0% | 60 tr | 60 tr | 0 tr |
| 2013 | 13,73 | 2013-03-07 23:00 | 40% | 50,7 | 12% | 60 tr | 60 tr | 3,12 tr |
| 2014 | 5,26 | 2014-03-26 23:00 | 49% | 58 | 0% | 30 tr | 42,24 tr | 0 tr |
| 2015 | 11,56 | 2015-03-29 23:00 | 54% | 50,9 | 12% | 60 tr | 60 tr | 0 tr |
| 2016 | 19,08 | 2016-03-28 23:00 | 53% | 0,5 | 99% | 60 tr | 60 tr | 60 tr |

### Minh họa vụ hạn mặn 2016

Trong kỳ 01/02–30/04/2016 có 51 cửa sổ 72 giờ đủ số đo; S = 19,08 g/L. Bảng dưới đưa lần lượt từng trung bình 72 giờ vào hợp đồng theo đúng thứ tự thời gian và ghi lại mỗi lần hợp đồng phát sinh lệnh chi. Mỗi lần chỉ chi phần chênh so với số đã chi.

Diễn biến trung bình 72 giờ theo tuần:

| Tuần từ ngày | Số cửa sổ đủ số đo | TB 72 giờ cao nhất (g/L) | So với mốc trạm 13,6–16,1 | So với mức sàn 3,5–6,0 |
| --- | --- | --- | --- | --- |
| 2016-02-01 | 1 | 8,98 | dưới A | vượt B |
| 2016-02-08 | 13 | 17,42 | vượt B | vượt B |
| 2016-02-15 | 1 | 12,33 | dưới A | vượt B |
| 2016-02-22 | 2 | 17,3 | vượt B | vượt B |
| 2016-02-29 | 1 | 15,01 | giữa A và B | vượt B |
| 2016-03-07 | 13 | 17,77 | vượt B | vượt B |
| 2016-03-14 | 1 | 16,17 | vượt B | vượt B |
| 2016-03-21 | 1 | 14,57 | giữa A và B | vượt B |
| 2016-03-28 | 2 | 19,08 | vượt B | vượt B |
| 2016-04-04 | 13 | 16,15 | vượt B | vượt B |
| 2016-04-11 | 1 | 8,92 | dưới A | vượt B |
| 2016-04-18 | 0 | — | không có số đo | không có số đo |
| 2016-04-25 | 2 | 9,62 | dưới A | vượt B |

Các lần hợp đồng phát sinh lệnh chi:

| Biểu chi trả | Thời điểm | Trung bình 72 giờ (g/L) | Chi thêm | Lũy kế |
| --- | --- | --- | --- | --- |
| Mốc theo trạm 13,6–16,1 g/L | 2016-02-10 23:00 | 17,42 | 60.000.000 đ | 60.000.000 đ |
| Tuyến tính mức sàn 3,5–6,0‰ | 2016-02-03 23:00 | 8,98 | 60.000.000 đ | 60.000.000 đ |

Trạm đo theo đợt (2–3 ngày đo rồi nghỉ 2–4 ngày), nên nhiều tuần chỉ có 1–2 cửa sổ đủ số đo. Vì vậy hợp đồng nhảy từ dưới mốc lên trên mốc B trong một lần cập nhật và chi đủ ngay lần đầu. Với trạm đo liên tục, hợp đồng sẽ chi nhiều lần theo phần chênh như ở các ca TC39–TC46 của Phần A.

Năm 2020 năng suất tỉnh còn 0,4 tạ/ha nhưng chưa có chuỗi đo theo giờ để tính S, nên chưa backtest được (đang xin dữ liệu, xem `ket_qua_tim_du_lieu.md` của Minh).

### Đối chiếu với tài liệu "Kiểm chứng mốc chi trả"

Chạy lại toàn bộ backtest bằng code của nhóm (`payout.js`) và so với số trong tài liệu kiểm chứng (bảng tính Google Sheets). PASS nghĩa là hai cách tính độc lập cho cùng kết quả.

| Nội dung | Tài liệu | Code | Kết quả | Ghi chú |
| --- | --- | --- | --- | --- |
| Bản cũ 4,0/5,5‰: số vụ có chi / chi 100% / chi TB (triệu) | 20/21 · 16/21 · 51,4 | 20/21 · 16/21 · 51,4 | PASS |  |
| Tuyến tính 3,5–6,0‰: số vụ có chi / chi 100% / chi TB (triệu) | 21/21 · 15/21 · 52,5 | 21/21 · 15/21 · 52,5 | PASS |  |
| Mốc theo trạm: số vụ có chi / chi 100% / chi TB (triệu) | 5/21 · 1/21 · 7,3 | 5/21 · 1/21 · 7,3 | PASS |  |
| Tổng chi 21 vụ, bản cũ / mốc theo trạm (triệu) | 1.080 / 153 | 1.080 / 153 | PASS |  |
| S 72 giờ vụ 2004 (g/L) | 10,9 | 10,92 | PASS |  |
| S 72 giờ vụ 2005 (g/L) | 16,1 | 16,09 | PASS |  |
| S 72 giờ vụ 2010 (g/L) | 13,6 | 13,63 | PASS |  |
| S 72 giờ vụ 2013 (g/L) | 13,7 | 13,73 | PASS |  |
| S 72 giờ vụ 2016 (g/L) | 19,1 | 19,08 | PASS |  |
| Vụ 2016 được chi đủ theo mốc trạm | 60 triệu | 60 tr | PASS |  |
| Vụ có chi (mốc trạm) và có số so sánh: số vụ giảm ≥ 30% | 1/4 | 1/4 | PASS |  |
| Số vụ phù hợp (có chi ⇔ giảm ≥ 30%) / số vụ không giảm nặng | 15/18 · 17 | 15/18 · 17 | PASS |  |
| Tương quan hạng S và mức giảm năng suất, 18 vụ / bỏ 2016 | 0,64 / 0,56 | 0,63 / 0,54 | LỆCH | Code dùng hạng trung bình khi trùng hạng (Spearman chuẩn, như RANK.AVG). Nhiều vụ giảm 0% nên trùng hạng; xếp hạng kiểu RANK.EQ cho 0,63 / 0,56. Kết luận không đổi: tương quan dương, vừa phải. |
| Tiền chi vụ 2005 theo mốc trạm (mục 5) | 59,9 triệu | 59,76 tr | LỆCH | S = 16,09 g/L chưa tới B = 16,1, tỷ lệ (1609 − 1360) / 250 = 99,6%. Tài liệu nên sửa thành 59,8 triệu. |

## Giới hạn

- Phần A dùng dữ liệu mô phỏng. Smart contract chạy trên chuỗi giả lập ganache, chưa triển khai lên Sepolia.
- Phần B chỉ có một trạm. Độ mặn là của trạm, năng suất là của cả tỉnh. Ngoài năm 1996, mỗi vụ chỉ có số đo ở 27–54% thời gian, nên S tính được là mức thấp nhất có thể.
- Mốc Sơn Đốc được đặt từ chính 21 vụ này, nên backtest trên cùng 21 vụ có lợi thế. Chưa có dữ liệu ngoài mẫu (2017–2020) để kiểm tra.
- Chưa rõ trạm nằm trong hay ngoài cống, nên chưa kết luận mốc 3,5–6,0‰ đúng hay sai cho nước vào ruộng.
