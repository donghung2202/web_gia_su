"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, isCurrentUserTeacher } from "@/lib/permissions";
import { TeacherNote } from "@/lib/types";

/**
 * Lấy danh sách ghi chú riêng của giáo viên về một học sinh
 */
export async function getTeacherNotesForStudentAction(studentId: string): Promise<TeacherNote[]> {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("teacher_notes")
    .select("*")
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as TeacherNote[];
}

/**
 * Thêm một ghi chú riêng về học sinh (chỉ giáo viên thấy)
 */
export async function addTeacherNoteAction(studentId: string, note: string) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const cleanNote = note?.trim();
  if (!cleanNote) {
    return { success: false, error: "Nội dung ghi chú không được để trống." };
  }

  const supabase = await createClient();
  const { user } = await getCurrentUser();

  const { error } = await supabase.from("teacher_notes").insert({
    student_id: studentId,
    note: cleanNote,
    created_by: user?.id,
  });

  if (error) {
    return { success: false, error: `Lỗi lưu ghi chú: ${error.message}` };
  }

  revalidatePath("/teacher/grading");
  revalidatePath("/teacher/dashboard");
  revalidatePath("/teacher/students");
  return { success: true };
}

/**
 * Xóa một ghi chú riêng
 */
export async function deleteTeacherNoteAction(noteId: string) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("teacher_notes")
    .delete()
    .eq("id", noteId);

  if (error) {
    return { success: false, error: `Lỗi xóa ghi chú: ${error.message}` };
  }

  revalidatePath("/teacher/grading");
  revalidatePath("/teacher/dashboard");
  revalidatePath("/teacher/students");
  return { success: true };
}

/**
 * Lấy danh sách toàn bộ học sinh chính thức kèm các ghi chú riêng của cô
 */
export async function getStudentsWithNotesAction(classId?: string) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) return [];

  const supabase = await createClient();

  // Truy vấn danh sách học sinh đã approved
  let query = supabase
    .from("class_members")
    .select(`
      id,
      student_id,
      status,
      joined_at,
      classes ( id, name ),
      profiles:student_id ( id, full_name, school_grade, birth_year )
    `)
    .eq("status", "approved");

  if (classId) {
    query = query.eq("class_id", classId);
  }

  const { data: members, error } = await query;
  if (error || !members) return [];

  // Lấy toàn bộ ghi chú của các học sinh này
  const studentIds = members.map((m: any) => m.student_id);
  const { data: allNotes } = await supabase
    .from("teacher_notes")
    .select("*")
    .in("student_id", studentIds)
    .order("created_at", { ascending: false });

  const notesMap: Record<string, TeacherNote[]> = {};
  (allNotes || []).forEach((n: any) => {
    if (!notesMap[n.student_id]) notesMap[n.student_id] = [];
    notesMap[n.student_id].push(n as TeacherNote);
  });

  return members.map((m: any) => ({
    memberId: m.id,
    studentId: m.student_id,
    fullName: m.profiles?.full_name || "Chưa đặt tên",
    schoolGrade: m.profiles?.school_grade,
    birthYear: m.profiles?.birth_year,
    className: m.classes?.name || "Lớp học",
    classId: m.classes?.id,
    notes: notesMap[m.student_id] || [],
  }));
}
