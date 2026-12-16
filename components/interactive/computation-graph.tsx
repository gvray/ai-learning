"use client";

import { useState } from "react";

const W = 380;
const H = 300;

// 计算图：x, w, b → z = w·x+b → a = relu(z) → L = (a - y)^2
// 节点坐标
const NODES = {
  x: { x: 50, y: 230, label: "x", val: 2.0 },
  w: { x: 50, y: 130, label: "w", val: 3.0 },
  b: { x: 50, y: 50, label: "b", val: 1.0 },
  z: { x: 180, y: 140, label: "z=w·x+b", val: 0 },
  a: { x: 280, y: 140, label: "a=relu(z)", val: 0 },
  L: { x: 350, y: 140, label: "L=(a-y)²", val: 0 },
};

const EDGES: [string, string, string][] = [
  ["x", "z", ""],
  ["w", "z", ""],
  ["b", "z", ""],
  ["z", "a", ""],
  ["a", "L", ""],
];

export default function ComputationGraph() {
  const [mode, setMode] = useState<"forward" | "backward">("forward");

  // 前向计算
  const x = NODES.x.val,
    w = NODES.w.val,
    b = NODES.b.val,
    y = 5.0;
  const z = w * x + b;
  const a = Math.max(0, z);
  const L = (a - y) ** 2;

  // 反向梯度（链式法则）
  const dL_da = 2 * (a - y);
  const da_dz = z > 0 ? 1 : 0;
  const dL_dz = dL_da * da_dz;
  const dL_dw = dL_dz * x;
  const dL_db = dL_dz * 1;
  const dL_dx = dL_dz * w;

  const vals: Record<string, number> = { x, w, b, z, a, L };
  const grads: Record<string, number> = {
    x: dL_dx,
    w: dL_dw,
    b: dL_db,
    z: dL_dz,
    a: dL_da,
    L: 1,
  };

  // 边标签：前向显示值流、反向显示梯度流
  const edgeLabel = (from: string, to: string) => {
    if (mode === "forward") {
      return to === "z" ? `${NODES[from as keyof typeof NODES].label}` : "";
    }
    // 反向：显示传回的梯度
    if (to === "L") return `dL/da=${grads.a.toFixed(1)}`;
    if (from === "a" && to === "z")
      return `×f'(z)=${(grads.a).toFixed(1)}→${grads.z.toFixed(1)}`;
    if (to === "z")
      return `dL/d${NODES[from as keyof typeof NODES].label}=${grads[from].toFixed(1)}`;
    return "";
  };

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="计算图与前向/反向传播"
      >
        {/* 边 */}
        {EDGES.map(([from, to], _i) => {
          const f = NODES[from as keyof typeof NODES];
          const t = NODES[to as keyof typeof NODES];
          const color = mode === "forward" ? "#3b82f6" : "#f43f5e";
          return (
            <g key={`${from}-${to}`}>
              <line
                x1={f.x}
                y1={f.y}
                x2={t.x}
                y2={t.y}
                stroke={color}
                strokeWidth={1.5}
                markerEnd={mode === "backward" ? "" : ""}
                opacity={0.6}
              />
              {edgeLabel(from, to) && (
                <text
                  x={(f.x + t.x) / 2}
                  y={(f.y + t.y) / 2 - 4}
                  fontSize={9}
                  fill={color}
                  textAnchor="middle"
                >
                  {edgeLabel(from, to)}
                </text>
              )}
            </g>
          );
        })}
        {/* 节点 */}
        {Object.entries(NODES).map(([k, n]) => {
          const isOut = k === "L";
          const showVal = mode === "forward";
          const showGrad = mode === "backward" && k !== "L";
          return (
            <g key={k}>
              <circle
                cx={n.x}
                cy={n.y}
                r={showVal ? 20 : 18}
                fill={isOut ? "#f43f5e22" : "var(--fd-muted)"}
                stroke={isOut ? "#f43f5e" : "var(--fd-border)"}
                strokeWidth={1.5}
              />
              <text
                x={n.x}
                y={n.y - (showVal || showGrad ? 24 : 6)}
                fontSize={9}
                className="fill-fd-muted-foreground"
                textAnchor="middle"
              >
                {n.label}
              </text>
              {showVal && (
                <text
                  x={n.x}
                  y={n.y + 4}
                  fontSize={11}
                  className="fill-fd-foreground"
                  textAnchor="middle"
                  fontWeight="bold"
                >
                  {vals[k].toFixed(1)}
                </text>
              )}
              {showGrad && (
                <>
                  <text
                    x={n.x}
                    y={n.y + 4}
                    fontSize={10}
                    fill="#f43f5e"
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    {grads[k].toFixed(1)}
                  </text>
                  <text
                    x={n.x}
                    y={n.y + 32}
                    fontSize={8}
                    fill="#f43f5e"
                    textAnchor="middle"
                  >
                    dL/d{k}
                  </text>
                </>
              )}
            </g>
          );
        })}
        {/* y 常量 */}
        <text
          x={NODES.L.x}
          y={NODES.L.y - 32}
          fontSize={9}
          className="fill-fd-muted-foreground"
          textAnchor="middle"
        >
          y=5.0
        </text>
      </svg>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMode("forward")}
          className={`rounded-md px-2.5 py-1 text-xs ${mode === "forward" ? "bg-blue-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          前向传播
        </button>
        <button
          type="button"
          onClick={() => setMode("backward")}
          className={`rounded-md px-2.5 py-1 text-xs ${mode === "backward" ? "bg-rose-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          反向传播
        </button>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        前向（蓝）：x=2, w=3, b=1 → z=7 → relu(7)=7 →
        L=(7-5)²=4，值沿图正向流动。 反向（红）：从 dL=1
        出发，dL/da=2(a-y)=4，经 relu 导数(dL/dz=4)，再分发给
        w(×x=8)、b(=4)、x(×w=12)。 每个节点的梯度 = 下游传来的梯度 ×
        本节点的局部导数——这就是链式法则在图上的实现。
      </p>
    </div>
  );
}
