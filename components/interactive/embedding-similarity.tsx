"use client";

import { useMemo, useState } from "react";

// Embedding 语义空间：点击一个词，看其他词和它的余弦相似度排名
// 演示"语义相近 ⇒ 向量相近"，绕开字面匹配
const WORDS = [
  { word: "退货", x: 0.2, y: 0.7 },
  { word: "退款", x: 0.28, y: 0.62 },
  { word: "售后", x: 0.35, y: 0.55 },
  { word: "return", x: 0.22, y: 0.58 },
  { word: "天气", x: 0.8, y: 0.2 },
  { word: "晴朗", x: 0.85, y: 0.28 },
  { word: "下雨", x: 0.78, y: 0.12 },
  { word: "保修", x: 0.4, y: 0.48 },
  { word: "维修", x: 0.45, y: 0.4 },
  { word: "发票", x: 0.5, y: 0.62 },
];

const W = 340;
const H = 260;

export default function EmbeddingSimilarity() {
  const [selected, setSelected] = useState(0);

  const similarities = useMemo(() => {
    const target = WORDS[selected];
    return WORDS.map((w, i) => ({
      ...w,
      idx: i,
      // 用 2D 距离近似余弦相似度（语义空间可视化）
      dist: Math.sqrt((w.x - target.x) ** 2 + (w.y - target.y) ** 2),
    }))
      .filter((w) => w.idx !== selected)
      .sort((a, b) => a.dist - b.dist);
  }, [selected]);

  function toPx(v: number, _max: number, size: number) {
    return v * (size - 40) + 20;
  }

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full"
            role="img"
            aria-label="语义空间"
          >
            {/* 连线到最相似的 */}
            {similarities.slice(0, 3).map((w) => (
              <line
                key={w.idx}
                x1={toPx(WORDS[selected].x, 1, W)}
                y1={toPx(WORDS[selected].y, 1, H)}
                x2={toPx(w.x, 1, W)}
                y2={toPx(w.y, 1, H)}
                stroke="#3b82f6"
                strokeWidth={1.5}
                strokeDasharray="3 2"
                opacity={0.5}
              />
            ))}
            {/* 词点 */}
            {WORDS.map((w, i) => {
              const isSel = i === selected;
              const rank = similarities.findIndex((s) => s.idx === i);
              const isTop = rank >= 0 && rank < 3;
              return (
                // biome-ignore lint/a11y/useSemanticElements: SVG group acts as button
                <g
                  key={w.word}
                  role="button"
                  tabIndex={-1}
                  className="cursor-pointer"
                  onClick={() => setSelected(i)}
                  aria-label={w.word}
                >
                  <circle
                    cx={toPx(w.x, 1, W)}
                    cy={toPx(w.y, 1, H)}
                    r={isSel ? 8 : 5}
                    fill={isSel ? "#3b82f6" : isTop ? "#3b82f6" : "#94a3b8"}
                    fillOpacity={isSel ? 1 : isTop ? 0.6 : 0.4}
                  />
                  <text
                    x={toPx(w.x, 1, W) + 10}
                    y={toPx(w.y, 1, H) + 3}
                    fontSize={10}
                    className={
                      isSel ? "fill-blue-500 font-bold" : "fill-fd-foreground"
                    }
                  >
                    {w.word}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="text-center text-[10px] text-fd-muted-foreground">
            2D 语义空间（点击词点）
          </div>
        </div>

        <div>
          <div className="mb-1.5 text-xs font-medium text-fd-muted-foreground">
            和「{WORDS[selected].word}」的相似度排名
          </div>
          <div className="space-y-1">
            {similarities.map((w, rank) => (
              <div key={w.idx} className="flex items-center gap-2">
                <span className="w-5 text-right text-[10px] text-fd-muted-foreground">
                  {rank + 1}
                </span>
                <span className="w-14 text-xs text-fd-foreground">
                  {w.word}
                </span>
                <div className="h-3 flex-1 overflow-hidden rounded bg-fd-muted">
                  <div
                    className="h-full rounded transition-all"
                    style={{
                      width: `${Math.max(5, (1 - w.dist) * 100)}%`,
                      backgroundColor: rank < 3 ? "#3b82f6" : "#94a3b8",
                    }}
                  />
                </div>
                <span className="w-8 text-right font-mono text-[10px] text-fd-muted-foreground">
                  {(1 - w.dist).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        点击「退货」：语义相近的「退款」「售后」「return」排名靠前（蓝色），即使字面不同。
        「天气」系列语义无关，相似度低。这就是 embedding
        绕开字面匹配做语义检索的原理。
      </p>
    </div>
  );
}
