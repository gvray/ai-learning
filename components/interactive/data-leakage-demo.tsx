"use client";

import { useMemo, useState } from "react";

// 合成数据：两个特征，标准化前用全量统计 vs 训练集统计，看测试集 R² 差异
export default function DataLeakageDemo() {
  const [leak, setLeak] = useState(false);
  const [seed, setSeed] = useState(1);

  const { leakScore, cleanScore } = useMemo(() => {
    let s = seed * 31 + 7;
    const rand = () => {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return s / 0x7fffffff;
    };
    const boxMuller = () => {
      const u1 = Math.max(rand(), 1e-10);
      const u2 = rand();
      return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    };
    const N = 80;
    const X = Array.from({ length: N }, () => [
      boxMuller() * 2,
      boxMuller() * 3,
    ]);
    const y = X.map((x) => 3 * x[0] - 2 * x[1] + 5 + boxMuller() * 0.5);
    // 前 60 训练 后 20 测试
    const Xtr = X.slice(0, 60);
    const ytr = y.slice(0, 60);
    const Xte = X.slice(60);
    const yte = y.slice(60);

    const fitLR = (Xa: number[][], ya: number[]) => {
      // 简单最小二乘，单变量闭式太麻烦，这里用梯度下降拟合 y = w1 x1 + w2 x2 + b
      let w1 = 0,
        w2 = 0,
        b = 0;
      const lr = 0.01;
      for (let e = 0; e < 500; e++) {
        let g1 = 0,
          g2 = 0,
          gb = 0;
        for (let i = 0; i < Xa.length; i++) {
          const err = w1 * Xa[i][0] + w2 * Xa[i][1] + b - ya[i];
          g1 += err * Xa[i][0];
          g2 += err * Xa[i][1];
          gb += err;
        }
        const n = Xa.length;
        w1 -= (lr * g1) / n;
        w2 -= (lr * g2) / n;
        b -= (lr * gb) / n;
      }
      return (x: number[]) => w1 * x[0] + w2 * x[1] + b;
    };

    // 标准化统计量
    const stats = (Xa: number[][]) => {
      const m = [0, 0];
      const sd = [0, 0];
      for (const r of Xa) for (let j = 0; j < 2; j++) m[j] += r[j];
      for (let j = 0; j < 2; j++) m[j] /= Xa.length;
      for (const r of Xa)
        for (let j = 0; j < 2; j++) sd[j] += (r[j] - m[j]) ** 2;
      for (let j = 0; j < 2; j++) sd[j] = Math.sqrt(sd[j] / Xa.length);
      return { m, sd: sd.map((x) => Math.max(x, 0.01)) };
    };
    const scale = (Xa: number[][], st: { m: number[]; sd: number[] }) =>
      Xa.map((r) => r.map((v, j) => (v - st.m[j]) / st.sd[j]));

    const r2 = (ya: number[], yp: number[]) => {
      const mean = ya.reduce((a, b) => a + b, 0) / ya.length;
      const ssRes = ya.reduce((a, v, i) => a + (v - yp[i]) ** 2, 0);
      const ssTot = ya.reduce((a, v) => a + (v - mean) ** 2, 0);
      return 1 - ssRes / Math.max(ssTot, 1e-10);
    };

    // 泄漏：用全量统计量
    const fullStats = stats(X);
    const XtrLeak = scale(Xtr, fullStats);
    const XteLeak = scale(Xte, fullStats);
    const predLeak = fitLR(XtrLeak, ytr);
    const leakR2 = r2(yte, XteLeak.map(predLeak));

    // 干净：只用训练集统计量
    const trStats = stats(Xtr);
    const XtrClean = scale(Xtr, trStats);
    const XteClean = scale(Xte, trStats);
    const predClean = fitLR(XtrClean, ytr);
    const cleanR2 = r2(yte, XteClean.map(predClean));

    return { leakScore: leakR2, cleanScore: cleanR2 };
  }, [seed]);

  const shown = leak ? leakScore : cleanScore;

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setLeak(false)}
          className={`rounded-md px-3 py-1.5 text-sm ${!leak ? "bg-emerald-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          ✅ 正确：只用训练集 fit
        </button>
        <button
          type="button"
          onClick={() => setLeak(true)}
          className={`rounded-md px-3 py-1.5 text-sm ${leak ? "bg-rose-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          ❌ 泄漏：全量 fit 再划分
        </button>
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="rounded-md border border-fd-border px-3 py-1.5 text-sm hover:bg-fd-muted"
        >
          换数据 (seed {seed})
        </button>
      </div>

      <div className="mt-4 rounded-md bg-fd-muted/40 p-3 font-mono text-sm">
        <div className="text-fd-muted-foreground text-xs">测试集 R²</div>
        <div
          className={`mt-1 text-2xl ${leak ? "text-rose-500" : "text-emerald-500"}`}
        >
          {shown.toFixed(3)}
        </div>
      </div>

      <div className="mt-3 grid gap-2 font-mono text-xs sm:grid-cols-2">
        <div
          className={`rounded-md p-2 ${leak ? "bg-rose-500/10" : "bg-fd-muted/30"}`}
        >
          <div className="text-fd-muted-foreground">泄漏 R²</div>
          <div className="text-rose-500">{leakScore.toFixed(3)}</div>
        </div>
        <div
          className={`rounded-md p-2 ${!leak ? "bg-emerald-500/10" : "bg-fd-muted/30"}`}
        >
          <div className="text-fd-muted-foreground">干净 R²</div>
          <div className="text-emerald-500">{cleanScore.toFixed(3)}</div>
        </div>
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        泄漏版用全量数据的均值/方差做标准化，测试集统计量渗入训练，R²
        通常虚高。切换两种方式对比——
        泄漏分数往往更亮眼但上线会崩。点"换数据"看不同随机划分下泄漏的影响（差异有时大有时小，但泄漏永远是错的）。
      </p>
    </div>
  );
}
