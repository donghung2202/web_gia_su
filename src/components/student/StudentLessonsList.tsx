"use client";

import React, { useState } from "react";
import { Lesson } from "@/lib/types";
import { TopicFilter } from "@/components/materials/TopicFilter";
import { FileDownloadButton } from "@/components/materials/FileDownloadButton";

interface Props {
  initialLessons: (Lesson & { class_name?: string })[];
}

export function StudentLessonsList({ initialLessons }: Props) {
  const [activeTopic, setActiveTopic] = useState("Tất cả");

  const filtered =
    activeTopic === "Tất cả"
      ? initialLessons
      : initialLessons.filter((l) => (l.topic || "Chung") === activeTopic);

  if (initialLessons.length === 0) {
    return (
      <div className="paper-card p-8 text-center text-ink/60 text-xs italic">
        Hiện tại chị chưa đăng bài học hoặc tài liệu mới cho lớp của em.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Thanh lọc theo chuyên đề */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink/70 block">
          Chọn chuyên đề:
        </span>
        <TopicFilter activeTopic={activeTopic} onSelectTopic={setActiveTopic} />
      </div>

      {/* Danh sách bài học */}
      {filtered.length === 0 ? (
        <div className="paper-card p-6 text-center text-ink/60 text-xs italic">
          Chưa có bài học nào thuộc chuyên đề "{activeTopic}".
        </div>
      ) : (
        filtered.map((lesson) => (
          <article key={lesson.id} className="paper-card p-5 space-y-3">
            <div className="border-b border-pink/15 pb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] px-2 py-0.5 rounded bg-pink/20 text-pink-deep font-semibold">
                  {lesson.class_name || "Lớp học"}
                </span>
                {lesson.topic && (
                  <span className="text-[11px] px-2 py-0.5 rounded bg-accent-sage/20 text-[#244234] border border-accent-sage/40 font-medium">
                    {lesson.topic}
                  </span>
                )}
                <span className="text-[11px] text-ink/50">
                  {new Date(lesson.created_at).toLocaleDateString("vi-VN")}
                </span>
              </div>
              <h2 className="font-serif font-bold text-lg text-ink mt-1">
                {lesson.title}
              </h2>
            </div>

            {lesson.content && (
              <div className="text-sm text-ink/90 whitespace-pre-line leading-relaxed notebook-ruled p-2">
                {lesson.content}
              </div>
            )}

            {lesson.file_path && (
              <div className="pt-2">
                <span className="text-[11px] font-medium text-ink/70 block mb-1">
                  Tài liệu đính kèm:
                </span>
                <FileDownloadButton
                  filePath={lesson.file_path}
                  fileName={lesson.file_name}
                  fileSize={lesson.file_size}
                />
              </div>
            )}
          </article>
        ))
      )}
    </div>
  );
}
