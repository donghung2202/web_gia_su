"use client";

import { useState } from "react";
import { PendingRequestDetail } from "@/lib/types";
import {
  approveStudentAction,
  rejectStudentAction,
  requestNameChangeAction,
} from "@/app/teacher/actions";

interface RequestsListProps {
  initialRequests: PendingRequestDetail[];
}

export function RequestsList({ initialRequests }: RequestsListProps) {
  const [requests, setRequests] = useState<PendingRequestDetail[]>(initialRequests);
  const [editingNames, setEditingNames] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    initialRequests.forEach((r) => {
      map[r.member_id] = r.full_name;
    });
    return map;
  });

  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [activeNoteMemberId, setActiveNoteMemberId] = useState<string | null>(null);

  const [processingId, setProcessingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleNameChange = (memberId: string, value: string) => {
    setEditingNames((prev) => ({ ...prev, [memberId]: value }));
  };

  const handleApprove = async (req: PendingRequestDetail) => {
    setMessage(null);
    setProcessingId(req.member_id);

    const nameToApprove = editingNames[req.member_id] || req.full_name;
    try {
      const res = await approveStudentAction(req.member_id, req.student_id, nameToApprove);
      if (res.success) {
        setMessage({
          type: "success",
          text: `Đã duyệt thành công học sinh ${nameToApprove} vào lớp ${req.class_name}.`,
        });
        setRequests((prev) => prev.filter((r) => r.member_id !== req.member_id));
      } else {
        setMessage({ type: "error", text: res.error || "Không thể duyệt học sinh." });
      }
    } catch {
      setMessage({ type: "error", text: "Đã xảy ra lỗi khi duyệt học sinh." });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (req: PendingRequestDetail) => {
    if (!confirm(`Chị có chắc chắn muốn từ chối yêu cầu của học sinh ${req.full_name}?`)) {
      return;
    }

    setMessage(null);
    setProcessingId(req.member_id);

    try {
      const res = await rejectStudentAction(req.member_id, req.student_id);
      if (res.success) {
        setMessage({
          type: "success",
          text: `Đã từ chối yêu cầu của ${req.full_name}.`,
        });
        setRequests((prev) => prev.filter((r) => r.member_id !== req.member_id));
      } else {
        setMessage({ type: "error", text: res.error || "Không thể từ chối yêu cầu." });
      }
    } catch {
      setMessage({ type: "error", text: "Đã xảy ra lỗi khi từ chối." });
    } finally {
      setProcessingId(null);
    }
  };

  const handleSendNote = async (req: PendingRequestDetail) => {
    const note = (noteInputs[req.member_id] || "").trim();
    if (!note) {
      alert("Vui lòng nhập nội dung ghi chú gửi cho học sinh.");
      return;
    }

    setMessage(null);
    setProcessingId(req.member_id);

    try {
      const res = await requestNameChangeAction(req.student_id, note);
      if (res.success) {
        setMessage({
          type: "success",
          text: `Đã gửi yêu cầu chỉnh sửa thông tin đến học sinh ${req.full_name}.`,
        });
        setActiveNoteMemberId(null);
        setRequests((prev) =>
          prev.map((r) =>
            r.member_id === req.member_id ? { ...r, review_note: note } : r
          )
        );
      } else {
        setMessage({ type: "error", text: res.error || "Không thể gửi ghi chú." });
      }
    } catch {
      setMessage({ type: "error", text: "Đã xảy ra lỗi khi gửi yêu cầu." });
    } finally {
      setProcessingId(null);
    }
  };

  if (requests.length === 0) {
    return (
      <div className="paper-card p-8 text-center">
        <p className="font-serif text-ink/75 text-base">
          Hiện tại không có yêu cầu nào đang chờ duyệt.
        </p>
        <p className="text-xs text-ink/50 mt-1">
          Khi học sinh nhập mã lớp, danh sách sẽ hiển thị ở đây để chị phê duyệt.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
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

      <div className="space-y-4">
        {requests.map((req) => {
          const isBusy = processingId === req.member_id;
          const currentName = editingNames[req.member_id] ?? req.full_name;
          const isNoteOpen = activeNoteMemberId === req.member_id;

          return (
            <div
              key={req.member_id}
              className="paper-card p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              {/* Thông tin học sinh */}
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-xs px-2 py-0.5 rounded bg-pink/20 text-pink-deep">
                    {req.class_name}
                  </span>
                  <span className="text-xs text-ink/60">
                    Khối {req.school_grade || "Chưa rõ"} • Sinh năm{" "}
                    {req.birth_year || "Chưa rõ"}
                  </span>
                </div>

                {/* Ô cho phép giáo viên sửa tên trước khi duyệt */}
                <div>
                  <label className="block text-[11px] font-medium text-ink/70 mb-1">
                    Họ tên học sinh (chị có thể sửa trước khi bấm Duyệt):
                  </label>
                  <input
                    type="text"
                    value={currentName}
                    onChange={(e) => handleNameChange(req.member_id, e.target.value)}
                    className="input-field text-sm font-medium py-1.5 px-3 max-w-sm"
                    disabled={isBusy}
                  />
                </div>

                {req.review_note && (
                  <div className="text-xs text-amber-800 bg-amber-50 p-2 rounded border border-amber-200">
                    <span className="font-medium">Ghi chú hiện tại:</span> {req.review_note}
                  </div>
                )}

                {/* Form nhập ghi chú sửa tên */}
                {isNoteOpen && (
                  <div className="p-3 bg-pink/10 rounded border border-pink/20 space-y-2 max-w-md">
                    <label className="block text-xs font-medium text-ink">
                      Lời nhắn gửi học sinh yêu cầu chỉnh sửa:
                    </label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Em viết hoa họ tên và kiểm tra lại khối lớp..."
                      value={noteInputs[req.member_id] || ""}
                      onChange={(e) =>
                        setNoteInputs((prev) => ({
                          ...prev,
                          [req.member_id]: e.target.value,
                        }))
                      }
                      className="input-field text-xs py-1.5"
                    />
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setActiveNoteMemberId(null)}
                        className="text-xs text-ink/70 px-2.5 py-1 hover:underline"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSendNote(req)}
                        disabled={isBusy}
                        className="btn-primary text-xs py-1 px-3"
                      >
                        Gửi lời nhắn
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Các nút hành động */}
              <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleApprove(req)}
                  className="btn-primary text-xs py-2 px-3.5"
                >
                  {isBusy ? "Đang xử lý..." : "Duyệt vào lớp"}
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() =>
                    setActiveNoteMemberId(isNoteOpen ? null : req.member_id)
                  }
                  className="btn-secondary text-xs py-2 px-3 border-amber-600 text-amber-800 hover:bg-amber-50"
                >
                  Yêu cầu sửa tên
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleReject(req)}
                  className="btn-secondary text-xs py-2 px-3 border-red-400 text-red-700 hover:bg-red-50"
                >
                  Từ chối
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
