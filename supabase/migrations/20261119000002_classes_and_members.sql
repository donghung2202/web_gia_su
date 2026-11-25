-- Migration 20261119000002_classes_and_members.sql
-- Giai đoạn 2: Quản lý lớp học (classes), mã tham gia (join_code), thành viên (class_members) và duyệt học sinh

-- 1. Tạo bảng classes
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  join_code text unique not null,
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Bật RLS cho classes
alter table public.classes enable row level security;

-- 2. Tạo bảng class_members
create table if not exists public.class_members (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  joined_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique(class_id, student_id)
);

-- Bật RLS cho class_members
alter table public.class_members enable row level security;

-- 3. Chính sách RLS cho classes
-- Giáo viên có toàn quyền CRUD trên classes
drop policy if exists "classes_teacher_all_policy" on public.classes;
create policy "classes_teacher_all_policy"
  on public.classes
  for all
  using (
    public.is_teacher()
  )
  with check (
    public.is_teacher()
  );

-- Học sinh chỉ được SELECT những lớp mà mình đã được duyệt vào lớp (approved)
-- Không cho học sinh đọc cả bảng để quét join_code
drop policy if exists "classes_student_select_approved_policy" on public.classes;
create policy "classes_student_select_approved_policy"
  on public.classes
  for select
  using (
    exists (
      select 1 from public.class_members cm
      where cm.class_id = classes.id
        and cm.student_id = auth.uid()
        and cm.status = 'approved'
    )
  );

-- 4. Chính sách RLS cho class_members
-- Giáo viên toàn quyền trên class_members
drop policy if exists "class_members_teacher_all_policy" on public.class_members;
create policy "class_members_teacher_all_policy"
  on public.class_members
  for all
  using (
    public.is_teacher()
  )
  with check (
    public.is_teacher()
  );

-- Học sinh chỉ đọc được bản ghi đăng ký của chính mình
drop policy if exists "class_members_student_select_own_policy" on public.class_members;
create policy "class_members_student_select_own_policy"
  on public.class_members
  for select
  using (
    student_id = auth.uid()
  );

-- Học sinh chỉ được thêm bản ghi cho chính mình với trạng thái mặc định 'pending'
drop policy if exists "class_members_student_insert_own_policy" on public.class_members;
create policy "class_members_student_insert_own_policy"
  on public.class_members
  for insert
  with check (
    student_id = auth.uid()
    and status = 'pending'
  );

-- 5. Trigger bảo vệ class_members: Học sinh không thể tự đổi status
create or replace function public.handle_class_members_before_update()
returns trigger
language plpgsql
security definer
as $$
begin
  if auth.uid() is not null and not public.is_teacher() then
    if new.status is distinct from old.status then
      raise exception 'Chỉ giáo viên mới có quyền thay đổi trạng thái tham gia lớp.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_class_members_before_update on public.class_members;
create trigger trg_class_members_before_update
  before update on public.class_members
  for each row
  execute function public.handle_class_members_before_update();

-- 6. RPC Function: Tra cứu join_code và đăng ký vào lớp (An toàn, bảo vệ bảng classes)
create or replace function public.join_class_by_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_class record;
  v_member record;
  v_normalized_code text;
begin
  if auth.uid() is null then
    raise exception 'Yêu cầu đăng nhập trước khi tham gia lớp.';
  end if;

  v_normalized_code := upper(trim(p_code));

  if length(v_normalized_code) < 3 then
    return jsonb_build_object('success', false, 'message', 'Mã lớp không hợp lệ.');
  end if;

  -- Tìm lớp theo mã
  select id, name into v_class
  from public.classes
  where upper(join_code) = v_normalized_code
  limit 1;

  if v_class.id is null then
    return jsonb_build_object('success', false, 'message', 'Không tìm thấy lớp học với mã này. Vui lòng kiểm tra lại.');
  end if;

  -- Kiểm tra xem học sinh đã có yêu cầu tham gia lớp này chưa
  select id, status into v_member
  from public.class_members
  where class_id = v_class.id and student_id = auth.uid()
  limit 1;

  if v_member.id is not null then
    if v_member.status = 'approved' then
      return jsonb_build_object('success', false, 'message', 'Em đã là thành viên chính thức của lớp ' || v_class.name || '.');
    elsif v_member.status = 'pending' then
      return jsonb_build_object('success', true, 'message', 'Yêu cầu tham gia lớp ' || v_class.name || ' của em đang chờ cô duyệt.', 'class_name', v_class.name);
    else
      -- Nếu từng bị từ chối, cho phép gửi lại yêu cầu
      update public.class_members
      set status = 'pending', joined_at = now()
      where id = v_member.id;

      return jsonb_build_object('success', true, 'message', 'Đã gửi lại yêu cầu vào lớp ' || v_class.name || ' cho cô duyệt.', 'class_name', v_class.name);
    end if;
  end if;

  -- Tạo yêu cầu mới
  insert into public.class_members (class_id, student_id, status)
  values (v_class.id, auth.uid(), 'pending');

  return jsonb_build_object('success', true, 'message', 'Đã gửi yêu cầu vào lớp ' || v_class.name || '. Vui lòng chờ cô duyệt nhé!', 'class_name', v_class.name);
end;
$$;
