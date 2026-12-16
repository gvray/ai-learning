"use client";

import { useMemo, useState } from "react";

const W = 360;
const H = 240;

// 模拟训练/验证 loss 曲线
// 容量 (capacity) 越大 → 模型越强：训练 loss 更低，但验证 loss 更易反弹（过拟合）
// 正则 (reg) 越大 → 抑制过拟合：验证 loss 反弹减弱
function genCurves(capacity: number, reg: number, epochs: number) {
  // capacity 1-5, reg 0-5
  const train: number[] = [];
  const val: number[] = [];
  const overfit = Math.max(0, (capacity - 2) * 0.12) * (1 - reg * 0.18); // 容量大+正则少→过拟合
  for (let e = 0; e < epochs; e++) {
    const p = e / epochs;
    // 训练 loss：指数下降到 floor
    const tFloor = 0.05 + (5 - capacity) * 0.06;
    const t = tFloor + (1.5 - tFloor) * Math.exp(-4 * p);
    train.push(t);
    // 验证 loss：先随训练降，后随过拟合升
    const noiseFloor = 0.15 + (5 - capacity) * 0.05;
    const vBase = noiseFloor + (1.5 - noiseFloor) * Math.exp(-3.2 * p);
    const vRise = overfit * p ** 2 * 4; // 后期上升
    val.push(vBase + vRise);
  }
  return { train, val };
}

function toY(v: number) {
  const Y_MAX = 1.8,
    Y_MIN = 0;
  return H - 20 - ((v - Y_MIN) / (Y_MAX - Y_MIN)) * (H - 30);
}
function toX(i: number, n: number) {
  return (i / (n - 1)) * (W - 20) + 10;
}

export default function TrainingDiagnosis() {
  const [capacity, setCapacity] = useState(3);
  const [reg, setReg] = useState(1);

  const { train, val } = useMemo(
    () => genCurves(capacity, reg, 40),
    [capacity, reg],
  );

  const trainPath = train
    .map(
      (v, i) =>
        `${i === 0 ? "M" : "L"} ${toX(i, 40).toFixed(1)} ${toY(v).toFixed(1)}`,
    )
    .join(" ");
  const valPath = val
    .map(
      (v, i) =>
        `${i === 0 ? "M" : "L"} ${toX(i, 40).toFixed(1)} ${toY(v).toFixed(1)}`,
    )
    .join(" ");

  // 诊断
  const minVal = Math.min(...val);
  const lastVal = val[val.length - 1];
  const gap = lastVal - train[train.length - 1];
  const status =
    minVal > 0.55
      ? {
          label: "欠拟合",
          color: "text-amber-500",
          hint: "训练验证都高 → 加容量/升 lr/多训",
        }
      : gap > 0.25
        ? {
            label: "过拟合",
            color: "text-rose-500",
            hint: "训练降但验证反弹 → 早停/正则/数据增强",
          }
        : {
            label: "理想",
            color: "text-emerald-500",
            hint: "训练验证都低且接近 → 泛化好",
          };

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="训练诊断曲线"
      >
        {/* 网格 */}
        {[0.5, 1.0, 1.5].map((v) => (
          <line
            key={v}
            x1={0}
            y1={toY(v)}
            x2={W}
            y2={toY(v)}
            className="stroke-fd-border"
            strokeWidth={0.5}
            strokeDasharray="2 3"
          />
        ))}
        <text
          x={4}
          y={toY(0) - 2}
          fontSize={9}
          className="fill-fd-muted-foreground"
        >
          0
        </text>
        <text
          x={4}
          y={toY(1.5) + 10}
          fontSize={9}
          className="fill-fd-muted-foreground"
        >
          1.5
        </text>

        {/* 训练曲线 */}
        <path d={trainPath} fill="none" stroke="#3b82f6" strokeWidth={2.2} />
        {/* 验证曲线 */}
        <path
          d={valPath}
          fill="none"
          stroke="#f43f5e"
          strokeWidth={2.2}
          strokeDasharray="5 3"
        />
      </svg>

      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="w-20 text-fd-muted-foreground">模型容量</span>
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
            className="flex-1 accent-blue-500"
          />
          <code className="text-fd-foreground w-6 text-right">{capacity}</code>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="w-20 text-fd-muted-foreground">正则强度</span>
          <input
            type="range"
            min={0}
            max={5}
            step={1}
            value={reg}
            onChange={(e) => setReg(Number(e.target.value))}
            className="flex-1 accent-emerald-500"
          />
          <code className="text-fd-foreground w-6 text-right">{reg}</code>
        </div>
      </div>

      <div className="mt-3 grid gap-2 font-mono text-sm sm:grid-cols-3">
        <Readout
          label="训练 loss"
          value={train[train.length - 1].toFixed(3)}
          color="text-blue-500"
        />
        <Readout
          label="验证 loss"
          value={lastVal.toFixed(3)}
          color="text-rose-500"
        />
        <Readout label="诊断" value={status.label} color={status.color} />
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        实线=训练 loss，虚线=验证
        loss。调高容量看训练降更低但验证反弹（过拟合）；加正则看反弹被抑制；
        容量太低则训练验证都高（欠拟合）。{status.hint}。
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
