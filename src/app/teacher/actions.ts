"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, isCurrentUserTeacher } from "@/lib/permissions";
import { validateAndNormalizeName } from "@/lib/normalizeName";
import { ClassItem, PendingRequestDetail } from "@/lib/types";

/**
 * Tạo lớp học mới (chỉ dành cho giáo viên)
 */
export async function createClassAction(formData: FormData) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;
  let joinCode = (formData.get("joinCode") as string)?.trim().toUpperCase();

  if (!name || name.length < 2) {
    return { success: false, error: "Tên lớp phải có ít nhất 2 ký tự." };
  }

  // Nếu không nhập mã, tự động tạo mã ngẫu nhiên 6 ký tự
  if (!joinCode) {
    joinCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  const supabase = await createClient();
  const { user } = await getCurrentUser();

  const { error } = await supabase.from("classes").insert({
    name,
    description,
    join_code: joinCode,
    teacher_id: user?.id,
  });

  if (error) {
    if (error.code === "23505" || error.message.includes("unique")) {
      return { success: false, error: "Mã lớp này đã tồn tại. Vui lòng chọn mã khác." };
    }
    return { success: false, error: error.message };
  }

  revalidatePath("/teacher/dashboard");
  revalidatePath("/teacher/classes");
  return { success: true };
}

/**
 * Xóa lớp học (chỉ dành cho giáo viên)
 */
export async function deleteClassAction(classId: string) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const supabase = await createClient();

  // 1. Thu thập danh sách file tài liệu của lớp để xóa khỏi Storage
  const { data: lessonFiles } = await supabase
    .from("lessons")
    .select("file_path")
    .eq("class_id", classId)
    .not("file_path", "is", null);

  const { data: assignmentFiles } = await supabase
    .from("assignments")
    .select("file_path")
    .eq("class_id", classId)
    .not("file_path", "is", null);

  const filesToDelete = [
    ...(lessonFiles || []).map((f: any) => f.file_path),
    ...(assignmentFiles || []).map((f: any) => f.file_path),
  ].filter(Boolean);

  if (filesToDelete.length > 0) {
    await supabase.storage.from("class_materials").remove(filesToDelete);
  }

  // 2. Xóa lớp học (PostgreSQL tự động cascade xóa class_members, lessons, assignments, schedules, announcements)
  const { error } = await supabase.from("classes").delete().eq("id", classId);

  if (error) {
    return { success: false, error: `Lỗi khi xóa lớp học: ${error.message}` };
  }

  revalidatePath("/teacher/dashboard");
  revalidatePath("/teacher/lessons");
  revalidatePath("/teacher/assignments");
  revalidatePath("/teacher/grading");
  revalidatePath("/dashboard");
  return { success: true };
}

/**
 * Lấy danh sách học sinh chính thức của một lớp
 */
export async function getClassMembersAction(classId: string) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("class_members")
    .select(`
      id,
      student_id,
      joined_at,
      status,
      profiles:student_id ( id, full_name, school_grade, birth_year )
    `)
    .eq("class_id", classId)
    .eq("status", "approved")
    .order("joined_at", { ascending: true });

  if (error || !data) return [];

  return data.map((item: any) => ({
    memberId: item.id,
    studentId: item.student_id,
    fullName: item.profiles?.full_name || "Chưa đặt tên",
    schoolGrade: item.profiles?.school_grade || null,
    birthYear: item.profiles?.birth_year || null,
    joinedAt: item.joined_at,
  }));
}

/**
 * Xóa học sinh khỏi lớp học
 */
