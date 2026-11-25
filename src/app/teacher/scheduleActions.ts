"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isCurrentUserTeacher } from "@/lib/permissions";
import { ClassSchedule } from "@/lib/types";

/**
 * Lấy danh sách lịch học của các lớp
 */
export async function getClassSchedulesAction(classId?: string): Promise<ClassSchedule[]> {
  const supabase = await createClient();

  let query = supabase
    .from("class_schedules")
    .select(`
      id,
      class_id,
      day_of_week,
      start_time,
      end_time,
      room_or_link,
      created_at,
      classes ( name )
    `)
    .order("day_of_week", { ascending: true });

  if (classId) {
    query = query.eq("class_id", classId);
  }

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((item: any) => ({
    id: item.id,
    class_id: item.class_id,
    day_of_week: item.day_of_week,
    start_time: item.start_time,
    end_time: item.end_time,
    room_or_link: item.room_or_link,
    created_at: item.created_at,
    class_name: item.classes?.name,
  }));
}

/**
 * Giáo viên thêm lịch học mới cho lớp
 */
export async function createClassScheduleAction(formData: FormData) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const classId = formData.get("classId") as string;
  const dayOfWeek = formData.get("dayOfWeek") as string;
  const startTime = (formData.get("startTime") as string)?.trim();
  const endTime = (formData.get("endTime") as string)?.trim();
  const roomOrLink = (formData.get("roomOrLink") as string)?.trim() || null;

  if (!classId) return { success: false, error: "Vui lòng chọn lớp học." };
  if (!dayOfWeek) return { success: false, error: "Vui lòng chọn thứ trong tuần." };
  if (!startTime || !endTime) {
    return { success: false, error: "Vui lòng nhập giờ bắt đầu và giờ kết thúc." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("class_schedules").insert({
    class_id: classId,
    day_of_week: dayOfWeek,
    start_time: startTime,
    end_time: endTime,
    room_or_link: roomOrLink,
  });

  if (error) {
    return { success: false, error: `Lỗi tạo lịch học: ${error.message}` };
  }

  revalidatePath("/teacher/dashboard");
  revalidatePath("/dashboard");
  return { success: true };
}

/**
 * Xóa lịch học
 */
export async function deleteClassScheduleAction(scheduleId: string) {
  const isTeacher = await isCurrentUserTeacher();
  if (!isTeacher) {
    return { success: false, error: "Bạn không có quyền thực hiện tác vụ này." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("class_schedules")
    .delete()
    .eq("id", scheduleId);

  if (error) {
    return { success: false, error: `Lỗi xóa lịch học: ${error.message}` };
  }

  revalidatePath("/teacher/dashboard");
  revalidatePath("/dashboard");
  return { success: true };
}
