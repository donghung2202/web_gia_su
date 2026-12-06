import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Chính sách bảo mật | Lớp học văn nhí nhảnh",
  description:
    "Chính sách bảo mật thông tin học sinh tại Lớp học văn nhí nhảnh: dữ liệu thu thập tối thiểu, lưu trữ riêng tư và bảo vệ quyền riêng tư.",
  alternates: {
    canonical: "/chinh-sach-bao-mat",
  },
};

export default function PrivacyPolicyPage() {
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
              Chính sách bảo mật
            </h1>
            <p className="text-xs text-ink/60 mt-1">Cập nhật lần cuối: 06/12/2026</p>
          </div>

          <section className="space-y-4 text-sm text-ink/85 leading-relaxed">
            <div>
              <h2 className="font-serif font-semibold text-base text-ink mb-1">
                1. Dữ liệu chúng tôi thu thập
              </h2>
              <p>
                Website chỉ thu thập thông tin tối thiểu phục vụ việc nhận diện học sinh trong lớp học, bao gồm: họ và tên thật, khối lớp, năm sinh (không bắt buộc), địa chỉ email đăng nhập, cùng nội dung bài làm và tệp đính kèm do học sinh chủ động nộp.
              </p>
            </div>

            <div>
              <h2 className="font-serif font-semibold text-base text-ink mb-1">
                2. Mục đích sử dụng dữ liệu
              </h2>
              <p>
                Thông tin được dùng duy nhất để xác nhận đúng học sinh khi duyệt vào lớp, phân phát tài liệu bài giảng, tiếp nhận bài tập, chấm điểm và gửi nhận xét học tập. Website không chạy quảng cáo và không dùng dữ liệu cho mục đích thương mại.
              </p>
            </div>

            <div>
              <h2 className="font-serif font-semibold text-base text-ink mb-1">
                3. Thời gian lưu trữ
              </h2>
              <p>
                Dữ liệu học tập được lưu trữ trong thời gian học sinh tham gia lớp học. Học sinh hoặc phụ huynh có quyền yêu cầu xem lại, chỉnh sửa hoặc xóa hoàn toàn tài khoản và bài nộp bất cứ lúc nào.
              </p>
            </div>

            <div>
              <h2 className="font-serif font-semibold text-base text-ink mb-1">
                4. Chia sẻ và bảo vệ dữ liệu
              </h2>
              <p>
                Chúng tôi không bán, trao đổi hay chia sẻ thông tin học sinh cho bên thứ ba. Dữ liệu được lưu trữ trên hạ tầng Supabase có phân quyền bảo mật theo từng lớp và từng tài khoản (Row Level Security); các tệp đính kèm được giữ ở chế độ riêng tư (private) và chỉ giáo viên phụ trách (Phạm Thị Ngọc Khánh) cùng chính học sinh đó được truy cập. Học sinh này không thể xem email hay bài làm của học sinh khác.
              </p>
            </div>

            <div>
              <h2 className="font-serif font-semibold text-base text-ink mb-1">
                5. Liên hệ về quyền riêng tư
              </h2>
              <p>
                Mọi yêu cầu chỉnh sửa hoặc xóa dữ liệu, vui lòng gửi về email{" "}
                <a href="mailto:dnh2202@gmail.com" className="text-pink-deep underline underline-offset-4">
                  dnh2202@gmail.com
                </a>{" "}
                hoặc gọi{" "}
                <a href="tel:0948240107" className="text-pink-deep underline underline-offset-4">
                  0948240107
                </a>{" "}
                (Phạm Thị Ngọc Khánh, Hà Nội).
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
