-- Migration 20261119000001_initial_schema_and_profiles.sql
-- Giai đoạn 1: Bảng profiles, triggers, kiểm soát vai trò và RLS

-- 1. Tạo bảng profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'student' check (role in ('teacher', 'student')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  birth_year integer,
  school_grade text,
  name_locked boolean not null default false,
  review_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Bật Row Level Security (RLS) - Bắt buộc theo mục 3.1 & 7
alter table public.profiles enable row level security;

-- 2. Hàm kiểm tra quyền teacher an toàn (SECURITY DEFINER, tránh đệ quy RLS)
create or replace function public.is_teacher()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'teacher'
  );
$$;

-- 3. Chính sách RLS cho profiles
-- Học sinh đọc được thông tin của chính mình; Giáo viên đọc được tất cả
drop policy if exists "profiles_select_policy" on public.profiles;
create policy "profiles_select_policy"
  on public.profiles
  for select
  using (
    auth.uid() = id or public.is_teacher()
  );

-- Học sinh cập nhật được hồ sơ của mình (bị kiểm soát thêm bởi trigger); Giáo viên sửa được tất cả
drop policy if exists "profiles_update_policy" on public.profiles;
create policy "profiles_update_policy"
  on public.profiles
  for update
  using (
    auth.uid() = id or public.is_teacher()
  )
  with check (
    auth.uid() = id or public.is_teacher()
  );

-- 4. Trigger bảo vệ trường nhạy cảm phía server (Không tin dữ liệu client gửi lên)
create or replace function public.handle_profile_before_update()
returns trigger
language plpgsql
security definer
as $$
begin
  -- Chỉ chặn khi thao tác từ người dùng thông thường qua API (auth.uid() is not null)
  -- Khi admin thao tác trực tiếp trong Supabase Dashboard/SQL Editor thì auth.uid() là null, cho phép sửa
  if auth.uid() is not null and not public.is_teacher() then
    if new.role is distinct from old.role then
      raise exception 'Chỉ giáo viên mới có quyền thay đổi vai trò (role).';
    end if;

    if new.status is distinct from old.status then
      raise exception 'Chỉ giáo viên mới có quyền thay đổi trạng thái duyệt (status).';
    end if;

    if new.name_locked is distinct from old.name_locked then
      raise exception 'Không thể tự ý thay đổi trạng thái khóa họ tên (name_locked).';
    end if;

    if old.name_locked and (new.full_name is distinct from old.full_name) then
      raise exception 'Họ tên đã được duyệt và khóa, học sinh không thể tự sửa.';
    end if;
  end if;

  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_before_update on public.profiles;
create trigger trg_profiles_before_update
  before update on public.profiles
  for each row
  execute function public.handle_profile_before_update();

-- 5. Trigger tự động tạo hồ sơ profile khi người dùng đăng ký qua Email hoặc Google OAuth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    role,
    status,
    birth_year,
    school_grade,
    name_locked,
    review_note
  ) values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    'student',
    'pending',
    null,
    null,
    false,
    null
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
