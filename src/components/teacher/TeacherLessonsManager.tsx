"use client";

import { useState } from "react";
import { ClassItem, Lesson } from "@/lib/types";
import { createLessonAction, deleteLessonAction } from "@/app/teacher/materialsActions";
import { validateUploadFile } from "@/lib/fileValidation";
import { createClient } from "@/lib/supabase/client";
import { FileDownloadButton } from "@/components/materials/FileDownloadButton";
import { TopicFilter, LESSON_TOPICS } from "@/components/materials/TopicFilter";

interface TeacherLessonsManagerProps {
  classes: ClassItem[];
  initialLessons: (Lesson & { class_name?: string })[];
}

export function TeacherLessonsManager({ classes, initialLessons }: TeacherLessonsManagerProps) {
  const [lessons, setLessons] = useState(initialLessons);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || "");
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("Nghị luận văn học");
  const [content, setContent] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filterTopic, setFilterTopic] = useState("Tất cả");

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

    let uploadedFilePath: string | null = null;
    const supabase = createClient();

    try {
      if (selectedFile) {
        // Kiểm tra lại file trước khi upload
        const check = validateUploadFile(selectedFile);
        if (!check.isValid) {
          setMessage({ type: "error", text: check.error || "File không hợp lệ." });
          setLoading(false);
          return;
        }

        // Đặt tên file lưu trên Storage CHỈ GỒM ASCII (UUID), tránh lỗi Invalid key
        const ext = selectedFile.name.split(".").pop()?.toLowerCase() || "pdf";
        const cleanExt = ext.replace(/[^a-zA-Z0-9]/g, "");
        const storagePath = `${selectedClassId}/lessons/${crypto.randomUUID()}.${cleanExt}`;

        // Upload trực tiếp từ browser lên Supabase Storage, không đi qua Vercel để tránh giới hạn 4.5MB (HTTP 413)
        const { error: uploadError } = await supabase.storage
          .from("class_materials")
          .upload(storagePath, selectedFile, {
            contentType: selectedFile.type || "application/pdf",
            upsert: false,
          });

        if (uploadError) {
          console.error("Storage upload error:", uploadError);
          setMessage({
            type: "error",
            text: `Lỗi tải file lên lưu trữ: ${uploadError.message || "Không thể tải file."}`,
          });
          setLoading(false);
          return;
        }

        uploadedFilePath = storagePath;
      }

      // Gửi metadata (JSON nhẹ) lên server action
      const res = await createLessonAction({
        classId: selectedClassId,
        title,
        topic,
        content,
        filePath: uploadedFilePath,
        fileName: selectedFile ? selectedFile.name : null,
        fileSize: selectedFile ? selectedFile.size : null,
      });

      if (res.success) {
        setMessage({ type: "success", text: "Đã đăng bài học / tài liệu mới thành công!" });
        setTitle("");
        setContent("");
        setSelectedFile(null);
        setIsCreating(false);
        window.location.reload();
      } else {
        // Nếu insert DB thất bại, dọn dẹp file vừa upload trên storage
        if (uploadedFilePath) {
          await supabase.storage.from("class_materials").remove([uploadedFilePath]);
        }
        setMessage({ type: "error", text: res.error || "Không thể đăng bài học." });
      }
    } catch (err: any) {
      if (uploadedFilePath) {
        await supabase.storage.from("class_materials").remove([uploadedFilePath]);
      }
      setMessage({ type: "error", text: "Đã xảy ra lỗi khi tạo bài học." });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (lesson: Lesson) => {
    if (!confirm(`Chị có chắc chắn muốn xóa bài học "${lesson.title}" không?`)) {
      return;
    }

    setDeletingId(lesson.id);
    setMessage(null);

    try {
      const res = await deleteLessonAction(lesson.id);
      if (res.success) {
        setMessage({ type: "success", text: "Đã xóa bài học." });
        setLessons((prev) => prev.filter((l) => l.id !== lesson.id));
      } else {
        setMessage({ type: "error", text: res.error || "Không thể xóa bài học." });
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

      {/* Nút mở form tạo giáo án */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-xl font-bold text-ink">
            Giáo án & Bài giảng ({lessons.length})
          </h2>
          <p className="text-xs text-ink/70">Tài liệu, bài đọc và ghi chú chuyên đề cho học sinh</p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreating(!isCreating)}
          className="btn-primary text-xs py-2 px-3"
        >
          {isCreating ? "Đóng form" : "+ Soạn bài học mới"}
        </button>
      </div>

      {/* Form soạn bài mới */}
      {isCreating && (
        <form onSubmit={handleCreate} className="paper-card p-6 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-pink-deep border-b border-pink/20 pb-2">
            Nội dung bài học / Giáo án mới
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80 mb-1">
              Chọn lớp học <span className="text-pink-deep">*</span>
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
              Tiêu đề bài học <span className="text-pink-deep">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Chuyên đề Phân tích vẻ đẹp hình tượng Sông Đà"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field text-sm font-serif"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80 mb-1">
              Chuyên đề / Thể loại bài học
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="input-field text-sm"
            >
              {LESSON_TOPICS.filter((t) => t !== "Tất cả").map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80 mb-1">
              Nội dung bài học hoặc dặn dò
            </label>
            <textarea
              rows={6}
              placeholder="Nhập nội dung bài giảng, dàn ý hoặc lời dặn dò cho học sinh..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="input-field text-sm notebook-ruled font-sans"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80 mb-1">
              Tài liệu đính kèm (PDF, Word, Ảnh; tối đa 10 MB)
            </label>
            <input
              type="file"
              accept=".pdf,.docx,.doc,.jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
              className="block w-full text-xs text-ink/75 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-pink/20 file:text-pink-deep hover:file:bg-pink/30 cursor-pointer"
            />
            <span className="text-[11px] text-ink/60 mt-1 block">
              File tải lên sẽ được lưu trong vùng Storage riêng tư của lớp học.
            </span>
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
              {loading ? "Đang tải lên..." : "Đăng bài học"}
            </button>
          </div>
        </form>
      )}

      {/* Bộ lọc chuyên đề bài học */}
      {lessons.length > 0 && (
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink/70 block">
            Lọc theo chuyên đề:
          </span>
          <TopicFilter activeTopic={filterTopic} onSelectTopic={setFilterTopic} />
        </div>
      )}

      {/* Danh sách giáo án đã tạo */}
      {lessons.length === 0 ? (
        <div className="paper-card p-8 text-center text-ink/60 text-xs italic">
          Chị chưa đăng bài học nào. Hãy bấm "+ Soạn bài học mới" để tạo tài liệu đầu tiên cho học sinh.
        </div>
      ) : (
        <div className="space-y-4">
          {lessons
            .filter((l) => filterTopic === "Tất cả" || (l.topic || "Chung") === filterTopic)
            .map((lesson) => {
            const isDeleting = deletingId === lesson.id;
            return (
              <article key={lesson.id} className="paper-card p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-pink/15 pb-2">
                  <div>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-pink/20 text-pink-deep font-semibold mr-1.5">
                      {lesson.class_name || "Lớp học"}
                    </span>
                    {lesson.topic && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-accent-sage/20 text-[#244234] border border-accent-sage/40 font-medium mr-1.5">
                        {lesson.topic}
                      </span>
                    )}
                    <span className="text-[11px] text-ink/50">
                      {new Date(lesson.created_at).toLocaleDateString("vi-VN")}
                    </span>
                    <h3 className="font-serif font-bold text-lg text-ink mt-1">
                      {lesson.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => handleDelete(lesson)}
                    className="self-end sm:self-center text-xs text-red-600 hover:underline py-1 px-2"
                  >
                    {isDeleting ? "Đang xóa..." : "Xóa bài"}
                  </button>
                </div>

                {lesson.content && (
                  <div className="text-sm text-ink/90 whitespace-pre-line leading-relaxed notebook-ruled p-2">
                    {lesson.content}
                  </div>
                )}

                {lesson.file_path && (
                  <div className="pt-2">
                    <span className="text-[11px] font-medium text-ink/70 block mb-1">
                      Tệp đính kèm:
                    </span>
                    <FileDownloadButton
                      filePath={lesson.file_path}
                      fileName={lesson.file_name}
                      fileSize={lesson.file_size}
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
