"use client";

import { useMemo, useState } from "react";

const W = 360;
const H = 240;

// 多项式回归：模型复杂度 = 多项式阶数。随阶数升高，训练降、测试先降后升（U 形）。
// 在固定数据上预计算各阶数的训练/测试误差。
function polyFit(X: number[], y: number[], degree: number) {
  // 构造范德蒙矩阵，最小二乘
  const n = X.length;
  const A: number[][] = [];
  for (let i = 0; i < n; i++) {
    const row = [];
    for (let d = 0; d <= degree; d++) row.push(X[i] ** d);
    A.push(row);
  }
  // 正规方程 (AᵀA) w = Aᵀ y，用高斯消元解小系统
  const cols = degree + 1;
  const ATA: number[][] = Array.from({ length: cols }, () =>
    new Array(cols).fill(0),
  );
  const ATy: number[] = new Array(cols).fill(0);
  for (let i = 0; i < n; i++) {
    for (let r = 0; r < cols; r++) {
      ATy[r] += A[i][r] * y[i];
      for (let c = 0; c < cols; c++) ATA[r][c] += A[i][r] * A[i][c];
    }
  }
  // 加微小正则防奇异
  for (let i = 0; i < cols; i++) ATA[i][i] += 1e-8;
  // 高斯消元
  for (let i = 0; i < cols; i++) {
    let piv = i;
    for (let r = i + 1; r < cols; r++)
      if (Math.abs(ATA[r][i]) > Math.abs(ATA[piv][i])) piv = r;
    [ATA[i], ATA[piv]] = [ATA[piv], ATA[i]];
    [ATy[i], ATy[piv]] = [ATy[piv], ATy[i]];
    const d = ATA[i][i] || 1e-12;
    for (let c = 0; c < cols; c++) ATA[i][c] /= d;
    ATy[i] /= d;
    for (let r = 0; r < cols; r++) {
      if (r === i) continue;
      const f = ATA[r][i];
      for (let c = 0; c < cols; c++) ATA[r][c] -= f * ATA[i][c];
      ATy[r] -= f * ATy[i];
    }
  }
  return ATy;
}

function predict(w: number[], x: number) {
  let s = 0;
  for (let d = 0; d < w.length; d++) s += w[d] * x ** d;
  return s;
}

export default function BiasVarianceTradeoff() {
  const [degree, setDegree] = useState(1);

  const { Xtr, ytr, Xte, yte, curve, trainErr, testErr } = useMemo(() => {
    let s = 42;
    const rand = () => {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return s / 0x7fffffff;
    };
    // 真实关系 y = sin(x) + 噪声
    const N = 20;
    const allX: number[] = [];
    const allY: number[] = [];
    for (let i = 0; i < N; i++) {
      const x = -3 + (6 * i) / (N - 1) + (rand() - 0.5) * 0.3;
      const y = Math.sin(x) * 2 + (rand() - 0.5) * 0.6;
      allX.push(x);
      allY.push(y);
    }
    // 前 12 训练 后 8 测试
    const Xtr = allX.slice(0, 12);
    const ytr = allY.slice(0, 12);
    const Xte = allX.slice(12);
    const yte = allY.slice(12);

    const w = polyFit(Xtr, ytr, degree);
    const trainErr = Math.sqrt(
      Xtr.reduce((a, x, i) => a + (predict(w, x) - ytr[i]) ** 2, 0) /
        Xtr.length,
    );
    const testErr = Math.sqrt(
      Xte.reduce((a, x, i) => a + (predict(w, x) - yte[i]) ** 2, 0) /
        Xte.length,
    );

    // 曲线点
    const curve: { x: number; y: number }[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = -3 + (6 * i) / 100;
      curve.push({ x, y: predict(w, x) });
    }
    return { Xtr, ytr, Xte, yte, curve, trainErr, testErr };
  }, [degree]);

  const X_MIN = -3.5,
    X_MAX = 3.5,
    Y_MIN = -3,
    Y_MAX = 3;
  function toPx(x: number, y: number) {
    return {
      x: ((x - X_MIN) / (X_MAX - X_MIN)) * W,
      y: H - 10 - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * (H - 20),
    };
  }
  const o = toPx(0, 0);

  // 真实曲线 sin(x)*2
  const trueCurve: { x: number; y: number }[] = [];
  for (let i = 0; i <= 100; i++) {
    const x = -3 + (6 * i) / 100;
    trueCurve.push({ x, y: Math.sin(x) * 2 });
  }

  const curvePath = curve
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"} ${toPx(p.x, p.y).x.toFixed(1)} ${toPx(p.x, p.y).y.toFixed(1)}`,
    )
    .join(" ");
  const truePath = trueCurve
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"} ${toPx(p.x, p.y).x.toFixed(1)} ${toPx(p.x, p.y).y.toFixed(1)}`,
    )
    .join(" ");

  const status =
    degree <= 2
      ? { label: "欠拟合（高偏差）", color: "text-amber-500" }
      : degree >= 8
        ? { label: "过拟合（高方差）", color: "text-rose-500" }
        : { label: "合适", color: "text-emerald-500" };

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="偏差-方差权衡"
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
        {/* 真实曲线 */}
        <path
          d={truePath}
          fill="none"
          className="stroke-fd-muted-foreground"
          strokeWidth={1.2}
          strokeDasharray="4 3"
        />
        {/* 拟合曲线 */}
        <path
          d={curvePath}
          fill="none"
          className="stroke-blue-500"
          strokeWidth={2.2}
        />
        {/* 训练点 */}
        {Xtr.map((x, i) => {
          const q = toPx(x, ytr[i]);
          return (
            <circle
              key={`tr-${x.toFixed(2)}`}
              cx={q.x}
              cy={q.y}
              r={3}
              className="fill-blue-600"
            />
          );
        })}
        {/* 测试点 */}
        {Xte.map((x, i) => {
          const q = toPx(x, yte[i]);
          return (
            <circle
              key={`te-${x.toFixed(2)}`}
              cx={q.x}
              cy={q.y}
              r={3}
              className="fill-rose-500"
            />
          );
        })}
      </svg>

      <div className="mt-3 space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-fd-muted-foreground">
            多项式阶数（模型复杂度）
          </span>
          <code className="text-fd-foreground">{degree}</code>
        </div>
        <input
          type="range"
          min={1}
          max={11}
          step={1}
          value={degree}
          onChange={(e) => setDegree(Number(e.target.value))}
          className="w-full accent-blue-500"
        />
      </div>

      <div className="mt-3 grid gap-2 font-mono text-sm sm:grid-cols-3">
        <Readout
          label="训练 RMSE"
          value={trainErr.toFixed(3)}
          color="text-blue-500"
        />
        <Readout
          label="测试 RMSE"
          value={testErr.toFixed(3)}
          color="text-rose-500"
        />
        <Readout label="状态" value={status.label} color={status.color} />
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        灰虚线是真实规律 sin(x)，蓝是拟合多项式。蓝点训练、红点测试。阶数 1-2
        欠拟合（线性拟不出正弦）， 8+
        过拟合（曲线扭曲贴合训练点、测试误差飙高）。中间阶数训练测试都低且接近——这就是偏差-方差最优点。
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
