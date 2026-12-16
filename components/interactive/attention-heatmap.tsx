"use client";

import { useState } from "react";

// 自注意力热力图：展示"bank"在不同句子里关注不同 token
const SENTENCES: { text: string; tokens: string[]; focus: number }[] = [
  {
    text: "我 去 bank 存 钱",
    tokens: ["我", "去", "bank", "存", "钱"],
    focus: 3,
  }, // 关注"存钱"→金融机构
  {
    text: "river bank 的 草",
    tokens: ["river", "bank", "的", "草", "绿"],
    focus: 0,
  }, // 关注"river"→河岸
  {
    text: "bank 发行 了 股票",
    tokens: ["bank", "发行", "了", "股票", "涨"],
    focus: 3,
  }, // 关注"股票"→金融机构
];

const cellSize = 44;
const labelW = 56;

export default function AttentionHeatmap() {
  const [sentIdx, setSentIdx] = useState(0);
  const sent = SENTENCES[sentIdx];
  const n = sent.tokens.length;

  // 预设注意力权重：查询词是 "bank"（index 2 或 0 或 ...），展示它对各 token 的关注
  // 用简单启发式生成：bank 关注 focus 词和它自己
  const bankIdx = sent.tokens.indexOf("bank");
  const weights: number[] = sent.tokens.map((_, i) => {
    if (i === bankIdx) return 0.15;
    if (i === sent.focus) return 0.55;
    // 衰减
    const d = Math.abs(i - bankIdx);
    return Math.max(0.02, 0.2 / (d + 1));
  });
  // 归一化
  const sum = weights.reduce((a, b) => a + b, 0);
  const norm = weights.map((w) => w / sum);

  const gridW = labelW + n * cellSize;
  const gridH = 40 + n * cellSize;

  function heatColor(v: number) {
    // 0→透明, 1→深蓝
    const a = 0.08 + v * 0.85;
    return `rgba(59, 130, 246, ${a.toFixed(2)})`;
  }

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${gridW} ${gridH}`}
        className="w-full"
        role="img"
        aria-label="自注意力热力图"
      >
        {/* 列标签（被关注 token） */}
        {sent.tokens.map((t, j) => (
          <text
            key={`col-${t}`}
            x={labelW + j * cellSize + cellSize / 2}
            y={28}
            fontSize={11}
            className="fill-fd-muted-foreground"
            textAnchor="middle"
          >
            {t}
          </text>
        ))}
        {/* 行：只展示 bank 这一行作为查询 */}
        <text
          x={labelW - 6}
          y={40 + bankIdx * cellSize + cellSize / 2 + 4}
          fontSize={11}
          className="fill-blue-500"
          textAnchor="end"
          fontWeight="bold"
        >
          bank
        </text>

        {/* 画 n 行，但只 bank 行有高亮 */}
        {sent.tokens.map((rowTok, i) => (
          <g key={`row-${rowTok}`}>
            {sent.tokens.map((colTok, j) => {
              const v = i === bankIdx ? norm[j] : 0;
              return (
                <rect
                  key={`cell-${rowTok}-${colTok}`}
                  x={labelW + j * cellSize}
                  y={40 + i * cellSize}
                  width={cellSize}
                  height={cellSize}
                  fill={i === bankIdx ? heatColor(v) : "var(--fd-muted)"}
                  stroke="var(--fd-border)"
                  strokeWidth={0.5}
                />
              );
            })}
            {i === bankIdx &&
              sent.tokens.map((colTok, j) => (
                <text
                  key={`val-${rowTok}-${colTok}`}
                  x={labelW + j * cellSize + cellSize / 2}
                  y={40 + i * cellSize + cellSize / 2 + 4}
                  fontSize={10}
                  className="fill-fd-foreground"
                  textAnchor="middle"
                  fontWeight="bold"
                >
                  {norm[j].toFixed(2)}
                </text>
              ))}
          </g>
        ))}
      </svg>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {SENTENCES.map((s, i) => (
          <button
            key={s.text}
            type="button"
            onClick={() => setSentIdx(i)}
            className={`rounded-md px-2.5 py-1 text-xs ${sentIdx === i ? "bg-fd-primary text-fd-primary-foreground" : "border border-fd-border hover:bg-fd-muted"}`}
          >
            {s.text}
          </button>
        ))}
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        热力图每格是 attention 权重：行=查询 token（bank）、列=被关注
        token，越深权重越高。 同一个 "bank"
        在"存钱"句里关注"存/钱"（→金融机构义），在"river
        bank"里关注"river"（→河岸义）。 这就是上下文
        embedding：注意力让同一个词在不同语境下聚合不同信息、得到不同表示。
      </p>
    </div>
  );
}
