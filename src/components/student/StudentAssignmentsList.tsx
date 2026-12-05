"use client";

import { useState } from "react";
import { Assignment, Submission, Feedback } from "@/lib/types";
import { FileDownloadButton } from "@/components/materials/FileDownloadButton";
import { AssignmentSubmissionForm } from "@/components/student/AssignmentSubmissionForm";

export interface StudentAssignmentItem extends Assignment {
  class_name?: string;
  submission?: Submission | null;
  feedback?: Feedback | null;
}

interface StudentAssignmentsListProps {
  assignments: StudentAssignmentItem[];
}

export function StudentAssignmentsList({ assignments }: StudentAssignmentsListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    assignments[0]?.id || null
  );

  if (assignments.length === 0) {
    return (
      <div className="paper-card p-8 text-center text-ink/60 text-xs italic">
        Hiện tại không có bài tập nào cần làm. Em hãy chăm chỉ đọc thêm tài liệu bài giảng nhé!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {assignments.map((item) => {
        const isExpanded = expandedId === item.id;
        const sub = item.submission;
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
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] px-2 py-0.5 rounded bg-pink/20 text-pink-deep font-semibold">
                    {item.class_name || "Lớp học"}
                  </span>
                  <span className="text-[11px] text-ink/60">
                    Hạn nộp: <strong className="text-pink-deep">{dueDateFormatted}</strong>
                  </span>

                  {sub ? (
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded font-bold border ${
                        sub.status === "graded"
                          ? "bg-accent-sage/20 text-[#244234] border-accent-sage/40"
                          : sub.status === "late"
                          ? "bg-accent-gold/20 text-[#5C4120] border-accent-gold/40"
                          : "bg-pink/20 text-pink-deep border-pink/40"
                      }`}
                    >
                      {sub.status === "graded"
                        ? `Đã chấm (${item.feedback?.score ?? "--"}/10)`
                        : sub.status === "late"
                        ? "Đã nộp trễ hạn"
                        : "Đã nộp bài"}
                    </span>
                  ) : (
                    <span className="text-[11px] px-2 py-0.5 rounded font-bold bg-pink/10 text-ink/70 border border-pink/20">
                      Chưa nộp
                    </span>
                  )}
                </div>

                <h2 className="font-serif font-bold text-lg text-ink mt-1">
                  {item.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                className="btn-secondary text-xs py-1 px-3 self-start sm:self-center"
              >
                {isExpanded ? "Thu gọn" : sub ? "Xem bài nộp / Điểm" : "Làm bài & Nộp"}
              </button>
            </div>

            {/* Chi tiết đề bài và form nộp */}
            {isExpanded && (
              <div className="space-y-4 pt-1">
                {item.description && (
                  <div className="text-sm text-ink/90 whitespace-pre-line leading-relaxed p-1">
                    <span className="text-xs font-semibold text-ink/70 block mb-1">
                      Yêu cầu & Dẫn chứng đề bài:
                    </span>
                    {item.description}
                  </div>
                )}

                {item.file_path && (
                  <div>
                    <span className="text-[11px] font-medium text-ink/70 block mb-1">
                      Đề bài đính kèm từ chị:
                    </span>
                    <FileDownloadButton
                      filePath={item.file_path}
                      fileName={item.file_name}
                      fileSize={item.file_size}
                    />
                  </div>
                )}

                {/* Form nộp bài của học sinh */}
                <AssignmentSubmissionForm
                  assignmentId={item.id}
                  initialSubmission={item.submission || null}
                  initialFeedback={item.feedback || null}
                />
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
