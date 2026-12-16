"use client";

import { useMemo, useState } from "react";

const W = 360;
const H = 240;
// 展示缩放点积：Q·K 的原始 scores vs 除以 √d_k 后的 softmax
// d_k 越大，未缩放 scores 数值越大，softmax 越饱和（一个 1 其他 0）
function softmax(z: number[]) {
  const m = Math.max(...z);
  const e = z.map((v) => Math.exp(v - m));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
}

export default function SoftmaxScaling() {
  const [d_k, setDk] = useState(64);
  const [scaled, setScaled] = useState(true);

  const probs = useMemo(() => {
    // 模拟 6 个 key 的点积：基础分数 + 随 d_k 增大的方差
    const base = [2.0, 1.5, 1.0, 0.5, 0.0, -0.5];
    // 点积方差随 d_k 增大：scores ≈ base * sqrt(d_k)
    const raw = base.map((b) => b * Math.sqrt(d_k) * 0.8);
    const s = scaled ? raw.map((v) => v / Math.sqrt(d_k)) : raw;
    return softmax(s);
  }, [d_k, scaled]);

  function toX(i: number, n: number) {
    return ((i + 0.5) / n) * (W - 30) + 15;
  }
  function toY(p: number) {
    return H - 20 - p * (H - 40);
  }

  const maxProb = Math.max(...probs);
  const entropy = -probs.reduce(
    (a, p) => a + (p > 1e-12 ? p * Math.log(p) : 0),
    0,
  );
  const saturated = maxProb > 0.95;

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="缩放点积 softmax"
      >
        {/* 基线 */}
        <line
          x1={0}
          y1={toY(0)}
          x2={W}
          y2={toY(0)}
          className="stroke-fd-border"
          strokeWidth={1}
        />
        <line
          x1={0}
          y1={toY(1)}
          x2={W}
          y2={toY(1)}
          className="stroke-fd-border"
          strokeWidth={0.5}
          strokeDasharray="3 3"
        />
        <text
          x={4}
          y={toY(1) - 3}
          fontSize={9}
          className="fill-fd-muted-foreground"
        >
          1.0
        </text>
        <text
          x={4}
          y={toY(0) - 3}
          fontSize={9}
          className="fill-fd-muted-foreground"
        >
          0
        </text>

        {/* 概率柱 */}
        {probs.map((p, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static probability bars, index is stable
          <g key={i}>
            <rect
              x={toX(i, probs.length) - 18}
              y={toY(p)}
              width={36}
              height={toY(0) - toY(p)}
              rx={3}
              fill={saturated ? "#f43f5e" : "#3b82f6"}
              opacity={0.85}
            />
            <text
              x={toX(i, probs.length)}
              y={toY(p) - 5}
              fontSize={9}
              className="fill-fd-foreground"
              textAnchor="middle"
            >
              {p.toFixed(2)}
            </text>
          </g>
        ))}
      </svg>

      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="w-16 text-fd-muted-foreground">d_k</span>
          <input
            type="range"
            min={8}
            max={512}
            step={8}
            value={d_k}
            onChange={(e) => setDk(Number(e.target.value))}
            className="flex-1 accent-blue-500"
          />
          <code className="w-12 text-right text-fd-foreground">{d_k}</code>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setScaled(true)}
            className={`rounded-md px-2.5 py-1 text-xs ${scaled ? "bg-blue-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
          >
            缩放 ÷√d_k
          </button>
          <button
            type="button"
            onClick={() => setScaled(false)}
            className={`rounded-md px-2.5 py-1 text-xs ${!scaled ? "bg-rose-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
          >
            不缩放
          </button>
        </div>
      </div>

      <div className="mt-3 grid gap-2 font-mono text-sm sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-md bg-fd-muted/40 px-2.5 py-1.5">
          <span className="text-fd-muted-foreground text-xs">最大概率</span>
          <span className={saturated ? "text-rose-500" : "text-blue-500"}>
            {maxProb.toFixed(3)}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-md bg-fd-muted/40 px-2.5 py-1.5">
          <span className="text-fd-muted-foreground text-xs">
            熵（分布均匀度）
          </span>
          <span className="text-fd-foreground">{entropy.toFixed(3)}</span>
        </div>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        调大 d_k 再切到「不缩放」：点积数值随 d_k 增大，softmax 饱和——最大项压成
        ~1、其他趋 0（变红）， 梯度消失。切回「缩放 ÷√d_k」：除以 √d_k
        把方差拉回 1，分布健康（蓝）。这就是缩放点积注意力的必要。
      </p>
    </div>
  );
}
