import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/permissions";
import { getPendingJoinRequests } from "@/app/teacher/actions";
import { RequestsList } from "@/components/teacher/RequestsList";
import { FeatherIcon } from "@/components/ui/Icons";

export default async function TeacherRequestsPage() {
  const { user, profile } = await getCurrentUser();

  if (!user || profile?.role !== "teacher") {
    redirect("/dashboard");
  }

  const requests = await getPendingJoinRequests();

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
                Danh sách chờ duyệt học sinh
              </h1>
              <p className="text-xs text-ink/70">
                Phê duyệt thành viên, chuẩn hóa họ tên và cấp quyền vào lớp
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/teacher/dashboard"
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Về bàn làm việc
            </Link>
            <form action="/auth/signout" method="POST">
              <button
                type="submit"
                className="text-xs text-pink-deep hover:underline py-1.5 px-2"
              >
                Đăng xuất
              </button>
            </form>
          </div>
        </header>

        {/* Nội dung danh sách yêu cầu */}
        <main>
          <RequestsList initialRequests={requests} />
        </main>
      </div>
    </div>
  );
}
