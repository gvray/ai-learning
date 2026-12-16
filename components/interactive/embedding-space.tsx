"use client";

import { useMemo, useState } from "react";

const W = 360;
const H = 300;

// 预设词向量（2D，手工设计体现聚类：动物/交通工具/颜色）
const WORDS: { word: string; x: number; y: number; group: number }[] = [
  // 动物
  { word: "猫", x: 2.5, y: 2.8, group: 0 },
  { word: "狗", x: 3.0, y: 2.3, group: 0 },
  { word: "兔子", x: 2.2, y: 3.3, group: 0 },
  { word: "鱼", x: 3.3, y: 3.2, group: 0 },
  // 交通工具
  { word: "汽车", x: -2.5, y: -2.3, group: 1 },
  { word: "卡车", x: -3.0, y: -1.8, group: 1 },
  { word: "飞机", x: -2.2, y: -3.0, group: 1 },
  { word: "船", x: -3.2, y: -2.8, group: 1 },
  // 颜色
  { word: "红", x: 0.5, y: -3.0, group: 2 },
  { word: "蓝", x: -0.3, y: -3.3, group: 2 },
  { word: "绿", x: 0.8, y: -2.5, group: 2 },
  // 食物
  { word: "苹果", x: 3.5, y: -0.5, group: 3 },
  { word: "面包", x: 3.2, y: 0.3, group: 3 },
];

const GROUP_COLORS = ["#3b82f6", "#f43f5e", "#10b981", "#f59e0b"];
const GROUP_NAMES = ["动物", "交通工具", "颜色", "食物"];

const X_MIN = -4,
  X_MAX = 4,
  Y_MIN = -4,
  Y_MAX = 4;

function toPx(x: number, y: number) {
  return {
    x: ((x - X_MIN) / (X_MAX - X_MIN)) * W,
    y: H - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * H,
  };
}

function cosine(ax: number, ay: number, bx: number, by: number) {
  const dot = ax * bx + ay * by;
  const na = Math.sqrt(ax * ax + ay * ay);
  const nb = Math.sqrt(bx * bx + by * by);
  return dot / (na * nb + 1e-12);
}

export default function EmbeddingSpace() {
  const [selected, setSelected] = useState(0);

  const sims = useMemo(() => {
    return WORDS.map((w, i) => ({
      ...w,
      i,
      sim: cosine(WORDS[selected].x, WORDS[selected].y, w.x, w.y),
    })).sort((a, b) => b.sim - a.sim);
  }, [selected]);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="词向量语义空间"
      >
        <line
          x1={0}
          y1={toPx(0, 0).y}
          x2={W}
          y2={toPx(0, 0).y}
          className="stroke-fd-border"
          strokeWidth={0.8}
        />
        <line
          x1={toPx(0, 0).x}
          y1={0}
          x2={toPx(0, 0).x}
          y2={H}
          className="stroke-fd-border"
          strokeWidth={0.8}
        />

        {/* 选中词到其他词的连线（按相似度透明度） */}
        {WORDS.map((w, i) => {
          if (i === selected) return null;
          const found = sims.find((x) => x.i === i);
          if (!found) return null;
          const s = found.sim;
          const p1 = toPx(WORDS[selected].x, WORDS[selected].y);
          const p2 = toPx(w.x, w.y);
          return (
            <line
              key={`line-${WORDS[selected].word}-${w.word}`}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={GROUP_COLORS[w.group]}
              strokeWidth={s > 0.5 ? 1.5 : 0.5}
              opacity={Math.max(0.1, s)}
            />
          );
        })}

        {/* 词点 */}
        {WORDS.map((w, i) => {
          const p = toPx(w.x, w.y);
          const isSel = i === selected;
          return (
            // biome-ignore lint/a11y/useSemanticElements: SVG group acts as button
            <g
              key={w.word}
              role="button"
              tabIndex={-1}
              onClick={() => setSelected(i)}
              style={{ cursor: "pointer" }}
              aria-label={w.word}
            >
              <circle
                cx={p.x}
                cy={p.y}
                r={isSel ? 9 : 6}
                fill={GROUP_COLORS[w.group]}
                stroke={isSel ? "white" : "none"}
                strokeWidth={2}
              />
              <text
                x={p.x}
                y={p.y - 13}
                fontSize={11}
                className="fill-fd-foreground"
                textAnchor="middle"
                fontWeight={isSel ? "bold" : "normal"}
              >
                {w.word}
              </text>
            </g>
          );
        })}
      </svg>

      {/* 图例 */}
      <div className="mt-2 flex flex-wrap gap-2">
        {GROUP_NAMES.map((n, i) => (
          <span
            key={n}
            className="flex items-center gap-1 text-xs text-fd-muted-foreground"
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ background: GROUP_COLORS[i] }}
            />
            {n}
          </span>
        ))}
      </div>

      {/* 相似度排序 */}
      <div className="mt-3">
        <div className="text-xs text-fd-muted-foreground mb-1">
          点击词点，查看与「{WORDS[selected].word}」的余弦相似度排序：
        </div>
        <div className="flex flex-wrap gap-1.5">
          {sims.slice(1, 6).map((s) => (
            <span
              key={s.i}
              className="rounded px-2 py-0.5 text-xs font-mono"
              style={{
                background: `${GROUP_COLORS[s.group]}22`,
                color: GROUP_COLORS[s.group],
              }}
            >
              {s.word} {s.sim.toFixed(2)}
            </span>
          ))}
        </div>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        语义空间里同类词聚成一团（动物/交通工具/颜色/食物），不同类远离。点一个词看相似度排序：
        同类高（&gt;0.7）、异类低甚至负。这就是 embedding
        把语义编码进几何的方式——相似词向量靠近。
      </p>
    </div>
  );
}
