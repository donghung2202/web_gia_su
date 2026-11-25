"use client";

import React, { useState } from "react";
import { ClassSchedule, ClassItem } from "@/lib/types";
import { createClassScheduleAction, deleteClassScheduleAction } from "@/app/teacher/scheduleActions";

interface Props {
  schedules: ClassSchedule[];
  isTeacher?: boolean;
  classes?: ClassItem[];
}

const DAYS_OF_WEEK = [
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
  "Chủ Nhật",
];

export function ClassScheduleBoard({ schedules: initialSchedules, isTeacher = false, classes = [] }: Props) {
  const [schedules, setSchedules] = useState(initialSchedules);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || "");
  const [dayOfWeek, setDayOfWeek] = useState("Thứ Hai");
  const [startTime, setStartTime] = useState("19:30");
  const [endTime, setEndTime] = useState("21:00");
  const [roomOrLink, setRoomOrLink] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    const formData = new FormData();
    formData.append("classId", selectedClassId);
    formData.append("dayOfWeek", dayOfWeek);
    formData.append("startTime", startTime);
    formData.append("endTime", endTime);
    if (roomOrLink) formData.append("roomOrLink", roomOrLink);

    try {
      const res = await createClassScheduleAction(formData);
      if (res.success) {
        setMessage({ type: "success", text: "Đã thêm lịch học mới thành công." });
        setIsAdding(false);
        setRoomOrLink("");
        window.location.reload();
      } else {
        setMessage({ type: "error", text: res.error || "Không thể tạo lịch học." });
      }
    } catch {
      setMessage({ type: "error", text: "Đã xảy ra lỗi khi tạo lịch học." });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (scheduleId: string) => {
    if (!confirm("Cô có chắc muốn xóa lịch học này không?")) return;

    setDeletingId(scheduleId);
    try {
      const res = await deleteClassScheduleAction(scheduleId);
      if (res.success) {
        setSchedules((prev) => prev.filter((s) => s.id !== scheduleId));
      } else {
        alert(res.error || "Không thể xóa lịch học.");
      }
    } catch {
      alert("Đã xảy ra lỗi khi xóa lịch học.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="paper-card p-5 sm:p-6 space-y-4">
      {/* Tiêu đề & Nút thêm lịch */}
      <div className="flex items-center justify-between border-b border-pink/15 pb-3">
        <div>
          <h3 className="font-serif font-bold text-base sm:text-lg text-ink">
            Thời khóa biểu & Lịch học
          </h3>
          <p className="text-xs text-ink/70">
            Lịch học hàng tuần và phòng học trực tiếp hoặc trực tuyến
          </p>
        </div>

        {isTeacher && (
          <button
            type="button"
            onClick={() => setIsAdding(!isAdding)}
            className="btn-primary text-xs py-1.5 px-3"
          >
            {isAdding ? "Đóng form" : "+ Thêm buổi học"}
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

      {/* Form thêm lịch học cho giáo viên */}
      {isTeacher && isAdding && (
        <form onSubmit={handleAddSchedule} className="p-4 bg-pink/10 rounded border border-pink/20 space-y-3">
          <div className="text-xs font-semibold text-pink-deep uppercase tracking-wider">
            Thêm lịch học định kỳ
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink/80 mb-1">
                Lớp học <span className="text-pink-deep">*</span>
              </label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="input-field text-sm"
                required
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink/80 mb-1">
                Ngày trong tuần <span className="text-pink-deep">*</span>
              </label>
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(e.target.value)}
                className="input-field text-sm"
                required
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink/80 mb-1">
                Giờ bắt đầu <span className="text-pink-deep">*</span>
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="input-field text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink/80 mb-1">
                Giờ kết thúc <span className="text-pink-deep">*</span>
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="input-field text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80 mb-1">
              Phòng học / Link buổi học (Google Meet / Zoom / Phòng học trực tiếp)
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Phòng học nhà cô Trâm hoặc https://meet.google.com/..."
              value={roomOrLink}
              onChange={(e) => setRoomOrLink(e.target.value)}
              className="input-field text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary text-xs py-1.5 px-4"
            >
              {loading ? "Đang lưu..." : "Lưu buổi học"}
            </button>
          </div>
        </form>
      )}

      {/* Danh sách lịch học */}
      {schedules.length === 0 ? (
        <div className="p-4 bg-white border border-pink/20 rounded text-center text-xs text-ink/60 italic">
          Chưa có lịch học nào được thiết lập.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {schedules.map((item) => {
            const isDeleting = deletingId === item.id;
            return (
              <div
                key={item.id}
                className="p-3.5 bg-white border border-pink/25 rounded space-y-1.5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-pink/10 pb-1.5 mb-1.5">
                    <span className="text-xs font-bold font-serif text-pink-deep">
                      {item.day_of_week}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-pink/15 text-pink-deep font-semibold">
                      {item.class_name || "Lớp học"}
                    </span>
                  </div>

                  <div className="text-sm font-semibold text-ink">
                    {item.start_time} - {item.end_time}
                  </div>

                  {item.room_or_link && (
                    <p className="text-xs text-ink/75 truncate mt-1">
                      Địa điểm / Link:{" "}
                      {item.room_or_link.startsWith("http") ? (
                        <a
                          href={item.room_or_link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-pink-deep underline hover:opacity-80"
                        >
                          Vào phòng học
                        </a>
                      ) : (
                        <span>{item.room_or_link}</span>
                      )}
                    </p>
                  )}
                </div>

                {isTeacher && (
                  <div className="flex justify-end pt-2 border-t border-pink/10">
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDelete(item.id)}
                      className="text-red-600 hover:underline text-[11px]"
                    >
                      {isDeleting ? "Đang xóa..." : "Xóa lịch"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
