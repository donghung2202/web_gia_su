import Link from "next/link";
import { BookOpenIcon } from "@/components/ui/Icons";

export default function NotFound() {
  return (
    <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-md paper-card p-6 sm:p-8 text-center space-y-4">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-pink/15 text-pink-deep">
          <BookOpenIcon className="w-6 h-6" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-pink-deep">
          Lỗi 404
        </p>
        <h1 className="font-serif text-2xl font-bold text-ink">
          Không tìm thấy trang này
        </h1>
        <p className="text-sm text-ink/75 leading-relaxed">
          Đường dẫn bạn truy cập không tồn tại hoặc đã được chuyển sang địa chỉ khác.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link href="/login" className="btn-primary text-xs py-2 px-4">
            Về trang chủ
          </Link>
          <Link href="/lien-he" className="btn-secondary text-xs py-2 px-4">
            Liên hệ hỗ trợ
          </Link>
        </div>
      </div>
    </main>
  );
}
