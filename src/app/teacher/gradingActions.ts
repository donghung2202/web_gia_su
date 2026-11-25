"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, isCurrentUserTeacher } from "@/lib/permissions";
import { LiteratureRubric, Submission, Feedback, Announcement } from "@/lib/types";

export interface StudentSubmissionView {
  id: string;
  assignment_id: string;
  student_id: string;
  student_name: string;
  text: string | null;
  file_paths: string[];
  submitted_at: string;
  status: "submitted" | "late" | "graded";
  feedback?: Feedback | null;
}

/**
 * Lấy toàn bộ bài nộp của học sinh cho một bài tập cụ thể
 */
export async function getSubmissionsForAssignmentAction(
  assignmentId: string
): Promise<StudentSubmissionView[]> {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) return [];

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("submissions")
    .select(`
      id,
      assignment_id,
      student_id,
      text,
      file_paths,
      submitted_at,
      status,
      profiles:student_id ( full_name ),
      feedback ( id, submission_id, comment, score, rubric, created_at )
    `)
    .eq("assignment_id", assignmentId)
    .order("submitted_at", { ascending: false });

  if (error || !data) return [];

  return data.map((item: any) => ({
    id: item.id,
    assignment_id: item.assignment_id,
    student_id: item.student_id,
    student_name: item.profiles?.full_name || "Học sinh",
    text: item.text,
    file_paths: item.file_paths || [],
    submitted_at: item.submitted_at,
    status: item.status,
    feedback: Array.isArray(item.feedback)
      ? item.feedback[0] || null
      : item.feedback || null,
  }));
}

/**
 * Chấm điểm và nhận xét bài nộp môn Văn theo tiêu chí rubric
 */
export async function gradeSubmissionAction(
  submissionId: string,
  score: number,
  comment: string,
  rubric: LiteratureRubric
) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền chấm bài." };
  }

  if (score < 0 || score > 10) {
    return { success: false, error: "Điểm số phải nằm trong thang điểm từ 0 đến 10." };
  }

  const supabase = await createClient();
  const { user } = await getCurrentUser();

  // 1. Lưu feedback
  const { error: feedbackError } = await supabase.from("feedback").upsert(
    {
      submission_id: submissionId,
      comment: comment.trim() || null,
      score,
      rubric,
      created_by: user?.id,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "submission_id" }
  );

  if (feedbackError) {
    return { success: false, error: feedbackError.message };
  }

  // 2. Cập nhật trạng thái bài nộp sang 'graded'
  const { error: subError } = await supabase
    .from("submissions")
    .update({ status: "graded" })
    .eq("id", submissionId);

  if (subError) {
    return { success: false, error: subError.message };
  }

  revalidatePath("/teacher/assignments");
  revalidatePath("/assignments");
  return { success: true };
}

/**
 * Đăng thông báo mới cho lớp học
 */
export async function createAnnouncementAction(classId: string, content: string) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền đăng thông báo." };
  }

  const text = content.trim();
  if (!text) {
    return { success: false, error: "Nội dung thông báo không được để trống." };
  }

  const supabase = await createClient();
  const { user } = await getCurrentUser();

  const { error } = await supabase.from("announcements").insert({
    class_id: classId,
    content: text,
    created_by: user?.id,
  });

  if (error) return { success: false, error: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/teacher/dashboard");
  return { success: true };
}

/**
 * Xóa thông báo
 */
export async function deleteAnnouncementAction(announcementId: string) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("announcements")
    .delete()
    .eq("id", announcementId);

  if (error) return { success: false, error: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/teacher/dashboard");
  return { success: true };
}

/**
 * Lấy danh sách thông báo của các lớp
 */
export async function getAnnouncementsForClassAction(
  classId?: string
): Promise<(Announcement & { class_name?: string })[]> {
  const supabase = await createClient();

  let query = supabase
    .from("announcements")
    .select(`
      *,
      classes ( name )
    `)
    .order("created_at", { ascending: false });

  if (classId) {
    query = query.eq("class_id", classId);
  }

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((item: any) => ({
    ...item,
    class_name: item.classes?.name,
  }));
}
