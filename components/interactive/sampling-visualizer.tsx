"use client";

import { useMemo, useState } from "react";

const W = 360;
const H = 240;

// 模拟 next-token 的 logits 分布，展示 temperature / top-k / top-p 如何改变采样分布
const RAW_LOGITS = [
  2.1, 1.8, 1.5, 1.1, 0.7, 0.4, 0.1, -0.2, -0.5, -0.8, -1.1, -1.5,
];
const TOKENS = [
  "好",
  "的",
  "啊",
  "呢",
  "吧",
  "了",
  "呀",
  "哦",
  "嘛",
  "哈",
  "嗯",
  "嘿",
];

function softmax(z: number[]) {
  const m = Math.max(...z);
  const e = z.map((v) => Math.exp(v - m));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
}

function toX(i: number, n: number) {
  return ((i + 0.5) / n) * (W - 20) + 10;
}
function toY(p: number) {
  return H - 20 - p * (H - 40);
}

export default function SamplingVisualizer() {
  const [temperature, setTemperature] = useState(0.8);
  const [topP, setTopP] = useState(0.9);
  const [mode, setMode] = useState<"temperature" | "topp">("temperature");

  const { probs, mask } = useMemo(() => {
    const scaled = RAW_LOGITS.map((l) => l / Math.max(0.01, temperature));
    const p = softmax(scaled);
    // top-p mask
    const order = p.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
    let cum = 0;
    const keep = new Set<number>();
    for (const o of order) {
      keep.add(o.i);
      cum += o.v;
      if (cum >= topP) break;
    }
    const m = p.map((_, i) => (mode === "topp" ? keep.has(i) : true));
    // 重归一化保留的
    const keptSum = p.filter((_, i) => m[i]).reduce((a, b) => a + b, 0);
    const finalP = p.map((v, i) => (m[i] ? v / keptSum : 0));
    return { probs: finalP, mask: m };
  }, [temperature, topP, mode]);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="采样策略可视化"
      >
        <line
          x1={0}
          y1={toY(0)}
          x2={W}
          y2={toY(0)}
          className="stroke-fd-border"
          strokeWidth={1}
        />
        {probs.map((p, i) => (
          <g key={TOKENS[i]}>
            <rect
              x={toX(i, probs.length) - 11}
              y={toY(p)}
              width={22}
              height={Math.max(0, toY(0) - toY(p))}
              rx={2}
              fill={mask[i] ? "#3b82f6" : "var(--fd-muted)"}
              opacity={mask[i] ? 0.9 : 0.3}
            />
            <text
              x={toX(i, probs.length)}
              y={toY(0) + 13}
              fontSize={10}
              className="fill-fd-muted-foreground"
              textAnchor="middle"
            >
              {TOKENS[i]}
            </text>
          </g>
        ))}
      </svg>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMode("temperature")}
          className={`rounded-md px-2.5 py-1 text-xs ${mode === "temperature" ? "bg-blue-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          Temperature
        </button>
        <button
          type="button"
          onClick={() => setMode("topp")}
          className={`rounded-md px-2.5 py-1 text-xs ${mode === "topp" ? "bg-blue-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          Top-p
        </button>
      </div>

      <div className="mt-3 space-y-2">
        {mode === "temperature" ? (
          <div className="flex items-center gap-2 text-xs">
            <span className="w-24 text-fd-muted-foreground">temperature</span>
            <input
              type="range"
              min={0.1}
              max={2}
              step={0.1}
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="flex-1 accent-blue-500"
            />
            <code className="w-12 text-right text-fd-foreground">
              {temperature.toFixed(1)}
            </code>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs">
            <span className="w-24 text-fd-muted-foreground">top-p</span>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={topP}
              onChange={(e) => setTopP(Number(e.target.value))}
              className="flex-1 accent-blue-500"
            />
            <code className="w-12 text-right text-fd-foreground">
              {topP.toFixed(2)}
            </code>
          </div>
        )}
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        {mode === "temperature"
          ? "Temperature 调 logits 缩放：低温→分布尖峰（趋近贪心，确定保守）、高温→分布平坦（随机多样）。"
          : "Top-p（核采样）：按概率降序累加，只保留累积达 p 的候选（蓝）、其余置零（灰）。分布尖锐时候选少、平坦时候选多，自适应。"}
      </p>
    </div>
  );
}
