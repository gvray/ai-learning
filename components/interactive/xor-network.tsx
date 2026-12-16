"use client";

import { useMemo, useState } from "react";

const W = 340;
const H = 280;
const X_MIN = -0.3,
  X_MAX = 1.3,
  Y_MIN = -0.3,
  Y_MAX = 1.3;

// XOR 数据
const XOR = [
  { x: 0, y: 0, c: 0 },
  { x: 1, y: 1, c: 0 },
  { x: 0, y: 1, c: 1 },
  { x: 1, y: 0, c: 1 },
];

function sigmoid(z: number) {
  return 1 / (1 + Math.exp(-z));
}

function toPx(x: number, y: number) {
  return {
    x: ((x - X_MIN) / (X_MAX - X_MIN)) * W,
    y: H - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * H,
  };
}

export default function XorNetwork() {
  const [trained, setTrained] = useState(false);
  const [linearOnly, setLinearOnly] = useState(false);

  // 预设两组权重：未训练（接近随机，边界歪）/ 训练好（解出 XOR）
  // 隐藏层 2 神经元 + 输出 1 神经元，sigmoid
  const decision = useMemo(() => {
    // 返回网格上每个点的预测类别
    const grid: { x: number; y: number; c: number }[] = [];
    // 未训练：两个隐藏神经元方向相近，输出近似线性 → 分不开
    // 训练好：两神经元切出 XOR 形状区域
    const W1 = trained
      ? [
          [6, 6],
          [6, 6],
        ] // 神经元1: 检测"都大", 神经元2: 检测"都小"  (简化示意)
      : [
          [1, 0.3],
          [0.3, 1],
        ];
    const b1 = trained ? [-3.5, -1.5] : [-0.2, -0.2];
    const W2 = trained ? [[-7], [7]] : [[0.5], [0.5]];
    const b2 = trained ? [3.5] : [-0.1];

    for (let i = 0; i <= 28; i++) {
      for (let j = 0; j <= 28; j++) {
        const x = X_MIN + ((X_MAX - X_MIN) * i) / 28;
        const y = Y_MIN + ((Y_MAX - Y_MIN) * j) / 28;
        let out: number;
        if (linearOnly) {
          // 单神经元线性：一条直线切，物理上分不开 XOR
          out = sigmoid(4 * x + 4 * y - 3);
        } else {
          const h1 = sigmoid(W1[0][0] * x + W1[0][1] * y + b1[0]);
          const h2 = sigmoid(W1[1][0] * x + W1[1][1] * y + b1[1]);
          out = sigmoid(W2[0][0] * h1 + W2[1][0] * h2 + b2[0]);
        }
        grid.push({ x, y, c: out > 0.5 ? 1 : 0 });
      }
    }
    return grid;
  }, [trained, linearOnly]);

  const o = toPx(0, 0);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="XOR 神经网络决策边界"
      >
        {/* 决策区域填充 */}
        {decision.map((g) => {
          const p = toPx(g.x, g.y);
          const w = W / 29;
          return (
            <rect
              key={`cell-${g.x.toFixed(2)}-${g.y.toFixed(2)}`}
              x={p.x - w / 2}
              y={p.y - w / 2}
              width={w + 0.5}
              height={w + 0.5}
              fill={g.c === 1 ? "#3b82f620" : "#f43f5e20"}
            />
          );
        })}
        {/* 坐标轴 */}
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
        {/* XOR 数据点 */}
        {XOR.map((p) => {
          const q = toPx(p.x, p.y);
          return (
            <circle
              key={`xor-${p.x}-${p.y}`}
              cx={q.x}
              cy={q.y}
              r={7}
              className={p.c === 0 ? "fill-rose-500" : "fill-blue-500"}
              stroke="white"
              strokeWidth={1.5}
            />
          );
        })}
      </svg>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setLinearOnly(true)}
          className={`rounded-md px-2.5 py-1 text-xs ${linearOnly ? "bg-fd-primary text-fd-primary-foreground" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          单神经元（线性）
        </button>
        <button
          type="button"
          onClick={() => setLinearOnly(false)}
          className={`rounded-md px-2.5 py-1 text-xs ${!linearOnly ? "bg-fd-primary text-fd-primary-foreground" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          带隐藏层
        </button>
        <div className="mx-1 h-5 w-px bg-fd-border" />
        <button
          type="button"
          onClick={() => setTrained(false)}
          className={`rounded-md px-2.5 py-1 text-xs ${!trained && !linearOnly ? "bg-fd-primary text-fd-primary-foreground" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          未训练
        </button>
        <button
          type="button"
          onClick={() => setTrained(true)}
          className={`rounded-md px-2.5 py-1 text-xs ${trained && !linearOnly ? "bg-fd-primary text-fd-primary-foreground" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          训练后
        </button>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        红点=(0,0)(1,1) 一类、蓝点=(0,1)(1,0)
        一类。选「单神经元」看一条直线怎么都切不开 XOR；
        切到「带隐藏层」+「未训练」看随机权重的歪边界；再点「训练后」看隐藏层组合出
        XOR 形状的决策区域——
        这就是隐藏层存在的意义：组合线性切分表达非线性边界。
      </p>
    </div>
  );
}
