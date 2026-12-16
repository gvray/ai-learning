"use client";

import { useMemo, useState } from "react";

const W = 280;
const H = 280;
const PAD = 20;

export default function MonteCarloPi() {
  const [logN, setLogN] = useState(3); // 10^logN 个点
  const [seed, setSeed] = useState(1);
  const n = 10 ** logN;

  const { inside, outside, piEst } = useMemo(() => {
    let s = seed * 977 + 5;
    const rand = () => {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return s / 0x7fffffff;
    };
    const inside: { x: number; y: number }[] = [];
    const outside: { x: number; y: number }[] = [];
    // 点太多就降采样显示
    const maxShow = 4000;
    const stride = Math.max(1, Math.floor(n / maxShow));
    let inCount = 0;
    for (let i = 0; i < n; i++) {
      const x = rand();
      const y = rand();
      const isInside = x * x + y * y < 1;
      if (isInside) inCount++;
      if (i % stride === 0) {
        (isInside ? inside : outside).push({ x, y });
      }
    }
    return { inside, outside, piEst: (4 * inCount) / n };
  }, [n, seed]);

  function toPx(x: number, y: number) {
    return { x: PAD + x * (W - 2 * PAD), y: H - PAD - y * (H - 2 * PAD) };
  }
  const r = W - 2 * PAD;

  // 四分之一圆弧路径
  const arcPts = [];
  for (let i = 0; i <= 80; i++) {
    const a = (Math.PI / 2) * (i / 80);
    arcPts.push(toPx(Math.cos(a), Math.sin(a)));
  }
  const arcPath = arcPts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const err = Math.abs(piEst - Math.PI);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full sm:w-2/3"
        role="img"
        aria-label="蒙特卡洛估计 π"
      >
        {/* 正方形 */}
        <rect
          x={PAD}
          y={PAD}
          width={r}
          height={r}
          className="fill-none stroke-fd-border"
          strokeWidth={1}
        />
        {/* 四分之一圆 */}
        <path
          d={arcPath}
          fill="rgba(59,130,246,0.08)"
          className="stroke-blue-500"
          strokeWidth={1.2}
        />

        {/* 圆外点 */}
        {outside.map((p) => {
          const q = toPx(p.x, p.y);
          return (
            <circle
              key={`o-${p.x.toFixed(3)}-${p.y.toFixed(3)}`}
              cx={q.x}
              cy={q.y}
              r={1}
              className="fill-fd-muted-foreground/50"
            />
          );
        })}
        {/* 圆内点 */}
        {inside.map((p) => {
          const q = toPx(p.x, p.y);
          return (
            <circle
              key={`i-${p.x.toFixed(3)}-${p.y.toFixed(3)}`}
              cx={q.x}
              cy={q.y}
              r={1}
              className="fill-blue-500"
            />
          );
        })}
      </svg>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-fd-muted-foreground">
              样本数 n = 10^{logN}
            </span>
            <code className="text-fd-foreground">{n.toLocaleString()}</code>
          </div>
          <input
            type="range"
            min={2}
            max={6}
            step={1}
            value={logN}
            onChange={(e) => setLogN(Number(e.target.value))}
            className="w-full accent-blue-500"
          />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-fd-muted-foreground">随机种子</span>
            <code className="text-fd-foreground">{seed}</code>
          </div>
          <input
            type="range"
            min={1}
            max={20}
            step={1}
            value={seed}
            onChange={(e) => setSeed(Number(e.target.value))}
            className="w-full accent-blue-500"
          />
        </div>
      </div>

      <div className="mt-3 grid gap-2 font-mono text-sm sm:grid-cols-3">
        <Readout
          label="π 估计"
          value={piEst.toFixed(4)}
          color="text-blue-500"
        />
        <Readout label="真实 π" value={Math.PI.toFixed(4)} />
        <Readout label="绝对误差" value={err.toFixed(4)} />
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        单位正方形里撒点，蓝点落入四分之一圆。π ≈ 4 × (圆内点数 / 总点数)。把 n
        从 10² 拉到 10⁶ 看误差如何缩小——但每多一个数量级（10 倍点）误差才减 `√10
        ≈ 3.16` 倍，这正是标准误 <code>1/√n</code> 的体现。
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
