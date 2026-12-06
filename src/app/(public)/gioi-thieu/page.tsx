import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Giới thiệu | Lớp học văn nhí nhảnh",
  description:
    "Giới thiệu Lớp học văn nhí nhảnh do Phạm Thị Ngọc Khánh phụ trách tại Hà Nội — không gian học tập môn Ngữ văn thân thiện và trực tuyến.",
  alternates: {
    canonical: "/gioi-thieu",
  },
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 p-4 sm:p-8">
        <article className="max-w-3xl mx-auto paper-card p-6 sm:p-8 space-y-5">
          <div className="border-b border-pink/20 pb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-pink-deep mb-1">
              Giới thiệu
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
              Về Lớp học văn nhí nhảnh
            </h1>
          </div>

          <section className="space-y-3 text-sm text-ink/85 leading-relaxed">
            <p>
              <strong>Lớp học văn nhí nhảnh</strong> là không gian học tập và trao đổi bài vở môn Ngữ văn dành cho học sinh phổ thông, do <strong>Phạm Thị Ngọc Khánh</strong> trực tiếp giảng dạy và phụ trách tại <strong>Hà Nội</strong>.
            </p>
            <p>
              Website được xây dựng với mục đích hỗ trợ học sinh nhận giáo án, tài liệu chuyên đề, nộp bài viết và nhận nhận xét chi tiết theo từng tiêu chí đọc hiểu — nghị luận văn học — nghị luận xã hội.
            </p>
          </section>

          <section className="p-4 bg-pink/10 border border-pink/25 rounded space-y-2 text-sm">
            <h2 className="font-serif font-semibold text-base text-ink">
              Thông tin đơn vị phụ trách
            </h2>
            <ul className="space-y-1 text-ink/85">
              <li>
                <strong>Tên lớp:</strong> Lớp học văn nhí nhảnh
              </li>
              <li>
                <strong>Người phụ trách:</strong> Phạm Thị Ngọc Khánh
              </li>
              <li>
                <strong>Địa điểm:</strong> Hà Nội, Việt Nam
              </li>
              <li>
                <strong>Tính chất:</strong> Không gian học tập hỗ trợ học sinh, phi thương mại, không quảng cáo.
              </li>
              <li>
                <strong>Email liên hệ:</strong>{" "}
                <a href="mailto:dnh2202@gmail.com" className="text-pink-deep underline underline-offset-4">
                  dnh2202@gmail.com
                </a>
              </li>
              <li>
                <strong>Điện thoại / Zalo:</strong>{" "}
                <a href="tel:0948240107" className="text-pink-deep underline underline-offset-4">
                  0948240107
                </a>
              </li>
            </ul>
          </section>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link href="/lien-he" className="btn-primary text-xs py-2 px-4">
              Trang liên hệ
            </Link>
            <Link href="/login" className="btn-secondary text-xs py-2 px-4">
              Đăng nhập lớp học
            </Link>
          </div>
        </article>
      </main>
    </>
  );
}
