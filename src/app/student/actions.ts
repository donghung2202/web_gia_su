"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/permissions";

export async function joinClassByCodeAction(joinCode: string) {
  const code = joinCode.trim();
  if (!code) {
    return { success: false, message: "Vui lòng nhập mã lớp học." };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("join_class_by_code", {
    p_code: code,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/pending");
  revalidatePath("/dashboard");

  return data as { success: boolean; message: string; class_name?: string };
}

export async function getMyPendingClassesAction() {
  const { user } = await getCurrentUser();
  if (!user) return [];

  const supabase = await createClient();

  // Giáo viên hoặc truy vấn lớp mà học sinh có yêu cầu tham gia
  const { data } = await supabase
    .from("class_members")
    .select(`
      id,
      status,
      joined_at,
      class_id
    `)
    .eq("student_id", user.id);

  if (!data || data.length === 0) return [];

  // Lấy danh sách class_id và truy vấn an toàn tên lớp qua RPC hoặc server client
  const classIds = data.map((d) => d.class_id);
  const { data: classesData } = await supabase
    .from("classes")
    .select("id, name")
    .in("id", classIds);

  const classNameMap = new Map((classesData || []).map((c) => [c.id, c.name]));

  return data.map((item) => ({
    member_id: item.id,
    class_id: item.class_id,
    class_name: classNameMap.get(item.class_id) || "Lớp học Ngữ văn",
    status: item.status,
    joined_at: item.joined_at,
  }));
}
