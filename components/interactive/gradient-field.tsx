"use client";

import { useState } from "react";

const W = 320;
const H = 320;
const X_MIN = -3;
const X_MAX = 4;
const Y_MIN = -3;
const Y_MAX = 4;

// L(w1,w2) = w1² + 3*w1*w2 + w2²
function L(w1: number, w2: number) {
  return w1 * w1 + 3 * w1 * w2 + w2 * w2;
}
function gradL(w1: number, w2: number) {
  return { dw1: 2 * w1 + 3 * w2, dw2: 3 * w1 + 2 * w2 };
}

function toPx(w1: number, w2: number) {
  return {
    x: ((w1 - X_MIN) / (X_MAX - X_MIN)) * W,
    y: H - ((w2 - Y_MIN) / (Y_MAX - Y_MIN)) * H,
  };
}

// 等高线：marching squares，对每个网格单元找穿越 level 的边，取中点连成线段。
function contour(level: number, step = 0.2) {
  const segs: { x1: number; y1: number; x2: number; y2: number }[] = [];
  const interp = (a: number, b: number, va: number, vb: number) => {
    const t = (level - va) / (vb - va);
    return a + t * (b - a);
  };
  for (let i = 0; i < Math.floor((X_MAX - X_MIN) / step); i++) {
    for (let j = 0; j < Math.floor((Y_MAX - Y_MIN) / step); j++) {
      const w1a = X_MIN + i * step;
      const w1b = w1a + step;
      const w2a = Y_MIN + j * step;
      const w2b = w2a + step;
      const v00 = L(w1a, w2a);
      const v10 = L(w1b, w2a);
      const v11 = L(w1b, w2b);
      const v01 = L(w1a, w2b);
      // 4 条边，找出穿越的点
      const pts: { x: number; y: number }[] = [];
      if ((v00 - level) * (v10 - level) < 0)
        pts.push(toPx(interp(w1a, w1b, v00, v10), w2a));
      if ((v10 - level) * (v11 - level) < 0)
        pts.push(toPx(w1b, interp(w2a, w2b, v10, v11)));
      if ((v01 - level) * (v11 - level) < 0)
        pts.push(toPx(interp(w1a, w1b, v01, v11), w2b));
      if ((v00 - level) * (v01 - level) < 0)
        pts.push(toPx(w1a, interp(w2a, w2b, v00, v01)));
      if (pts.length === 2) {
        segs.push({ x1: pts[0].x, y1: pts[0].y, x2: pts[1].x, y2: pts[1].y });
      }
    }
  }
  return segs;
}

