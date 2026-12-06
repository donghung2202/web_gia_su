import Link from "next/link";
import { BookOpenIcon } from "@/components/ui/Icons";

export function SiteHeader() {
  return (
    <header className="w-full border-b border-pink/25 bg-white/95">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 font-serif font-semibold text-ink hover:text-pink-deep transition"
        >
          <span className="w-7 h-7 rounded-full bg-pink/15 text-pink-deep inline-flex items-center justify-center">
            <BookOpenIcon className="w-4 h-4" />
          </span>
          <span className="text-sm sm:text-base">Lớp học văn nhí nhảnh</span>
        </Link>

        <nav aria-label="Điều hướng chính" className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
          <Link href="/gioi-thieu" className="text-ink/80 hover:text-pink-deep transition">
            Giới thiệu
          </Link>
          <Link href="/lien-he" className="text-ink/80 hover:text-pink-deep transition">
            Liên hệ
          </Link>
          <Link href="/login" className="text-pink-deep font-medium hover:underline underline-offset-4">
            Đăng nhập
          </Link>
        </nav>
      </div>
    </header>
  );
}
