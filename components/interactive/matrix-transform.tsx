"use client";

import { useState } from "react";

const W = 320;
const H = 320;
const ORIGIN = { x: W / 2, y: H / 2 };
const UNIT = 26;

type Mat = { a: number; b: number; c: number; d: number };

function apply(m: Mat, x: number, y: number) {
  return { x: m.a * x + m.b * y, y: m.c * x + m.d * y };
}
function toPx(v: { x: number; y: number }) {
  return { x: ORIGIN.x + v.x * UNIT, y: ORIGIN.y - v.y * UNIT };
}

const PRESETS: { name: string; mat: Mat }[] = [
  { name: "恒等", mat: { a: 1, b: 0, c: 0, d: 1 } },
  { name: "缩放", mat: { a: 1.6, b: 0, c: 0, d: 0.6 } },
  { name: "旋转", mat: { a: 0, b: -1, c: 1, d: 0 } },
  { name: "剪切", mat: { a: 1, b: 1, c: 0, d: 1 } },
  { name: "投影(奇异)", mat: { a: 1, b: 0, c: 0, d: 0 } },
];

export default function MatrixTransform() {
  const [m, setM] = useState<Mat>({ a: 1.5, b: 0.5, c: -0.3, d: 1.2 });
  const det = m.a * m.d - m.b * m.c;
  const singular = Math.abs(det) < 0.01;

  const set = (key: keyof Mat) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setM((prev) => ({ ...prev, [key]: Number(e.target.value) }));

  // 网格线范围
  const rng = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  // 沿 i 方向的线（j 固定）：两端点 t=-4..4
  const iLines = rng.map((j) => {
    const p0 = toPx(apply(m, -4, j));
    const p1 = toPx(apply(m, 4, j));
    return { x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y, key: `i-${j}` };
  });
  // 沿 j 方向的线（i 固定）
  const jLines = rng.map((i) => {
    const p0 = toPx(apply(m, i, -4));
    const p1 = toPx(apply(m, i, 4));
    return { x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y, key: `j-${i}` };
  });

  // 原始网格（淡）
  const baseLines = rng.flatMap((k) => {
    const px = toPx({ x: k, y: 0 }).x;
    const py = toPx({ x: 0, y: k }).y;
    return [
      { x1: px, y1: 0, x2: px, y2: H, key: `bx-${k}` },
      { x1: 0, y1: py, x2: W, y2: py, key: `by-${k}` },
    ];
  });

  // 单位正方形 → 平行四边形
  const sq = [
    toPx(apply(m, 0, 0)),
    toPx(apply(m, 1, 0)),
    toPx(apply(m, 1, 1)),
    toPx(apply(m, 0, 1)),
  ];
  const sqPath = `M ${sq[0].x} ${sq[0].y} L ${sq[1].x} ${sq[1].y} L ${sq[2].x} ${sq[2].y} L ${sq[3].x} ${sq[3].y} Z`;

  const iHat = toPx(apply(m, 1, 0));
  const jHat = toPx(apply(m, 0, 1));

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="矩阵线性变换可视化"
      >
        {/* 原始网格 */}
        <g className="text-fd-muted-foreground/15">
          {baseLines.map((l) => (
            <line
              key={l.key}
              x1={l.x1}
              y1={l.y1}
              x2={l.x2}
              y2={l.y2}
              stroke="currentColor"
              strokeWidth={0.5}
            />
          ))}
        </g>
        {/* 坐标轴 */}
        <line
          x1={0}
          y1={ORIGIN.y}
          x2={W}
          y2={ORIGIN.y}
          className="stroke-fd-border"
          strokeWidth={1}
        />
        <line
          x1={ORIGIN.x}
          y1={0}
          x2={ORIGIN.x}
          y2={H}
          className="stroke-fd-border"
          strokeWidth={1}
        />

        {/* 变换后网格 */}
        <g className="text-blue-500/30">
          {iLines.map((l) => (
            <line
              key={l.key}
              x1={l.x1}
              y1={l.y1}
              x2={l.x2}
              y2={l.y2}
              stroke="currentColor"
              strokeWidth={0.7}
            />
          ))}
          {jLines.map((l) => (
            <line
              key={l.key}
              x1={l.x1}
              y1={l.y1}
              x2={l.x2}
              y2={l.y2}
              stroke="currentColor"
              strokeWidth={0.7}
            />
          ))}
        </g>

        {/* 单位正方形变换 */}
        <path d={sqPath} fill="rgba(244,63,94,0.15)" stroke="none" />

        {/* 基向量 i-hat (列1) / j-hat (列2) */}
        <Arrow from={ORIGIN} to={iHat} color="#3b82f6" label="î→" />
        <Arrow from={ORIGIN} to={jHat} color="#f43f5e" label="ĵ→" />
      </svg>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Slider
          label="a (î 的 x)"
          value={m.a}
          onChange={set("a")}
          color="text-blue-500"
        />
        <Slider
          label="c (î 的 y)"
          value={m.c}
          onChange={set("c")}
          color="text-blue-500"
        />
        <Slider
          label="b (ĵ 的 x)"
          value={m.b}
          onChange={set("b")}
          color="text-rose-500"
        />
        <Slider
          label="d (ĵ 的 y)"
          value={m.d}
          onChange={set("d")}
          color="text-rose-500"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-sm">
        <div className="rounded-md bg-fd-muted/40 px-2.5 py-1.5">
          <span className="text-fd-muted-foreground text-xs">
            det = ad−bc ={" "}
          </span>
          <span className={singular ? "text-rose-500" : "text-fd-foreground"}>
            {det.toFixed(2)}
          </span>
        </div>
        {singular && (
          <span className="text-xs text-rose-500">
            行列式为 0：空间被压扁，不可逆（损失了一个维度）
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => setM(p.mat)}
            className="rounded-md border border-fd-border px-2.5 py-1 text-xs hover:bg-fd-muted"
          >
            {p.name}
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        矩阵两列就是基向量 <code>î</code>、<code>ĵ</code>{" "}
        变换后的落点。拖滑块看网格如何被拉伸/旋转/剪切；
        把某一行调成另一行的倍数，det
        归零——空间塌成一条线或一个点，这就是"不可逆"。
      </p>
    </div>
  );
}

function Slider({
  label,
  value,
  onChange,
  color,
}: {
  label: string;
  value: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  color: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-fd-muted-foreground">{label}</span>
        <code className={color}>{value.toFixed(1)}</code>
      </div>
      <input
        type="range"
        min={-2}
        max={2}
        step={0.1}
        value={value}
        onChange={onChange}
        className="w-full accent-blue-500"
      />
    </div>
  );
}

function Arrow({
  from,
  to,
  color,
  label,
}: {
  from: { x: number; y: number };
  to: { x: number; y: number };
  color: string;
  label: string;
}) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const headLen = 8;
  const p1 = {
    x: to.x - headLen * Math.cos(angle - 0.4),
    y: to.y - headLen * Math.sin(angle - 0.4),
  };
  const p2 = {
    x: to.x - headLen * Math.cos(angle + 0.4),
    y: to.y - headLen * Math.sin(angle + 0.4),
  };
  return (
    <g style={{ color }}>
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path
        d={`M ${to.x} ${to.y} L ${p1.x} ${p1.y} L ${p2.x} ${p2.y} Z`}
        fill={color}
      />
      <text
        x={to.x + 6}
        y={to.y - 6}
        fontSize={11}
        fill={color}
        className="font-mono"
      >
        {label}
      </text>
    </g>
  );
}
