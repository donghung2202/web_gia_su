-- FIX: Sửa lỗi "new row violates row-level security policy" trên Storage
-- Chạy toàn bộ script này trong Supabase SQL Editor

-- =============================================
-- 1. XÓA toàn bộ policy cũ trên storage.objects
-- =============================================
drop policy if exists "class_materials_teacher_all" on storage.objects;
drop policy if exists "class_materials_student_select" on storage.objects;
drop policy if exists "class_submissions_teacher_all" on storage.objects;
drop policy if exists "class_submissions_student_select" on storage.objects;
drop policy if exists "class_submissions_student_insert" on storage.objects;

-- =============================================
-- 2. TẠO LẠI policy cho bucket class_materials
-- =============================================

-- Giáo viên được UPLOAD file
create policy "materials_teacher_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'class_materials'
    and public.is_teacher()
  );

-- Giáo viên được ĐỌC file
create policy "materials_teacher_select"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'class_materials'
    and public.is_teacher()
  );

-- Giáo viên được CẬP NHẬT file
create policy "materials_teacher_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'class_materials'
    and public.is_teacher()
  );

-- Giáo viên được XÓA file
create policy "materials_teacher_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'class_materials'
    and public.is_teacher()
  );

-- Học sinh đã duyệt được ĐỌC file của lớp mình
create policy "materials_student_select"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'class_materials'
    and exists (
      select 1 from public.class_members cm
      where cm.class_id::text = (storage.foldername(name))[1]
        and cm.student_id = auth.uid()
        and cm.status = 'approved'
    )
  );

-- =============================================
-- 3. TẠO LẠI policy cho bucket class_submissions
-- =============================================

-- Giáo viên toàn quyền trên bài nộp: SELECT
create policy "submissions_teacher_select"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'class_submissions'
    and public.is_teacher()
  );

-- Giáo viên toàn quyền trên bài nộp: DELETE
create policy "submissions_teacher_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'class_submissions'
    and public.is_teacher()
  );

-- Học sinh UPLOAD bài nộp vào thư mục của chính mình: {student_id}/...
create policy "submissions_student_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'class_submissions'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Học sinh ĐỌC bài nộp của chính mình
create policy "submissions_student_select"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'class_submissions'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Học sinh CẬP NHẬT bài nộp của chính mình
create policy "submissions_student_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'class_submissions'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
