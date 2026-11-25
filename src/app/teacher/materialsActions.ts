"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, isCurrentUserTeacher } from "@/lib/permissions";
import { validateUploadFile } from "@/lib/fileValidation";
import { Lesson, Assignment } from "@/lib/types";

/**
 * Đăng giáo án / tài liệu học tập mới
 */
export async function createLessonAction(formData: FormData) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const classId = formData.get("classId") as string;
  const title = (formData.get("title") as string)?.trim();
  const topic = (formData.get("topic") as string)?.trim() || "Chung";
  const content = (formData.get("content") as string)?.trim() || null;
  const file = formData.get("file") as File | null;

  if (!classId) return { success: false, error: "Vui lòng chọn lớp học." };
  if (!title || title.length < 2) {
    return { success: false, error: "Tiêu đề bài học phải có ít nhất 2 ký tự." };
  }

  const supabase = await createClient();
  const { user } = await getCurrentUser();

  let filePath: string | null = null;
  let fileName: string | null = null;
  let fileSize: number | null = null;

  // Nếu có file đính kèm, kiểm tra và tải lên Storage private
  if (file && file.size > 0) {
    const fileCheck = validateUploadFile(file);
    if (!fileCheck.isValid) {
      return { success: false, error: fileCheck.error };
    }

    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    filePath = `${classId}/lessons/${Date.now()}_${cleanName}`;
    fileName = file.name;
    fileSize = file.size;

    const fileBuffer = await file.arrayBuffer();
    const { error: uploadError } = await supabase.storage
      .from("class_materials")
      .upload(filePath, fileBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return { success: false, error: `Lỗi tải file lên: ${uploadError.message}` };
    }
  }

  const { error: insertError } = await supabase.from("lessons").insert({
    class_id: classId,
    title,
    topic,
    content,
    file_path: filePath,
    file_name: fileName,
    file_size: fileSize,
    created_by: user?.id,
  });

  if (insertError) {
    return { success: false, error: insertError.message };
  }

  revalidatePath("/teacher/lessons");
  revalidatePath("/teacher/dashboard");
  revalidatePath("/lessons");
  return { success: true };
}

/**
 * Xóa giáo án
 */
export async function deleteLessonAction(lessonId: string) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const supabase = await createClient();

  const { data: lesson } = await supabase
    .from("lessons")
    .select("file_path")
    .eq("id", lessonId)
    .single();

  if (lesson?.file_path) {
    await supabase.storage.from("class_materials").remove([lesson.file_path]);
  }

  const { error } = await supabase.from("lessons").delete().eq("id", lessonId);
  if (error) return { success: false, error: error.message };

  revalidatePath("/teacher/lessons");
  revalidatePath("/teacher/dashboard");
  revalidatePath("/lessons");
  return { success: true };
}

/**
 * Giao bài tập về nhà mới
 */
export async function createAssignmentAction(formData: FormData) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const classId = formData.get("classId") as string;
  const title = (formData.get("title") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;
  const dueDateStr = formData.get("dueDate") as string;
  const file = formData.get("file") as File | null;

  if (!classId) return { success: false, error: "Vui lòng chọn lớp học." };
  if (!title || title.length < 2) {
    return { success: false, error: "Tiêu đề bài tập phải có ít nhất 2 ký tự." };
  }

  const dueDate = dueDateStr ? new Date(dueDateStr).toISOString() : null;

  const supabase = await createClient();
  const { user } = await getCurrentUser();

  let filePath: string | null = null;
  let fileName: string | null = null;
  let fileSize: number | null = null;

  if (file && file.size > 0) {
    const fileCheck = validateUploadFile(file);
    if (!fileCheck.isValid) {
      return { success: false, error: fileCheck.error };
    }

    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    filePath = `${classId}/assignments/${Date.now()}_${cleanName}`;
    fileName = file.name;
    fileSize = file.size;

    const fileBuffer = await file.arrayBuffer();
    const { error: uploadError } = await supabase.storage
      .from("class_materials")
      .upload(filePath, fileBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return { success: false, error: `Lỗi tải đề bài lên: ${uploadError.message}` };
    }
  }

  const { error: insertError } = await supabase.from("assignments").insert({
    class_id: classId,
    title,
    description,
    file_path: filePath,
    file_name: fileName,
    file_size: fileSize,
    due_date: dueDate,
    created_by: user?.id,
  });

  if (insertError) {
    return { success: false, error: insertError.message };
  }

  revalidatePath("/teacher/assignments");
  revalidatePath("/teacher/dashboard");
  revalidatePath("/assignments");
  return { success: true };
}

/**
 * Xóa bài tập
 */
export async function deleteAssignmentAction(assignmentId: string) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const supabase = await createClient();

  const { data: assignment } = await supabase
    .from("assignments")
    .select("file_path")
    .eq("id", assignmentId)
    .single();

  if (assignment?.file_path) {
    await supabase.storage.from("class_materials").remove([assignment.file_path]);
  }

  const { error } = await supabase.from("assignments").delete().eq("id", assignmentId);
  if (error) return { success: false, error: error.message };

  revalidatePath("/teacher/assignments");
  revalidatePath("/teacher/dashboard");
  revalidatePath("/assignments");
  return { success: true };
}

/**
 * Lấy danh sách giáo án (kèm tên lớp)
 */
export async function getAllLessonsAction(classId?: string): Promise<(Lesson & { class_name?: string })[]> {
  const supabase = await createClient();

  let query = supabase
    .from("lessons")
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

/**
 * Lấy danh sách bài tập (kèm tên lớp)
 */
export async function getAllAssignmentsAction(classId?: string): Promise<(Assignment & { class_name?: string })[]> {
  const supabase = await createClient();

  let query = supabase
    .from("assignments")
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
