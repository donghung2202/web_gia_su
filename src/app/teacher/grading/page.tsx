import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/permissions";
import { getTeacherClasses } from "@/app/teacher/actions";
import { getAllAssignmentsAction } from "@/app/teacher/materialsActions";
import { getSubmissionsForAssignmentAction } from "@/app/teacher/gradingActions";
import { SubmissionsGradingView } from "@/components/teacher/SubmissionsGradingView";
import { FeatherIcon } from "@/components/ui/Icons";

export default async function TeacherGradingPage({
  searchParams,
}: {
  searchParams: Promise<{ assignmentId?: string }>;
}) {
  const { user, profile } = await getCurrentUser();

  if (!user || profile?.role !== "teacher") {
    redirect("/dashboard");
  }

  const { assignmentId } = await searchParams;
  const assignments = await getAllAssignmentsAction();

  // Mặc định chọn bài tập đầu tiên nếu chưa chọn
  const activeAssignment = assignmentId
    ? assignments.find((a) => a.id === assignmentId) || assignments[0]
    : assignments[0];

  const submissions = activeAssignment
    ? await getSubmissionsForAssignmentAction(activeAssignment.id)
    : [];

  return (
    <div className="min-h-screen bg-bg p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header điều hướng */}
        <header className="paper-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-pink/20 text-pink-deep flex items-center justify-center flex-shrink-0">
              <FeatherIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-ink">
                Chấm bài tập & Nhận xét môn Văn
              </h1>
              <p className="text-xs text-ink/70">
                Chấm điểm theo rubric 4 tiêu chí và gửi lời phê cho từng học sinh
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/teacher/dashboard"
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Bàn làm việc
            </Link>
            <Link
              href="/teacher/assignments"
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Quản lý đề bài
            </Link>
          </div>
        </header>

        {/* Thanh chọn bài tập cần chấm */}
        {assignments.length > 0 && (
          <section className="paper-card p-4 space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink/70">
              Chọn đề bài cần chấm:
            </label>
            <div className="flex flex-wrap gap-2">
              {assignments.map((a) => {
                const isActive = activeAssignment?.id === a.id;
                return (
                  <Link
                    key={a.id}
                    href={`/teacher/grading?assignmentId=${a.id}`}
                    className={`text-xs px-3 py-1.5 rounded transition ${
                      isActive
                        ? "bg-pink-deep text-white font-semibold"
                        : "bg-white border border-pink/30 text-ink hover:bg-pink/10"
                    }`}
                  >
                    {a.title} ({a.class_name || "Lớp"})
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Danh sách bài nộp và phiếu chấm */}
        <main>
          {activeAssignment ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif font-bold text-lg text-ink">
                  Danh sách bài làm: {activeAssignment.title}
                </h2>
                <span className="text-xs text-ink/70">
                  {submissions.length} học sinh đã nộp
                </span>
              </div>

              <SubmissionsGradingView
                assignmentTitle={activeAssignment.title}
                submissions={submissions}
              />
            </div>
          ) : (
            <div className="paper-card p-8 text-center text-xs text-ink/60 italic">
              Chị chưa tạo đề bài nào để chấm. Hãy sang mục "Quản lý đề bài" để giao bài tập trước nhé!
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
