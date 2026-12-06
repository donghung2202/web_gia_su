import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="w-full border-t border-pink/25 bg-white mt-auto">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-4 text-xs text-ink/75">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="font-serif font-semibold text-sm text-ink">
              Lớp học văn nhí nhảnh
            </p>
            <p>
              Phụ trách: Phạm Thị Ngọc Khánh • Hà Nội
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-1">
            <div>
              <span>Email: </span>
              <a
                href="mailto:dnh2202@gmail.com"
                className="text-pink-deep font-medium hover:underline underline-offset-4"
              >
                dnh2202@gmail.com
              </a>
            </div>
            <div>
              <span>Điện thoại / Zalo: </span>
              <a
                href="tel:0948240107"
                className="text-pink-deep font-medium hover:underline underline-offset-4"
              >
                0948240107
              </a>
            </div>
          </div>
        </div>

        <nav
          aria-label="Liên kết thông tin và pháp lý"
          className="pt-3 border-t border-pink/15 flex flex-wrap items-center gap-x-5 gap-y-2"
        >
          <Link href="/gioi-thieu" className="hover:text-pink-deep underline-offset-4 hover:underline">
            Giới thiệu
          </Link>
          <Link href="/lien-he" className="hover:text-pink-deep underline-offset-4 hover:underline">
            Liên hệ
          </Link>
          <Link href="/chinh-sach-bao-mat" className="hover:text-pink-deep underline-offset-4 hover:underline">
            Chính sách bảo mật
          </Link>
          <Link href="/dieu-khoan" className="hover:text-pink-deep underline-offset-4 hover:underline">
            Điều khoản sử dụng
          </Link>
        </nav>
      </div>
    </footer>
  );
}
