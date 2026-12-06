"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { validateAndNormalizeName } from "@/lib/normalizeName";
import { BookOpenIcon, GoogleIcon, FloralMotif } from "@/components/ui/Icons";
import { SiteHeader } from "@/components/layout/SiteHeader";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthYear, setBirthYear] = useState<string>("");
  const [schoolGrade, setSchoolGrade] = useState<string>("10");

  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    // 1. Kiểm tra và chuẩn hóa họ và tên theo mục 5 SPEC
    const nameCheck = validateAndNormalizeName(fullName);
    if (!nameCheck.isValid) {
      setErrorMessage(nameCheck.error || "Họ và tên không hợp lệ.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Mật khẩu phải có độ dài từ 6 ký tự trở lên.");
      return;
    }

    setLoading(true);

    try {
      // 2. Đăng ký tài khoản trong Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: nameCheck.normalizedName,
          },
        },
      });

      if (error) {
        setErrorMessage(
          error.message.includes("already registered")
            ? "Email này đã được đăng ký. Bạn có thể đăng nhập ngay."
            : error.message
        );
        setLoading(false);
        return;
      }

      if (data.user) {
        // Cập nhật thông tin bổ sung vào profile đã được trigger tự động tạo
        await supabase
          .from("profiles")
          .update({
            full_name: nameCheck.normalizedName,
            birth_year: birthYear ? parseInt(birthYear, 10) : null,
            school_grade: schoolGrade,
          })
          .eq("id", data.user.id);

        router.push("/pending");
        router.refresh();
      }
    } catch {
      setErrorMessage("Đã xảy ra lỗi trong quá trình đăng ký. Vui lòng thử lại.");
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setErrorMessage("");
    setOauthLoading(true);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        setErrorMessage(error.message);
        setOauthLoading(false);
      }
    } catch {
      setErrorMessage("Không thể kết nối đến máy chủ Google.");
      setOauthLoading(false);
    }
  };

  return (
    <>
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md paper-card p-6 sm:p-8 relative">
        <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-pink/40 pointer-events-none" />
        <FloralMotif className="w-8 h-8 text-pink/40 absolute top-2 right-2 pointer-events-none" />

        <div className="mb-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-pink/15 text-pink-deep mb-3">
            <BookOpenIcon className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
            Đăng ký học sinh mới
          </h1>
          <p className="text-sm text-ink/75 mt-1">
            Điền thông tin thật để giáo viên nhận diện và duyệt vào lớp
          </p>
        </div>

        {errorMessage && (
          <div className="mb-5 p-3 rounded bg-pink/15 border border-pink text-[#91263E] text-sm">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label
              htmlFor="fullName"
              className="block text-xs font-medium uppercase tracking-wider text-ink/80 mb-1"
            >
              Họ và tên thật (có dấu) <span className="text-pink-deep">*</span>
            </label>
            <input
              id="fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Văn An"
              className="input-field"
            />
            <span className="text-[11px] text-ink/60 mt-1 block">
              Tên sẽ được chuẩn hóa viết hoa và khóa sau khi giáo viên duyệt.
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="schoolGrade"
                className="block text-xs font-medium uppercase tracking-wider text-ink/80 mb-1"
              >
                Khối lớp
              </label>
              <select
                id="schoolGrade"
                value={schoolGrade}
                onChange={(e) => setSchoolGrade(e.target.value)}
                className="input-field"
              >
                <option value="6">Lớp 6</option>
                <option value="7">Lớp 7</option>
                <option value="8">Lớp 8</option>
                <option value="9">Lớp 9</option>
                <option value="10">Lớp 10</option>
                <option value="11">Lớp 11</option>
                <option value="12">Lớp 12</option>
                <option value="khac">Khác</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="birthYear"
                className="block text-xs font-medium uppercase tracking-wider text-ink/80 mb-1"
              >
                Năm sinh
              </label>
              <input
                id="birthYear"
                type="number"
                min="1990"
                max="2020"
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                placeholder="Ví dụ: 2008"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium uppercase tracking-wider text-ink/80 mb-1"
            >
              Địa chỉ Email <span className="text-pink-deep">*</span>
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hocsinh@example.com"
              className="input-field"
              autoComplete="email"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-medium uppercase tracking-wider text-ink/80 mb-1"
            >
              Mật khẩu <span className="text-pink-deep">*</span>
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              className="input-field"
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary text-sm py-2.5 mt-2"
          >
            {loading ? "Đang tạo hồ sơ..." : "Đăng ký tài khoản"}
          </button>
        </form>

        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-pink/20" />
          </div>
          <span className="relative bg-white px-3 text-xs uppercase tracking-wider text-ink/60">
            hoặc
          </span>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignUp}
          disabled={oauthLoading}
          className="w-full btn-secondary text-sm py-2.5 flex items-center justify-center gap-2"
        >
          <GoogleIcon className="w-4 h-4" />
          <span>{oauthLoading ? "Đang kết nối..." : "Đăng ký nhanh với Google"}</span>
        </button>

        <div className="mt-8 pt-4 border-t border-pink/15 text-center text-xs text-ink/75">
          <span>Đã có tài khoản? </span>
          <Link
            href="/login"
            className="text-pink-deep font-semibold underline underline-offset-4 hover:opacity-80"
          >
            Đăng nhập ngay
          </Link>
        </div>
      </div>
      </main>
    </>
  );
}
