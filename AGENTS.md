# Quy tắc cố định cho AI agent

> Sao chép nội dung file này vào nơi công cụ của bạn đọc tự động:
> - GitHub Copilot: `.github/copilot-instructions.md`
> - Antigravity: file rules của nó, hoặc `AGENTS.md` ở thư mục gốc (tên và vị trí có thể đã đổi, xem tài liệu hiện tại)
>
> Giữ file này ngắn. Nội dung chi tiết nằm trong `SPEC.md`.

## Luôn làm

- Đọc `SPEC.md` trước khi bắt đầu mỗi tác vụ.
- Chỉ làm giai đoạn mà người dùng nêu. Xong thì tóm tắt và dừng.
- Bật RLS cho mọi bảng mới; viết policy kèm theo.
- Thay đổi schema qua file trong `supabase/migrations/`.
- Kiểm tra phân quyền ở server, không chỉ ẩn nút ở giao diện.
- Liệt kê rõ các bước người dùng phải làm thủ công.
- Giao diện mobile-first, tiếng Việt có dấu, theo design tokens trong `SPEC.md` mục 9.

## Không bao giờ

- Dùng hoặc để lộ `SUPABASE_SERVICE_ROLE_KEY` ở code phía client.
- Đặt khóa bí mật vào biến `NEXT_PUBLIC_*`, vào code, hoặc commit file `.env*`.
- Cho client tự đặt `role` hoặc `status`.
- Để Storage bucket ở chế độ public.
- Dùng gradient, glassmorphism, backdrop-blur, emoji làm icon.
- Tự thêm tính năng hoặc thư viện lớn ngoài phạm vi được giao.
- Chạy lệnh phá hủy (xóa dữ liệu, reset database, force push) mà chưa hỏi.

## Khi không chắc

Hỏi một câu ngắn, đặc biệt với mọi thứ liên quan đến bảo mật, phân quyền và dữ liệu học sinh.
