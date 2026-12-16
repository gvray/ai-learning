"use client";

import { useEffect, useRef, useState } from "react";

const W = 380;
const H = 200;
const STEPS = 25;
const THETA0 = 3.0;

export default function LossCurveWithLR() {
  const [lr, setLr] = useState(0.05);
  const [momentum, setMomentum] = useState(0);
  const [running, setRunning] = useState(false);
  const [thetas, setThetas] = useState<number[]>([THETA0]);

  // 重置当参数变化
  const reset = (nlr = lr, nmom = momentum) => {
    setRunning(false);
    setThetas([THETA0]);
    setLr(nlr);
    setMomentum(nmom);
  };

  const advance = () => {
    setThetas((prev) => {
      if (prev.length > STEPS) return prev;
      const theta = prev[prev.length - 1];
      const g = 2 * theta;
      // 动量：v = m*v - lr*g；这里用简化累积（每步重算历史 v 不便，改用单步等效）
      // 为简化交互，动量按"指数加权方向"近似：方向 = 当前梯度 + momentum * 上一步梯度
      const prevG = prev.length >= 2 ? 2 * prev[prev.length - 2] : 0;
      const dir = g + momentum * prevG;
      const next = theta - lr * dir;
      return [...prev, next];
    });
  };

  // 自动播放
  useInterval(() => {
    if (running) {
      if (thetas.length > STEPS) {
        setRunning(false);
      } else advance();
    }
  }, 200);

  // 损失曲线 L=θ² 画在 θ ∈ [-4,4]
  const X_MIN = -4;
  const X_MAX = 4;
  const Y_MAX = 9;
  function toPx(x: number, y: number) {
    return {
      x: ((x - X_MIN) / (X_MAX - X_MIN)) * W,
      y: H - 10 - (y / Y_MAX) * (H - 20),
    };
  }
  const o = toPx(0, 0);
  const curvePts = [];
  for (let i = 0; i <= 160; i++) {
    const x = X_MIN + ((X_MAX - X_MIN) * i) / 160;
    curvePts.push(toPx(x, x * x));
  }
  const curvePath = curvePts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const diverged = thetas.some((t) => !Number.isFinite(t) || Math.abs(t) > 50);
  const lastTheta = thetas[thetas.length - 1];

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="学习率与梯度下降轨迹"
      >
        {Array.from({ length: 9 }, (_, i) => {
          const gx = X_MIN + i;
          const px = toPx(gx, 0).x;
          return (
            <line
              key={`gx-${gx}`}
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
        <line
          x1={0}
          y1={H - 10}
          x2={W}
          y2={H - 10}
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

        {/* 损失曲线 */}
        <path
          d={curvePath}
          fill="none"
          className="stroke-blue-500"
          strokeWidth={2}
        />

        {/* 轨迹点 */}
        {thetas.map((t, i) => {
          if (!Number.isFinite(t) || Math.abs(t) > 6) return null;
          const p = toPx(t, t * t);
          return (
            <circle
              key={`t-${t.toFixed(3)}`}
              cx={p.x}
              cy={p.y}
              r={3}
              className="fill-rose-500"
              opacity={0.4 + (i / thetas.length) * 0.6}
            />
          );
        })}
      </svg>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-fd-muted-foreground">学习率</span>
            <code className="text-fd-foreground">{lr.toFixed(3)}</code>
          </div>
          <input
            type="range"
            min={0.01}
            max={1.3}
            step={0.01}
            value={lr}
            onChange={(e) => reset(Number(e.target.value), momentum)}
            className="w-full accent-rose-500"
          />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-fd-muted-foreground">动量</span>
            <code className="text-fd-foreground">{momentum.toFixed(2)}</code>
          </div>
          <input
            type="range"
            min={0}
            max={0.9}
            step={0.05}
            value={momentum}
            onChange={(e) => reset(lr, Number(e.target.value))}
            className="w-full accent-blue-500"
          />
        </div>
      </div>

      <div className="mt-3 grid gap-2 font-mono text-sm sm:grid-cols-3">
        <Readout label="步数" value={`${thetas.length - 1}/${STEPS}`} />
        <Readout
          label="当前 θ"
          value={Number.isFinite(lastTheta) ? lastTheta.toFixed(3) : "∞"}
        />
        <Readout
          label="L=θ²"
          value={
            Number.isFinite(lastTheta)
              ? (lastTheta * lastTheta).toFixed(3)
              : "∞"
          }
          color={diverged ? "text-rose-500" : undefined}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={advance}
          className="rounded-md bg-fd-primary px-3 py-1.5 text-sm text-fd-primary-foreground hover:opacity-90"
        >
          走一步
        </button>
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="rounded-md border border-fd-border px-3 py-1.5 text-sm hover:bg-fd-muted"
        >
          {running ? "暂停" : "自动"}
        </button>
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-md border border-fd-border px-3 py-1.5 text-sm hover:bg-fd-muted"
        >
          重置
        </button>
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        损失曲面 <code>L=θ²</code>，红点是 θ 的轨迹。把学习率拉到 1.0+
        看震荡，1.1+ 看发散飞出；加动量看大学习率下能否被惯性稳住。
        调参即重置——直观感受学习率是优化最关键也最危险的旋钮。
      </p>
      {diverged && (
        <p className="mt-1 text-xs text-rose-500">
          已发散（NaN/越界），点"重置"换更小学习率。
        </p>
      )}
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

// 极简 setInterval hook
function useInterval(cb: () => void, delay: number) {
  const saved = useRef(cb);
  useEffect(() => {
    saved.current = cb;
  }, [cb]);
  useEffect(() => {
    const id = setInterval(() => saved.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}
