"use client";

import { useMemo, useState } from "react";

const W = 360;
const H = 280;
const X_MIN = -3,
  X_MAX = 3,
  Y_MIN = -3,
  Y_MAX = 3;

// 损失面：L(w1,w2) = 0.5*(w1^2 + 10*w2^2) —— 经典病态曲率椭圆碗（Rosenbrock 简化）
function grad(w1: number, w2: number) {
  return { g1: w1, g2: 10 * w2 };
}

function toPx(x: number, y: number) {
  return {
    x: ((x - X_MIN) / (X_MAX - X_MIN)) * W,
    y: H - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * H,
  };
}

type Opt = "sgd" | "momentum" | "adam";

function runOpt(opt: Opt, steps: number): { w1: number; w2: number }[] {
  const path: { w1: number; w2: number }[] = [];
  let w1 = 2.5,
    w2 = 2.3;
  path.push({ w1, w2 });
  let v1 = 0,
    v2 = 0; // momentum
  let m1 = 0,
    m2 = 0,
    v1a = 0,
    v2a = 0; // adam
  const lr = opt === "sgd" ? 0.08 : opt === "momentum" ? 0.045 : 0.15;
  const beta = 0.9;
  const b1 = 0.9,
    b2 = 0.999,
    eps = 1e-8;

  for (let t = 1; t <= steps; t++) {
    const { g1, g2 } = grad(w1, w2);
    if (opt === "sgd") {
      w1 -= lr * g1;
      w2 -= lr * g2;
    } else if (opt === "momentum") {
      v1 = beta * v1 + g1;
      v2 = beta * v2 + g2;
      w1 -= lr * v1;
      w2 -= lr * v2;
    } else {
      m1 = b1 * m1 + (1 - b1) * g1;
      m2 = b1 * m2 + (1 - b1) * g2;
      v1a = b2 * v1a + (1 - b2) * g1 * g1;
      v2a = b2 * v2a + (1 - b2) * g2 * g2;
      const m1h = m1 / (1 - b1 ** t),
        m2h = m2 / (1 - b1 ** t);
      const v1h = v1a / (1 - b2 ** t),
        v2h = v2a / (1 - b2 ** t);
      w1 -= (lr * m1h) / (Math.sqrt(v1h) + eps);
      w2 -= (lr * m2h) / (Math.sqrt(v2h) + eps);
    }
    path.push({ w1, w2 });
  }
  return path;
}

const COLORS: Record<Opt, string> = {
  sgd: "#3b82f6",
  momentum: "#10b981",
  adam: "#f43f5e",
};
const NAMES: Record<Opt, string> = {
  sgd: "SGD",
  momentum: "Momentum",
  adam: "Adam",
};

export default function OptimizerTrajectory() {
  const [show, setShow] = useState<Record<Opt, boolean>>({
    sgd: true,
    momentum: true,
    adam: true,
  });
  const [steps, setSteps] = useState(40);

  const paths = useMemo(() => {
    const r: Record<Opt, { w1: number; w2: number }[]> = {
      sgd: runOpt("sgd", steps),
      momentum: runOpt("momentum", steps),
      adam: runOpt("adam", steps),
    };
    return r;
  }, [steps]);

  // 等高线（椭圆）
  const contours = useMemo(() => {
    const lines: string[] = [];
    for (const level of [0.5, 2, 6, 14]) {
      // w1^2 + 10 w2^2 = 2*level
      const a = Math.sqrt(2 * level);
      const b = Math.sqrt((2 * level) / 10);
      let d = "";
      for (let i = 0; i <= 64; i++) {
        const th = (2 * Math.PI * i) / 64;
        const x = a * Math.cos(th);
        const y = b * Math.sin(th);
        const p = toPx(x, y);
        d += `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)} `;
      }
      lines.push(d);
    }
    return lines;
  }, []);

  const o = toPx(0, 0);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="优化器轨迹对比"
      >
        {/* 等高线 */}
        {contours.map((d, _i) => (
          <path
            key={d}
            d={d}
            fill="none"
            className="stroke-fd-border"
            strokeWidth={0.8}
          />
        ))}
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
        {/* 最优点 */}
        <circle cx={o.x} cy={o.y} r={4} className="fill-fd-foreground" />

        {/* 轨迹 */}
        {(Object.keys(show) as Opt[])
          .filter((k) => show[k])
          .map((opt) => {
            const p = paths[opt];
            let d = "";
            p.forEach((pt, i) => {
              const q = toPx(pt.w1, pt.w2);
              d += `${i === 0 ? "M" : "L"} ${q.x.toFixed(1)} ${q.y.toFixed(1)} `;
            });
            return (
              <g key={opt}>
                <path
                  d={d}
                  fill="none"
                  stroke={COLORS[opt]}
                  strokeWidth={1.8}
                  opacity={0.85}
                />
                {p
                  .filter((_, i) => i % 5 === 0)
                  .map((pt) => {
                    const q = toPx(pt.w1, pt.w2);
                    return (
                      <circle
                        key={`pt-${pt.w1.toFixed(2)}-${pt.w2.toFixed(2)}`}
                        cx={q.x}
                        cy={q.y}
                        r={2.5}
                        fill={COLORS[opt]}
                      />
                    );
                  })}
              </g>
            );
          })}
      </svg>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {(Object.keys(NAMES) as Opt[]).map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setShow((s) => ({ ...s, [opt]: !s[opt] }))}
            className="rounded-md px-2.5 py-1 text-xs"
            style={{
              border: `1px solid ${show[opt] ? COLORS[opt] : "var(--fd-border)"}`,
              color: show[opt] ? COLORS[opt] : "var(--fd-muted-foreground)",
              background: show[opt] ? `${COLORS[opt]}14` : "transparent",
            }}
          >
            {NAMES[opt]}
          </button>
        ))}
        <div className="mx-1 h-5 w-px bg-fd-border" />
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-fd-muted-foreground">步数</span>
          <input
            type="range"
            min={10}
            max={80}
            step={5}
            value={steps}
            onChange={(e) => setSteps(Number(e.target.value))}
            className="w-24 accent-rose-500"
          />
          <code className="text-fd-foreground">{steps}</code>
        </div>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        损失面是病态椭圆（w2 方向比 w1 陡 10
        倍）。SGD（蓝）在陡峭方向来回锯齿、平缓方向挪不动；
        Momentum（绿）用惯性抹平锯齿、加速收敛；Adam（红）自适应各方向尺度、几乎径直走向最优点（黑点）。
        这就是自适应学习率在病态曲率下的价值。
      </p>
    </div>
  );
}
