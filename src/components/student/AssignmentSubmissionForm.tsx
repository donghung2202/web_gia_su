"use client";

import { useState } from "react";
import { Submission, Feedback } from "@/lib/types";
import { submitAssignmentAction, removeSubmissionFileAction } from "@/app/student/submissionActions";
import { validateUploadFile } from "@/lib/fileValidation";
import { FileDownloadButton } from "@/components/materials/FileDownloadButton";

interface AssignmentSubmissionFormProps {
  assignmentId: string;
  initialSubmission: Submission | null;
  initialFeedback: Feedback | null;
}

export function AssignmentSubmissionForm({
  assignmentId,
  initialSubmission,
  initialFeedback,
}: AssignmentSubmissionFormProps) {
  const [submission, setSubmission] = useState<Submission | null>(initialSubmission);
  const [feedback, setFeedback] = useState<Feedback | null>(initialFeedback);

  const [text, setText] = useState(initialSubmission?.text || "");
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const isGraded = submission?.status === "graded";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected || selected.length === 0) return;

    const newFiles: File[] = [];
    for (let i = 0; i < selected.length; i++) {
      const f = selected[i];
      const check = validateUploadFile(f);
      if (!check.isValid) {
        alert(`Tệp "${f.name}": ${check.error}`);
        return;
      }
      newFiles.push(f);
    }

    setFiles((prev) => [...prev, ...newFiles]);
    e.target.value = "";
  };

  const handleRemoveExistingFile = async (filePath: string) => {
    if (!submission) return;
    if (!confirm("Em có muốn xóa tệp này khỏi bài nộp không?")) return;

    try {
      const res = await removeSubmissionFileAction(submission.id, filePath);
      if (res.success) {
        setSubmission((prev) =>
          prev
            ? { ...prev, file_paths: prev.file_paths.filter((p) => p !== filePath) }
            : null
        );
      } else {
        alert(res.error || "Không thể xóa tệp.");
      }
    } catch {
      alert("Đã xảy ra lỗi khi xóa tệp.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    const formData = new FormData();
    formData.append("assignmentId", assignmentId);
    formData.append("text", text);
    files.forEach((f) => formData.append("files", f));

    try {
      const res = await submitAssignmentAction(formData);
      if (res.success) {
        setMessage({
          type: "success",
          text:
            res.status === "late"
              ? "Đã nộp bài thành công (Ghi nhận nộp sau hạn)."
              : "Đã nộp bài tập thành công!",
        });
        setFiles([]);
        // Tải lại trang để đồng bộ trạng thái mới
        window.location.reload();
      } else {
        setMessage({ type: "error", text: res.error || "Không thể nộp bài." });
      }
    } catch {
      setMessage({ type: "error", text: "Đã xảy ra lỗi khi nộp bài." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 pt-3 border-t border-pink/20">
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

      {/* Hiển thị Nhận xét & Điểm số từ cô nếu bài đã được chấm */}
      {isGraded && feedback && (
        <div className="p-4 bg-accent-sage/15 border border-accent-sage/40 rounded space-y-3">
          <div className="flex items-center justify-between border-b border-accent-sage/30 pb-2">
            <span className="font-serif font-bold text-base text-[#244234]">
              Kết quả chấm bài của Cô Trâm
            </span>
            <div className="text-right">
              <span className="text-xs text-ink/70 block">Điểm tổng kết</span>
              <span className="text-2xl font-bold font-serif text-[#244234]">
                {feedback.score !== null ? feedback.score : "--"}
                <span className="text-sm font-normal text-ink/70"> / 10</span>
              </span>
            </div>
          </div>

          {feedback.comment && (
            <div>
              <span className="text-xs font-semibold text-ink block mb-1">
                Lời phê của cô:
              </span>
              <p className="text-sm text-ink leading-relaxed italic bg-white/80 p-3 rounded border border-accent-sage/30">
                "{feedback.comment}"
              </p>
            </div>
          )}

          {/* Chi tiết theo tiêu chí Ngữ văn (Rubric) */}
          {feedback.rubric && (
            <div className="space-y-2 pt-1">
              <span className="text-xs font-semibold text-ink block">
                Điểm chi tiết theo tiêu chí bài viết:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2 bg-white/90 rounded border border-accent-sage/30">
                  <div className="text-[11px] text-ink/70">1. Nội dung</div>
                  <div className="font-bold text-ink">
                    {feedback.rubric.noi_dung?.score} / {feedback.rubric.noi_dung?.max}
                  </div>
                </div>
                <div className="p-2 bg-white/90 rounded border border-accent-sage/30">
                  <div className="text-[11px] text-ink/70">2. Diễn đạt</div>
                  <div className="font-bold text-ink">
                    {feedback.rubric.dien_dat?.score} / {feedback.rubric.dien_dat?.max}
                  </div>
                </div>
                <div className="p-2 bg-white/90 rounded border border-accent-sage/30">
                  <div className="text-[11px] text-ink/70">3. Lập luận</div>
                  <div className="font-bold text-ink">
                    {feedback.rubric.lap_luan?.score} / {feedback.rubric.lap_luan?.max}
                  </div>
                </div>
                <div className="p-2 bg-white/90 rounded border border-accent-sage/30">
                  <div className="text-[11px] text-ink/70">4. Chính tả</div>
                  <div className="font-bold text-ink">
                    {feedback.rubric.chinh_ta?.score} / {feedback.rubric.chinh_ta?.max}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Trạng thái nộp bài */}
      {submission && (
        <div className="flex items-center justify-between p-3 bg-pink/10 rounded border border-pink/20">
          <div>
            <span className="text-xs font-semibold text-ink block">
              Trạng thái bài nộp:
            </span>
            <span
              className={`inline-block px-2 py-0.5 mt-0.5 rounded text-[11px] font-bold border ${
                submission.status === "graded"
                  ? "bg-accent-sage/20 text-[#244234] border-accent-sage/40"
                  : submission.status === "late"
                  ? "bg-accent-gold/20 text-[#5C4120] border-accent-gold/40"
                  : "bg-pink/20 text-pink-deep border-pink/40"
              }`}
            >
              {submission.status === "graded"
                ? "Đã chấm điểm"
                : submission.status === "late"
                ? "Đã nộp (Nộp trễ hạn)"
                : "Đã nộp đúng hạn"}
            </span>
            <span className="text-[11px] text-ink/60 ml-2">
              Thời gian nộp: {new Date(submission.submitted_at).toLocaleString("vi-VN")}
            </span>
          </div>
        </div>
      )}

      {/* Danh sách tệp đã đính kèm trong bài nộp trước */}
      {submission?.file_paths && submission.file_paths.length > 0 && (
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-ink/80 block">
            Các tệp bài làm em đã gửi:
          </span>
          <div className="space-y-1">
            {submission.file_paths.map((path) => (
              <div key={path} className="flex items-center gap-2">
                <FileDownloadButton
                  filePath={path}
                  bucketName="class_submissions"
                />
                {!isGraded && (
                  <button
                    type="button"
                    onClick={() => handleRemoveExistingFile(path)}
                    className="text-xs text-red-600 hover:underline px-1"
                  >
                    Xóa tệp
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Form soạn bài và tải tệp (chỉ hiện khi chưa chấm điểm) */}
      {!isGraded ? (
        <form onSubmit={handleSubmit} className="space-y-3 pt-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-ink/80">
            {submission ? "Cập nhật bài làm của em" : "Nộp bài viết"}
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80 mb-1">
              Bài viết của em (soạn thảo trực tiếp dạng trang giấy):
            </label>
            <textarea
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Nhập nội dung bài làm, đoạn văn hoặc bài luận của em vào đây..."
              className="input-field text-sm notebook-ruled font-sans"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80 mb-1">
              Hoặc đính kèm ảnh chụp bài viết tay / tệp PDF, Word (tối đa 10 MB mỗi tệp):
            </label>
            <input
              type="file"
              multiple
              accept=".pdf,.docx,.doc,.jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
              className="block w-full text-xs text-ink/75 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-pink/20 file:text-pink-deep hover:file:bg-pink/30 cursor-pointer"
            />

            {files.length > 0 && (
              <div className="mt-2 text-xs text-ink/80">
                <span className="font-medium">Tệp chuẩn bị gửi ({files.length}): </span>
                {files.map((f, i) => (
                  <span key={i} className="inline-block bg-pink/15 px-2 py-0.5 rounded mr-1 mt-1">
                    {f.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary text-xs py-2 px-4"
          >
            {loading ? "Đang gửi bài..." : submission ? "Cập nhật lại bài nộp" : "Gửi bài cho cô"}
          </button>
        </form>
      ) : (
        <div className="p-3 bg-gray-50 border border-gray-200 rounded text-xs text-ink/70">
          Bài viết đã được cô chấm điểm và hoàn thành. Em không thể chỉnh sửa bài nộp này nữa.
        </div>
      )}
    </div>
  );
}
