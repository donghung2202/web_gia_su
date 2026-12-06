import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Liên hệ | Lớp học văn nhí nhảnh",
  description:
    "Thông tin liên hệ Lớp học văn nhí nhảnh (Phạm Thị Ngọc Khánh, Hà Nội) qua email dnh2202@gmail.com và điện thoại 0948240107.",
  alternates: {
    canonical: "/lien-he",
  },
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 p-4 sm:p-8">
        <article className="max-w-3xl mx-auto paper-card p-6 sm:p-8 space-y-5">
          <div className="border-b border-pink/20 pb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-pink-deep mb-1">
              Liên hệ
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
              Liên hệ Lớp học văn nhí nhảnh
            </h1>
          </div>

          <p className="text-sm text-ink/85 leading-relaxed">
            Học sinh và phụ huynh cần hỗ trợ về mã vào lớp, tài khoản đăng nhập, chỉnh sửa thông tin cá nhân hoặc trao đổi về việc học môn Ngữ văn vui lòng liên hệ trực tiếp qua các kênh dưới đây:
          </p>

          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 bg-white border border-pink/30 rounded space-y-1">
              <h2 className="font-serif font-semibold text-base text-ink">Email</h2>
              <p className="text-xs text-ink/70">Phản hồi câu hỏi học tập và hỗ trợ tài khoản</p>
              <a
                href="mailto:dnh2202@gmail.com"
                className="inline-block pt-1 text-pink-deep font-semibold hover:underline underline-offset-4"
              >
                dnh2202@gmail.com
              </a>
            </div>

            <div className="p-4 bg-white border border-pink/30 rounded space-y-1">
              <h2 className="font-serif font-semibold text-base text-ink">Điện thoại / Zalo</h2>
              <p className="text-xs text-ink/70">Trao đổi trực tiếp với chị Khánh</p>
              <a
                href="tel:0948240107"
                className="inline-block pt-1 text-pink-deep font-semibold hover:underline underline-offset-4"
              >
                0948240107
              </a>
            </div>
          </section>

          <section className="p-4 bg-pink/10 border border-pink/25 rounded text-sm space-y-1">
            <p>
              <strong>Người phụ trách:</strong> Phạm Thị Ngọc Khánh
            </p>
            <p>
              <strong>Địa điểm:</strong> Hà Nội, Việt Nam
            </p>
          </section>

          <div className="pt-2">
            <Link href="/login" className="btn-secondary text-xs py-2 px-4">
              Quay lại trang đăng nhập
            </Link>
          </div>
        </article>
      </main>
    </>
  );
}
