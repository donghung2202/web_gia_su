# SPEC: Web gia sư môn Văn

> File này dành cho AI coding agent. Đọc toàn bộ trước khi viết code. Khi yêu cầu mâu thuẫn, ưu tiên mục "Ràng buộc bắt buộc". Chỉ làm đúng giai đoạn được giao, không làm trước giai đoạn sau.

## 1. Bối cảnh

- Một giáo viên duy nhất (teacher), dạy môn Ngữ văn, quản lý 20-30 học sinh.
- Phi thương mại, không thanh toán, không quảng cáo.
- Người dùng chủ yếu dùng điện thoại. Ngôn ngữ giao diện: tiếng Việt (có dấu). Mã nguồn, tên biến, commit: tiếng Anh.
- Học sinh có thể là trẻ vị thành niên: thu thập dữ liệu tối thiểu.

## 2. Công nghệ

- Next.js (App Router) + TypeScript + Tailwind CSS.
- Supabase: Auth (email + Google OAuth), Postgres, Storage, Row Level Security.
- Dùng `@supabase/ssr` cho phiên đăng nhập phía server.
- Deploy: Vercel. Không dùng server riêng.
- Không thêm thư viện nặng nếu Tailwind và HTML chuẩn làm được.

## 3. Ràng buộc bắt buộc

1. Mọi bảng trong schema `public` phải bật RLS và có policy rõ ràng. Không có bảng nào để mở.
2. Không bao giờ dùng hoặc để lộ `SUPABASE_SERVICE_ROLE_KEY` ở code phía client. Chỉ dùng ở server khi thật sự cần, không đặt biến có tiền tố `NEXT_PUBLIC_`.
3. Không tin dữ liệu từ client cho `role` và `status`. Học sinh không được tự sửa `role`, `status`, `full_name` sau khi duyệt (chặn bằng RLS hoặc trigger).
4. Storage bucket đều **private**. Tải file bằng signed URL có thời hạn ngắn.
5. Giới hạn upload: loại file `pdf, docx, jpg, jpeg, png, webp`; tối đa 10 MB mỗi file. Kiểm tra cả ở client và policy hoặc server.
6. Không commit file `.env*`. Cung cấp `.env.example` không chứa giá trị thật.
7. Mọi route theo vai trò phải kiểm tra ở server (middleware hoặc layout server), không chỉ ẩn nút ở giao diện.
8. Không hiển thị email hoặc thông tin cá nhân của học sinh này cho học sinh khác.

## 4. Vai trò và trạng thái

- `profiles.role`: `teacher` | `student`.
- `profiles.status`: `pending` | `approved` | `rejected`.
- Tài khoản mới (email hoặc Google) tự tạo `profiles` bằng trigger trên `auth.users`, mặc định `role = 'student'`, `status = 'pending'`.
- `teacher` chỉ được gán thủ công trong DB. Không có UI hay API nào cho phép tự nâng quyền.
- Học sinh `pending` hoặc `rejected`: chỉ thấy trang `/pending`. Không truy cập được dữ liệu lớp.

## 5. Luồng đăng ký và duyệt

1. Đăng ký bằng email hoặc Google.
2. Sau lần đăng nhập đầu, bắt buộc điền: `full_name` (họ tên thật, có dấu), `birth_year` hoặc `school_grade`.
3. Chuẩn hóa `full_name`: trim, gộp khoảng trắng, viết hoa chữ cái đầu mỗi từ (giữ dấu tiếng Việt). Từ chối chuỗi chứa số hoặc ký tự đặc biệt bất thường.
4. Học sinh nhập `join_code` của lớp để tạo bản ghi `class_members` trạng thái `pending`.
5. Trang `/teacher/requests`: danh sách chờ duyệt, mỗi dòng có 3 hành động:
   - **Duyệt** (cho phép giáo viên sửa tên trước khi duyệt).
   - **Từ chối**.
   - **Yêu cầu sửa tên** (gửi ghi chú, học sinh sửa và gửi lại).
6. Sau khi duyệt: `profiles.status = 'approved'`, `class_members.status = 'approved'`, khóa `full_name` (học sinh không tự đổi được).
7. Tùy chọn (giai đoạn sau): giáo viên nhập sẵn danh sách học sinh để gợi ý khớp tên.

## 6. Schema dữ liệu

Tên cột là gợi ý, giữ nguyên tên bảng. Mọi bảng có `id uuid primary key default gen_random_uuid()` và `created_at timestamptz default now()`.

```
profiles(id = auth.users.id, full_name, role, status, birth_year, school_grade, name_locked bool, review_note)
classes(name, description, join_code unique, teacher_id)
class_members(class_id, student_id, status[pending|approved|rejected], joined_at, unique(class_id, student_id))
lessons(class_id, title, content, file_path, created_by)            -- giáo án
assignments(class_id, title, description, file_path, due_date, created_by)
submissions(assignment_id, student_id, text, file_paths[], submitted_at, status[submitted|late|graded], unique(assignment_id, student_id))
feedback(submission_id, comment, score numeric, rubric jsonb, created_at)
announcements(class_id, content, created_by)
teacher_notes(student_id, note)                                     -- chỉ teacher thấy (giai đoạn sau)
```

## 7. Chính sách RLS (tóm tắt, phải triển khai đầy đủ)

