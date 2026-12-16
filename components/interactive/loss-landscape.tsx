"use client";

import { useState } from "react";

// 一组数据点，一个异常点，三种损失拟合直线，看异常点如何拉偏 MSE
const W = 360;
const H = 240;

const NORMAL = [
  { x: 1, y: 2.1 },
  { x: 2, y: 3.9 },
  { x: 3, y: 6.2 },
  { x: 4, y: 7.8 },
  { x: 5, y: 10.1 },
  { x: 6, y: 12.0 },
  { x: 7, y: 13.9 },
  { x: 8, y: 16.2 },
];
const OUTLIER = { x: 4.5, y: 35 };

type LossType = "mse" | "mae" | "huber";

function fitLine(loss: LossType, withOutlier: boolean) {
  const pts = withOutlier ? [...NORMAL, OUTLIER] : NORMAL;
  // 梯度下降拟合 y = w x + b
  let w = 0,
    b = 0;
  const lr = 0.01;
  const delta = 3.0; // huber delta
  for (let e = 0; e < 2000; e++) {
    let gw = 0,
      gb = 0;
    for (const p of pts) {
      const r = w * p.x + b - p.y;
      let dloss: number;
      if (loss === "mse") dloss = r;
      else if (loss === "mae") dloss = Math.sign(r);
      else dloss = Math.abs(r) <= delta ? r : delta * Math.sign(r);
      gw += dloss * p.x;
      gb += dloss;
    }
    const n = pts.length;
    w -= (lr * gw) / n;
    b -= (lr * gb) / n;
  }
  return { w, b };
}

export default function LossLandscape() {
  const [loss, setLoss] = useState<LossType>("mse");
  const [showOutlier, setShowOutlier] = useState(true);

  const { w, b } = fitLine(loss, showOutlier);

  const X_MIN = 0,
    X_MAX = 10,
    Y_MIN = 0,
    Y_MAX = showOutlier ? 40 : 20;
  function toPx(x: number, y: number) {
    return {
      x: ((x - X_MIN) / (X_MAX - X_MIN)) * W,
      y: H - 10 - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * (H - 20),
    };
  }

  const a = toPx(0, b);
  const c = toPx(X_MAX, w * X_MAX + b);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="不同损失函数对异常值的鲁棒性"
      >
        <line
          x1={0}
          y1={H - 10}
          x2={W}
          y2={H - 10}
          className="stroke-fd-border"
          strokeWidth={1}
        />
        <line
          x1={toPx(0, 0).x}
          y1={0}
          x2={toPx(0, 0).x}
          y2={H}
          className="stroke-fd-border"
          strokeWidth={1}
        />

        {/* 拟合直线 */}
        <line
          x1={a.x}
          y1={a.y}
          x2={c.x}
          y2={c.y}
          className="stroke-emerald-500"
          strokeWidth={2.2}
        />

        {/* 正常点 */}
        {NORMAL.map((p) => {
          const q = toPx(p.x, p.y);
          return (
            <circle
              key={`n-${p.x}`}
              cx={q.x}
              cy={q.y}
              r={3.5}
              className="fill-blue-500"
            />
          );
        })}
        {/* 异常点 */}
        {showOutlier && (
          <circle
            cx={toPx(OUTLIER.x, OUTLIER.y).x}
            cy={toPx(OUTLIER.x, OUTLIER.y).y}
            r={5}
            className="fill-rose-500"
          />
        )}
      </svg>

      <div className="mt-3 flex flex-wrap gap-2">
        {(["mse", "mae", "huber"] as LossType[]).map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLoss(l)}
            className={`rounded-md px-3 py-1.5 text-sm font-mono ${loss === l ? "bg-fd-primary text-fd-primary-foreground" : "border border-fd-border hover:bg-fd-muted"}`}
          >
            {l.toUpperCase()}
          </button>
        ))}
        <label className="flex items-center gap-1.5 text-xs">
          <input
            type="checkbox"
            checked={showOutlier}
            onChange={(e) => setShowOutlier(e.target.checked)}
            className="accent-rose-500"
          />
          <span className="text-fd-muted-foreground">显示异常点 (4.5, 35)</span>
        </label>
      </div>

      <div className="mt-3 rounded-md bg-fd-muted/40 p-3 font-mono text-sm">
        拟合: y = {w.toFixed(2)}x + {b.toFixed(2)}
        <span className="ml-2 text-fd-muted-foreground text-xs">
          （真实关系约 y = 2x）
        </span>
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        切换损失看异常点（红）如何影响拟合线。MSE
        平方惩罚把直线拉向异常点偏离明显； MAE 用绝对值不受异常值大小影响；Huber
        小误差平方、大误差线性，兼顾两者。这解释了为何鲁棒损失对脏数据更稳。
      </p>
    </div>
  );
}
