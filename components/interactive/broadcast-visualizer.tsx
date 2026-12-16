"use client";

import { useState } from "react";

type Dim = number | null; // null = 不存在该维

const PRESETS = [
  { name: "(3,) + (3,)", a: [3], b: [3] },
  { name: "(2,3) + (3,)", a: [2, 3], b: [3] },
  { name: "(100,32) + (32,)", a: [100, 32], b: [32] },
  { name: "(100,32) + (100,) 危险", a: [100, 32], b: [100] },
  { name: "(4,1) + (1,3)", a: [4, 1], b: [1, 3] },
  { name: "(2,3) + (4,3) 冲突", a: [2, 3], b: [4, 3] },
];

function align(a: Dim[], b: Dim[]): { a: Dim[]; b: Dim[] } {
  const len = Math.max(a.length, b.length);
  return {
    a: [...Array(len - a.length).fill(1), ...a],
    b: [...Array(len - b.length).fill(1), ...b],
  };
}

function broadcastable(a: Dim[], b: Dim[]): boolean {
  const { a: aa, b: bb } = align(a, b);
  for (let i = 0; i < aa.length; i++) {
    if (aa[i] !== bb[i] && aa[i] !== 1 && bb[i] !== 1) return false;
  }
  return true;
}

function resultShape(a: Dim[], b: Dim[]): Dim[] | null {
  if (!broadcastable(a, b)) return null;
  const { a: aa, b: bb } = align(a, b);
  return aa.map((d, i) => Math.max(d as number, bb[i] as number));
}

export default function BroadcastVisualizer() {
  const [a, setA] = useState<number[]>([100, 32]);
  const [b, setB] = useState<number[]>([100]);

  const { a: aa, b: bb } = align(a, b);
  const ok = broadcastable(a, b);
  const res = resultShape(a, b);
  // 判断是否是"歪打正着"危险情况：两 shape 不同但可广播，且不是简单的标量/补1
  const isSubtleDanger =
    ok &&
    a.length === b.length &&
    a.some((d, i) => d !== b[i] && d !== 1 && b[i] !== 1) === false &&
    a.some((d, i) => d !== b[i]);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="mb-3 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => {
              setA([...p.a]);
              setB([...p.b]);
            }}
            className="rounded-md border border-fd-border px-2.5 py-1 text-xs hover:bg-fd-muted"
          >
            {p.name}
          </button>
        ))}
      </div>

      <ShapeEditor label="a" color="text-blue-500" shape={a} onChange={setA} />
      <ShapeEditor label="b" color="text-rose-500" shape={b} onChange={setB} />

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-center font-mono text-sm">
          <thead>
            <tr className="text-fd-muted-foreground text-xs">
              <th className="px-2 py-1 text-left">对齐后（右对齐，左补 1）</th>
              {aa.map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static shape dims, index is stable
                <th key={`dim-${i}`} className="px-3 py-1">
                  维 {i}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <Row label="a" shape={aa} color="text-blue-500" />
            <Row label="b" shape={bb} color="text-rose-500" />
            <tr className="border-t border-fd-border">
              <td className="px-2 py-1 text-left text-fd-muted-foreground text-xs">
                结果（每维取 max）
              </td>
              {res ? (
                res.map((d) => (
                  <td key={`res-${d}`} className="px-3 py-1 text-emerald-500">
                    {d}
                  </td>
                ))
              ) : (
                <td className="px-3 py-1 text-rose-500" colSpan={aa.length}>
                  不可广播
                </td>
              )}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-3 rounded-md bg-fd-muted/40 px-3 py-2 font-mono text-sm">
        {ok ? (
          <>
            <span className="text-blue-500">({a.join(",")})</span>
            <span className="text-fd-muted-foreground"> op </span>
            <span className="text-rose-500">({b.join(",")})</span>
            <span className="text-fd-muted-foreground"> → </span>
            <span className="text-emerald-500">
              ({res ? res.join(",") : ""})
            </span>
          </>
        ) : (
          <>
            <span className="text-blue-500">({a.join(",")})</span>
            <span className="text-fd-muted-foreground"> op </span>
            <span className="text-rose-500">({b.join(",")})</span>
            <span className="text-fd-muted-foreground"> → </span>
            <span className="text-rose-500">报错 ValueError</span>
          </>
        )}
      </div>

      {!ok && (
        <p className="mt-2 text-xs text-rose-500">
          对应维度既不相等也不是 1，无法广播——但这只在真正运算时报错，shape
          检查时容易漏。
        </p>
      )}
      {ok && isSubtleDanger && (
        <p className="mt-2 text-xs text-amber-500">
          ⚠ 两 shape
          不同却能广播——这正是"歪打正着"的危险：你以为按某维对齐，实际被静默扩展成另一个
          shape， 结果不报错但语义全错。算完务必查 <code>result.shape</code>。
        </p>
      )}
      <p className="mt-3 text-xs text-fd-muted-foreground">
        规则：从右往左逐维对齐，缺的左边补 1；某维一个是 1 一个是 N，那个 1 当成
        N。 点上面的预设看 <code>(100,32)+(100,)</code>{" "}
        危险例——本想列向量广播，却被当成每行加一个值。
      </p>
    </div>
  );
}

