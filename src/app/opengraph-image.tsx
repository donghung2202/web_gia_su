import { ImageResponse } from "next/og";

export const alt = "Lớp học văn nhí nhảnh | Học văn bằng sự thấu hiểu";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#FFF8F6",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px",
          border: "16px solid #E8899B",
          color: "#3B2A2E",
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            fontSize: 26,
            fontWeight: 600,
            color: "#C2566E",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            marginBottom: 20,
            fontFamily: "sans-serif",
          }}
        >
          Không gian học tập Ngữ văn • Hà Nội
        </div>
        <div
          style={{
            fontSize: 68,
            fontWeight: 700,
            lineHeight: 1.15,
            marginBottom: 24,
            color: "#3B2A2E",
          }}
        >
          Lớp học văn nhí nhảnh
        </div>
        <div
          style={{
            fontSize: 32,
            color: "#3B2A2E",
            opacity: 0.8,
            marginBottom: 44,
            fontFamily: "sans-serif",
          }}
        >
          Học văn bằng sự thấu hiểu • Giáo án, bài tập &amp; chấm chữa bài trực tuyến
        </div>
        <div
          style={{
            display: "flex",
            gap: 32,
            fontSize: 24,
            color: "#C2566E",
            fontFamily: "sans-serif",
            borderTop: "2px solid #E8899B",
            paddingTop: 24,
          }}
        >
          <span>Phụ trách: Phạm Thị Ngọc Khánh</span>
          <span>•</span>
          <span>dnh2202@gmail.com</span>
          <span>•</span>
          <span>0948240107</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
