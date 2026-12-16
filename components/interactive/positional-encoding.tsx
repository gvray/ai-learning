"use client";

import { useMemo, useState } from "react";

const W = 360;
const H = 280;
const nPos = 16; // 位置数
const nDim = 32; // 维度数

// 正弦位置编码 PE(pos, 2i) = sin(pos / 10000^(2i/d))
//            PE(pos, 2i+1) = cos(pos / 10000^(2i/d))
function pe(pos: number, dim: number, d: number) {
  const i = Math.floor(dim / 2);
  const freq = 1 / 10000 ** ((2 * i) / d);
  return dim % 2 === 0 ? Math.sin(pos * freq) : Math.cos(pos * freq);
}

function color(v: number) {
  // -1 → 蓝, 0 → 灰, 1 → 红
  if (v >= 0) return `rgba(244, 63, 94, ${(v * 0.9 + 0.05).toFixed(2)})`;
  return `rgba(59, 130, 246, ${(-v * 0.9 + 0.05).toFixed(2)})`;
}

export default function PositionalEncoding() {
  const [d, setD] = useState(64);

  const grid = useMemo(() => {
    const g: number[][] = [];
    for (let pos = 0; pos < nPos; pos++) {
      const row: number[] = [];
      for (let dim = 0; dim < nDim; dim++) {
        row.push(pe(pos, dim, d));
      }
      g.push(row);
    }
    return g;
  }, [d]);

  const cellW = (W - 40) / nDim;
  const cellH = (H - 40) / nPos;

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="位置编码热力图"
      >
        {/* 维度标签 */}
        <text x={6} y={14} fontSize={9} className="fill-fd-muted-foreground">
          位置↓ 维度→
        </text>
        {/* 网格 */}
        {grid.map((row, pos) =>
          row.map((v, dim) => (
            // biome-ignore format: keep key on opening tag
            // biome-ignore lint/suspicious/noArrayIndexKey: static PE grid, index is stable
            <rect key={`pe-${pos}-${dim}`}
              x={30 + dim * cellW}
              y={20 + pos * cellH}
              width={cellW + 0.5}
              height={cellH + 0.5}
              fill={color(v)}
            />
          )),
        )}
      </svg>

      <div className="mt-3 flex items-center gap-2 text-xs">
        <span className="w-24 text-fd-muted-foreground">d_model</span>
        <input
          type="range"
          min={16}
          max={256}
          step={16}
          value={d}
          onChange={(e) => setD(Number(e.target.value))}
          className="flex-1 accent-blue-500"
        />
        <code className="w-12 text-right text-fd-foreground">{d}</code>
      </div>

      <div className="mt-3 flex gap-4 text-xs">
        <span className="flex items-center gap-1 text-fd-muted-foreground">
          <span
            className="inline-block h-2.5 w-2.5 rounded-sm"
            style={{ background: "rgba(244,63,94,0.9)" }}
          />
          +1
        </span>
        <span className="flex items-center gap-1 text-fd-muted-foreground">
          <span
            className="inline-block h-2.5 w-2.5 rounded-sm"
            style={{ background: "rgba(59,130,246,0.9)" }}
          />
          −1
        </span>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        每行是一个位置、每列是一个维度。低维（左）频率高、位置稍变就剧烈变化；高维（右）频率低、缓慢变化。
        不同维度用不同频率的
        sin/cos，让每个位置有独特编码、相对位置可被线性组合表达——模型借此感知顺序。
      </p>
    </div>
  );
}