export async function removeStudentFromClassAction(memberId: string, studentId: string) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const supabase = await createClient();

  // 1. Xóa bản ghi thành viên lớp
  const { error } = await supabase
    .from("class_members")
    .delete()
    .eq("id", memberId);

  if (error) {
    return { success: false, error: `Lỗi xóa học sinh: ${error.message}` };
  }

  // 2. Kiểm tra xem học sinh này còn ở lớp nào khác không
  const { data: otherMemberships } = await supabase
    .from("class_members")
    .select("id")
    .eq("student_id", studentId)
    .eq("status", "approved");

  // Nếu không còn ở lớp nào khác, chuyển trạng thái về pending và mở khóa tên
  if (!otherMemberships || otherMemberships.length === 0) {
    await supabase
      .from("profiles")
      .update({
        status: "pending",
        name_locked: false,
      })
      .eq("id", studentId);
  }

  revalidatePath("/teacher/dashboard");
  revalidatePath("/teacher/requests");
  revalidatePath("/dashboard");
  return { success: true };
}

/**
 * Lấy danh sách lớp học do giáo viên quản lý
 */
export async function getTeacherClasses(): Promise<ClassItem[]> {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("classes")
    .select("*")
    .order("created_at", { ascending: false });

  return (data as ClassItem[]) || [];
}

/**
 * Lấy danh sách các yêu cầu đang chờ duyệt của học sinh
 */
export async function getPendingJoinRequests(): Promise<PendingRequestDetail[]> {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) return [];

  const supabase = await createClient();

  // Truy vấn danh sách học sinh đang chờ duyệt
  const { data, error } = await supabase
    .from("class_members")
    .select(`
      id,
      class_id,
      student_id,
      joined_at,
      classes ( name ),
      profiles:student_id ( full_name, school_grade, birth_year, review_note )
    `)
    .eq("status", "pending")
    .order("joined_at", { ascending: false });

  if (error || !data) return [];

  return data.map((item: any) => ({
    member_id: item.id,
    class_id: item.class_id,
    class_name: item.classes?.name || "Lớp học",
    student_id: item.student_id,
    full_name: item.profiles?.full_name || "",
    school_grade: item.profiles?.school_grade || null,
    birth_year: item.profiles?.birth_year || null,
    joined_at: item.joined_at,
    review_note: item.profiles?.review_note || null,
  }));
}

/**
 * Duyệt học sinh vào lớp (cho phép giáo viên sửa tên trước khi duyệt và khóa tên)
 */
export async function approveStudentAction(
  memberId: string,
  studentId: string,
  fullNameToApprove: string
) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const nameCheck = validateAndNormalizeName(fullNameToApprove);
  if (!nameCheck.isValid) {
    return { success: false, error: nameCheck.error || "Họ tên không hợp lệ." };
  }

  const supabase = await createClient();

  // 1. Cập nhật và khóa tên, đặt status = 'approved' cho hồ sơ học sinh
  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      full_name: nameCheck.normalizedName,
      status: "approved",
      name_locked: true,
      review_note: null,
    })
    .eq("id", studentId);

  if (profileError) {
    return { success: false, error: profileError.message };
  }

  // 2. Duyệt thành viên vào lớp
  const { error: memberError } = await supabase
    .from("class_members")
    .update({ status: "approved" })
    .eq("id", memberId);

  if (memberError) {
    return { success: false, error: memberError.message };
  }

  revalidatePath("/teacher/requests");
  revalidatePath("/teacher/dashboard");
  return { success: true };
}

/**
 * Từ chối học sinh
 */
export async function rejectStudentAction(memberId: string, studentId: string) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const supabase = await createClient();

  // Cập nhật trạng thái từ chối ở cả class_members và profiles
  await supabase
    .from("class_members")
    .update({ status: "rejected" })
    .eq("id", memberId);

  await supabase
    .from("profiles")
    .update({ status: "rejected" })
    .eq("id", studentId);

  revalidatePath("/teacher/requests");
  revalidatePath("/teacher/dashboard");
  return { success: true };
}

/**
 * Gửi yêu cầu học sinh sửa lại họ tên kèm ghi chú
 */
export async function requestNameChangeAction(studentId: string, note: string) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const trimmedNote = note.trim();
  if (!trimmedNote) {
    return { success: false, error: "Vui lòng nhập nội dung ghi chú hướng dẫn sửa tên." };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("profiles")
    .update({
      review_note: trimmedNote,
    })
    .eq("id", studentId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/teacher/requests");
  return { success: true };
}
