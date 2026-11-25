-- Migration 20261119000003_lessons_assignments_storage.sql
-- Giai đoạn 3: Giáo án (lessons), bài tập (assignments), Storage private và bảo mật RLS

-- 1. Bảng lessons (Giáo án / tài liệu học tập)
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  title text not null,
  content text,
  file_path text,
  file_name text,
  file_size bigint,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Bật RLS cho lessons
alter table public.lessons enable row level security;

-- 2. Bảng assignments (Bài tập về nhà)
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  title text not null,
  description text,
  file_path text,
  file_name text,
  file_size bigint,
  due_date timestamptz,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Bật RLS cho assignments
alter table public.assignments enable row level security;

-- 3. Chính sách RLS cho lessons
-- Giáo viên có toàn quyền CRUD
drop policy if exists "lessons_teacher_all_policy" on public.lessons;
create policy "lessons_teacher_all_policy"
  on public.lessons
  for all
  using (
    public.is_teacher()
  )
  with check (
    public.is_teacher()
  );

-- Học sinh chỉ được SELECT bài học thuộc lớp mình đã được duyệt vào (approved)
drop policy if exists "lessons_student_select_policy" on public.lessons;
create policy "lessons_student_select_policy"
  on public.lessons
  for select
  using (
    exists (
      select 1 from public.class_members cm
      where cm.class_id = lessons.class_id
        and cm.student_id = auth.uid()
        and cm.status = 'approved'
    )
  );

-- 4. Chính sách RLS cho assignments
-- Giáo viên có toàn quyền CRUD
drop policy if exists "assignments_teacher_all_policy" on public.assignments;
create policy "assignments_teacher_all_policy"
  on public.assignments
  for all
  using (
    public.is_teacher()
  )
  with check (
    public.is_teacher()
  );

-- Học sinh chỉ được SELECT bài tập thuộc lớp mình đã được duyệt vào (approved)
drop policy if exists "assignments_student_select_policy" on public.assignments;
create policy "assignments_student_select_policy"
  on public.assignments
  for select
  using (
    exists (
      select 1 from public.class_members cm
      where cm.class_id = assignments.class_id
        and cm.student_id = auth.uid()
        and cm.status = 'approved'
    )
  );

-- 5. Cấu hình Storage Bucket private: class_materials (Ràng buộc bắt buộc mục 3.4 & 3.5)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'class_materials',
  'class_materials',
  false, -- BẮT BUỘC PRIVATE
  10485760, -- 10MB
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp'
  ];

-- 6. Chính sách RLS cho storage.objects trên bucket class_materials
-- Giáo viên toàn quyền tải lên, sửa, xóa file
drop policy if exists "class_materials_teacher_all" on storage.objects;
create policy "class_materials_teacher_all"
  on storage.objects
  for all
  using (
    bucket_id = 'class_materials' and public.is_teacher()
  )
  with check (
    bucket_id = 'class_materials' and public.is_teacher()
  );

-- Học sinh đã được duyệt trong lớp được quyền đọc file của lớp đó (theo đường dẫn {class_id}/...)
drop policy if exists "class_materials_student_select" on storage.objects;
create policy "class_materials_student_select"
  on storage.objects
  for select
  using (
    bucket_id = 'class_materials'
    and (
      public.is_teacher()
      or exists (
        select 1 from public.class_members cm
        where cm.class_id::text = (storage.foldername(name))[1]
          and cm.student_id = auth.uid()
          and cm.status = 'approved'
      )
    )
  );
