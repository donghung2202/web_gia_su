"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/permissions";
import { ScoreProgressPoint, ClassSchedule } from "@/lib/types";

/**
 * Lấy lịch sử điểm số của học sinh qua các bài tập đã được chấm điểm
 */
export async function getStudentScoreProgressAction(studentIdOverride?: string): Promise<ScoreProgressPoint[]> {
  const { user, profile } = await getCurrentUser();
  if (!user) return [];

  // Nếu là giáo viên, cho phép xem tiến độ của một học sinh cụ thể
  let targetStudentId = user.id;
  if (studentIdOverride && profile?.role === "teacher") {
    targetStudentId = studentIdOverride;
  }

  const supabase = await createClient();

  // Truy vấn bài nộp đã được chấm kèm điểm từ bảng feedback
  const { data, error } = await supabase
    .from("submissions")
    .select(`
      id,
      assignment_id,
      submitted_at,
      status,
      assignments ( id, title ),
      feedback ( score )
    `)
    .eq("student_id", targetStudentId)
    .eq("status", "graded")
    .order("submitted_at", { ascending: true });

  if (error || !data) return [];

  const points: ScoreProgressPoint[] = [];

  for (const item of data) {
    const feedbackObj: any = Array.isArray(item.feedback) ? item.feedback[0] : item.feedback;
    const assignmentObj: any = Array.isArray(item.assignments) ? item.assignments[0] : item.assignments;

    if (feedbackObj && typeof feedbackObj.score === "number") {
      points.push({
        assignmentId: item.assignment_id,
        assignmentTitle: assignmentObj?.title || "Bài viết",
        submittedAt: item.submitted_at,
        score: feedbackObj.score,
      });
    }
  }

  return points;
}

/**
 * Lấy thời khóa biểu học tập của các lớp học sinh đã tham gia
 */
export async function getStudentSchedulesAction(): Promise<ClassSchedule[]> {
  const { user } = await getCurrentUser();
  if (!user) return [];

  const supabase = await createClient();

  const { data, error } = await supabase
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
