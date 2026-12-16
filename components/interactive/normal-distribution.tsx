"use client";

import { useMemo, useState } from "react";

const W = 380;
const H = 240;
const X_MIN = -6;
const X_MAX = 6;

function pdf(x: number, mu: number, sigma: number) {
  const s = Math.max(sigma, 0.01);
  return (
    Math.exp(-((x - mu) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI))
  );
}

function toPx(x: number, y: number, yMax: number) {
  return {
    x: ((x - X_MIN) / (X_MAX - X_MIN)) * W,
    y: H - (y / yMax) * (H - 10),
  };
}

export default function NormalDistribution() {
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1);
  const [seed, setSeed] = useState(1);

  // Box-Muller 采样（可复现）
  const samples = useMemo(() => {
    let s = seed * 1000 + 7;
    const rand = () => {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return s / 0x7fffffff;
    };
    const out: number[] = [];
    for (let i = 0; i < 2000; i++) {
      const u1 = Math.max(rand(), 1e-10);
      const u2 = rand();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      out.push(mu + sigma * z);
    }
    return out;
  }, [mu, sigma, seed]);

  // 直方图
  const NBINS = 48;
  const binW = (X_MAX - X_MIN) / NBINS;
  const hist = useMemo(() => {
    const counts = new Array(NBINS).fill(0);
    for (const v of samples) {
      if (v < X_MIN || v > X_MAX) continue;
      let idx = Math.floor((v - X_MIN) / binW);
      if (idx >= NBINS) idx = NBINS - 1;
      counts[idx]++;
    }
    // 归一化成密度：counts / (N * binW)
    return counts.map((c) => c / (samples.length * binW));
  }, [samples, binW]);

  const peakDensity = pdf(mu, mu, sigma);
  const histMax = Math.max(...hist);
  const yMax = Math.max(peakDensity, histMax) * 1.15;

  // 密度曲线
  const curvePts = [];
  for (let i = 0; i <= 200; i++) {
    const x = X_MIN + ((X_MAX - X_MIN) * i) / 200;
    curvePts.push(toPx(x, pdf(x, mu, sigma), yMax));
  }
  const curvePath = curvePts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const o = toPx(0, 0, yMax);
  const muPx = toPx(mu, 0, yMax).x;
  const peakPx = toPx(mu, peakDensity, yMax);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="正态分布密度与采样直方图"
      >
        {/* 网格 */}
        {Array.from({ length: 13 }, (_, i) => {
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
        {/* 轴 */}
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

        {/* 直方图 */}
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

        {/* 密度曲线 */}
        <path
          d={curvePath}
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
          className="stroke-rose-500/60"
          strokeWidth={1}
          strokeDasharray="4 3"
        />
        {/* 峰值点 */}
        <circle cx={peakPx.x} cy={peakPx.y} r={3.5} className="fill-rose-600" />
      </svg>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Slider
          label="均值 μ"
          min={-3}
          max={3}
          step={0.1}
          value={mu}
          onChange={setMu}
        />
        <Slider
          label="标准差 σ"
          min={0.2}
          max={2.5}
          step={0.1}
          value={sigma}
          onChange={setSigma}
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
        <Readout label="μ" value={mu.toFixed(1)} />
        <Readout label="σ" value={sigma.toFixed(1)} />
        <Readout label="峰值密度" value={peakDensity.toFixed(3)} />
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        蓝柱是从该分布采的 2000 个样本的直方图，红线是解析密度曲线。拖 μ
        看曲线平移，拖 σ 看曲线变胖变瘦（面积恒为
        1）；改种子看样本噪声变化，但整体形状由参数决定——这就是"分布由参数决定、样本是采样"。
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
        <code className="text-fd-foreground">
          {value.toFixed(step < 1 ? 1 : 0)}
        </code>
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

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-md bg-fd-muted/40 px-2.5 py-1.5">
      <span className="text-fd-muted-foreground text-xs">{label}</span>
      <span>{value}</span>
    </div>
  );
}
