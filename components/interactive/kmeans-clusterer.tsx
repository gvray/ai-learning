"use client";

import { useMemo, useState } from "react";

const W = 320;
const H = 280;
const X_MIN = -4;
const X_MAX = 4;
const Y_MIN = -4;
const Y_MAX = 4;

// 预设数据集：blob（K-Means 擅长）和 moon（K-Means 失败）
type Dataset = "blob" | "moon";

function genBlob(seed: number) {
  let s = seed * 17 + 3;
  const rand = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  const bm = () => {
    const u1 = Math.max(rand(), 1e-10);
    const u2 = rand();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };
  const centers = [
    [-1.5, -1.5],
    [1.5, -1],
    [0, 1.5],
  ];
  const pts: { x: number; y: number; c: number }[] = [];
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < 25; i++) {
      pts.push({
        x: centers[k][0] + bm() * 0.5,
        y: centers[k][1] + bm() * 0.5,
        c: k,
      });
    }
  }
  return pts;
}

function genMoon(seed: number) {
  let s = seed * 23 + 5;
  const rand = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  const pts: { x: number; y: number; c: number }[] = [];
  for (let i = 0; i < 40; i++) {
    const t = rand() * Math.PI;
    pts.push({
      x: Math.cos(t) * 2 - 0.5 + (rand() - 0.5) * 0.2,
      y: Math.sin(t) * 2 - 0.3 + (rand() - 0.5) * 0.2,
      c: 0,
    });
    pts.push({
      x: 1 - Math.cos(t) * 2 + 0.5 + (rand() - 0.5) * 0.2,
      y: -Math.sin(t) * 2 + 0.3 + (rand() - 0.5) * 0.2,
      c: 1,
    });
  }
  return pts;
}

function kmeans(pts: { x: number; y: number }[], k: number, seed: number) {
  let s = seed * 41 + 11;
  const rand = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  // 初始化：随机选 k 个点作中心
  const idxs = new Set<number>();
  while (idxs.size < Math.min(k, pts.length))
    idxs.add(Math.floor(rand() * pts.length));
  let centers = [...idxs].map((i) => ({ x: pts[i].x, y: pts[i].y }));
  let labels = pts.map(() => 0);
  for (let iter = 0; iter < 30; iter++) {
    let changed = false;
    // 分配
    labels = pts.map((p) => {
      let best = 0,
        bestD = Infinity;
      for (let c = 0; c < centers.length; c++) {
        const d = (p.x - centers[c].x) ** 2 + (p.y - centers[c].y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = c;
        }
      }
      return best;
    });
    // 更新
    const newCenters = centers.map((_, c) => {
      const cluster = pts.filter((_, i) => labels[i] === c);
      if (cluster.length === 0) return centers[c];
      return {
        x: cluster.reduce((a, p) => a + p.x, 0) / cluster.length,
        y: cluster.reduce((a, p) => a + p.y, 0) / cluster.length,
      };
    });
    for (let c = 0; c < centers.length; c++) {
      if (newCenters[c].x !== centers[c].x || newCenters[c].y !== centers[c].y)
        changed = true;
    }
    centers = newCenters;
    if (!changed) break;
  }
  return { labels, centers };
}

const COLORS = ["#3b82f6", "#f43f5e", "#10b981", "#f59e0b", "#8b5cf6"];

export default function KMeansClusterer() {
  const [dataset, setDataset] = useState<Dataset>("blob");
  const [k, setK] = useState(3);
  const [seed, setSeed] = useState(1);

  const pts = useMemo(
    () => (dataset === "blob" ? genBlob(seed) : genMoon(seed)),
    [dataset, seed],
  );
  const { labels, centers } = useMemo(
    () => kmeans(pts, k, seed + 100),
    [pts, k, seed],
  );

  function toPx(x: number, y: number) {
    return {
      x: ((x - X_MIN) / (X_MAX - X_MIN)) * W,
      y: H - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * H,
    };
  }

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="K-Means 聚类"
      >
        <line
          x1={0}
          y1={toPx(0, 0).y}
          x2={W}
          y2={toPx(0, 0).y}
          className="stroke-fd-border"
          strokeWidth={1}
        />
        <line
          x1={toPx(0, 0).x}
          y1={0}
          x2={toPx(0, 0).x}
          y2={H}
          className="stroke-fd-border"
          strokeWidth={1}
        />
        {pts.map((p, i) => {
          const q = toPx(p.x, p.y);
          return (
            <circle
              key={`pt-${p.x.toFixed(2)}-${p.y.toFixed(2)}`}
              cx={q.x}
              cy={q.y}
              r={3}
              fill={COLORS[labels[i] % COLORS.length]}
            />
          );
        })}
        {centers.map((c, i) => {
          const q = toPx(c.x, c.y);
          return (
            <g key={`center-${c.x.toFixed(2)}-${c.y.toFixed(2)}`}>
              <circle
                cx={q.x}
                cy={q.y}
                r={7}
                fill="none"
                stroke={COLORS[i % COLORS.length]}
                strokeWidth={2}
              />
              <line
                x1={q.x - 3}
                y1={q.y}
                x2={q.x + 3}
                y2={q.y}
                stroke={COLORS[i % COLORS.length]}
                strokeWidth={1.5}
              />
              <line
                x1={q.x}
                y1={q.y - 3}
                x2={q.x}
                y2={q.y + 3}
                stroke={COLORS[i % COLORS.length]}
                strokeWidth={1.5}
              />
            </g>
          );
        })}
      </svg>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setDataset("blob")}
          className={`rounded-md px-2.5 py-1 text-xs ${dataset === "blob" ? "bg-fd-primary text-fd-primary-foreground" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          blob（球形）
        </button>
        <button
          type="button"
          onClick={() => setDataset("moon")}
          className={`rounded-md px-2.5 py-1 text-xs ${dataset === "moon" ? "bg-fd-primary text-fd-primary-foreground" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          moon（非球形）
        </button>
        <div className="mx-1 h-5 w-px bg-fd-border" />
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-fd-muted-foreground">K</span>
          <input
            type="range"
            min={2}
            max={5}
            step={1}
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
            className="w-20 accent-blue-500"
          />
          <code className="text-fd-foreground">{k}</code>
        </div>
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="rounded-md border border-fd-border px-2 py-1 text-xs hover:bg-fd-muted"
        >
          换种子
        </button>
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        十字是簇中心。blob 数据 K-Means 分得好（球形簇）；切到 moon 看 K-Means
        如何失败—— 月牙形非球形，K-Means
        用欧氏距离+均值更新注定分不开，这正是它的核心局限。
      </p>
    </div>
  );
}
