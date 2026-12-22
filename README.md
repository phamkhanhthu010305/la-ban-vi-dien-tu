# La Bàn Ví Điện Tử — `kthuxinhiu.name.vn`

Dự án web nghiên cứu ứng dụng phân tích **phí và tiện ích của ví điện tử đối với người mới đi làm thu nhập trung bình/thấp (22–25 tuổi, 6–10 triệu VNĐ/tháng)**, tập trung vào 3 sản phẩm phổ biến tại Việt Nam: **MoMo (Ví Trả Sau)**, **ShopeePay (SPayLater)** và **ZaloPay (Tài khoản Trả Sau)**.

---

## Thông tin sinh viên thực hiện

- **Họ và tên:** Phạm Khánh Thư
- **MSSV:** `65133464`
- **Lớp / Ngành:** `65_CNTC`
- **Kho mã nguồn:** [github.com/phamkhanhthu010305/la-ban-vi-dien-tu](https://github.com/phamkhanhthu010305/la-ban-vi-dien-tu)

---

## 4 Đường dẫn nộp bài chính thức

| STT | Sản phẩm nộp bài | Đường dẫn chính thức |
| :-: | :--- | :--- |
| 01 | **Trang web dự án** (Trang chủ & Trình bày dự án) | https://www.kthuxinhiu.name.vn/ <br> https://www.kthuxinhiu.name.vn/du-an.html |
| 02 | **Thư mục dữ liệu gốc (`evidence`)** | https://github.com/phamkhanhthu010305/la-ban-vi-dien-tu/tree/main/evidence |
| 03 | **Nhật ký làm việc với AI** | https://www.kthuxinhiu.name.vn/nhat-ky-ai.html |
| 04 | **Bảng kiểm chứng nguồn dữ liệu** | https://www.kthuxinhiu.name.vn/kiem-chung.html |

> **Trải nghiệm bổ trợ:** Trắc nghiệm lá bài phân nhánh 2 nhánh (Ví thường vs. Ví trả sau) tại https://www.kthuxinhiu.name.vn/khao-sat.html.

---

## Cấu trúc thư mục & tệp trong kho

```text
la-ban-vi-dien-tu/
├── index.html          # Trang 1: Giới thiệu cá nhân & Cổng nộp 4 sản phẩm
├── du-an.html          # Trang 2: Trình bày dự án, Chẩn đoán 100đ, Mini Calculator 3 ví,
│                       #          Bảng biểu phí 2026, Khảo sát nhanh trễ hạn & Canh ngày lương (.ics)
├── khao-sat.html       # Trắc nghiệm phân nhánh dạng lá bài ("Thủ Lĩnh Thẻ Bài")
├── khao-sat.js         # Logic rẽ nhánh 2 nhánh (80đ / 100đ) & hiệu ứng lật thẻ 3D
├── nhat-ky-ai.html     # Trang 3: Nhật ký làm việc với AI (8 giai đoạn + Vòng chốt cuối v1.0)
├── kiem-chung.html     # Trang 4: Bảng kiểm chứng 6 đơn vị công bố & 6 số liệu trọng yếu
├── script.js           # Logic tương tác cho du-an.html, đổi giao diện & sinh tệp lịch .ics (RFC 5545)
├── style.css           # Hệ thống giao diện Sakura ↔ Học thuật tối giản & @media print
├── README.md           # Tài liệu giới thiệu & đường dẫn nộp bài
├── avatar.jpg          # Ảnh đại diện cá nhân (lưu tại thư mục gốc GitHub Pages)
├── bg-sakura.png       # Hình nền giao diện Sakura (lưu tại thư mục gốc GitHub Pages)
└── evidence/           # Thư mục lưu ảnh chụp màn hình / PDF minh chứng đối chiếu biểu phí
```

---

## Tính năng chính của website

- **Hệ thống Chẩn đoán Sức khỏe Ví (Thang điểm 100):** Đánh giá dòng tiền, quỹ dự phòng và mức độ phụ thuộc ví trả sau thành 3 ngưỡng rủi ro (An toàn / Nhạy cảm dòng tiền / Cảnh báo đỏ).
- **Mini Calculator so sánh 3 ví & Khảo sát nhanh trễ hạn:** Mô phỏng chi phí chuyển đổi, phí duy trì, phí/lãi phạt quá hạn và cảnh báo mốc CIC theo **Thông tư 31/2024/TT-NHNN**.
- **Canh Ngày Lương & Tải Lịch Nhắc (`.ics`):** Trực quan hóa khoảng đệm giữa ngày nhận lương và ngày đến hạn thanh toán, xuất tệp `.ics` chuẩn RFC 5545 tương thích Google Calendar, Apple Calendar và Outlook.
- **Công tắc chuyển giao diện `Sakura ↔ Học thuật tối giản`:** Hỗ trợ vừa sinh động với người trẻ (22–25 tuổi), vừa tối giản chuẩn báo cáo (kèm chế độ in PDF `@media print`) cho giảng viên chấm bài.

---

## Ngày đối chiếu & Miễn trừ trách nhiệm

- **Ngày đối chiếu biểu phí chính thức:** `18/12/2026` (gồm cả lộ trình phí dịch vụ Ví Trả Sau MoMo `33.000 VNĐ/tháng` áp dụng từ `01/05/2026` và khung phân nhóm nợ theo Thông tư `31/2024/TT-NHNN`).
- **Lưu ý quan trọng:** Toàn bộ bảng biểu, công cụ mô phỏng chi phí và lịch nhắc `.ics` trên website chỉ phục vụ mục đích **giáo dục tài chính cá nhân và tham khảo học thuật**, **không thay thế** biểu phí cập nhật tại thời điểm giao dịch hay hợp đồng tín dụng chính thức của ngân hàng, tổ chức tài chính đối tác và đơn vị cung cấp ví điện tử.
