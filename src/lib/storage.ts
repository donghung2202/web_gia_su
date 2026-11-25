"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/permissions";

/**
 * Tạo Signed URL tạm thời (300 giây) để tải hoặc xem file riêng tư từ Storage.
 * Tuân thủ nghiêm ngặt mục 3.4 & 3.5: Bucket private, không public URL.
 */
export async function getSignedFileUrlAction(
  filePath: string,
  bucketName: "class_materials" | "class_submissions" = "class_materials"
): Promise<{
  success: boolean;
  signedUrl?: string;
  error?: string;
}> {
  if (!filePath) {
    return { success: false, error: "Đường dẫn file không hợp lệ." };
  }

  const { user, profile } = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Yêu cầu đăng nhập để truy cập tài liệu." };
  }

  const supabase = await createClient();

  if (bucketName === "class_submissions") {
    const studentId = filePath.split("/")[0];
    // Nếu là học sinh, chỉ được xem file nộp của chính mình
    if (profile?.role !== "teacher" && user.id !== studentId) {
      return {
        success: false,
        error: "Bạn không có quyền truy cập bài nộp của học sinh khác.",
      };
    }
  } else {
    // Bucket class_materials: kiểm tra học sinh có trong lớp hay không
    const classId = filePath.split("/")[0];
    if (profile?.role !== "teacher") {
      const { data: member } = await supabase
        .from("class_members")
        .select("status")
        .eq("class_id", classId)
        .eq("student_id", user.id)
        .single();

      if (member?.status !== "approved") {
        return {
          success: false,
          error: "Bạn không có quyền truy cập tài liệu của lớp học này.",
        };
      }
    }
  }

  // Tạo signed URL có thời hạn 5 phút (300 giây)
  const { data, error } = await supabase.storage
    .from(bucketName)
    .createSignedUrl(filePath, 300);

  if (error || !data?.signedUrl) {
    return { success: false, error: error?.message || "Không thể tạo liên kết tải file." };
  }

  return { success: true, signedUrl: data.signedUrl };
}
