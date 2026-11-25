import { createClient } from "./supabase/server";
import { Profile, UserRole, UserStatus } from "./types";

export interface CurrentUserAuth {
  user: {
    id: string;
    email?: string;
  } | null;
  profile: Profile | null;
}

/**
 * Lấy thông tin user đăng nhập và hồ sơ profile hiện tại từ server.
 * Đảm bảo xác thực chặt chẽ ở server side.
 */
export async function getCurrentUser(): Promise<CurrentUserAuth> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return {
    user: {
      id: user.id,
      email: user.email,
    },
    profile: profile as Profile | null,
  };
}

/**
 * Kiểm tra xem người dùng hiện tại có phải là giáo viên đã được cấp quyền hay không.
 */
export async function isCurrentUserTeacher(): Promise<boolean> {
  const { profile } = await getCurrentUser();
  return profile?.role === "teacher";
}
