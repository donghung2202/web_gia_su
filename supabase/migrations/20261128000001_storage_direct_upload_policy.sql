-- Migration: 20261128000001_storage_direct_upload_policy.sql
-- Cho phép giáo viên (role = 'teacher') upload trực tiếp từ trình duyệt lên bucket class_materials
-- nhằm khắc phục lỗi Vercel HTTP 413 (Payload Too Large) khi file > 4.5MB.

-- 1. Đảm bảo policy insert cho bucket class_materials đối với giáo viên
drop policy if exists "materials_teacher_insert" on storage.objects;
create policy "materials_teacher_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'class_materials'
    and public.is_teacher()
  );

-- 2. Đảm bảo policy delete nếu cần dọn dẹp file bị hủy hoặc bài học bị xóa
drop policy if exists "materials_teacher_delete" on storage.objects;
create policy "materials_teacher_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'class_materials'
    and public.is_teacher()
  );
