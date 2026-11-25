/**
 * Chuẩn hóa họ và tên theo quy định tại mục 5 SPEC:
 * - Trim khoảng trắng hai đầu
 * - Gộp các khoảng trắng liên tiếp thành 1 khoảng trắng đơn
 * - Viết hoa chữ cái đầu mỗi từ, giữ nguyên dấu tiếng Việt
 * - Kiểm tra tính hợp lệ: từ chối chuỗi chứa số hoặc ký tự đặc biệt bất thường
 */

// Regex kiểm tra tên tiếng Việt hợp lệ (chỉ gồm chữ cái Latin + dấu tiếng Việt + khoảng trắng)
const VIETNAMESE_NAME_REGEX = new RegExp(
  "^[a-zA-ZàáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđĐ\\s]+$",
  "u"
);

export function validateAndNormalizeName(rawName: string): {
  isValid: boolean;
  normalizedName: string;
  error?: string;
} {
  if (!rawName || typeof rawName !== "string") {
    return {
      isValid: false,
      normalizedName: "",
      error: "Họ và tên không được để trống.",
    };
  }

  const trimmed = rawName.trim();
  if (trimmed.length < 2) {
    return {
      isValid: false,
      normalizedName: "",
      error: "Họ và tên phải có ít nhất 2 ký tự.",
    };
  }

  if (trimmed.length > 70) {
    return {
      isValid: false,
      normalizedName: "",
      error: "Họ và tên không được vượt quá 70 ký tự.",
    };
  }

  if (!VIETNAMESE_NAME_REGEX.test(trimmed)) {
    return {
      isValid: false,
      normalizedName: "",
      error: "Họ và tên không được chứa số hoặc ký tự đặc biệt.",
    };
  }

  // Gộp khoảng trắng và viết hoa chữ cái đầu mỗi từ
  const words = trimmed.split(/\s+/);
  if (words.length < 2) {
    return {
      isValid: false,
      normalizedName: "",
      error: "Vui lòng nhập đầy đủ cả họ và tên (ít nhất 2 từ).",
    };
  }

  const normalizedName = words
    .map((word) => {
      const lower = word.toLocaleLowerCase("vi-VN");
      return lower.charAt(0).toLocaleUpperCase("vi-VN") + lower.slice(1);
    })
    .join(" ");

  return {
    isValid: true,
    normalizedName,
  };
}
