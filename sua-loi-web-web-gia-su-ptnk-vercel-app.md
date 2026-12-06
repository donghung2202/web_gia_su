---
name: sua-loi-web-web-gia-su-ptnk-vercel-app
description: Sửa các lỗi của web-gia-su-ptnk.vercel.app theo báo cáo Kiểm tra website của Vimuse ngày 6 thg 12, 2026. Dùng khi sửa mã nguồn của web này.
---

# Sửa lỗi web-gia-su-ptnk.vercel.app

Báo cáo ngày 6 thg 12, 2026: điểm tổng 70/100, 16 mục chưa đạt. Sửa theo thứ tự dưới đây, lỗi nặng trước.

## Việc cần sửa

1. [Quan trọng · Nghiệp vụ] Có cách liên hệ thấy ngay từ trang chủ.
   Cách sửa: Đặt liên kết Liên hệ, email hoặc số điện thoại ở đầu trang hay chân trang; khách không tìm ra cách liên hệ sẽ khó tin web.
2. [Quan trọng · Pháp lý] Có liên kết tới chính sách bảo mật.
   Cách sửa: Viết chính sách bảo mật nói rõ thu dữ liệu gì, để làm gì, giữ bao lâu, chia cho ai, và dẫn tới từ chân trang.
3. [Quan trọng · Pháp lý] Có liên kết tới điều khoản sử dụng.
   Cách sửa: Thêm trang điều khoản: quyền và nghĩa vụ hai bên, giá, hoàn tiền, cách khiếu nại.
4. [Nên sửa · Chức năng] Đường dẫn không có thật trả mã 404. Đường dẫn không có thật trả mã 200.
   Cách sửa: Trang lỗi đang trả mã 200. Cấu hình để đường dẫn lạ trả 404 thật, kẻo máy tìm kiếm lập chỉ mục trang rác.
5. [Nên sửa · Chức năng] Có biểu tượng trang (favicon).
   Cách sửa: Thêm thẻ <link rel="icon"> hoặc đặt tệp /favicon.ico để tab trình duyệt và kết quả tìm kiếm hiện biểu tượng của web.
6. [Nên sửa · UX/UI] Không khoá thu phóng.
   Cách sửa: Bỏ user-scalable=no và maximum-scale nhỏ hơn 5 trong thẻ viewport: người mắt kém cần phóng to chữ.
7. [Nên sửa · UX/UI] Trang chia vùng rõ: đầu trang hoặc điều hướng, và nội dung chính.
   Cách sửa: Dùng các thẻ <header>, <nav>, <main>, <footer> thay cho toàn <div> để người dùng bàn phím nhảy nhanh tới nội dung.
8. [Nên sửa · Nghiệp vụ] Có trang giới thiệu chủ web.
   Cách sửa: Thêm trang Giới thiệu nói ai đứng sau web, ở đâu, làm gì; dẫn tới từ chân trang.
9. [Nên sửa · Nghiệp vụ] Có dữ liệu có cấu trúc mô tả tổ chức hoặc sản phẩm.
   Cách sửa: Thêm khối JSON-LD loại Organization, WebSite hoặc Product với đúng thông tin đang hiện trên trang.
10. [Nên sửa · SEO] Có thẻ canonical.
   Cách sửa: Thêm <link rel="canonical"> trỏ tới địa chỉ chính của trang để tránh trùng lặp giữa các biến thể địa chỉ.
11. [Nên sửa · SEO] Có sơ đồ trang (sitemap).
   Cách sửa: Tạo /sitemap.xml liệt kê các trang công khai, khai địa chỉ trong robots.txt (dòng Sitemap:) và gửi lên công cụ quản trị của máy tìm kiếm.
12. [Nên sửa · SEO] Có thẻ chia sẻ: og:title và og:image.
   Cách sửa: Thêm og:title, og:description và ảnh og:image 1200×630 để liên kết chia sẻ lên mạng xã hội hiện ảnh và tiêu đề.
13. [Nên sửa · Bảo mật] Có tiêu đề X-Content-Type-Options: nosniff.
   Cách sửa: Thêm tiêu đề X-Content-Type-Options: nosniff để trình duyệt không đoán sai kiểu tệp.
14. [Nên sửa · Bảo mật] Chặn trang khác nhúng web vào khung.
   Cách sửa: Thêm X-Frame-Options: DENY hoặc frame-ancestors trong Content-Security-Policy để tránh bị giả giao diện (clickjacking).
15. [Nên sửa · Bảo mật] Có Content-Security-Policy.
   Cách sửa: Khai Content-Security-Policy giới hạn nơi được nạp script; bắt đầu bằng chế độ report-only để không làm hỏng trang.
16. [Nên sửa · Bảo mật] Có Referrer-Policy.
   Cách sửa: Thêm Referrer-Policy: strict-origin-when-cross-origin để không lộ địa chỉ đầy đủ khi khách bấm sang web khác.

## Cách làm việc

- Đọc mã nguồn để tìm đúng tệp sinh ra phần cần sửa trước khi đổi.
- Mỗi mục một thay đổi nhỏ; kiểm lại trên trình duyệt rồi mới sang mục sau.
- Không đổi nội dung hay giao diện ngoài phạm vi mục đang sửa.
- Các mục pháp lý chỉ là dấu hiệu nhìn thấy trên trang: nội dung chính sách do chủ web quyết định, hỏi lại khi thiếu thông tin.
- Sửa xong, chấm lại tại https://vimuse.app/kiem-tra-website để xác nhận.

## Các mục đã đạt (không cần sửa)

- Trang chủ mở được (mã trạng thái 2xx)
- Có nội dung đọc được khi chưa chạy JavaScript
- Liên kết nội bộ trên trang chủ mở được (thử 6 liên kết đầu)
- Có thẻ viewport cho điện thoại
- Có tiêu đề chính h1
- Liên kết có tên đọc được
- Ô nhập có nhãn
- Tiêu đề trang dài 10 đến 70 ký tự
- Mô tả trang dài 50 đến 170 ký tự
- Không thấy từ so sánh tuyệt đối trong chữ quảng cáo
- Trang chủ cho phép lập chỉ mục
- robots.txt không chặn máy tìm kiếm ở trang chủ
- HTML trang chủ tải xong trong 1,2 giây
- Máy chủ nén nội dung (gzip hoặc brotli)
- HTML trang chủ không quá 500 KB
- Không quá 3 script chặn hiển thị ở đầu trang
- Không gọi script từ quá 6 tên miền ngoài
- Trang chạy trên HTTPS
- Địa chỉ http:// tự chuyển sang https://
- Không tải tài nguyên qua http:// trên trang https://
- Ô mật khẩu và biểu mẫu chỉ gửi qua HTTPS
- Có tiêu đề Strict-Transport-Security
- Không lộ số phiên bản máy chủ
- Thẻ <html> khai ngôn ngữ hợp lệ
- Ngôn ngữ khai báo khớp với chữ trên trang
- Mã hoá ký tự là UTF-8
