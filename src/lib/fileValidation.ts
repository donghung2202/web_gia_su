export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_EXTENSIONS = ["pdf", "docx", "doc", "jpg", "jpeg", "png", "webp"];

export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "image/jpeg",
  "image/png",
  "image/webp",
];

export function validateUploadFile(file: File | { name: string; size: number; type: string }): {
  isValid: boolean;
  error?: string;
} {
  if (!file) {
    return { isValid: false, error: "Không tìm thấy file để tải lên." };
  }

  // 1. Kiểm tra kích thước
  if (file.size > MAX_FILE_SIZE) {
    const sizeInMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      isValid: false,
      error: `File quá lớn (${sizeInMb} MB). Kích thước tối đa cho phép là 10 MB.`,
    };
  }

  // 2. Kiểm tra đuôi file
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      isValid: false,
      error: `Định dạng .${ext || "không xác định"} không được hỗ trợ. Chỉ chấp nhận các file: pdf, docx, doc, jpg, jpeg, png, webp.`,
    };
  }

  // 3. Kiểm tra MIME type nếu có
  if (file.type && !ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: `Loại tệp tin (${file.type}) không hợp lệ.`,
    };
  }

  return { isValid: true };
}
