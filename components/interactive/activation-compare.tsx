"use client";

import { useMemo, useState } from "react";

const W = 360;
const H = 260;
const X_MIN = -6;
const X_MAX = 6;
const Y_MIN = -1.2;
const Y_MAX = 2.2;

type Fn = "relu" | "leaky" | "sigmoid" | "tanh";

const ACTS: Record<
  Fn,
  {
    name: string;
    color: string;
    f: (z: number) => number;
    df: (z: number) => number;
  }
> = {
  relu: {
    name: "ReLU",
    color: "#3b82f6",
    f: (z) => Math.max(0, z),
    df: (z) => (z > 0 ? 1 : 0),
  },
  leaky: {
    name: "LeakyReLU",
    color: "#8b5cf6",
    f: (z) => (z > 0 ? z : 0.1 * z),
    df: (z) => (z > 0 ? 1 : 0.1),
  },
  sigmoid: {
    name: "Sigmoid",
    color: "#f43f5e",
    f: (z) => 1 / (1 + Math.exp(-z)),
    df: (z) => {
      const s = 1 / (1 + Math.exp(-z));
      return s * (1 - s);
    },
  },
  tanh: {
    name: "Tanh",
    color: "#10b981",
    f: (z) => Math.tanh(z),
    df: (z) => 1 - Math.tanh(z) ** 2,
  },
};

function toPx(x: number, y: number) {
  return {
    x: ((x - X_MIN) / (X_MAX - X_MIN)) * W,
    y: H - 10 - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * (H - 20),
  };
}

export default function ActivationCompare() {
  const [show, setShow] = useState<Record<Fn, boolean>>({
    relu: true,
    leaky: false,
    sigmoid: true,
    tanh: false,
  });
  const [mode, setMode] = useState<"fn" | "grad">("fn");

  const curves = useMemo(() => {
    const pts: { fn: Fn; path: string }[] = [];
    (Object.keys(ACTS) as Fn[]).forEach((fn) => {
      if (!show[fn]) return;
      const f = mode === "fn" ? ACTS[fn].f : ACTS[fn].df;
      let d = "";
      for (let i = 0; i <= 120; i++) {
        const z = X_MIN + ((X_MAX - X_MIN) * i) / 120;
        const p = toPx(z, f(z));
        d += `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)} `;
      }
      pts.push({ fn, path: d });
    });
    return pts;
  }, [show, mode]);

  const o = toPx(0, 0);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="激活函数对比"
      >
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
        {/* y=1 参考线 */}
        <line
          x1={0}
          y1={toPx(0, 1).y}
          x2={W}
          y2={toPx(0, 1).y}
          className="stroke-fd-border"
          strokeWidth={0.5}
          strokeDasharray="3 3"
        />
        <text
          x={4}
          y={toPx(0, 1).y - 3}
          className="fill-fd-muted-foreground"
          fontSize={9}
        >
          1
        </text>
        <text
          x={4}
          y={o.y - 3}
          className="fill-fd-muted-foreground"
          fontSize={9}
        >
          0
        </text>

        {/* 各曲线 */}
        {curves.map((c) => (
          <path
            key={c.fn}
            d={c.path}
            fill="none"
            stroke={ACTS[c.fn].color}
            strokeWidth={2.2}
          />
        ))}
      </svg>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {(Object.keys(ACTS) as Fn[]).map((fn) => (
          <button
            key={fn}
            type="button"
            onClick={() => setShow((s) => ({ ...s, [fn]: !s[fn] }))}
            className="rounded-md px-2.5 py-1 text-xs transition-colors"
            style={{
              border: `1px solid ${show[fn] ? ACTS[fn].color : "var(--fd-border)"}`,
              color: show[fn] ? ACTS[fn].color : "var(--fd-muted-foreground)",
              background: show[fn] ? `${ACTS[fn].color}14` : "transparent",
            }}
          >
            {ACTS[fn].name}
          </button>
        ))}
        <div className="mx-1 h-5 w-px bg-fd-border" />
        <button
          type="button"
          onClick={() => setMode("fn")}
          className={`rounded-md px-2.5 py-1 text-xs ${mode === "fn" ? "bg-fd-primary text-fd-primary-foreground" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          函数
        </button>
        <button
          type="button"
          onClick={() => setMode("grad")}
          className={`rounded-md px-2.5 py-1 text-xs ${mode === "grad" ? "bg-fd-primary text-fd-primary-foreground" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          导数
        </button>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        切到「导数」看关键差异：ReLU 正区恒 1、负区 0（死区）；LeakyReLU 负区保
        0.1 小梯度； Sigmoid 导数最大才 0.25 且两端饱和趋 0（梯度消失）；Tanh
        导数最大 1 但同样饱和。 这就是为什么隐藏层用 ReLU 系而不用 Sigmoid。
      </p>
    </div>
  );
}
