import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/permissions";
import { getTeacherClasses, getPendingJoinRequests } from "@/app/teacher/actions";
import { getAnnouncementsForClassAction } from "@/app/teacher/gradingActions";
import { getStudentsWithNotesAction } from "@/app/teacher/notesActions";
import { getClassSchedulesAction } from "@/app/teacher/scheduleActions";
import { ClassManagement } from "@/components/teacher/ClassManagement";
import { AnnouncementsBoard } from "@/components/announcements/AnnouncementsBoard";
import { TeacherNotesManager } from "@/components/teacher/TeacherNotesManager";
import { ClassScheduleBoard } from "@/components/schedule/ClassScheduleBoard";
import { FeatherIcon, BookOpenIcon, FloralMotif } from "@/components/ui/Icons";

export default async function TeacherDashboardPage() {
  const { user, profile } = await getCurrentUser();

  if (!user || profile?.role !== "teacher") {
    redirect("/dashboard");
  }

  const classes = await getTeacherClasses();
  const pendingRequests = await getPendingJoinRequests();
  const announcements = await getAnnouncementsForClassAction();
  const studentsWithNotes = await getStudentsWithNotesAction();
  const schedules = await getClassSchedulesAction();

  return (
    <div className="min-h-screen bg-bg p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header bàn làm việc */}
        <header className="paper-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
          <FloralMotif className="w-12 h-12 text-pink/20 absolute -top-1 -right-1 pointer-events-none" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-pink/20 text-pink-deep flex items-center justify-center flex-shrink-0">
              <FeatherIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-ink">
                Bàn làm việc — Lớp học văn nhí nhảnh
              </h1>
              <p className="text-xs text-ink/70">
                Quản lý các lớp Ngữ văn, tài liệu bài giảng và chấm bài
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/teacher/grading"
              className="btn-primary text-xs py-1.5 px-3"
            >
              Chấm bài học sinh
            </Link>
            <Link
              href="/teacher/requests"
              className="btn-primary text-xs py-1.5 px-3 relative"
            >
              Duyệt học sinh
              {pendingRequests.length > 0 && (
                <span className="ml-1.5 px-1.5 py-0.2 bg-white text-pink-deep rounded-full text-[10px] font-bold">
                  {pendingRequests.length}
                </span>
              )}
            </Link>
            <form action="/auth/signout" method="POST">
              <button
                type="submit"
                className="btn-secondary text-xs py-1.5 px-3"
              >
                Đăng xuất
              </button>
            </form>
          </div>
        </header>

        {/* Các lối tắt quản lý tài liệu */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/teacher/lessons"
            className="paper-card p-5 hover:border-pink-deep transition flex flex-col justify-between group"
          >
            <div className="w-8 h-8 rounded bg-pink/20 text-pink-deep flex items-center justify-center mb-2">
              <FeatherIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-ink group-hover:text-pink-deep transition">
                Giáo án & Bài giảng
              </h3>
              <p className="text-xs text-ink/70 mt-1">
                Đăng tải tài liệu, chuyên đề và dàn ý cho học sinh
              </p>
            </div>
          </Link>

          <Link
            href="/teacher/assignments"
            className="paper-card p-5 hover:border-pink-deep transition flex flex-col justify-between group"
          >
            <div className="w-8 h-8 rounded bg-pink/20 text-pink-deep flex items-center justify-center mb-2">
              <BookOpenIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-ink group-hover:text-pink-deep transition">
                Bài tập về nhà
              </h3>
              <p className="text-xs text-ink/70 mt-1">
                Giao đề bài, đính kèm tệp và đặt hạn hoàn thành
              </p>
            </div>
          </Link>

          <Link
            href="/teacher/grading"
            className="paper-card p-5 hover:border-pink-deep transition flex flex-col justify-between group"
          >
            <div className="w-8 h-8 rounded bg-accent-sage/20 text-[#2B4B3D] flex items-center justify-center mb-2">
              <span className="font-serif font-bold text-sm">10</span>
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-ink group-hover:text-pink-deep transition">
                Chấm điểm & Nhận xét
              </h3>
              <p className="text-xs text-ink/70 mt-1">
                Chấm bài theo rubric 4 tiêu chí môn Văn
              </p>
            </div>
          </Link>
        </div>

        {/* Thời khóa biểu và Lịch học các lớp */}
        <ClassScheduleBoard
          schedules={schedules}
          isTeacher={true}
          classes={classes}
        />

        {/* Sổ tay theo dõi học sinh (Ghi chú riêng) */}
        <TeacherNotesManager students={studentsWithNotes} />

        {/* Bảng tin thông báo cho học sinh */}
        <AnnouncementsBoard
          initialAnnouncements={announcements}
          classes={classes}
          isTeacher={true}
        />

        {/* Quản lý lớp học và mã vào lớp */}
        <main>
          <ClassManagement
            initialClasses={classes}
            pendingCount={pendingRequests.length}
          />
        </main>
      </div>
    </div>
  );
}
