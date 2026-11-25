-- Migration 20261119000007_phase6_features.sql
-- Giai đoạn 6: Ghi chú riêng của giáo viên (teacher_notes), Phân loại chuyên đề (topic) và Lịch học (class_schedules)

-- 1. Bổ sung cột topic (chuyên đề) cho bảng lessons
alter table public.lessons 
  add column if not exists topic text default 'Chung';

-- 2. Bảng teacher_notes (Ghi chú riêng của giáo viên về từng học sinh)
create table if not exists public.teacher_notes (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  note text not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Bật RLS cho teacher_notes
alter table public.teacher_notes enable row level security;

-- RLS: CHỈ GIÁO VIÊN TOÀN QUYỀN CRUD, HỌC SINH KHÔNG CÓ BẤT KỲ QUYỀN TRUY CẬP NÀO
drop policy if exists "teacher_notes_teacher_all_policy" on public.teacher_notes;
create policy "teacher_notes_teacher_all_policy"
  on public.teacher_notes
  for all
  to authenticated
  using (
    public.is_teacher()
  )
  with check (
    public.is_teacher()
  );

-- 3. Bảng class_schedules (Lịch học và thời khóa biểu lớp học)
create table if not exists public.class_schedules (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  day_of_week text not null, -- Thứ Hai, Thứ Tư, Thứ Bảy, v.v.
  start_time text not null,  -- 19:30
  end_time text not null,    -- 21:00
  room_or_link text,         -- Phòng học trực tiếp hoặc link học
  created_at timestamptz not null default now()
);

-- Bật RLS cho class_schedules
alter table public.class_schedules enable row level security;

-- Giáo viên toàn quyền CRUD lịch học
drop policy if exists "class_schedules_teacher_all_policy" on public.class_schedules;
create policy "class_schedules_teacher_all_policy"
  on public.class_schedules
  for all
  to authenticated
  using (
    public.is_teacher()
  )
  with check (
    public.is_teacher()
  );

-- Học sinh chỉ SELECT lịch học thuộc lớp mình đã được duyệt (approved)
drop policy if exists "class_schedules_student_select_policy" on public.class_schedules;
create policy "class_schedules_student_select_policy"
  on public.class_schedules
  for select
  to authenticated
  using (
    exists (
      select 1 from public.class_members cm
      where cm.class_id = class_schedules.class_id
        and cm.student_id = auth.uid()
        and cm.status = 'approved'
    )
  );

-- 4. Cấp quyền cho authenticated và service_role
grant all on table public.teacher_notes to authenticated, service_role;
grant all on table public.class_schedules to authenticated, service_role;

-- 5. Làm mới Schema Cache cho PostgREST
notify pgrst, 'reload schema';