function ShapeEditor({
  label,
  color,
  shape,
  onChange,
}: {
  label: string;
  color: string;
  shape: number[];
  onChange: (s: number[]) => void;
}) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span className={`w-6 font-mono text-sm ${color}`}>{label}</span>
      <span className="text-fd-muted-foreground text-xs">shape:</span>
      <div className="flex flex-wrap items-center gap-1">
        <span className="text-fd-muted-foreground">(</span>
        {shape.map((d, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static shape editor, index is stable
          <span key={`shape-${label}-${i}`} className="flex items-center gap-1">
            <input
              type="number"
              min={1}
              max={999}
              value={d}
              onChange={(e) => {
                const v = Number(e.target.value);
                const next = [...shape];
                next[i] = Number.isFinite(v) && v > 0 ? Math.floor(v) : 1;
                onChange(next);
              }}
              className={`w-14 rounded border border-fd-border bg-fd-background px-1 py-0.5 text-center font-mono text-sm ${color}`}
            />
            {i < shape.length - 1 && (
              <span className="text-fd-muted-foreground">,</span>
            )}
          </span>
        ))}
        <span className="text-fd-muted-foreground">)</span>
        <button
          type="button"
          onClick={() => onChange([...shape, 1])}
          className="ml-1 rounded border border-fd-border px-1.5 py-0.5 text-xs hover:bg-fd-muted"
        >
          + 维
        </button>
        {shape.length > 1 && (
          <button
            type="button"
            onClick={() => onChange(shape.slice(0, -1))}
            className="rounded border border-fd-border px-1.5 py-0.5 text-xs hover:bg-fd-muted"
          >
            − 维
          </button>
        )}
      </div>
    </div>
  );
}

function RowCells({
  shape,
  label,
  color,
}: {
  shape: Dim[];
  label: string;
  color: string;
}) {
  return shape.map((d, i) => {
    const cls = `px-3 py-1 font-mono ${d === 1 ? "text-amber-500" : color}`;
    return (
      // biome-ignore lint/suspicious/noArrayIndexKey: static shape row, index is stable
      <td key={`row-${label}-${i}`} className={cls}>
        {d}
        {d === 1 && (
          <span className="text-fd-muted-foreground text-xs"> (将扩展)</span>
        )}
      </td>
    );
  });
}

function Row({
  label,
  shape,
  color,
}: {
  label: string;
  shape: Dim[];
  color: string;
}) {
  return (
    <tr>
      <td className={`px-2 py-1 text-left font-mono ${color}`}>{label}</td>
      <RowCells shape={shape} label={label} color={color} />
    </tr>
  );
}
