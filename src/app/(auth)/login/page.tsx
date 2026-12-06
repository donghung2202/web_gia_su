"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { BookOpenIcon, GoogleIcon, FloralMotif } from "@/components/ui/Icons";
import { SiteHeader } from "@/components/layout/SiteHeader";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMessage(
          error.message === "Invalid login credentials"
            ? "Email hoặc mật khẩu không chính xác. Vui lòng thử lại."
            : error.message
        );
        setLoading(false);
        return;
      }

      if (data.user) {
        // Kiểm tra vai trò và trạng thái
        const { data: profile } = await supabase
          .from("profiles")
          .select("role, status")
          .eq("id", data.user.id)
          .single();

        if (profile?.status !== "approved") {
          router.push("/pending");
        } else if (profile?.role === "teacher") {
          router.push("/teacher/dashboard");
        } else {
          router.push("/dashboard");
        }
        router.refresh();
      }
    } catch (err: any) {
      setErrorMessage("Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.");
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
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
        {/* Họa tiết góc trang giấy */}
        <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-pink/40 pointer-events-none" />
        <FloralMotif className="w-8 h-8 text-pink/40 absolute top-2 right-2 pointer-events-none" />

        <div className="mb-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-pink/15 text-pink-deep mb-3">
            <BookOpenIcon className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
            Lớp học văn nhí nhảnh
          </h1>
          <p className="text-sm text-ink/75 mt-1">
            Đăng nhập vào không gian học tập và trao đổi bài viết của chị và em
          </p>
        </div>

        {errorMessage && (
          <div className="mb-5 p-3 rounded bg-pink/15 border border-pink text-[#91263E] text-sm">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium uppercase tracking-wider text-ink/80 mb-1"
            >
              Địa chỉ Email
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
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="password"
                className="block text-xs font-medium uppercase tracking-wider text-ink/80"
              >
                Mật khẩu
              </label>
            </div>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu của bạn"
              className="input-field"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary text-sm py-2.5 mt-2"
          >
            {loading ? "Đang xác thực..." : "Đăng nhập với Email"}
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
          onClick={handleGoogleLogin}
          disabled={oauthLoading}
          className="w-full btn-secondary text-sm py-2.5 flex items-center justify-center gap-2"
        >
          <GoogleIcon className="w-4 h-4" />
          <span>{oauthLoading ? "Đang kết nối..." : "Đăng nhập với Google"}</span>
        </button>

        <div className="mt-8 pt-4 border-t border-pink/15 text-center text-xs text-ink/75">
          <span>Chưa có tài khoản lớp học? </span>
          <Link
            href="/register"
            className="text-pink-deep font-semibold underline underline-offset-4 hover:opacity-80"
          >
            Đăng ký tài khoản mới
          </Link>
        </div>
      </div>
      </main>
    </>
  );
}
