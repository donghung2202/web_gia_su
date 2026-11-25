-- Migration 20261119000004_submissions_feedback_announcements.sql
-- Giai đoạn 4: Bài nộp (submissions), Chấm điểm & Nhận xét (feedback), Thông báo lớp học (announcements)

-- 1. Bảng submissions (Bài nộp của học sinh)
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  text text,
  file_paths text[] default '{}',
  submitted_at timestamptz not null default now(),
  status text not null default 'submitted' check (status in ('submitted', 'late', 'graded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(assignment_id, student_id)
);

-- Bật RLS cho submissions
alter table public.submissions enable row level security;

-- 2. Bảng feedback (Chấm điểm & Nhận xét theo tiêu chí)
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade unique,
  comment text,
  score numeric(4,2),
  rubric jsonb default '{}'::jsonb,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Bật RLS cho feedback
alter table public.feedback enable row level security;

-- 3. Bảng announcements (Thông báo / Bảng tin lớp học)
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  content text not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Bật RLS cho announcements
alter table public.announcements enable row level security;

-- 4. RLS cho submissions
-- Giáo viên có toàn quyền đọc và cập nhật (để chấm bài)
drop policy if exists "submissions_teacher_all_policy" on public.submissions;
create policy "submissions_teacher_all_policy"
  on public.submissions
  for all
  using (
    public.is_teacher()
  )
  with check (
    public.is_teacher()
  );

-- Học sinh đọc bài nộp của chính mình
drop policy if exists "submissions_student_select_own_policy" on public.submissions;
create policy "submissions_student_select_own_policy"
  on public.submissions
  for select
  using (
    student_id = auth.uid()
  );

-- Học sinh nộp bài cho chính mình khi là thành viên approved của lớp chứa bài tập
drop policy if exists "submissions_student_insert_own_policy" on public.submissions;
create policy "submissions_student_insert_own_policy"
  on public.submissions
  for insert
  with check (
    student_id = auth.uid()
    and exists (
      select 1 from public.assignments a
      join public.class_members cm on cm.class_id = a.class_id
      where a.id = submissions.assignment_id
        and cm.student_id = auth.uid()
        and cm.status = 'approved'
    )
  );

-- Học sinh chỉ được cập nhật bài nộp của mình KHI CHƯA CHẤM (status != 'graded')
drop policy if exists "submissions_student_update_own_policy" on public.submissions;
create policy "submissions_student_update_own_policy"
  on public.submissions
  for update
  using (
    student_id = auth.uid() and status != 'graded'
  )
  with check (
    student_id = auth.uid() and status != 'graded'
  );

-- 5. Trigger bảo vệ submissions: Chặn học sinh sửa bài khi đã graded
create or replace function public.handle_submission_before_update()
returns trigger
language plpgsql
security definer
as $$
begin
  if auth.uid() is not null and not public.is_teacher() then
    if old.status = 'graded' then
      raise exception 'Bài nộp này đã được giáo viên chấm điểm, không thể chỉnh sửa.';
    end if;

    -- Không cho học sinh tự chuyển trạng thái sang graded
    if new.status = 'graded' then
      raise exception 'Chỉ giáo viên mới có quyền cập nhật trạng thái đã chấm (graded).';
    end if;
  end if;

  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_submissions_before_update on public.submissions;
create trigger trg_submissions_before_update
  before update on public.submissions
  for each row
  execute function public.handle_submission_before_update();

-- 6. RLS cho feedback
-- Giáo viên toàn quyền CRUD
drop policy if exists "feedback_teacher_all_policy" on public.feedback;
create policy "feedback_teacher_all_policy"
  on public.feedback
  for all
  using (
    public.is_teacher()
  )
  with check (
    public.is_teacher()
  );

-- Học sinh CHỈ SELECT feedback bài nộp của chính mình
drop policy if exists "feedback_student_select_own_policy" on public.feedback;
create policy "feedback_student_select_own_policy"
  on public.feedback
  for select
  using (
    exists (
      select 1 from public.submissions s
      where s.id = feedback.submission_id
        and s.student_id = auth.uid()
    )
  );

-- 7. RLS cho announcements
-- Giáo viên toàn quyền CRUD
drop policy if exists "announcements_teacher_all_policy" on public.announcements;
create policy "announcements_teacher_all_policy"
  on public.announcements
  for all
  using (
    public.is_teacher()
  )
  with check (
    public.is_teacher()
  );

-- Học sinh chỉ SELECT thông báo thuộc lớp mình đã được duyệt (approved)
drop policy if exists "announcements_student_select_policy" on public.announcements;
create policy "announcements_student_select_policy"
  on public.announcements
  for select
  using (
    exists (
      select 1 from public.class_members cm
      where cm.class_id = announcements.class_id
        and cm.student_id = auth.uid()
        and cm.status = 'approved'
    )
  );

-- 8. Tạo Storage Bucket private cho bài nộp: class_submissions
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'class_submissions',
  'class_submissions',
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

-- 9. RLS cho storage.objects trên bucket class_submissions
-- Quy ước đường dẫn: {student_id}/{assignment_id}/{filename}

-- Giáo viên được xem toàn bộ bài nộp của học sinh
drop policy if exists "class_submissions_teacher_all" on storage.objects;
create policy "class_submissions_teacher_all"
  on storage.objects
  for all
  using (
    bucket_id = 'class_submissions' and public.is_teacher()
  )
  with check (
    bucket_id = 'class_submissions' and public.is_teacher()
  );

-- Học sinh đọc bài nộp của chính mình
drop policy if exists "class_submissions_student_select" on storage.objects;
create policy "class_submissions_student_select"
  on storage.objects
  for select
  using (
    bucket_id = 'class_submissions'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Học sinh tải lên bài nộp vào thư mục của mình
drop policy if exists "class_submissions_student_insert" on storage.objects;
create policy "class_submissions_student_insert"
  on storage.objects
  for insert
  with check (
    bucket_id = 'class_submissions'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
