import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import { BookOpenIcon } from "@/components/ui/Icons";
import { StudentAssignmentsList, StudentAssignmentItem } from "@/components/student/StudentAssignmentsList";

export default async function StudentAssignmentsPage() {
  const { user, profile } = await getCurrentUser();

  if (!user || profile?.status !== "approved") {
    redirect("/pending");
  }

  const supabase = await createClient();

  const { data: myClasses } = await supabase.from("classes").select("name");
  const classNamesText =
    myClasses && myClasses.length > 0
      ? myClasses.map((c) => c.name).join(", ")
      : "";
  const classHeaderLabel = classNamesText
    ? `Lớp học văn nhí nhảnh - ${classNamesText}`
    : "Lớp học văn nhí nhảnh";

  // 1. Học sinh truy vấn danh sách bài tập của các lớp mình đã tham gia
  const { data: assignments } = await supabase
    .from("assignments")
    .select(`
      id,
      class_id,
      title,
      description,
      file_path,
      file_name,
      file_size,
      due_date,
      created_at,
      classes ( name )
    `)
    .order("created_at", { ascending: false });

  if (!assignments || assignments.length === 0) {
    return (
      <div className="min-h-screen bg-bg p-4 sm:p-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <header className="paper-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-pink/20 text-pink-deep flex items-center justify-center">
                <BookOpenIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-pink-deep tracking-wide">
                  {classHeaderLabel}
                </p>
                <h1 className="font-serif text-2xl font-bold text-ink">
                  Bài tập về nhà
                </h1>
                <p className="text-xs text-ink/70">
                  Các đề bài cần làm, nộp bài viết và xem điểm số
                </p>
              </div>
            </div>
            <Link href="/dashboard" className="btn-secondary text-xs py-1.5 px-3">
              Góc học tập
            </Link>
          </header>

          <div className="paper-card p-8 text-center text-ink/60 text-xs italic">
            Hiện tại không có bài tập nào cần làm. Em hãy chăm chỉ đọc thêm tài liệu bài giảng nhé!
          </div>
        </div>
      </div>
    );
  }

  // 2. Lấy danh sách bài nộp của học sinh này cho các bài tập trên
  const assignmentIds = assignments.map((a) => a.id);
  const { data: submissions } = await supabase
    .from("submissions")
    .select("*")
    .eq("student_id", user.id)
    .in("assignment_id", assignmentIds);

  const subMap = new Map((submissions || []).map((s) => [s.assignment_id, s]));

  // 3. Lấy feedback cho các bài đã nộp
  const subIds = (submissions || []).map((s) => s.id);
  let feedbackMap = new Map();
  if (subIds.length > 0) {
    const { data: feedbacks } = await supabase
      .from("feedback")
      .select("*")
      .in("submission_id", subIds);

    feedbackMap = new Map((feedbacks || []).map((f) => [f.submission_id, f]));
  }

  const items: StudentAssignmentItem[] = assignments.map((a: any) => {
    const sub = subMap.get(a.id) || null;
    const fb = sub ? feedbackMap.get(sub.id) || null : null;
    return {
      ...a,
      class_name: a.classes?.name,
      submission: sub,
      feedback: fb,
    };
  });

  return (
    <div className="min-h-screen bg-bg p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header điều hướng */}
        <header className="paper-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-pink/20 text-pink-deep flex items-center justify-center">
              <BookOpenIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-pink-deep tracking-wide">
                {classHeaderLabel}
              </p>
              <h1 className="font-serif text-2xl font-bold text-ink">
                Bài tập về nhà
              </h1>
              <p className="text-xs text-ink/70">
                Các đề bài cần làm, nộp bài viết và xem điểm số
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Góc học tập
            </Link>
            <Link
              href="/lessons"
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Giáo án
            </Link>
          </div>
        </header>

        {/* Danh sách bài tập và nộp bài */}
        <main>
          <StudentAssignmentsList assignments={items} />
        </main>
      </div>
    </div>
  );
}
