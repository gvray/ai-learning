"use client";

import { useMemo, useState } from "react";

const W = 380;
const H = 240;
const X_MIN = 2;
const X_MAX = 8;
const MU = 5;
const SIGMA = 2;

function toPx(x: number, y: number, yMax: number) {
  return {
    x: ((x - X_MIN) / (X_MAX - X_MIN)) * W,
    y: H - 10 - (y / yMax) * (H - 20),
  };
}
function normalPdf(x: number, mu: number, sd: number) {
  const s = Math.max(sd, 0.01);
  return (
    Math.exp(-((x - mu) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI))
  );
}

export default function SamplingDistribution() {
  const [n, setN] = useState(5);
  const [seed, setSeed] = useState(1);

  const se = SIGMA / Math.sqrt(n);

  // 反复抽样得到样本均值分布
  const means = useMemo(() => {
    let s = seed * 7919 + 13;
    const rand = () => {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return s / 0x7fffffff;
    };
    const boxMuller = () => {
      const u1 = Math.max(rand(), 1e-10);
      const u2 = rand();
      return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    };
    const out: number[] = [];
    for (let t = 0; t < 3000; t++) {
      let sum = 0;
      for (let i = 0; i < n; i++) sum += MU + SIGMA * boxMuller();
      out.push(sum / n);
    }
    return out;
  }, [n, seed]);

  const NBINS = 50;
  const binW = (X_MAX - X_MIN) / NBINS;
  const hist = useMemo(() => {
    const counts = new Array(NBINS).fill(0);
    for (const v of means) {
      if (v < X_MIN || v > X_MAX) continue;
      let idx = Math.floor((v - X_MIN) / binW);
      if (idx >= NBINS) idx = NBINS - 1;
      counts[idx]++;
    }
    return counts.map((c) => c / (means.length * binW));
  }, [means, binW]);

  const popPeak = normalPdf(MU, MU, SIGMA);
  const sePeak = normalPdf(MU, MU, se);
  const histMax = Math.max(...hist);
  const yMax = Math.max(popPeak, sePeak, histMax) * 1.15;

  const o = toPx(0, 0, yMax);
  const muPx = toPx(MU, 0, yMax).x;

  const popCurve = curvePath((x) => normalPdf(x, MU, SIGMA), yMax);
  const seCurve = curvePath((x) => normalPdf(x, MU, se), yMax);

  function curvePath(f: (x: number) => number, yM: number) {
    const pts = [];
    for (let i = 0; i <= 200; i++) {
      const x = X_MIN + ((X_MAX - X_MIN) * i) / 200;
      pts.push(toPx(x, f(x), yM));
    }
    return pts
      .map(
        (p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`,
      )
      .join(" ");
  }

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="抽样分布：样本量与标准误"
      >
        {Array.from({ length: 7 }, (_, i) => {
          const gx = X_MIN + i;
          const px = toPx(gx, 0, yMax).x;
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

        {/* 总体分布（淡） */}
        <path
          d={popCurve}
          fill="none"
          className="stroke-fd-muted-foreground"
          strokeWidth={1.2}
          strokeDasharray="4 3"
        />

        {/* 样本均值直方图 */}
        {hist.map((d, i) => {
          const x0 = X_MIN + i * binW;
          const p0 = toPx(x0, 0, yMax);
          const p1 = toPx(x0 + binW, d, yMax);
          return (
            <rect
              key={`h-${x0.toFixed(2)}`}
              x={p0.x}
              y={p1.y}
              width={Math.max(p1.x - p0.x - 0.5, 0.5)}
              height={H - 10 - p1.y}
              className="fill-blue-500/40"
            />
          );
        })}

        {/* 抽样分布理论曲线 */}
        <path
          d={seCurve}
          fill="none"
          className="stroke-rose-500"
          strokeWidth={2.2}
        />

        {/* 均值竖线 */}
        <line
          x1={muPx}
          y1={0}
          x2={muPx}
          y2={H - 10}
          className="stroke-rose-500/50"
          strokeWidth={1}
          strokeDasharray="3 3"
        />
      </svg>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Slider
          label="样本量 n"
          min={1}
          max={100}
          step={1}
          value={n}
          onChange={setN}
        />
        <Slider
          label="随机种子"
          min={1}
          max={20}
          step={1}
          value={seed}
          onChange={setSeed}
        />
      </div>

      <div className="mt-3 grid gap-2 font-mono text-sm sm:grid-cols-3">
        <Readout label="总体 σ" value={SIGMA.toFixed(2)} />
        <Readout
          label="标准误 σ/√n"
          value={se.toFixed(3)}
          color="text-rose-500"
        />
        <Readout label="n=4× 才减半" value={n.toString()} />
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        灰虚线是总体分布（μ=5,
        σ=2），蓝柱是反复抽样得到的样本均值直方图，红线是抽样分布理论曲线
        <code> N(μ, σ²/n)</code>。拖大 n 看蓝柱/红线如何收窄——但 n 要翻 4
        倍标准误才减半，这就是"提升精度代价高"的根源。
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
        <code className="text-fd-foreground">{value}</code>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-rose-500"
      />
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
