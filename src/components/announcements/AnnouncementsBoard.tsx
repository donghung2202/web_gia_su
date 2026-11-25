"use client";

import { useState } from "react";
import { Announcement, ClassItem } from "@/lib/types";
import { createAnnouncementAction, deleteAnnouncementAction } from "@/app/teacher/gradingActions";

interface AnnouncementsBoardProps {
  initialAnnouncements: (Announcement & { class_name?: string })[];
  classes?: ClassItem[];
  isTeacher?: boolean;
}

export function AnnouncementsBoard({
  initialAnnouncements,
  classes = [],
  isTeacher = false,
}: AnnouncementsBoardProps) {
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [isPosting, setIsPosting] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || "");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      const res = await createAnnouncementAction(selectedClassId, content);
      if (res.success) {
        setMessage({ type: "success", text: "Đã đăng thông báo cho lớp học!" });
        setContent("");
        setIsPosting(false);
        window.location.reload();
      } else {
        setMessage({ type: "error", text: res.error || "Không thể đăng thông báo." });
      }
    } catch {
      setMessage({ type: "error", text: "Đã xảy ra lỗi khi đăng thông báo." });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (item: Announcement) => {
    if (!confirm("Chị có chắc chắn muốn xóa thông báo này không?")) return;

    setDeletingId(item.id);
    setMessage(null);

    try {
      const res = await deleteAnnouncementAction(item.id);
      if (res.success) {
        setAnnouncements((prev) => prev.filter((a) => a.id !== item.id));
      } else {
        alert(res.error || "Không thể xóa thông báo.");
      }
    } catch {
      alert("Đã xảy ra lỗi khi xóa.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="paper-card p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-pink/15 pb-2">
        <div>
          <h2 className="font-serif text-lg font-bold text-ink">
            Bảng tin & Thông báo ({announcements.length})
          </h2>
          <p className="text-xs text-ink/70">Lời nhắn, nhắc nhở và dặn dò từ chị Khánh</p>
        </div>

        {isTeacher && (
          <button
            type="button"
            onClick={() => setIsPosting(!isPosting)}
            className="btn-primary text-xs py-1.5 px-3"
          >
            {isPosting ? "Đóng" : "+ Đăng thông báo"}
          </button>
        )}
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

      {/* Form đăng thông báo của giáo viên */}
      {isTeacher && isPosting && (
        <form onSubmit={handlePost} className="p-4 bg-pink/10 rounded border border-pink/20 space-y-3">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Chọn lớp nhận thông báo:
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="input-field text-xs"
              required
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.join_code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Nội dung thông báo / Dặn dò:
            </label>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Ví dụ: Các em nhớ hoàn thành bài tập trước 22h tối thứ 6 tuần này nhé..."
              className="input-field text-xs font-sans"
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsPosting(false)}
              className="btn-secondary text-xs py-1 px-3"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary text-xs py-1 px-3"
            >
              {loading ? "Đang gửi..." : "Đăng thông báo"}
            </button>
          </div>
        </form>
      )}

      {/* Danh sách thông báo */}
      {announcements.length === 0 ? (
        <p className="text-xs text-ink/60 italic py-2">
          Hiện tại chưa có thông báo mới nào.
        </p>
      ) : (
        <div className="space-y-3 pt-1">
          {announcements.map((item) => (
            <div
              key={item.id}
              className="p-3.5 bg-white border border-pink/25 rounded relative space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-pink/20 text-pink-deep">
                    {item.class_name || "Lớp học"}
                  </span>
                  <span className="text-[11px] text-ink/50">
                    {new Date(item.created_at).toLocaleString("vi-VN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>

                {isTeacher && (
                  <button
                    type="button"
                    disabled={deletingId === item.id}
                    onClick={() => handleDelete(item)}
                    className="text-[11px] text-red-600 hover:underline"
                  >
                    Xóa
                  </button>
                )}
              </div>

              <p className="text-xs text-ink/90 whitespace-pre-line leading-relaxed">
                {item.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
