"use client";

import { useState } from "react";

const W = 360;
const H = 260;
const X_MIN = -3;
const X_MAX = 3;
const Y_MIN = -2;
const Y_MAX = 8;

function fx(x: number) {
  return x * x; // f(x)=x²
}
function fprime(x: number) {
  return 2 * x;
}

function toPx(x: number, y: number) {
  return {
    x: ((x - X_MIN) / (X_MAX - X_MIN)) * W,
    y: H - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * H,
  };
}

export default function DerivativeTangent() {
  const [x, setX] = useState(1.2);
  const y = fx(x);
  const slope = fprime(x);

  // 曲线点
  const curvePts = [];
  for (let i = 0; i <= 120; i++) {
    const xv = X_MIN + ((X_MAX - X_MIN) * i) / 120;
    curvePts.push(toPx(xv, fx(xv)));
  }
  const curvePath = curvePts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  // 切线：过 (x,y) 斜率 slope，画 x ± 1.2 范围
  const dx = 1.3;
  const t0 = toPx(x - dx, y - slope * dx);
  const t1 = toPx(x + dx, y + slope * dx);

  // 坐标轴
  const o = toPx(0, 0);
  const xAxisY = toPx(X_MIN, 0).y;

  // 标注斜率三角形：在切线上走 dx=0.5，标 dy
  const triDx = 0.5;
  const triDy = slope * triDx;
  const a = toPx(x, y);
  const b = toPx(x + triDx, y);
  const c = toPx(x + triDx, y + triDy);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="导数=切线斜率可视化"
      >
        {/* 网格 */}
        {Array.from({ length: 13 }, (_, i) => {
          const gx = X_MIN + i * 0.5;
          const px = toPx(gx, 0).x;
          return (
            <line
              key={`gx-${gx.toFixed(1)}`}
              x1={px}
              y1={0}
              x2={px}
              y2={H}
              className="text-fd-muted-foreground/15"
              stroke="currentColor"
              strokeWidth={0.5}
            />
          );
        })}
        {Array.from({ length: 11 }, (_, i) => {
          const gy = Y_MIN + i;
          const py = toPx(0, gy).y;
          return (
            <line
              key={`gy-${gy.toFixed(1)}`}
              x1={0}
              y1={py}
              x2={W}
              y2={py}
              className="text-fd-muted-foreground/15"
              stroke="currentColor"
              strokeWidth={0.5}
            />
          );
        })}
        {/* 轴 */}
        <line
          x1={0}
          y1={xAxisY}
          x2={W}
          y2={xAxisY}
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

        {/* 曲线 */}
        <path
          d={curvePath}
          fill="none"
          className="stroke-blue-500"
          strokeWidth={2.2}
        />

        {/* 切线 */}
        <line
          x1={t0.x}
          y1={t0.y}
          x2={t1.x}
          y2={t1.y}
          className="stroke-rose-500"
          strokeWidth={2}
          strokeDasharray="5 3"
        />

        {/* 斜率三角形 */}
        <g className="text-rose-500/70">
          <line
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke="currentColor"
            strokeWidth={1}
          />
          <line
            x1={b.x}
            y1={b.y}
            x2={c.x}
            y2={c.y}
            stroke="currentColor"
            strokeWidth={1}
          />
          <text
            x={(a.x + b.x) / 2}
            y={b.y + 11}
            fontSize={9}
            fill="currentColor"
            textAnchor="middle"
            className="font-mono"
          >
            Δx
          </text>
          <text
            x={b.x + 4}
            y={(b.y + c.y) / 2 + 3}
            fontSize={9}
            fill="currentColor"
            className="font-mono"
          >
            Δy={triDy.toFixed(2)}
          </text>
        </g>

        {/* 切点 */}
        <circle cx={a.x} cy={a.y} r={4} className="fill-rose-600" />
      </svg>

      <div className="mt-4 grid gap-2 font-mono text-sm sm:grid-cols-3">
        <Readout label="x" value={x.toFixed(2)} />
        <Readout label="f(x) = x²" value={y.toFixed(2)} />
        <Readout
          label="f'(x) = 2x"
          value={slope.toFixed(2)}
          color={
            slope > 0
              ? "text-emerald-500"
              : slope < 0
                ? "text-rose-500"
                : "text-fd-muted-foreground"
          }
        />
      </div>

      <div className="mt-3 space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-fd-muted-foreground">拖动 x</span>
          <code className="text-fd-foreground">{x.toFixed(2)}</code>
        </div>
        <input
          type="range"
          min={X_MIN}
          max={X_MAX}
          step={0.05}
          value={x}
          onChange={(e) => setX(Number(e.target.value))}
          className="w-full accent-rose-500"
        />
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        红色虚线是 <code>x</code> 处的切线，其斜率 = 导数 <code>f'(x)=2x</code>
        。 拖到 x=0
        看斜率归零（极值点）；左侧斜率为负（函数下降），右侧为正（上升）。Δy/Δx
        即斜率的几何定义。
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
