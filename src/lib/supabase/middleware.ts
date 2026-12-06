import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    // Nếu chưa cấu hình env, cho qua để không bị crash toàn bộ server
    return supabaseResponse;
  }

  const pathname = request.nextUrl.pathname;

  // Danh sách các đường dẫn công khai (không bắt buộc đăng nhập)
  const isAuthPage =
    pathname.startsWith("/login") || pathname.startsWith("/register");
  const isAuthCallback = pathname.startsWith("/auth/callback");
  const isPendingPage = pathname.startsWith("/pending");
  const isSignOut = pathname.startsWith("/auth/signout");
  const isPublicInfoPage =
    pathname.startsWith("/gioi-thieu") ||
    pathname.startsWith("/chinh-sach-bao-mat") ||
    pathname.startsWith("/dieu-khoan") ||
    pathname.startsWith("/lien-he");

  // Các đường dẫn yêu cầu đăng nhập
  const isProtectedRoute =
    pathname === "/" ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/lessons") ||
    pathname.startsWith("/assignments") ||
    pathname.startsWith("/teacher") ||
    isPendingPage ||
    isSignOut;

  // Tối ưu tốc độ phản hồi: nếu chưa có cookie phiên Supabase,
  // bỏ qua bước gọi mạng supabase.auth.getUser() để trả kết quả ngay tại Edge.
  const hasAuthCookie = request.cookies
    .getAll()
    .some(
      (cookie) =>
        cookie.name.startsWith("sb-") && cookie.name.includes("auth-token")
    );

  if (!hasAuthCookie) {
    if (isProtectedRoute) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 1. Chưa đăng nhập (hoặc cookie hết hạn/không hợp lệ)
  if (!user) {
    if (isProtectedRoute) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  // Cho phép xem các trang thông tin công khai ngay cả khi đã đăng nhập
  if (isPublicInfoPage) {
    return supabaseResponse;
  }

  // 2. Đã đăng nhập -> Lấy thông tin role và status từ DB
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .single();

  const role = profile?.role ?? "student";
  const status = profile?.status ?? "pending";

  // 3. Nếu đang vào trang đăng nhập / đăng ký nhưng đã login
  if (isAuthPage) {
    const url = request.nextUrl.clone();
    if (status !== "approved") {
      url.pathname = "/pending";
    } else if (role === "teacher") {
      url.pathname = "/teacher/dashboard";
    } else {
      url.pathname = "/dashboard";
    }
    return NextResponse.redirect(url);
  }

  // 4. Trạng thái 'pending' hoặc 'rejected' chỉ được vào trang /pending và /auth/signout
  if (status !== "approved") {
    if (!isPendingPage && !isSignOut && !isAuthCallback) {
      const url = request.nextUrl.clone();
      url.pathname = "/pending";
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  // 5. Đã duyệt (status = 'approved'): Không cần ở trang /pending nữa
  if (isPendingPage) {
    const url = request.nextUrl.clone();
    url.pathname = role === "teacher" ? "/teacher/dashboard" : "/dashboard";
    return NextResponse.redirect(url);
  }

  // 6. Kiểm tra phân quyền truy cập giáo viên (/teacher/*)
  if (pathname.startsWith("/teacher") && role !== "teacher") {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
