import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://web-gia-su-ptnk.vercel.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/login",
          "/register",
          "/gioi-thieu",
          "/lien-he",
          "/chinh-sach-bao-mat",
          "/dieu-khoan",
        ],
        disallow: [
          "/dashboard",
          "/lessons",
          "/assignments",
          "/teacher/",
          "/pending",
          "/auth/",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
