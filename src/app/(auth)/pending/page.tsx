"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { validateAndNormalizeName } from "@/lib/normalizeName";
import { Profile } from "@/lib/types";
import { FeatherIcon, BookOpenIcon } from "@/components/ui/Icons";
import { joinClassByCodeAction, getMyPendingClassesAction } from "@/app/student/actions";

interface MyClassStatus {
  member_id: string;
  class_id: string;
  class_name: string;
  status: string;
  joined_at: string;
}

export default function PendingPage() {
  const router = useRouter();
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [fullName, setFullName] = useState("");
  const [schoolGrade, setSchoolGrade] = useState("10");
  const [birthYear, setBirthYear] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Tham gia lớp học bằng mã
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [classStatusList, setClassStatusList] = useState<MyClassStatus[]>([]);

  const loadData = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (data) {
      if (data.status === "approved") {
        router.push(data.role === "teacher" ? "/teacher/dashboard" : "/dashboard");
        return;
      }

      setProfile(data as Profile);
      setFullName(data.full_name || "");
      if (data.school_grade) setSchoolGrade(data.school_grade);
      if (data.birth_year) setBirthYear(data.birth_year.toString());
    }

    // Tải danh sách lớp đang chờ duyệt
    const classes = await getMyPendingClassesAction();
    setClassStatusList(classes);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [router, supabase]);

  const handleUpdateInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (profile?.name_locked) {
      setMessage({
        type: "error",
        text: "Họ và tên của bạn đã được khóa sau khi duyệt, không thể thay đổi.",
      });
      return;
    }

    const check = validateAndNormalizeName(fullName);
    if (!check.isValid) {
      setMessage({
        type: "error",
        text: check.error || "Họ và tên không hợp lệ.",
      });
      return;
    }

    setUpdating(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: check.normalizedName,
          school_grade: schoolGrade,
          birth_year: birthYear ? parseInt(birthYear, 10) : null,
          status: "pending",
        })
        .eq("id", profile?.id);

      if (error) {
        setMessage({ type: "error", text: error.message });
      } else {
        setFullName(check.normalizedName);
        setMessage({
          type: "success",
          text: "Đã cập nhật thông tin thành công. Chị sẽ xem xét lại hồ sơ của em.",
        });
        if (profile) {
          setProfile({ ...profile, full_name: check.normalizedName, status: "pending" });
        }
      }
    } catch {
      setMessage({
        type: "error",
        text: "Đã có lỗi xảy ra khi lưu thông tin. Vui lòng thử lại sau.",
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!joinCode.trim()) {
      setMessage({ type: "error", text: "Vui lòng nhập mã lớp học do chị cung cấp." });
      return;
    }

    setJoining(true);
    try {
      const res = await joinClassByCodeAction(joinCode);
      if (res.success) {
        setMessage({ type: "success", text: res.message });
        setJoinCode("");
        await loadData();
      } else {
        setMessage({ type: "error", text: res.message });
      }
    } catch {
      setMessage({ type: "error", text: "Không thể kết nối đến máy chủ." });
    } finally {
      setJoining(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <p className="text-sm text-ink/70">Đang tải thông tin hồ sơ...</p>
      </main>
    );
  }

  const isRejected = profile?.status === "rejected";
  const hasReviewNote = Boolean(profile?.review_note);

  return (
    <main className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg paper-card p-6 sm:p-8 relative space-y-6">
        <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-pink/40 pointer-events-none" />

        {/* Tiêu đề */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-pink/20 text-pink-deep flex items-center justify-center flex-shrink-0">
            <FeatherIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-semibold text-ink">
              Trang chờ duyệt vào lớp
            </h1>
            <p className="text-xs text-ink/70">Lớp Văn Chị Khánh</p>
          </div>
        </div>

        {/* Thông báo trạng thái duyệt */}
        <div
          className={`p-4 rounded border ${
            isRejected
              ? "bg-red-50/70 border-red-200 text-red-900"
              : hasReviewNote
              ? "bg-amber-50/70 border-amber-200 text-amber-900"
              : "bg-pink/10 border-pink/30 text-ink"
          }`}
        >
          <div className="font-medium text-sm mb-1">
            {isRejected
              ? "Hồ sơ của em đã bị từ chối"
              : hasReviewNote
              ? "Cô yêu cầu em chỉnh sửa lại thông tin"
              : "Hồ sơ đang chờ chị duyệt vào lớp"}
          </div>
          <p className="text-xs leading-relaxed opacity-90">
            {isRejected
              ? "Yêu cầu vào lớp chưa được chấp thuận. Em vui lòng liên hệ trực tiếp với chị Khánh nếu có sự nhầm lẫn."
              : hasReviewNote
              ? `Lời nhắn từ chị: "${profile?.review_note}"`
              : "Sau khi em nhập mã lớp, chị sẽ đối chiếu họ tên thật và duyệt em vào lớp để bắt đầu học nhé!"}
          </p>
        </div>

        {message && (
          <div
            className={`p-3 rounded text-sm ${
              message.type === "success"
                ? "bg-accent-sage/15 border border-accent-sage/40 text-[#244234]"
                : "bg-pink/15 border border-pink text-[#91263E]"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Khối nhập mã lớp học */}
        <div className="pt-2 border-t border-pink/20">
          <div className="text-xs font-semibold uppercase tracking-wider text-ink/80 mb-2 flex items-center gap-1.5">
            <BookOpenIcon className="w-4 h-4 text-pink-deep" />
            <span>Mã vào lớp học (Join Code)</span>
          </div>

          <form onSubmit={handleJoinClass} className="flex gap-2">
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Ví dụ: VAN10A"
              className="input-field uppercase tracking-wider text-sm flex-1"
            />
            <button
              type="submit"
              disabled={joining}
              className="btn-primary text-xs py-2 px-4 whitespace-nowrap"
            >
              {joining ? "Đang gửi..." : "Xin vào lớp"}
            </button>
          </form>

          {/* Danh sách các lớp đã xin tham gia */}
          {classStatusList.length > 0 && (
            <div className="mt-3 space-y-2">
              <span className="text-[11px] text-ink/70 font-medium block">
                Yêu cầu tham gia lớp của em:
              </span>
              {classStatusList.map((c) => (
                <div
                  key={c.member_id}
                  className="p-2.5 bg-white border border-pink/25 rounded flex items-center justify-between text-xs"
                >
                  <span className="font-medium text-ink">{c.class_name}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                      c.status === "approved"
                        ? "bg-accent-sage/20 text-[#244234] border-accent-sage/40"
                        : c.status === "rejected"
                        ? "bg-pink/25 text-[#91263E] border-pink"
                        : "bg-accent-gold/20 text-[#5C4120] border-accent-gold/40"
                    }`}
                  >
                    {c.status === "approved"
                      ? "Đã duyệt"
                      : c.status === "rejected"
                      ? "Từ chối"
                      : "Đang chờ chị duyệt"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Khối sửa lại thông tin thật nếu cần */}
        <form onSubmit={handleUpdateInfo} className="space-y-4 pt-2 border-t border-pink/20">
          <div className="text-xs font-semibold uppercase tracking-wider text-ink/80">
            Họ tên thật & Thông tin cá nhân
          </div>

          <div>
            <label
              htmlFor="fullName"
              className="block text-xs font-medium text-ink/80 mb-1"
            >
              Họ và tên thật (đầy đủ dấu tiếng Việt)
            </label>
            <input
              id="fullName"
              type="text"
              required
              disabled={profile?.name_locked}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Văn An"
              className="input-field disabled:bg-gray-100 disabled:text-gray-500"
            />
            {profile?.name_locked ? (
              <span className="text-[11px] text-accent-gold mt-1 block">
                Họ tên đã được xác nhận và khóa bởi chị.
              </span>
            ) : (
              <span className="text-[11px] text-ink/60 mt-1 block">
                Tên sẽ được viết hoa chuẩn mực và gửi lại cho chị.
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="schoolGrade"
                className="block text-xs font-medium text-ink/80 mb-1"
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
                className="block text-xs font-medium text-ink/80 mb-1"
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
                placeholder="2008"
                className="input-field"
              />
            </div>
          </div>

          {!profile?.name_locked && (
            <button
              type="submit"
              disabled={updating}
              className="btn-primary w-full text-xs py-2"
            >
              {updating ? "Đang cập nhật..." : "Cập nhật và gửi lại cho chị"}
            </button>
          )}
        </form>

        {/* Chân trang */}
        <div className="pt-4 border-t border-pink/15 flex items-center justify-between">
          <span className="text-xs text-ink/60">Tài khoản: {profile?.id.slice(0, 8)}...</span>
          <button
            type="button"
            onClick={handleSignOut}
            className="text-xs text-pink-deep font-semibold hover:underline"
          >
            Đăng xuất
          </button>
        </div>
      </div>
    </main>
  );
}
