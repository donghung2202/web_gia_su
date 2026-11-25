"use client";

import { useState } from "react";
import { ClassItem } from "@/lib/types";
import {
  createClassAction,
  deleteClassAction,
  getClassMembersAction,
  removeStudentFromClassAction,
} from "@/app/teacher/actions";
import { BookOpenIcon } from "@/components/ui/Icons";

interface ClassMemberDetail {
  memberId: string;
  studentId: string;
  fullName: string;
  schoolGrade: string | null;
  birthYear: number | null;
  joinedAt: string;
}

interface ClassManagementProps {
  initialClasses: ClassItem[];
  pendingCount: number;
}

export function ClassManagement({ initialClasses, pendingCount }: ClassManagementProps) {
  const [classes, setClasses] = useState<ClassItem[]>(initialClasses);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Quản lý học sinh trong từng lớp
  const [expandedClassId, setExpandedClassId] = useState<string | null>(null);
  const [classMembers, setClassMembers] = useState<Record<string, ClassMemberDetail[]>>({});
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [deletingClassId, setDeletingClassId] = useState<string | null>(null);
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("joinCode", joinCode);

    try {
      const res = await createClassAction(formData);
      if (res.success) {
        setMessage({ type: "success", text: "Đã tạo lớp học thành công!" });
        setName("");
        setDescription("");
        setJoinCode("");
        setIsCreating(false);
        // Refresh trang để cập nhật danh sách
        window.location.reload();
      } else {
        setMessage({ type: "error", text: res.error || "Không thể tạo lớp học." });
      }
    } catch {
      setMessage({ type: "error", text: "Đã xảy ra lỗi khi tạo lớp." });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const handleDeleteClass = async (classId: string, className: string) => {
    const confirmed = confirm(
      `CẢNH BÁO:\nXóa lớp "${className}" sẽ xóa toàn bộ bài giảng, bài tập, lịch học và liên kết của học sinh trong lớp.\n\nChị có chắc chắn muốn xóa không?`
    );
    if (!confirmed) return;

    setDeletingClassId(classId);
    setMessage(null);

    try {
      const res = await deleteClassAction(classId);
      if (res.success) {
        setClasses((prev) => prev.filter((c) => c.id !== classId));
        setMessage({ type: "success", text: `Đã xóa lớp "${className}" thành công.` });
      } else {
        setMessage({ type: "error", text: res.error || "Không thể xóa lớp học." });
      }
    } catch {
      setMessage({ type: "error", text: "Đã xảy ra lỗi khi xóa lớp học." });
    } finally {
      setDeletingClassId(null);
    }
  };

  const toggleExpandClass = async (classId: string) => {
    if (expandedClassId === classId) {
      setExpandedClassId(null);
      return;
    }

    setExpandedClassId(classId);

    if (!classMembers[classId]) {
      setLoadingMembers(true);
      try {
        const members = await getClassMembersAction(classId);
        setClassMembers((prev) => ({ ...prev, [classId]: members }));
      } catch (err) {
        console.error("Lỗi tải học sinh:", err);
      } finally {
        setLoadingMembers(false);
      }
    }
  };

  const handleRemoveStudent = async (
    memberId: string,
    studentId: string,
    studentName: string,
    classId: string
  ) => {
    const confirmed = confirm(`Chị có chắc chắn muốn xóa học sinh "${studentName}" khỏi lớp này không?`);
    if (!confirmed) return;

    setRemovingMemberId(memberId);
    setMessage(null);

    try {
      const res = await removeStudentFromClassAction(memberId, studentId);
      if (res.success) {
        setClassMembers((prev) => ({
          ...prev,
          [classId]: (prev[classId] || []).filter((m) => m.memberId !== memberId),
        }));
        setMessage({ type: "success", text: `Đã xóa học sinh "${studentName}" khỏi lớp.` });
      } else {
        setMessage({ type: "error", text: res.error || "Không thể xóa học sinh." });
      }
    } catch {
      setMessage({ type: "error", text: "Đã xảy ra lỗi khi xóa học sinh." });
    } finally {
      setRemovingMemberId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Thẻ trạng thái thông báo chờ duyệt */}
      {pendingCount > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded flex items-center justify-between">
          <div className="text-xs text-amber-900">
            <span className="font-semibold">{pendingCount} học sinh</span> đang gửi mã xin gia nhập lớp và chờ chị duyệt.
          </div>
          <a
            href="/teacher/requests"
            className="btn-primary text-xs py-1.5 px-3 bg-amber-700 hover:bg-amber-800"
          >
            Xem danh sách duyệt ngay
          </a>
        </div>
      )}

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

      {/* Danh sách lớp học */}
      <section className="paper-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpenIcon className="w-5 h-5 text-pink-deep" />
            <h2 className="font-serif text-lg font-semibold text-ink">
              Các lớp học của chị ({classes.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCreating(!isCreating)}
            className="btn-primary text-xs py-1.5 px-3"
          >
            {isCreating ? "Đóng form" : "+ Mở lớp học mới"}
          </button>
        </div>

        {/* Form mở lớp mới */}
        {isCreating && (
          <form
            onSubmit={handleCreate}
            className="p-4 bg-pink/10 rounded border border-pink/25 space-y-3 mt-4"
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-pink-deep">
              Thông tin lớp học mới
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80 mb-1">
                Tên lớp học <span className="text-pink-deep">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Ví dụ: Ôn thi Ngữ văn 10A"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink/80 mb-1">
                Mô tả ngắn về lớp học
              </label>
              <input
                type="text"
                placeholder="Ví dụ: Lớp bồi dưỡng kỹ năng nghị luận văn học"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input-field text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink/80 mb-1">
                Mã tham gia lớp (Join code) - Để trống nếu muốn tự tạo ngẫu nhiên
              </label>
              <input
                type="text"
                placeholder="Ví dụ: VAN10A"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                className="input-field text-sm uppercase tracking-wider"
              />
              <span className="text-[11px] text-ink/60 mt-0.5 block">
                Mã này dùng để chị gửi cho học sinh nhập vào khi xin vào lớp.
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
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
                {loading ? "Đang tạo lớp..." : "Tạo lớp học"}
              </button>
            </div>
          </form>
        )}

        {classes.length === 0 ? (
          <p className="text-xs text-ink/60 py-4 italic">
            Chị chưa tạo lớp học nào. Hãy bấm nút "+ Mở lớp học mới" ở trên để tạo lớp đầu tiên và lấy mã gửi cho học sinh nhé!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {classes.map((cls) => {
              const isDeletingThisClass = deletingClassId === cls.id;
              const isExpanded = expandedClassId === cls.id;
              const members = classMembers[cls.id] || [];

              return (
                <div
                  key={cls.id}
                  className="p-4 bg-white border border-pink/30 rounded shadow-sm space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif font-semibold text-base text-ink">
                          {cls.name}
                        </h3>
                        {cls.description && (
                          <p className="text-xs text-ink/75 mt-0.5 line-clamp-2">
                            {cls.description}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={isDeletingThisClass}
                        onClick={() => handleDeleteClass(cls.id, cls.name)}
                        className="text-[11px] text-[#91263E] hover:underline p-1 whitespace-nowrap"
                      >
                        {isDeletingThisClass ? "Đang xóa..." : "Xóa lớp"}
                      </button>
                    </div>

                    <div className="p-2.5 bg-pink/15 rounded flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-ink/60 block">
                          Mã vào lớp (Join code)
                        </span>
                        <span className="font-mono text-sm font-bold tracking-widest text-pink-deep">
                          {cls.join_code}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(cls.join_code)}
                        className="btn-secondary text-xs py-1 px-2.5 bg-white"
                      >
                        {copiedCode === cls.join_code ? "Đã sao chép!" : "Sao chép mã"}
                      </button>
                    </div>
                  </div>

                  {/* Nút xem và quản lý học sinh trong lớp */}
                  <div className="border-t border-pink/15 pt-2">
                    <button
                      type="button"
                      onClick={() => toggleExpandClass(cls.id)}
                      className="text-xs text-pink-deep hover:underline font-medium flex items-center justify-between w-full"
                    >
                      <span>{isExpanded ? "▲ Đóng danh sách học sinh" : "▼ Xem danh sách học sinh trong lớp"}</span>
                      {members.length > 0 && (
                        <span className="text-[11px] px-1.5 py-0.2 bg-pink/20 rounded font-semibold text-pink-deep">
                          {members.length} học sinh
                        </span>
                      )}
                    </button>

                    {/* Danh sách học sinh mở rộng */}
                    {isExpanded && (
                      <div className="mt-2.5 space-y-2 pt-2 border-t border-pink/10">
                        {loadingMembers && !classMembers[cls.id] ? (
                          <p className="text-xs text-ink/60 italic py-1">Đang tải danh sách học sinh...</p>
                        ) : members.length === 0 ? (
                          <p className="text-xs text-ink/60 italic py-1">Lớp này hiện chưa có học sinh nào.</p>
                        ) : (
                          members.map((mem) => {
                            const isRemoving = removingMemberId === mem.memberId;
                            return (
                              <div
                                key={mem.memberId}
                                className="p-2 bg-pink/5 rounded border border-pink/15 flex items-center justify-between text-xs"
                              >
                                <div>
                                  <span className="font-semibold text-ink block">{mem.fullName}</span>
                                  <span className="text-[10px] text-ink/60">
                                    Khối: {mem.schoolGrade || "Chưa rõ"} • Vào lớp:{" "}
                                    {new Date(mem.joinedAt).toLocaleDateString("vi-VN")}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  disabled={isRemoving}
                                  onClick={() =>
                                    handleRemoveStudent(mem.memberId, mem.studentId, mem.fullName, cls.id)
                                  }
                                  className="text-[11px] text-[#91263E] hover:underline px-2 py-1"
                                >
                                  {isRemoving ? "Đang xóa..." : "Xóa khỏi lớp"}
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
