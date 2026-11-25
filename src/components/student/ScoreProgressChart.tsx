"use client";

import React, { useState } from "react";
import { ScoreProgressPoint } from "@/lib/types";

interface Props {
  points: ScoreProgressPoint[];
  studentName?: string;
}

export function ScoreProgressChart({ points, studentName }: Props) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  if (!points || points.length === 0) {
    return (
      <div className="paper-card p-6 text-center space-y-2">
        <h3 className="font-serif font-bold text-base text-ink">
          Biểu đồ tiến bộ học tập
        </h3>
        <p className="text-xs text-ink/70">
          Chưa có bài tập nào được chấm điểm. Điểm số các bài viết sẽ được vẽ lên biểu đồ để em theo dõi sự tiến bộ từng ngày.
        </p>
      </div>
    );
  }

  // Tính các chỉ số thống kê
  const scores = points.map((p) => p.score);
  const avgScore = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
  const maxScore = Math.max(...scores).toFixed(1);
  const minScore = Math.min(...scores).toFixed(1);

  // Kích thước SVG
  const width = 600;
  const height = 220;
  const paddingX = 45;
  const paddingTop = 25;
  const paddingBottom = 40;

  const chartW = width - paddingX * 2;
  const chartH = height - paddingTop - paddingBottom;

  // Tọa độ tính toán (thang điểm từ 0 đến 10)
  const getX = (index: number) => {
    if (points.length <= 1) return paddingX + chartW / 2;
    return paddingX + (index / (points.length - 1)) * chartW;
  };

  const getY = (score: number) => {
    // scale 0 -> 10 lên chartH -> 0
    const clamped = Math.max(0, Math.min(10, score));
    return paddingTop + chartH - (clamped / 10) * chartH;
  };

  // Tạo đường dẫn path d cho SVG line
  const coordinates = points.map((p, i) => ({ x: getX(i), y: getY(p.score) }));
  
  const pathD = coordinates.reduce((acc, curr, i) => {
    return i === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`;
  }, "");

  // Tạo đường bao vùng phủ gradient nhẹ bên dưới (Area fill)
  const areaD =
    points.length > 1
      ? `${pathD} L ${coordinates[coordinates.length - 1].x} ${paddingTop + chartH} L ${coordinates[0].x} ${paddingTop + chartH} Z`
      : "";

  const gridLevels = [0, 2.5, 5.0, 7.5, 10.0];

  return (
    <div className="paper-card p-5 sm:p-6 space-y-4">
      {/* Tiêu đề & Thống kê nhanh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-pink/15 pb-3">
        <div>
          <h3 className="font-serif font-bold text-base sm:text-lg text-ink">
            {studentName ? `Tiến bộ học tập của ${studentName}` : "Hành trình tiến bộ văn học"}
          </h3>
          <p className="text-xs text-ink/70">
            Biểu đồ diễn biến điểm số qua {points.length} bài viết đã hoàn thành
          </p>
        </div>

        {/* Các chỉ số tóm tắt */}
        <div className="flex items-center gap-3">
          <div className="text-center px-2.5 py-1 bg-pink/10 rounded border border-pink/20">
            <span className="text-[10px] text-ink/70 block uppercase font-medium">Trung bình</span>
            <span className="font-serif font-bold text-sm text-pink-deep">{avgScore}</span>
          </div>
          <div className="text-center px-2.5 py-1 bg-accent-sage/15 rounded border border-accent-sage/40">
            <span className="text-[10px] text-ink/70 block uppercase font-medium">Cao nhất</span>
            <span className="font-serif font-bold text-sm text-[#244234]">{maxScore}</span>
          </div>
          <div className="text-center px-2.5 py-1 bg-accent-gold/15 rounded border border-accent-gold/40">
            <span className="text-[10px] text-ink/70 block uppercase font-medium">Bài viết</span>
            <span className="font-serif font-bold text-sm text-[#5C4120]">{points.length}</span>
          </div>
        </div>
      </div>

      {/* Vùng vẽ biểu đồ SVG */}
      <div className="w-full overflow-x-auto">
        <div className="min-w-[480px]">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto select-none">
            {/* Lưới ngang (Grid lines) */}
            {gridLevels.map((lvl) => {
              const y = getY(lvl);
              return (
                <g key={lvl}>
                  <line
                    x1={paddingX}
                    y1={y}
                    x2={width - paddingX}
                    y2={y}
                    stroke="rgba(232, 137, 155, 0.25)"
                    strokeDasharray={lvl === 0 || lvl === 10 ? "none" : "3,3"}
                    strokeWidth="1"
                  />
                  <text
                    x={paddingX - 8}
                    y={y + 3}
                    textAnchor="end"
                    className="text-[10px] fill-ink/60 font-sans"
                  >
                    {lvl.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* Vùng màu nền mờ nhạt bên dưới đường biểu đồ */}
            {areaD && (
              <path
                d={areaD}
                fill="rgba(232, 137, 155, 0.12)"
              />
            )}

            {/* Đường biểu đồ chính (Line) */}
            {pathD && (
              <path
                d={pathD}
                fill="none"
                stroke="#C2566E"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Các điểm mốc điểm số (Points) */}
            {coordinates.map((coord, i) => {
              const pt = points[i];
              const isActive = activeIdx === i;

              return (
                <g
                  key={i}
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIdx(i)}
                  onMouseLeave={() => setActiveIdx(null)}
                  onClick={() => setActiveIdx(isActive ? null : i)}
                >
                  {/* Vòng tròn điểm */}
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r={isActive ? 6 : 4.5}
                    fill="#FFFFFF"
                    stroke="#C2566E"
                    strokeWidth={isActive ? 2.5 : 2}
                    className="transition-all"
                  />

                  {/* Nhãn điểm trên đầu chấm */}
                  <text
                    x={coord.x}
                    y={coord.y - 8}
                    textAnchor="middle"
                    className="text-[11px] font-bold font-serif fill-ink"
                  >
                    {pt.score.toFixed(1)}
                  </text>

                  {/* Nhãn bài tập ở trục X */}
                  <text
                    x={coord.x}
                    y={paddingTop + chartH + 18}
                    textAnchor="middle"
                    className="text-[10px] fill-ink/75 font-sans"
                  >
                    {pt.assignmentTitle.length > 12
                      ? pt.assignmentTitle.slice(0, 10) + "..."
                      : pt.assignmentTitle}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Hộp chi tiết khi hover/click vào điểm */}
      {activeIdx !== null && points[activeIdx] && (
        <div className="p-3 bg-pink/10 rounded border border-pink/30 text-xs flex items-center justify-between">
          <div>
            <span className="font-semibold text-ink block">
              Bài viết: {points[activeIdx].assignmentTitle}
            </span>
            <span className="text-[11px] text-ink/70">
              Thời gian nộp: {new Date(points[activeIdx].submittedAt).toLocaleDateString("vi-VN")}
            </span>
          </div>
          <div className="text-right">
            <span className="font-serif font-bold text-base text-pink-deep">
              {points[activeIdx].score} / 10
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
