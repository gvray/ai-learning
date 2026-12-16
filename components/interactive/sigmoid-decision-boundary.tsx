"use client";

import { useState } from "react";

const W = 320;
const H = 280;
const X_MIN = -3;
const X_MAX = 3;
const Y_MIN = -3;
const Y_MAX = 3;

function sigmoid(z: number) {
  return 1 / (1 + Math.exp(-z));
}

export default function SigmoidDecisionBoundary() {
  const [w1, setW1] = useState(1.2);
  const [w2, setW2] = useState(0.8);
  const [b, setB] = useState(0);

  function toPx(x: number, y: number) {
    return {
      x: ((x - X_MIN) / (X_MAX - X_MIN)) * W,
      y: H - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * H,
    };
  }

  // 决策边界: w1 x1 + w2 x2 + b = 0 → x2 = -(w1 x1 + b)/w2
  // 画为像素点热图：每像素算 p，按颜色填充
  const cell = 16;
  const cells = [];
  for (let py = 0; py < H; py += cell) {
    for (let px = 0; px < W; px += cell) {
      const x1 = X_MIN + (px / W) * (X_MAX - X_MIN);
      const x2 = Y_MAX - (py / H) * (Y_MAX - Y_MIN);
      const p = sigmoid(w1 * x1 + w2 * x2 + b);
      const op = 0.15 + p * 0.55;
      cells.push(
        <rect
          key={`c-${px}-${py}`}
          x={px}
          y={py}
          width={cell}
          height={cell}
          fill={p > 0.5 ? "#3b82f6" : "#f43f5e"}
          opacity={op}
        />,
      );
    }
  }

  // 决策边界线 w1 x1 + w2 x2 + b = 0
  // 取两个 x1 端点算 x2
  const x1a = X_MIN;
  const x1b = X_MAX;
  const x2a =
    -(w1 * x1a + b) / (Math.abs(w2) < 0.01 ? 0.01 * Math.sign(w2 || 1) : w2);
  const x2b =
    -(w1 * x1b + b) / (Math.abs(w2) < 0.01 ? 0.01 * Math.sign(w2 || 1) : w2);
  const pa = toPx(x1a, x2a);
  const pb = toPx(x1b, x2b);

  const o = toPx(0, 0);

  // 测试点
  const testX = 1.0;
  const testY = 1.0;
  const testZ = w1 * testX + w2 * testY + b;
  const testP = sigmoid(testZ);
  const testPx = toPx(testX, testY);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="逻辑回归决策边界"
      >
        {cells}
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
        {/* 决策边界 */}
        <line
          x1={pa.x}
          y1={pa.y}
          x2={pb.x}
          y2={pb.y}
          className="stroke-fd-foreground"
          strokeWidth={2}
          strokeDasharray="5 3"
        />
        {/* 测试点 */}
        <circle cx={testPx.x} cy={testPx.y} r={5} fill="#000" opacity={0.8} />
      </svg>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Slider
          label="w1 (x1 权重)"
          min={-2}
          max={2}
          step={0.1}
          value={w1}
          onChange={setW1}
        />
        <Slider
          label="w2 (x2 权重)"
          min={-2}
          max={2}
          step={0.1}
          value={w2}
          onChange={setW2}
        />
        <Slider
          label="b (偏置)"
          min={-2}
          max={2}
          step={0.1}
          value={b}
          onChange={setB}
        />
      </div>

      <div className="mt-3 rounded-md bg-fd-muted/40 p-3 font-mono text-sm">
        <div>
          z = {w1.toFixed(1)}·x1 + {w2.toFixed(1)}·x2 + ({b.toFixed(1)})
        </div>
        <div className="mt-1 text-fd-muted-foreground text-xs">
          测试点 (1, 1): z = {testZ.toFixed(2)}, p = {testP.toFixed(3)} → 预测{" "}
          <span className={testP > 0.5 ? "text-blue-500" : "text-rose-500"}>
            {testP > 0.5 ? "正类" : "负类"}
          </span>
        </div>
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        蓝区是 P(正类)&gt;0.5，红区是 P&lt;0.5，黑虚线是决策边界（z=0）。调 w
        看边界如何倾斜，调 b 看如何平移——
        这就是逻辑回归的线性决策边界，永远是一条直线。
      </p>
    </div>
  );
}

function Slider({
  label,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-fd-muted-foreground">{label}</span>
        <code className="text-fd-foreground">{value.toFixed(1)}</code>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-blue-500"
      />
    </div>
  );
}
