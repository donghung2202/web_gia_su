import { getCurrentUser } from "@/lib/permissions";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { BookOpenIcon, FeatherIcon, FloralMotif } from "@/components/ui/Icons";
import { AnnouncementsBoard } from "@/components/announcements/AnnouncementsBoard";
import { ScoreProgressChart } from "@/components/student/ScoreProgressChart";
import { ClassScheduleBoard } from "@/components/schedule/ClassScheduleBoard";
import { getStudentScoreProgressAction, getStudentSchedulesAction } from "@/app/student/progressActions";

export default async function StudentDashboardPage() {
  const { user, profile } = await getCurrentUser();

  if (!user || profile?.status !== "approved") {
    redirect("/pending");
  }

  const supabase = await createClient();

  // 1. Lấy các lớp mà học sinh đã được duyệt tham gia chính thức
  const { data: myClasses } = await supabase
    .from("classes")
    .select("id, name, description, created_at");

  // 2. Lấy thông báo lớp học (tự động lọc qua RLS)
  const { data: rawAnnouncements } = await supabase
    .from("announcements")
    .select(`
      *,
      classes ( name )
    `)
    .order("created_at", { ascending: false });

  const announcements = (rawAnnouncements || []).map((item: any) => ({
    ...item,
    class_name: item.classes?.name,
  }));

  // 3. Lấy tiến độ điểm số và thời khóa biểu
  const scorePoints = await getStudentScoreProgressAction();
  const schedules = await getStudentSchedulesAction();

  const classNamesText =
    myClasses && myClasses.length > 0
      ? myClasses.map((c) => c.name).join(", ")
      : "";
  const classHeaderLabel = classNamesText
    ? `Lớp học văn nhí nhảnh - ${classNamesText}`
    : "Lớp học văn nhí nhảnh";

  return (
    <div className="min-h-screen bg-bg p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header thông tin cá nhân */}
        <header className="paper-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
          <FloralMotif className="w-12 h-12 text-pink/20 absolute -top-1 -right-1 pointer-events-none" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-pink/20 text-pink-deep flex items-center justify-center">
              <BookOpenIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-pink-deep tracking-wide">
                {classHeaderLabel}
              </p>
              <h1 className="font-serif text-2xl font-bold text-ink">
                Góc học tập của {profile.full_name}
              </h1>
              <p className="text-xs text-ink/70">
                Khối {profile.school_grade || "học"} • Đã được chị duyệt chính thức
              </p>
            </div>
          </div>
          <form action="/auth/signout" method="POST">
            <button
              type="submit"
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Đăng xuất
            </button>
          </form>
        </header>

        {/* Khối lối tắt học tập */}
        <div className="grid grid-cols-2 gap-4">
          <Link
            href="/lessons"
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
                Xem chuyên đề và tải tài liệu học tập
              </p>
            </div>
          </Link>

          <Link
            href="/assignments"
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
                Xem đề bài, nộp bài viết và xem điểm số
              </p>
            </div>
          </Link>
        </div>

        {/* Biểu đồ tiến độ điểm số qua các bài tập */}
        <ScoreProgressChart points={scorePoints} />

        {/* Bảng thời khóa biểu học tập */}
        <ClassScheduleBoard schedules={schedules} isTeacher={false} />

        {/* Bảng tin thông báo từ chị */}
        <AnnouncementsBoard
          initialAnnouncements={announcements}
          isTeacher={false}
        />

        {/* Danh sách lớp học */}
        <section className="paper-card p-6 space-y-4">
          <h2 className="font-serif text-lg font-semibold text-pink-deep">
            Lớp học của em ({myClasses?.length || 0})
          </h2>

          {!myClasses || myClasses.length === 0 ? (
            <p className="text-xs text-ink/70">
              Em chưa có lớp học chính thức nào. Nếu cần tham gia thêm lớp, hãy liên hệ với chị nhé!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {myClasses.map((cls) => (
                <div
                  key={cls.id}
                  className="p-4 bg-white border border-pink/30 rounded space-y-2"
                >
                  <h3 className="font-serif font-semibold text-base text-ink">
                    {cls.name}
                  </h3>
                  {cls.description && (
                    <p className="text-xs text-ink/75">{cls.description}</p>
                  )}
                  <span className="inline-block text-[11px] text-[#244234] bg-accent-sage/20 border border-accent-sage/40 px-2 py-0.5 rounded font-medium">
                    Thành viên chính thức
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
