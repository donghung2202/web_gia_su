"use client";

import React from "react";

export const LESSON_TOPICS = [
  "Tất cả",
  "Nghị luận xã hội",
  "Nghị luận văn học",
  "Đọc hiểu",
  "Kỹ năng làm bài",
  "Khác",
];

interface Props {
  activeTopic: string;
  onSelectTopic: (topic: string) => void;
}

export function TopicFilter({ activeTopic, onSelectTopic }: Props) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
      {LESSON_TOPICS.map((topic) => {
        const isSelected = activeTopic === topic;

        return (
          <button
            key={topic}
            type="button"
            onClick={() => onSelectTopic(topic)}
            className={`px-3 py-1.5 text-xs rounded whitespace-nowrap transition font-medium border ${
              isSelected
                ? "bg-pink-deep text-white border-pink-deep"
                : "bg-white text-ink/80 border-pink/25 hover:border-pink-deep hover:text-pink-deep"
            }`}
          >
            {topic}
          </button>
        );
      })}
    </div>
  );
}
