import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/permissions";
import { getTeacherClasses } from "@/app/teacher/actions";
import { getAllLessonsAction } from "@/app/teacher/materialsActions";
import { TeacherLessonsManager } from "@/components/teacher/TeacherLessonsManager";
import { FeatherIcon } from "@/components/ui/Icons";

export default async function TeacherLessonsPage() {
  const { user, profile } = await getCurrentUser();

  if (!user || profile?.role !== "teacher") {
    redirect("/dashboard");
  }

  const classes = await getTeacherClasses();
  const lessons = await getAllLessonsAction();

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
                Quản lý Giáo án & Bài giảng
              </h1>
              <p className="text-xs text-ink/70">
                Đăng tải tài liệu, chuyên đề và hướng dẫn học tập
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
              Bài tập
            </Link>
            <Link
              href="/teacher/requests"
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Duyệt học sinh
            </Link>
          </div>
        </header>

        {/* Nội dung quản lý giáo án */}
        <main>
          <TeacherLessonsManager
            classes={classes}
            initialLessons={lessons}
          />
        </main>
      </div>
    </div>
  );
}
