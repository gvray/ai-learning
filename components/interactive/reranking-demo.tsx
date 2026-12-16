"use client";

import { useState } from "react";

// 重排漏斗：检索（双塔）召回的 top-6 排序不精，重排（Cross-Encoder）精排后真正相关的提上来
const DOCS = [
  {
    id: "D1",
    text: "模型训练用的学习率调度策略",
    biScore: 0.91,
    crossScore: 0.42,
    relevant: false,
  },
  {
    id: "D2",
    text: "学习率衰减与 warmup 的实现",
    biScore: 0.88,
    crossScore: 0.38,
    relevant: false,
  },
  {
    id: "D3",
    text: "如何选择模型的初始学习率",
    biScore: 0.86,
    crossScore: 0.81,
    relevant: true,
  },
  {
    id: "D4",
    text: "学习率的概念与作用解释",
    biScore: 0.83,
    crossScore: 0.95,
    relevant: true,
  },
  {
    id: "D5",
    text: "优化器 Adam 的超参数设置",
    biScore: 0.79,
    crossScore: 0.25,
    relevant: false,
  },
  {
    id: "D6",
    text: "学习率对收敛的影响分析",
    biScore: 0.75,
    crossScore: 0.88,
    relevant: true,
  },
];

export default function RerankingDemo() {
  const [reranked, setReranked] = useState(false);

  const sorted = [...DOCS].sort((a, b) =>
    reranked ? b.crossScore - a.crossScore : b.biScore - a.biScore,
  );

  const top3Relevant = sorted.slice(0, 3).filter((d) => d.relevant).length;

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="mb-2 rounded-md bg-fd-muted/40 px-3 py-2 text-xs">
        查询：
        <code className="font-mono text-fd-foreground">"学习率是什么"</code>
        <span className="ml-2 text-fd-muted-foreground">
          （期望：解释学习率概念的文档）
        </span>
      </div>

      <div className="mb-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setReranked(false)}
          className={`rounded-md px-3 py-1 text-xs ${!reranked ? "bg-blue-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          检索排序（双塔）
        </button>
        <button
          type="button"
          onClick={() => setReranked(true)}
          className={`rounded-md px-3 py-1 text-xs ${reranked ? "bg-emerald-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          重排后（Cross-Encoder）
        </button>
        <div className="ml-auto text-xs">
          top-3 命中相关文档：
          <span
            className={
              top3Relevant >= 3
                ? "text-emerald-500"
                : top3Relevant >= 1
                  ? "text-amber-500"
                  : "text-rose-500"
            }
          >
            {top3Relevant}/3
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        {sorted.map((d, i) => {
          const inTop3 = i < 3;
          return (
            <div
              key={d.id}
              className={`flex items-center gap-2 rounded-md px-2 py-1.5 ${inTop3 ? "bg-fd-muted/60" : ""}`}
            >
              <span className="w-5 text-right text-[10px] text-fd-muted-foreground">
                {i + 1}
              </span>
              {inTop3 && <span className="text-[10px]">✓</span>}
              {!inTop3 && <span className="w-3" />}
              <span
                className={`w-9 rounded px-1 py-0.5 text-center text-[10px] font-medium ${
                  d.relevant
                    ? "bg-emerald-500 text-white"
                    : "bg-slate-400 text-white"
                }`}
              >
                {d.id}
              </span>
              <span className="w-44 truncate text-[11px] text-fd-foreground">
                {d.text}
              </span>
              <div className="h-3 flex-1 overflow-hidden rounded bg-fd-muted">
                <div
                  className="h-full rounded transition-all"
                  style={{
                    width: `${(reranked ? d.crossScore : d.biScore) * 100}%`,
                    backgroundColor: d.relevant ? "#10b981" : "#94a3b8",
                  }}
                />
              </div>
              <span className="w-12 text-right font-mono text-[10px] text-fd-muted-foreground">
                {(reranked ? d.crossScore : d.biScore).toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-[10px] text-fd-muted-foreground">
        <span>
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />{" "}
          相关文档
        </span>
        <span>
          <span className="inline-block h-2 w-2 rounded-full bg-slate-400" />{" "}
          不相关
        </span>
        <span>✓ = 进入 top-3（会被塞进 prompt）</span>
      </div>

      <p className="mt-2 text-xs text-fd-muted-foreground">
        双塔检索把"学习率调度/衰减/优化器"排前（字面/语义近但不是在解释概念）。
        Cross-Encoder 重排后，真正解释"学习率是什么"的 D4/D6/D3 升到
        top-3——如果只取 top-3 塞 prompt，
        重排前会漏掉关键文档导致答案跑题。重排是漏斗的精排层。
      </p>
    </div>
  );
}
