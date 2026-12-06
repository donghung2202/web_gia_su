import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/layout/SiteFooter";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://web-gia-su-ptnk.vercel.app";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Lớp học văn nhí nhảnh | Học văn bằng sự thấu hiểu",
  description:
    "Trang học tập và trao đổi bài vở môn Ngữ văn — Lớp học văn nhí nhảnh do Phạm Thị Ngọc Khánh phụ trách tại Hà Nội.",
  alternates: {
    canonical: "./",
  },
  openGraph: {
    title: "Lớp học văn nhí nhảnh | Học văn bằng sự thấu hiểu",
    description:
      "Không gian học tập, nhận tài liệu và chấm chữa bài môn Ngữ văn tại Hà Nội.",
    url: siteUrl,
    siteName: "Lớp học văn nhí nhảnh",
    locale: "vi_VN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Lớp học văn nhí nhảnh | Học văn bằng sự thấu hiểu",
    description:
      "Không gian học tập, nhận tài liệu và chấm chữa bài môn Ngữ văn tại Hà Nội.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      name: "Lớp học văn nhí nhảnh",
      url: siteUrl,
      email: "dnh2202@gmail.com",
      telephone: "+84948240107",
      founder: {
        "@type": "Person",
        name: "Phạm Thị Ngọc Khánh",
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Hà Nội",
        addressCountry: "VN",
      },
      description:
        "Lớp học Ngữ văn trực tuyến và hỗ trợ học tập phi thương mại dành cho học sinh phổ thông.",
    },
    {
      "@type": "WebSite",
      name: "Lớp học văn nhí nhảnh",
      url: siteUrl,
      inLanguage: "vi",
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600;700&family=Lora:ital,wght@0,400..700;1,400..700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-bg text-ink min-h-screen flex flex-col font-sans">
        <div className="flex-1 flex flex-col">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
