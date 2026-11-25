"use client";

import { useState } from "react";
import { getSignedFileUrlAction } from "@/lib/storage";

interface FileDownloadButtonProps {
  filePath: string;
  fileName?: string | null;
  fileSize?: number | null;
  className?: string;
  bucketName?: "class_materials" | "class_submissions";
}

export function FileDownloadButton({
  filePath,
  fileName,
  fileSize,
  className = "",
  bucketName = "class_materials",
}: FileDownloadButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await getSignedFileUrlAction(filePath, bucketName);
      if (res.success && res.signedUrl) {
        // Mở file bằng signed URL có thời hạn trong tab mới
        window.open(res.signedUrl, "_blank", "noopener,noreferrer");
      } else {
        setError(res.error || "Không thể tải tài liệu.");
      }
    } catch {
      setError("Đã xảy ra lỗi khi tạo liên kết tải file.");
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes?: number | null) => {
    if (!bytes) return "";
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(0)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const displayName = fileName || filePath.split("/").pop() || "Tài liệu đính kèm";

  return (
    <div className={`inline-flex flex-col items-start ${className}`}>
      <button
        type="button"
        onClick={handleDownload}
        disabled={loading}
        className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-2 border-pink/50 text-pink-deep hover:bg-pink/10"
      >
        <svg
          className="w-4 h-4 flex-shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m0 0l-4.5-4.5M12 19.5l4.5-4.5M4.5 19.5h15" />
        </svg>
        <span className="truncate max-w-[200px] sm:max-w-xs">{displayName}</span>
        {fileSize ? (
          <span className="text-[10px] text-ink/60">({formatSize(fileSize)})</span>
        ) : null}
        {loading && <span className="text-[10px] animate-pulse">Đang mở...</span>}
      </button>

      {error && <span className="text-[11px] text-red-600 mt-1">{error}</span>}
    </div>
  );
}
