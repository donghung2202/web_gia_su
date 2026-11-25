"use client";

import React, { useState } from "react";
import { TeacherNote } from "@/lib/types";
import { addTeacherNoteAction, deleteTeacherNoteAction } from "@/app/teacher/notesActions";
import { removeStudentFromClassAction } from "@/app/teacher/actions";

interface StudentWithNotes {
  memberId: string;
  studentId: string;
  fullName: string;
  schoolGrade: string | null;
  birthYear: number | null;
  className: string;
  classId?: string;
  notes: TeacherNote[];
}

interface Props {
  students: StudentWithNotes[];
}

export function TeacherNotesManager({ students: initialStudents }: Props) {
  const [students, setStudents] = useState(initialStudents);
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    initialStudents[0]?.studentId || ""
  );
  const [newNote, setNewNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const selectedStudent = students.find((s) => s.studentId === selectedStudentId);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !newNote.trim()) return;

    setSaving(true);
    setMessage(null);

    try {
      const res = await addTeacherNoteAction(selectedStudentId, newNote.trim());
      if (res.success) {
        // Cập nhật state nội bộ
        const createdNote: TeacherNote = {
          id: Date.now().toString(),
          student_id: selectedStudentId,
          note: newNote.trim(),
          created_by: "teacher",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        setStudents((prev) =>
          prev.map((s) =>
            s.studentId === selectedStudentId
              ? { ...s, notes: [createdNote, ...s.notes] }
              : s
          )
        );

        setNewNote("");
        setMessage({ type: "success", text: "Đã lưu ghi chú riêng thành công." });
      } else {
        setMessage({ type: "error", text: res.error || "Không thể lưu ghi chú." });
      }
    } catch {
      setMessage({ type: "error", text: "Đã xảy ra lỗi khi lưu ghi chú." });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!confirm("Chị có chắc muốn xóa ghi chú này không?")) return;

    setDeletingId(noteId);
    try {
      const res = await deleteTeacherNoteAction(noteId);
      if (res.success) {
        setStudents((prev) =>
          prev.map((s) =>
            s.studentId === selectedStudentId
              ? { ...s, notes: s.notes.filter((n) => n.id !== noteId) }
              : s
          )
        );
      } else {
        alert(res.error || "Không thể xóa ghi chú.");
      }
    } catch {
      alert("Đã xảy ra lỗi khi xóa ghi chú.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleRemoveStudentFromClass = async () => {
    if (!selectedStudent) return;
    const confirmed = confirm(
      `Chị có chắc chắn muốn xóa học sinh "${selectedStudent.fullName}" khỏi lớp "${selectedStudent.className}" không?`
    );
    if (!confirmed) return;

    try {
      const res = await removeStudentFromClassAction(selectedStudent.memberId, selectedStudent.studentId);
      if (res.success) {
        alert(`Đã xóa học sinh "${selectedStudent.fullName}" khỏi lớp.`);
        setStudents((prev) => prev.filter((s) => s.studentId !== selectedStudent.studentId));
        setSelectedStudentId(students.find((s) => s.studentId !== selectedStudent.studentId)?.studentId || "");
      } else {
        alert(res.error || "Không thể xóa học sinh.");
      }
    } catch {
      alert("Đã xảy ra lỗi khi xóa học sinh.");
    }
  };

  if (students.length === 0) {
    return (
      <div className="paper-card p-6 text-center text-xs text-ink/70 italic">
        Chưa có học sinh nào được duyệt vào lớp để ghi chú.
      </div>
    );
  }

  return (
    <div className="paper-card p-5 sm:p-6 space-y-5">
      <div className="border-b border-pink/15 pb-3">
        <h3 className="font-serif font-bold text-lg text-ink">
          Sổ tay theo dõi học sinh (Ghi chú riêng)
        </h3>
        <p className="text-xs text-ink/70">
          Chỉ giáo viên mới đọc được mục này. Ghi lại điểm mạnh, điểm yếu, mức độ tiếp thu và dặn dò đặc biệt cho từng học sinh.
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

      {/* Chọn học sinh để xem sổ tay */}
      <div>
        <label className="block text-xs font-semibold text-ink/80 mb-1.5 uppercase tracking-wider">
          Chọn học sinh:
        </label>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {students.map((st) => {
            const isSelected = st.studentId === selectedStudentId;
            return (
              <button
                key={st.studentId}
                type="button"
                onClick={() => setSelectedStudentId(st.studentId)}
                className={`px-3 py-1.5 rounded text-xs whitespace-nowrap transition font-medium border flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-pink-deep text-white border-pink-deep"
                    : "bg-white text-ink border-pink/25 hover:border-pink-deep"
                }`}
              >
                <span>{st.fullName}</span>
                <span className="text-[10px] opacity-80">({st.className})</span>
                {st.notes.length > 0 && (
                  <span
                    className={`px-1 rounded-full text-[9px] font-bold ${
                      isSelected ? "bg-white text-pink-deep" : "bg-pink/20 text-pink-deep"
                    }`}
                  >
                    {st.notes.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {selectedStudent && (
        <div className="space-y-4 pt-2 border-t border-pink/10">
          {/* Thông tin nhanh học sinh */}
          <div className="flex items-center justify-between text-xs bg-pink/10 p-3 rounded border border-pink/20">
            <div>
              <span className="font-serif font-bold text-sm text-ink block">
                {selectedStudent.fullName}
              </span>
              <span className="text-[11px] text-ink/70">
                Lớp: {selectedStudent.className} • Khối: {selectedStudent.schoolGrade || "Chưa rõ"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] px-2 py-0.5 rounded bg-accent-sage/20 text-[#244234] border border-accent-sage/40 font-medium">
                Chỉ chị thấy ghi chú này
              </span>
              <button
                type="button"
                onClick={handleRemoveStudentFromClass}
                className="text-[11px] text-[#91263E] hover:underline px-2 py-0.5 border border-pink/30 rounded bg-white"
              >
                Xóa khỏi lớp
              </button>
            </div>
          </div>

          {/* Form thêm ghi chú mới */}
          <form onSubmit={handleAddNote} className="space-y-2">
            <textarea
              rows={3}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder={`Viết ghi chú riêng về ${selectedStudent.fullName} (ví dụ: Em hành văn tốt, cần rèn thêm cách lập luận phản đề; hay quên nộp bài đúng hạn...)`}
              className="input-field text-sm notebook-ruled"
              required
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving || !newNote.trim()}
                className="btn-primary text-xs py-1.5 px-3"
              >
                {saving ? "Đang lưu..." : "+ Lưu ghi chú này"}
              </button>
            </div>
          </form>

          {/* Danh sách ghi chú đã lưu */}
          <div className="space-y-2.5 pt-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink/70 block">
              Nhật ký nhận xét ({selectedStudent.notes.length}):
            </span>

            {selectedStudent.notes.length === 0 ? (
              <p className="text-xs text-ink/60 italic p-3 bg-white border border-pink/20 rounded">
                Chưa có ghi chú nào về học sinh này.
              </p>
            ) : (
              selectedStudent.notes.map((n) => {
                const isDel = deletingId === n.id;
                return (
                  <div
                    key={n.id}
                    className="p-3 bg-white border border-pink/25 rounded space-y-1 relative group"
                  >
                    <div className="flex items-center justify-between text-[11px] text-ink/60 border-b border-pink/10 pb-1">
                      <span>{new Date(n.created_at).toLocaleString("vi-VN")}</span>
                      <button
                        type="button"
                        disabled={isDel}
                        onClick={() => handleDeleteNote(n.id)}
                        className="text-red-600 hover:underline text-[11px]"
                      >
                        {isDel ? "Đang xóa..." : "Xóa"}
                      </button>
                    </div>
                    <p className="text-xs text-ink whitespace-pre-line leading-relaxed pt-1">
                      {n.note}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
