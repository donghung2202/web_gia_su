"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/permissions";
import { validateUploadFile } from "@/lib/fileValidation";
import { Submission, Feedback } from "@/lib/types";

/**
 * Nộp bài tập hoặc cập nhật bài nộp (khi chưa chấm)
 */
export async function submitAssignmentAction(formData: FormData) {
  const { user, profile } = await getCurrentUser();
  if (!user || profile?.status !== "approved") {
    return { success: false, error: "Hồ sơ của bạn chưa được duyệt vào lớp." };
  }

  const assignmentId = formData.get("assignmentId") as string;
  const text = (formData.get("text") as string)?.trim() || null;
  const files = formData.getAll("files") as File[];

  if (!assignmentId) {
    return { success: false, error: "Thiếu mã bài tập." };
  }

  const supabase = await createClient();

  // 1. Kiểm tra bài tập và hạn nộp
  const { data: assignment } = await supabase
    .from("assignments")
    .select("id, class_id, due_date")
    .eq("id", assignmentId)
    .single();

  if (!assignment) {
    return { success: false, error: "Không tìm thấy bài tập này." };
  }

  // 2. Kiểm tra bài đã nộp trước đó chưa
  const { data: existingSub } = await supabase
    .from("submissions")
    .select("id, status, file_paths")
    .eq("assignment_id", assignmentId)
    .eq("student_id", user.id)
    .maybeSingle();

  if (existingSub?.status === "graded") {
    return {
      success: false,
      error: "Bài nộp của bạn đã được cô chấm điểm, không thể chỉnh sửa nữa.",
    };
  }

  // 3. Tính toán trạng thái nộp: 'late' hay 'submitted'
  const now = new Date();
  const isLate = assignment.due_date ? now > new Date(assignment.due_date) : false;
  const submissionStatus = isLate ? "late" : "submitted";

  // 4. Tải các file đính kèm lên bucket class_submissions
  const uploadedFilePaths: string[] = existingSub?.file_paths ? [...existingSub.file_paths] : [];

  for (const file of files) {
    if (file && file.size > 0) {
      const fileCheck = validateUploadFile(file);
      if (!fileCheck.isValid) {
        return { success: false, error: fileCheck.error };
      }

      const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${user.id}/${assignmentId}/${Date.now()}_${cleanName}`;

      const fileBuffer = await file.arrayBuffer();
      const { error: uploadError } = await supabase.storage
        .from("class_submissions")
        .upload(filePath, fileBuffer, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        return { success: false, error: `Lỗi tải tệp: ${uploadError.message}` };
      }

      uploadedFilePaths.push(filePath);
    }
  }

  if (!text && uploadedFilePaths.length === 0) {
    return {
      success: false,
      error: "Vui lòng nhập nội dung bài viết hoặc đính kèm ảnh/file bài làm.",
    };
  }

  // 5. Lưu hoặc cập nhật bài nộp
  if (existingSub) {
    const { error: updateError } = await supabase
      .from("submissions")
      .update({
        text,
        file_paths: uploadedFilePaths,
        submitted_at: now.toISOString(),
        status: submissionStatus,
      })
      .eq("id", existingSub.id);

    if (updateError) return { success: false, error: updateError.message };
  } else {
    const { error: insertError } = await supabase.from("submissions").insert({
      assignment_id: assignmentId,
      student_id: user.id,
      text,
      file_paths: uploadedFilePaths,
      submitted_at: now.toISOString(),
      status: submissionStatus,
    });

    if (insertError) return { success: false, error: insertError.message };
  }

  revalidatePath("/assignments");
  revalidatePath("/teacher/assignments");
  return { success: true, status: submissionStatus };
}

/**
 * Xóa một file đã đính kèm trong bài nộp khi chưa chấm
 */
export async function removeSubmissionFileAction(
  submissionId: string,
  filePathToRemove: string
) {
  const { user } = await getCurrentUser();
  if (!user) return { success: false, error: "Yêu cầu đăng nhập." };

  const supabase = await createClient();

  const { data: sub } = await supabase
    .from("submissions")
    .select("id, status, file_paths")
    .eq("id", submissionId)
    .eq("student_id", user.id)
    .single();

  if (!sub) return { success: false, error: "Không tìm thấy bài nộp." };
  if (sub.status === "graded") {
    return { success: false, error: "Bài nộp đã chấm điểm, không thể sửa file." };
  }

  // Xóa khỏi Storage
  await supabase.storage.from("class_submissions").remove([filePathToRemove]);

  // Cập nhật lại mảng file_paths
  const newPaths = (sub.file_paths || []).filter((p: string) => p !== filePathToRemove);
  const { error } = await supabase
    .from("submissions")
    .update({ file_paths: newPaths })
    .eq("id", submissionId);

  if (error) return { success: false, error: error.message };

  revalidatePath("/assignments");
  return { success: true };
}

/**
 * Lấy bài nộp và nhận xét của chính học sinh cho một bài tập
 */
export async function getStudentSubmissionDetailAction(assignmentId: string): Promise<{
  submission: Submission | null;
  feedback: Feedback | null;
}> {
  const { user } = await getCurrentUser();
  if (!user) return { submission: null, feedback: null };

  const supabase = await createClient();

  const { data: sub } = await supabase
    .from("submissions")
    .select("*")
    .eq("assignment_id", assignmentId)
    .eq("student_id", user.id)
    .maybeSingle();

  if (!sub) return { submission: null, feedback: null };

  const { data: fb } = await supabase
    .from("feedback")
    .select("*")
    .eq("submission_id", sub.id)
    .maybeSingle();

  return {
    submission: sub as Submission,
    feedback: (fb as Feedback) || null,
  };
}
