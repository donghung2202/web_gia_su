import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng | Lớp học văn nhí nhảnh",
  description:
    "Điều khoản sử dụng website Lớp học văn nhí nhảnh: quyền và nghĩa vụ của học sinh và người phụ trách, nguyên tắc phi thương mại và giải quyết khiếu nại.",
  alternates: {
    canonical: "/dieu-khoan",
  },
};

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 p-4 sm:p-8">
        <article className="max-w-3xl mx-auto paper-card p-6 sm:p-8 space-y-5">
          <div className="border-b border-pink/20 pb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-pink-deep mb-1">
              Pháp lý
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
              Điều khoản sử dụng
            </h1>
            <p className="text-xs text-ink/60 mt-1">Cập nhật lần cuối: 06/12/2026</p>
          </div>

          <section className="space-y-4 text-sm text-ink/85 leading-relaxed">
            <div>
              <h2 className="font-serif font-semibold text-base text-ink mb-1">
                1. Quyền và nghĩa vụ của học sinh
              </h2>
              <p>
                Học sinh đăng ký tài khoản cần cung cấp họ tên thật có dấu để giáo viên đối chiếu khi duyệt vào lớp; giữ bí mật mật khẩu và mã vào lớp được cấp; sử dụng nền tảng đúng mục đích học tập và không tải lên tệp tin độc hại hoặc nội dung không phù hợp.
              </p>
            </div>

            <div>
              <h2 className="font-serif font-semibold text-base text-ink mb-1">
                2. Quyền và nghĩa vụ của người phụ trách lớp
              </h2>
              <p>
                Người phụ trách (Phạm Thị Ngọc Khánh) có trách nhiệm quản lý danh sách lớp, cung cấp tài liệu học tập, chấm và nhận xét bài viết của học sinh, bảo mật thông tin học sinh và có quyền từ chối hoặc gỡ bỏ tài khoản vi phạm quy định lớp học.
              </p>
            </div>

            <div>
              <h2 className="font-serif font-semibold text-base text-ink mb-1">
                3. Phí sử dụng và chính sách hoàn tiền
              </h2>
              <p>
                Website Lớp học văn nhí nhảnh là công cụ hỗ trợ học tập phi thương mại, miễn phí truy cập cho học sinh trong lớp. Hệ thống không bán gói dịch vụ trực tuyến, không thu thanh toán qua web nên không phát sinh giao dịch tài chính hay hoàn tiền trên website.
              </p>
            </div>

            <div>
              <h2 className="font-serif font-semibold text-base text-ink mb-1">
                4. Giải quyết thắc mắc và khiếu nại
              </h2>
              <p>
                Mọi góp ý, thắc mắc về điểm số, tài khoản hoặc khiếu nại liên quan đến việc sử dụng website xin vui lòng liên hệ trực tiếp qua email{" "}
                <a href="mailto:dnh2202@gmail.com" className="text-pink-deep underline underline-offset-4">
                  dnh2202@gmail.com
                </a>{" "}
                hoặc số điện thoại{" "}
                <a href="tel:0948240107" className="text-pink-deep underline underline-offset-4">
                  0948240107
                </a>{" "}
                (Hà Nội) để được tiếp nhận và xử lý kịp thời.
              </p>
            </div>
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