export default function GradientField() {
  const [lr, setLr] = useState(0.05);
  const [path, setPath] = useState<{ w1: number; w2: number }[]>([
    { w1: 1.0, w2: 2.0 },
  ]);

  const cur = path[path.length - 1];
  const g = gradL(cur.w1, cur.w2);
  const gLen = Math.hypot(g.dw1, g.dw2);

  const step = () => {
    const last = path[path.length - 1];
    const gr = gradL(last.w1, last.w2);
    const next = { w1: last.w1 - lr * gr.dw1, w2: last.w2 - lr * gr.dw2 };
    setPath([...path, next]);
  };
  const reset = () => {
    setPath([{ w1: 1.0, w2: 2.0 }]);
  };

  // 等高线 levels
  const levels = [1, 3, 6, 10, 15, 22, 30];
  const o = toPx(0, 0);

  // 梯度向量箭头（缩放显示）
  const scale = 0.4;
  const gradEnd = toPx(cur.w1 + g.dw1 * scale, cur.w2 + g.dw2 * scale);
  const negGradEnd = toPx(cur.w1 - g.dw1 * scale, cur.w2 - g.dw2 * scale);
  const curPx = toPx(cur.w1, cur.w2);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="梯度与等高线可视化"
      >
        {/* 等高线 */}
        {levels.map((lv) => {
          const segs = contour(lv);
          return segs.map((s) => (
            <line
              key={`c-${lv}-${s.x1.toFixed(1)}-${s.y1.toFixed(1)}`}
              x1={s.x1}
              y1={s.y1}
              x2={s.x2}
              y2={s.y2}
              className="stroke-blue-500/40"
              strokeWidth={0.8}
            />
          ));
        })}
        {/* 轴 */}
        <line
          x1={0}
          y1={o.y}
          x2={W}
          y2={o.y}
          className="stroke-fd-border"
          strokeWidth={1}
        />
        <line
          x1={o.x}
          y1={0}
          x2={o.x}
          y2={H}
          className="stroke-fd-border"
          strokeWidth={1}
        />

        {/* 路径 */}
        {path.map((p, i) => {
          const px = toPx(p.w1, p.w2);
          if (i === 0) return null;
          const prev = toPx(path[i - 1].w1, path[i - 1].w2);
          return (
            <line
              key={`path-${prev.x.toFixed(1)}-${prev.y.toFixed(1)}`}
              x1={prev.x}
              y1={prev.y}
              x2={px.x}
              y2={px.y}
              className="stroke-emerald-500"
              strokeWidth={1.5}
              markerEnd="url(#arrow)"
            />
          );
        })}
        <defs>
          <marker
            id="arrow"
            markerWidth="6"
            markerHeight="6"
            refX="3"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L6,3 L0,6 Z" className="fill-emerald-500" />
          </marker>
        </defs>

        {/* 当前点 */}
        <circle cx={curPx.x} cy={curPx.y} r={4} className="fill-emerald-600" />

        {/* 梯度向量（红，上升方向） */}
        <line
          x1={curPx.x}
          y1={curPx.y}
          x2={gradEnd.x}
          y2={gradEnd.y}
          className="stroke-rose-500"
          strokeWidth={2}
        />
        {/* 负梯度向量（蓝，下降方向） */}
        <line
          x1={curPx.x}
          y1={curPx.y}
          x2={negGradEnd.x}
          y2={negGradEnd.y}
          className="stroke-blue-500"
          strokeWidth={2}
          strokeDasharray="4 2"
        />
      </svg>

      <div className="mt-4 grid gap-2 font-mono text-sm sm:grid-cols-2">
        <Readout
          label="当前 (w1,w2)"
          value={`(${cur.w1.toFixed(2)}, ${cur.w2.toFixed(2)})`}
        />
        <Readout label="L" value={L(cur.w1, cur.w2).toFixed(2)} />
        <Readout
          label="∇L"
          value={`(${g.dw1.toFixed(2)}, ${g.dw2.toFixed(2)})`}
          color="text-rose-500"
        />
        <Readout label="|∇L|" value={gLen.toFixed(2)} />
      </div>

      <div className="mt-3 space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-fd-muted-foreground">学习率</span>
          <code className="text-fd-foreground">{lr.toFixed(3)}</code>
        </div>
        <input
          type="range"
          min={0.005}
          max={0.15}
          step={0.005}
          value={lr}
          onChange={(e) => setLr(Number(e.target.value))}
          className="w-full accent-emerald-500"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={step}
          className="rounded-md bg-fd-primary px-3 py-1.5 text-sm text-fd-primary-foreground hover:opacity-90"
        >
          沿负梯度走一步
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-md border border-fd-border px-3 py-1.5 text-sm hover:bg-fd-muted"
        >
          重置
        </button>
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        蓝点云是等高线（同 L 值）。红色实线 = 梯度方向（上升最快），蓝色虚线 =
        负梯度（下降最快），
        垂直于等高线。点"走一步"看绿色路径如何沿负梯度下山。试把学习率调大，看路径震荡甚至发散。
      </p>
    </div>
  );
}

function Readout({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-md bg-fd-muted/40 px-2.5 py-1.5">
      <span className="text-fd-muted-foreground text-xs">{label}</span>
      <span className={color}>{value}</span>
    </div>
  );
}
