"use client";

import { useState } from "react";

const DATA = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
];
const COLS = DATA[0].length;

type Axis = 0 | 1 | null;

export default function AxisAggregation() {
  const [axis, setAxis] = useState<Axis>(0);
  const [keepdims, setKeepdims] = useState(false);
  const [func, setFunc] = useState<"mean" | "sum" | "max">("mean");

  // 沿 axis 折叠
  function agg(arr: number[]) {
    if (func === "sum") return arr.reduce((a, b) => a + b, 0);
    if (func === "max") return Math.max(...arr);
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }

  let result: number[] | number;
  if (axis === null) {
    result = agg(DATA.flat());
  } else if (axis === 0) {
    result = Array.from({ length: COLS }, (_, c) => agg(DATA.map((r) => r[c])));
  } else {
    result = DATA.map((r) => agg(r));
  }

  // 结果 shape
  let resShape: string;
  if (axis === null) resShape = keepdims ? "(1,1)" : "标量 ()";
  else if (axis === 0) resShape = keepdims ? "(1,4)" : "(4,)";
  else resShape = keepdims ? "(3,1)" : "(3,)";

  const fmt = (n: number) => (func === "mean" ? n.toFixed(2) : n.toString());

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="flex flex-wrap gap-2">
        <Seg label="axis=0" active={axis === 0} onClick={() => setAxis(0)} />
        <Seg label="axis=1" active={axis === 1} onClick={() => setAxis(1)} />
        <Seg
          label="axis=None"
          active={axis === null}
          onClick={() => setAxis(null)}
        />
        <div className="mx-2 w-px self-stretch bg-fd-border" />
        <Seg
          label="mean"
          active={func === "mean"}
          onClick={() => setFunc("mean")}
        />
        <Seg
          label="sum"
          active={func === "sum"}
          onClick={() => setFunc("sum")}
        />
        <Seg
          label="max"
          active={func === "max"}
          onClick={() => setFunc("max")}
        />
        <div className="mx-2 w-px self-stretch bg-fd-border" />
        <label className="flex items-center gap-1.5 text-xs">
          <input
            type="checkbox"
            checked={keepdims}
            onChange={(e) => setKeepdims(e.target.checked)}
            className="accent-blue-500"
          />
          <span className="text-fd-muted-foreground">keepdims=True</span>
        </label>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[auto_1fr]">
        <div>
          <div className="mb-1 text-xs text-fd-muted-foreground">
            输入 shape (3, 4)
          </div>
          <table className="border-collapse font-mono text-sm">
            <tbody>
              {DATA.map((row, r) => (
                <tr key={row.join("-")}>
                  {row.map((v, c) => {
                    // 高亮：axis=0 时按列分组（同列同色），axis=1 时按行分组
                    const colGroup = axis === 0 ? c % 2 : 0;
                    const rowGroup = axis === 1 ? r % 2 : 0;
                    const cls =
                      axis === null
                        ? "bg-blue-500/15"
                        : axis === 0
                          ? colGroup === 0
                            ? "bg-blue-500/15"
                            : "bg-rose-500/15"
                          : rowGroup === 0
                            ? "bg-blue-500/15"
                            : "bg-rose-500/15";
                    return (
                      <td
                        key={`${row.join("-")}-${v}`}
                        className={`border border-fd-border px-3 py-1.5 ${cls}`}
                      >
                        {v}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-1 text-xs text-fd-muted-foreground">
            {axis === 0 && "同色为一组：沿 axis=0（行方向）折叠，每列算一个值"}
            {axis === 1 && "同色为一组：沿 axis=1（列方向）折叠，每行算一个值"}
            {axis === null && "全部元素一起算一个标量"}
          </div>
        </div>

        <div>
          <div className="mb-1 text-xs text-fd-muted-foreground">
            结果 shape {resShape}
          </div>
          <div className="rounded-md bg-fd-muted/40 p-3 font-mono text-sm">
            {axis === null ? (
              <span className="text-emerald-500">{fmt(result as number)}</span>
            ) : axis === 0 ? (
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-fd-muted-foreground">[</span>
                {(result as number[]).map((v, i) => (
                  <span key={`v-${fmt(v)}`} className="text-emerald-500">
                    {fmt(v)}
                    {i < (result as number[]).length - 1 ? "," : ""}
                  </span>
                ))}
                <span className="text-fd-muted-foreground">]</span>
              </div>
            ) : (
              <div className="flex flex-col gap-0.5">
                {(result as number[]).map((v) => (
                  <div key={`v-${fmt(v)}`} className="text-emerald-500">
                    [{fmt(v)}]
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <pre className="mt-4 overflow-x-auto rounded-md bg-fd-muted/30 p-2 text-xs font-mono">
        {`>>> a.shape          # (3, 4)
>>> a.${func}()       # 标量 ${axis === null ? fmt(result as number) : "(见左)"}
>>> a.${func}(axis=${axis === null ? "None" : axis})${keepdims ? ", keepdims=True" : ""}   # shape ${resShape}`}
      </pre>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        <code>axis=k</code> = "把第 k 维折叠掉"。axis=0
        塌掉行数（3→消失），axis=1 塌掉列数（4→消失）。 勾上 keepdims
        看那维保留为 1，结果还能和原数组广播——归一化常用。
      </p>
    </div>
  );
}

function Seg({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-2.5 py-1 text-xs font-mono ${active ? "bg-fd-primary text-fd-primary-foreground" : "border border-fd-border hover:bg-fd-muted"}`}
    >
      {label}
    </button>
  );
}
