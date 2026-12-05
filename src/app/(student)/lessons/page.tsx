import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import { BookOpenIcon, FloralMotif } from "@/components/ui/Icons";
import { StudentLessonsList } from "@/components/student/StudentLessonsList";

export default async function StudentLessonsPage() {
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

  // Học sinh truy vấn giáo án qua RLS (chỉ thấy các bài học của lớp mình đã tham gia)
  const { data: rawLessons } = await supabase
    .from("lessons")
    .select(`
      id,
      class_id,
      title,
      topic,
      content,
      file_path,
      file_name,
      file_size,
      created_by,
      created_at,
      updated_at,
      classes ( name )
    `)
    .order("created_at", { ascending: false });

  const lessons = (rawLessons || []).map((l: any) => ({
    ...l,
    class_name: l.classes?.name,
  }));

  return (
    <div className="min-h-screen bg-bg p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header điều hướng */}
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
                Thư viện Giáo án & Bài giảng
              </h1>
              <p className="text-xs text-ink/70">
                Tài liệu học tập và chuyên đề được chị đăng tải cho lớp của em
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
              href="/assignments"
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Bài tập
            </Link>
          </div>
        </header>

        {/* Danh sách bài giảng kèm bộ lọc chuyên đề */}
        <main>
          <StudentLessonsList initialLessons={lessons} />
        </main>
      </div>
    </div>
  );
}
