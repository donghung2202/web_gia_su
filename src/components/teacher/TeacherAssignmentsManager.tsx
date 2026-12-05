"use client";

import { useState } from "react";
import { ClassItem, Assignment } from "@/lib/types";
import { createAssignmentAction, deleteAssignmentAction } from "@/app/teacher/materialsActions";
import { validateUploadFile } from "@/lib/fileValidation";
import { FileDownloadButton } from "@/components/materials/FileDownloadButton";

interface TeacherAssignmentsManagerProps {
  classes: ClassItem[];
  initialAssignments: (Assignment & { class_name?: string })[];
}

export function TeacherAssignmentsManager({
  classes,
  initialAssignments,
}: TeacherAssignmentsManagerProps) {
  const [assignments, setAssignments] = useState(initialAssignments);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const check = validateUploadFile(file);
    if (!check.isValid) {
      alert(check.error);
      e.target.value = "";
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    const formData = new FormData();
    formData.append("classId", selectedClassId);
    formData.append("title", title);
    formData.append("description", description);
    if (dueDate) formData.append("dueDate", dueDate);
    if (selectedFile) formData.append("file", selectedFile);

    try {
      const res = await createAssignmentAction(formData);
      if (res.success) {
        setMessage({ type: "success", text: "Đã giao bài tập mới thành công!" });
        setTitle("");
        setDescription("");
        setDueDate("");
        setSelectedFile(null);
        setIsCreating(false);
        window.location.reload();
      } else {
        setMessage({ type: "error", text: res.error || "Không thể giao bài tập." });
      }
    } catch {
      setMessage({ type: "error", text: "Đã xảy ra lỗi khi tạo bài tập." });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (item: Assignment) => {
    if (!confirm(`Chị có chắc chắn muốn xóa bài tập "${item.title}" không?`)) {
      return;
    }

    setDeletingId(item.id);
    setMessage(null);

    try {
      const res = await deleteAssignmentAction(item.id);
      if (res.success) {
        setMessage({ type: "success", text: "Đã xóa bài tập." });
        setAssignments((prev) => prev.filter((a) => a.id !== item.id));
      } else {
        setMessage({ type: "error", text: res.error || "Không thể xóa bài tập." });
      }
    } catch {
      setMessage({ type: "error", text: "Đã xảy ra lỗi khi xóa." });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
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

      {/* Header và nút giao bài tập */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-xl font-bold text-ink">
            Bài tập về nhà ({assignments.length})
          </h2>
          <p className="text-xs text-ink/70">Đề bài, hướng dẫn viết bài và thời hạn hoàn thành</p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreating(!isCreating)}
          className="btn-primary text-xs py-2 px-3"
        >
          {isCreating ? "Đóng form" : "+ Giao bài tập mới"}
        </button>
      </div>

      {/* Form giao bài mới */}
      {isCreating && (
        <form onSubmit={handleCreate} className="paper-card p-6 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-pink-deep border-b border-pink/20 pb-2">
            Nội dung bài tập mới
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name} ({cls.join_code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink/80 mb-1">
                Hạn nộp bài
              </label>
              <input
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="input-field text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80 mb-1">
              Đề bài / Tiêu đề <span className="text-pink-deep">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Viết đoạn văn nghị luận 200 chữ về ý chí nghị lực"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field text-sm font-serif"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80 mb-1">
              Yêu cầu chi tiết & Hướng dẫn làm bài
            </label>
            <textarea
              rows={5}
              placeholder="Ghi rõ tiêu chí: dung lượng, các luận điểm gợi ý, yêu cầu dẫn chứng..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field text-sm font-sans"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80 mb-1">
              File đính kèm đề bài (PDF, Word, Ảnh; tối đa 10 MB)
            </label>
            <input
              type="file"
              accept=".pdf,.docx,.doc,.jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
              className="block w-full text-xs text-ink/75 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-pink/20 file:text-pink-deep hover:file:bg-pink/30 cursor-pointer"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-pink/15">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary text-xs py-1.5 px-4"
            >
              {loading ? "Đang giao bài..." : "Giao bài tập"}
            </button>
          </div>
        </form>
      )}

      {/* Danh sách bài tập đã giao */}
      {assignments.length === 0 ? (
        <div className="paper-card p-8 text-center text-ink/60 text-xs italic">
          Chị chưa giao bài tập nào. Hãy bấm "+ Giao bài tập mới" ở trên để gửi đề bài cho các bạn học sinh.
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((item) => {
            const isDeleting = deletingId === item.id;
            const dueDateFormatted = item.due_date
              ? new Date(item.due_date).toLocaleString("vi-VN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })
              : "Không giới hạn";

            return (
              <article key={item.id} className="paper-card p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-pink/15 pb-2">
                  <div>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-pink/20 text-pink-deep font-semibold mr-2">
                      {item.class_name || "Lớp học"}
                    </span>
                    <span className="text-[11px] text-ink/60">
                      Hạn nộp: <strong className="text-pink-deep">{dueDateFormatted}</strong>
                    </span>
                    <h3 className="font-serif font-bold text-lg text-ink mt-1">
                      {item.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <a
                      href={`/teacher/grading?assignmentId=${item.id}`}
                      className="btn-primary text-xs py-1 px-3 bg-pink-deep hover:opacity-90"
                    >
                      Chấm bài học sinh
                    </a>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDelete(item)}
                      className="text-xs text-red-600 hover:underline py-1 px-2"
                    >
                      {isDeleting ? "Đang xóa..." : "Xóa bài"}
                    </button>
                  </div>
                </div>

                {item.description && (
                  <div className="text-sm text-ink/90 whitespace-pre-line leading-relaxed p-1">
                    {item.description}
                  </div>
                )}

                {item.file_path && (
                  <div className="pt-2">
                    <span className="text-[11px] font-medium text-ink/70 block mb-1">
                      Đề bài đính kèm:
                    </span>
                    <FileDownloadButton
                      filePath={item.file_path}
                      fileName={item.file_name}
                      fileSize={item.file_size}
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
