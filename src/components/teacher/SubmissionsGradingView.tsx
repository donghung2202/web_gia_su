"use client";

import { useState } from "react";
import { StudentSubmissionView, gradeSubmissionAction } from "@/app/teacher/gradingActions";
import { FileDownloadButton } from "@/components/materials/FileDownloadButton";
import { LiteratureRubric } from "@/lib/types";

interface SubmissionsGradingViewProps {
  assignmentTitle: string;
  submissions: StudentSubmissionView[];
}

export function SubmissionsGradingView({
  assignmentTitle,
  submissions: initialSubmissions,
}: SubmissionsGradingViewProps) {
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [activeSubId, setActiveSubId] = useState<string | null>(null);

  // State cho rubric chấm điểm của submission đang chọn
  const [noiDungScore, setNoiDungScore] = useState(3.0);
  const [dienDatScore, setDienDatScore] = useState(2.0);
  const [lapLuanScore, setLapLuanScore] = useState(2.0);
  const [chinhTaScore, setChinhTaScore] = useState(1.0);
  const [comment, setComment] = useState("");

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const openGradingModal = (sub: StudentSubmissionView) => {
    setActiveSubId(sub.id);
    setMessage(null);

    if (sub.feedback) {
      setComment(sub.feedback.comment || "");
      if (sub.feedback.rubric) {
        setNoiDungScore(sub.feedback.rubric.noi_dung?.score ?? 3.0);
        setDienDatScore(sub.feedback.rubric.dien_dat?.score ?? 2.0);
        setLapLuanScore(sub.feedback.rubric.lap_luan?.score ?? 2.0);
        setChinhTaScore(sub.feedback.rubric.chinh_ta?.score ?? 1.0);
      }
    } else {
      setComment("");
      setNoiDungScore(3.0);
      setDienDatScore(2.0);
      setLapLuanScore(2.0);
      setChinhTaScore(1.0);
    }
  };

  const totalScore = Number(
    (noiDungScore + dienDatScore + lapLuanScore + chinhTaScore).toFixed(2)
  );

  const handleSaveGrade = async (submissionId: string) => {
    setSaving(true);
    setMessage(null);

    const rubric: LiteratureRubric = {
      noi_dung: { score: noiDungScore, max: 4.0 },
      dien_dat: { score: dienDatScore, max: 2.5 },
      lap_luan: { score: lapLuanScore, max: 2.5 },
      chinh_ta: { score: chinhTaScore, max: 1.0 },
    };

    try {
      const res = await gradeSubmissionAction(submissionId, totalScore, comment, rubric);
      if (res.success) {
        setMessage({ type: "success", text: "Đã lưu kết quả chấm bài thành công!" });
        setSubmissions((prev) =>
          prev.map((s) =>
            s.id === submissionId
              ? {
                  ...s,
                  status: "graded",
                  feedback: {
                    id: s.feedback?.id || "temp",
                    submission_id: s.id,
                    comment,
                    score: totalScore,
                    rubric,
                    created_by: "teacher",
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                  },
                }
              : s
          )
        );
      } else {
        setMessage({ type: "error", text: res.error || "Không thể lưu điểm." });
      }
    } catch {
      setMessage({ type: "error", text: "Đã xảy ra lỗi khi lưu kết quả." });
    } finally {
      setSaving(false);
    }
  };

  if (submissions.length === 0) {
    return (
      <div className="paper-card p-6 text-center text-xs text-ink/60 italic">
        Chưa có học sinh nào nộp bài cho đề bài này.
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
        {submissions.map((sub) => {
          const isGradingThis = activeSubId === sub.id;

          return (
            <article key={sub.id} className="paper-card p-5 space-y-3">
              {/* Tiêu đề dòng bài nộp */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-pink/15 pb-2">
                <div>
                  <span className="font-serif font-bold text-base text-ink mr-2">
                    {sub.student_name}
                  </span>
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold border ${
                      sub.status === "graded"
                        ? "bg-accent-sage/20 text-[#244234] border-accent-sage/40"
                        : sub.status === "late"
                        ? "bg-accent-gold/20 text-[#5C4120] border-accent-gold/40"
                        : "bg-pink/20 text-pink-deep border-pink/40"
                    }`}
                  >
                    {sub.status === "graded"
                      ? `Đã chấm: ${sub.feedback?.score ?? "--"}/10`
                      : sub.status === "late"
                      ? "Nộp trễ hạn"
                      : "Đã nộp đúng hạn"}
                  </span>
                  <span className="text-[11px] text-ink/50 ml-2">
                    {new Date(sub.submitted_at).toLocaleString("vi-VN")}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openGradingModal(sub)}
                  className="btn-primary text-xs py-1 px-3 self-start sm:self-center bg-pink-deep hover:opacity-90"
                >
                  {sub.status === "graded" ? "Sửa điểm & Nhận xét" : "Chấm bài này"}
                </button>
              </div>

              {/* Nội dung bài viết của học sinh */}
              {sub.text && (
                <div className="text-sm text-ink/90 whitespace-pre-line leading-relaxed notebook-ruled p-3 bg-pink/5 rounded border border-pink/15">
                  <span className="text-[11px] font-bold uppercase text-ink/60 block mb-1">
                    Bài viết của học sinh:
                  </span>
                  {sub.text}
                </div>
              )}

              {/* Tệp đính kèm của học sinh */}
              {sub.file_paths && sub.file_paths.length > 0 && (
                <div className="pt-1">
                  <span className="text-xs font-semibold text-ink/80 block mb-1.5">
                    Tệp bài làm đính kèm ({sub.file_paths.length}):
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {sub.file_paths.map((path) => (
                      <FileDownloadButton
                        key={path}
                        filePath={path}
                        bucketName="class_submissions"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Form chấm điểm & rubric mở ra khi bấm Chấm bài */}
              {isGradingThis && (
                <div className="mt-4 p-4 bg-white border-2 border-pink-deep/40 rounded-md space-y-4">
                  <div className="flex items-center justify-between border-b border-pink/20 pb-2">
                    <span className="font-serif font-bold text-sm text-pink-deep">
                      Phiếu chấm bài môn Ngữ văn: {sub.student_name}
                    </span>
                    <div className="text-right">
                      <span className="text-xs text-ink/60 mr-1">Tổng điểm:</span>
                      <span className="font-serif font-bold text-lg text-pink-deep">
                        {totalScore} / 10
                      </span>
                    </div>
                  </div>

                  {/* 4 Tiêu chí Rubric */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-2.5 bg-pink/10 rounded border border-pink/20">
                      <label className="font-semibold text-ink block mb-1">
                        1. Nội dung & Ý tưởng (tối đa 4.0 điểm)
                      </label>
                      <input
                        type="number"
                        step="0.25"
                        min="0"
                        max="4.0"
                        value={noiDungScore}
                        onChange={(e) => setNoiDungScore(parseFloat(e.target.value) || 0)}
                        className="input-field text-xs py-1"
                      />
                    </div>

                    <div className="p-2.5 bg-pink/10 rounded border border-pink/20">
                      <label className="font-semibold text-ink block mb-1">
                        2. Diễn đạt & Cảm xúc (tối đa 2.5 điểm)
                      </label>
                      <input
                        type="number"
                        step="0.25"
                        min="0"
                        max="2.5"
                        value={dienDatScore}
                        onChange={(e) => setDienDatScore(parseFloat(e.target.value) || 0)}
                        className="input-field text-xs py-1"
                      />
                    </div>

                    <div className="p-2.5 bg-pink/10 rounded border border-pink/20">
                      <label className="font-semibold text-ink block mb-1">
                        3. Lập luận & Dẫn chứng (tối đa 2.5 điểm)
                      </label>
                      <input
                        type="number"
                        step="0.25"
                        min="0"
                        max="2.5"
                        value={lapLuanScore}
                        onChange={(e) => setLapLuanScore(parseFloat(e.target.value) || 0)}
                        className="input-field text-xs py-1"
                      />
                    </div>

                    <div className="p-2.5 bg-pink/10 rounded border border-pink/20">
                      <label className="font-semibold text-ink block mb-1">
                        4. Chính tả & Dùng từ (tối đa 1.0 điểm)
                      </label>
                      <input
                        type="number"
                        step="0.25"
                        min="0"
                        max="1.0"
                        value={chinhTaScore}
                        onChange={(e) => setChinhTaScore(parseFloat(e.target.value) || 0)}
                        className="input-field text-xs py-1"
                      />
                    </div>
                  </div>

                  {/* Lời nhận xét */}
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Lời phê & Nhận xét chi tiết của chị:
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Ghi nhận ưu điểm về ý văn, các điểm cần sửa chữa hoặc rèn luyện thêm..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="input-field text-xs font-sans"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-pink/15">
                    <button
                      type="button"
                      onClick={() => setActiveSubId(null)}
                      className="btn-secondary text-xs py-1.5 px-3"
                    >
                      Đóng
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSaveGrade(sub.id)}
                      className="btn-primary text-xs py-1.5 px-4"
                    >
                      {saving ? "Đang lưu..." : "Lưu kết quả chấm"}
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
