"use client";

import { useState } from "react";

// index 标签故意不和位置相同，凸显 loc 用标签、iloc 用位置
const ROWS = [
  { label: "apple", a: 12, b: 7 },
  { label: "banana", a: 5, b: 9 },
  { label: "cherry", a: 18, b: 3 },
  { label: "date", a: 4, b: 11 },
  { label: "egg", a: 15, b: 6 },
  { label: "fig", a: 8, b: 14 },
  { label: "grape", a: 21, b: 2 },
];
const N = ROWS.length;

export default function LocIlocSelector() {
  const [start, setStart] = useState(1);
  const [end, setEnd] = useState(4);

  // loc[a:b]：按 index 标签，含两端。这里用位置 a..b 对应的标签区间。
  // 我们让"切片端点"指位置，loc 用该位置的标签，切片含两端标签。
  const startLabel = ROWS[start].label;
  const endLabel = ROWS[end].label;

  // loc 含两端：从 startLabel 到 endLabel（按表中顺序），含两端
  const locSel: number[] = [];
  const s = start;
  const e = end;
  if (s <= e) {
    for (let i = s; i <= e; i++) locSel.push(i);
  } else {
    for (let i = s; i >= e; i--) locSel.push(i);
  }
  // iloc 不含尾：[start, end)
  const ilocSel = [];
  if (s <= e) {
    for (let i = s; i < e; i++) ilocSel.push(i);
  } else {
    for (let i = s; i > e; i--) ilocSel.push(i);
  }

  const locSet = new Set(locSel);
  const ilocSet = new Set(ilocSel);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <RangePicker label="切片起点 start" value={start} onChange={setStart} />
        <RangePicker label="切片终点 end" value={end} onChange={setEnd} />
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse font-mono text-sm">
          <thead>
            <tr className="text-fd-muted-foreground text-xs">
              <th className="px-2 py-1 text-left">位置</th>
              <th className="px-2 py-1 text-left">index 标签</th>
              <th className="px-2 py-1 text-right">a</th>
              <th className="px-2 py-1 text-right">b</th>
              <th className="px-2 py-1 text-center">loc[a:b]</th>
              <th className="px-2 py-1 text-center">iloc[a:b]</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r, i) => (
              <tr key={r.label} className="border-t border-fd-border">
                <td className="px-2 py-1 text-fd-muted-foreground">{i}</td>
                <td className="px-2 py-1">{r.label}</td>
                <td className="px-2 py-1 text-right">{r.a}</td>
                <td className="px-2 py-1 text-right">{r.b}</td>
                <td
                  className={`px-2 py-1 text-center ${locSet.has(i) ? "bg-blue-500/25 text-blue-600 dark:text-blue-300" : "text-fd-muted-foreground/40"}`}
                >
                  {locSet.has(i) ? "✓" : "·"}
                </td>
                <td
                  className={`px-2 py-1 text-center ${ilocSet.has(i) ? "bg-rose-500/25 text-rose-600 dark:text-rose-300" : "text-fd-muted-foreground/40"}`}
                >
                  {ilocSet.has(i) ? "✓" : "·"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 grid gap-2 font-mono text-sm sm:grid-cols-2">
        <div className="rounded-md bg-blue-500/10 px-3 py-2">
          <div className="text-blue-600 dark:text-blue-300 text-xs">
            df.loc["{startLabel}":"{endLabel}"]
          </div>
          <div className="mt-1">含两端 → {locSel.length} 行</div>
          <div className="text-fd-muted-foreground text-xs">
            标签 {startLabel} 到 {endLabel}（含）
          </div>
        </div>
        <div className="rounded-md bg-rose-500/10 px-3 py-2">
          <div className="text-rose-600 dark:text-rose-300 text-xs">
            df.iloc[{start}:{end}]
          </div>
          <div className="mt-1">不含尾 → {ilocSel.length} 行</div>
          <div className="text-fd-muted-foreground text-xs">
            位置 {start} 到 {end}（不含 {end}）
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        蓝列是 <code>loc</code>（标签，含两端），红列是 <code>iloc</code>
        （位置，不含尾）。拖动两端看选中行数差异——
        <code>
          loc[{startLabel}:{endLabel}]
        </code>{" "}
        比{" "}
        <code>
          iloc[{start}:{end}]
        </code>{" "}
        多选一行，就是那个"差一行不报错"的坑。 注意 index 标签故意不是数字，凸显
        loc 按标签、iloc 按位置的根本区别。
      </p>
    </div>
  );
}

function RangePicker({
  label,
  value,
  onChange,
}: {
  label: string;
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
        min={0}
        max={N - 1}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-blue-500"
      />
    </div>
  );
}