- `profiles`: user đọc và sửa hồ sơ của chính mình, **trừ** `role`, `status`, `name_locked`. Teacher đọc và sửa mọi hồ sơ.
- `classes`: teacher toàn quyền. Học sinh chỉ đọc lớp mà mình có `class_members.status = 'approved'`. Tra `join_code` qua hàm server hoặc RPC, không cho đọc cả bảng.
- `class_members`: học sinh tạo bản ghi `pending` cho chính mình và đọc bản ghi của mình. Teacher đọc và sửa tất cả.
- `lessons`, `assignments`, `announcements`: teacher CRUD. Học sinh chỉ SELECT khi đã được duyệt vào lớp tương ứng.
- `submissions`: học sinh INSERT, SELECT, UPDATE bài của mình (chỉ khi chưa `graded`). Teacher SELECT tất cả.
- `feedback`: teacher CRUD. Học sinh chỉ SELECT feedback của bài nộp của mình.
- Storage: đường dẫn theo quy ước `{bucket}/{class_id}/...` và `submissions/{student_id}/{assignment_id}/...`. Policy phải khớp với quy tắc bảng tương ứng.
- Viết kèm kịch bản kiểm thử: tạo 1 teacher, 2 student cùng lớp, 1 student lớp khác; xác nhận student A không đọc được bài của B.

## 8. Cấu trúc thư mục

```
src/
├─ app/
│  ├─ (auth)/login, register, pending
│  ├─ (student)/dashboard, lessons, assignments, my-feedback
│  ├─ (teacher)/dashboard, students, requests, lessons, assignments, grading
│  └─ layout.tsx
├─ components/   (ui, forms, cards)
├─ lib/          (supabase/client.ts, supabase/server.ts, normalizeName.ts, permissions.ts)
└─ styles/       (theme, font)
supabase/
└─ migrations/   (mỗi thay đổi schema là một file .sql có thứ tự)
```

## 9. Thiết kế giao diện

**Phong cách:** tông hồng ấm, cảm giác sổ tay và trang giấy. Không "AI hóa".

**Design tokens** (khai báo trong cấu hình Tailwind hoặc biến CSS):

| Token | Giá trị |
|---|---|
| `bg` | `#FFF8F6` |
| `pink` | `#E8899B` |
| `pink-deep` (nút, link) | `#C2566E` |
| `ink` (chữ) | `#3B2A2E` |
| `accent-gold` | `#B8956A` |
| `accent-sage` | `#8FA89B` |

**Font:** tiêu đề `Lora` hoặc `Playfair Display` (subset `vietnamese`); nội dung `Be Vietnam Pro`. Dùng `next/font`.

**Cấm:**
- Gradient (đặc biệt tím-hồng), glassmorphism, backdrop-blur.
- Emoji làm icon hoặc điểm nhấn.
- Bo góc lớn đồng loạt (`rounded-2xl` ở mọi nơi). Dùng bo góc nhỏ, có chủ đích.
- Lưới thẻ giống hệt nhau cho mọi nội dung.
- Chữ đen thuần `#000`.

**Nên:**
- Viền mảnh, bóng đổ rất nhẹ, đường kẻ dòng nhẹ như giấy vở ở vùng nội dung bài viết.
- Bố cục không đối xứng, khoảng trắng rộng, chữ đủ lớn để đọc trên điện thoại.
- Họa tiết hoa hoặc nét vẽ tay nhỏ ở góc, dạng SVG tự vẽ đơn giản.
- Thiết kế mobile-first; kiểm tra ở chiều rộng 360px.
- Tương phản chữ đạt WCAG AA. Trạng thái (đã nộp, đã chấm, trễ) phân biệt bằng chữ, không chỉ bằng màu.
- Văn bản giao diện tiếng Việt tự nhiên, thân thiện, không dùng khẩu hiệu chung chung.

## 10. Giai đoạn triển khai

Mỗi giai đoạn kết thúc bằng: chạy được, có kiểm thử thủ công, liệt kê việc người dùng phải làm tay, rồi **dừng chờ xác nhận**.

| GĐ | Phạm vi |
|---|---|
| 1 | Khởi tạo project; đăng nhập email và Google; `profiles` + trigger; vai trò, trạng thái; middleware chặn theo vai trò; trang `/pending`; RLS cho `profiles` |
| 2 | `classes`, `join_code`; form xin vào lớp; `class_members`; trang duyệt (duyệt, từ chối, yêu cầu sửa tên); chuẩn hóa và khóa họ tên |
| 3 | Upload và hiển thị `lessons`, `assignments`; Storage private + signed URL; giới hạn loại và dung lượng file |
| 4 | `submissions` (ảnh, PDF, văn bản); trạng thái nộp, trễ; `feedback` và chấm điểm theo tiêu chí (nội dung, diễn đạt, lập luận, chính tả); `announcements` |
| 5 | Hoàn thiện giao diện theo mục 9; kiểm thử với 2-5 tài khoản; rà soát RLS |
| 6 | Tính năng bổ sung: tiến bộ theo biểu đồ, thư viện tài liệu theo chủ đề, ghi chú riêng của giáo viên, email thông báo, lịch |

## 11. Quy ước làm việc cho AI

- Giải thích ngắn gọn các bước người dùng phải làm thủ công (tạo project Supabase, điền biến môi trường, cấu hình Google OAuth) và dừng chờ.
- Thay đổi schema luôn qua file migration trong `supabase/migrations/`, không sửa trực tiếp mà không ghi lại.
- Khi không chắc về yêu cầu, hỏi một câu ngắn thay vì tự đoán những phần liên quan đến bảo mật.
- Không tự thêm tính năng ngoài giai đoạn hiện tại.
- Sau mỗi giai đoạn, tóm tắt: đã làm gì, cách chạy thử, các rủi ro bảo mật còn lại.
- Viết test hoặc kịch bản kiểm tra cho các quy tắc phân quyền ở mục 7.
