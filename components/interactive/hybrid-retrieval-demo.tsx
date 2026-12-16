"use client";

import { useState } from "react";

// 混合检索 + 重排：向量检索、BM25 检索、RRF 融合、重排 四种方式对比
// 同一查询 "GPT-4o 退货" 用不同方式排序结果不同
const DOCS = [
  {
    id: "D1",
    text: "GPT-4o 模型的退货政策：购买后 7 天可退",
    vec: 0.82,
    bm25: 0.4,
  },
  { id: "D2", text: "GPT-4o-mini 技术规格与定价", vec: 0.79, bm25: 0.85 },
  { id: "D3", text: "退货流程：申请退货的步骤说明", vec: 0.88, bm25: 0.35 },
  { id: "D4", text: "GPT-4o API 调用示例代码", vec: 0.75, bm25: 0.72 },
  { id: "D5", text: "天气查询接口文档", vec: 0.3, bm25: 0.05 },
  { id: "D6", text: "GPT-4o 退货金额退款到账时间", vec: 0.85, bm25: 0.38 },
];

type Mode = "vector" | "bm25" | "hybrid" | "rerank";

function rrf(scores: typeof DOCS, k = 60) {
  const vecRanked = [...scores].sort((a, b) => b.vec - a.vec);
  const bmRanked = [...scores].sort((a, b) => b.bm25 - a.bm25);
  return scores
    .map((d) => {
      const r1 = vecRanked.findIndex((x) => x.id === d.id);
      const r2 = bmRanked.findIndex((x) => x.id === d.id);
      return { ...d, score: 1 / (k + r1) + 1 / (k + r2) };
    })
    .sort((a, b) => b.score - a.score);
}

// 重排：模拟 Cross-Encoder，对 "GPT-4o 退货" 同时含两关键词的排前
function rerank(docs: typeof DOCS) {
  return [...docs]
    .map((d) => {
      const hasGPT = d.text.includes("GPT-4o") && !d.text.includes("mini");
      const hasReturn = d.text.includes("退货");
      let score = 0.3;
      if (hasGPT) score += 0.4;
      if (hasReturn) score += 0.4;
      if (d.text.includes("mini")) score -= 0.2; // mini 是不同型号
      return { ...d, score };
    })
    .sort((a, b) => b.score - a.score);
}

const COLORS: Record<string, string> = {
  D1: "#10b981",
  D6: "#10b981", // 同时含 GPT-4o 和退货（正确答案）
  D3: "#f59e0b", // 只有退货
  D2: "#f43f5e",
  D4: "#f43f5e", // 只有 GPT-4o 但不是退货主题
  D5: "#94a3b8", // 无关
};

export default function HybridRetrievalDemo() {
  const [mode, setMode] = useState<Mode>("hybrid");

  let ranked: { id: string; text: string; score: number }[] = [];
  if (mode === "vector") {
    ranked = [...DOCS]
      .sort((a, b) => b.vec - a.vec)
      .map((d) => ({ id: d.id, text: d.text, score: d.vec }));
  } else if (mode === "bm25") {
    ranked = [...DOCS]
      .sort((a, b) => b.bm25 - a.bm25)
      .map((d) => ({ id: d.id, text: d.text, score: d.bm25 }));
  } else if (mode === "hybrid") {
    ranked = rrf(DOCS).map((d) => ({ id: d.id, text: d.text, score: d.score }));
  } else {
    ranked = rerank(DOCS).map((d) => ({
      id: d.id,
      text: d.text,
      score: d.score,
    }));
  }

  const maxScore = Math.max(...ranked.map((r) => r.score));

  const buttons: { key: Mode; label: string; color: string }[] = [
    { key: "vector", label: "向量检索", color: "#3b82f6" },
    { key: "bm25", label: "BM25 关键词", color: "#f43f5e" },
    { key: "hybrid", label: "混合（RRF）", color: "#8b5cf6" },
    { key: "rerank", label: "重排", color: "#10b981" },
  ];

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="mb-2 rounded-md bg-fd-muted/40 px-3 py-2 text-xs">
        查询：
        <code className="font-mono text-fd-foreground">"GPT-4o 退货"</code>
        <span className="ml-2 text-fd-muted-foreground">
          （期望：含 GPT-4o 且讲退货的文档）
        </span>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {buttons.map((b) => (
          <button
            key={b.key}
            type="button"
            onClick={() => setMode(b.key)}
            className={`rounded-md px-3 py-1 text-xs ${mode === b.key ? "text-white" : "border border-fd-border hover:bg-fd-muted"}`}
            style={mode === b.key ? { backgroundColor: b.color } : undefined}
          >
            {b.label}
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        {ranked.map((d, i) => (
          <div key={d.id} className="flex items-center gap-2">
            <span className="w-5 text-right text-[10px] text-fd-muted-foreground">
              {i + 1}
            </span>
            <span
              className="w-9 rounded px-1 py-0.5 text-center text-[10px] font-medium text-white"
              style={{ backgroundColor: COLORS[d.id] }}
            >
              {d.id}
            </span>
            <span className="w-44 truncate text-[11px] text-fd-foreground">
              {d.text}
            </span>
            <div className="h-3.5 flex-1 overflow-hidden rounded bg-fd-muted">
              <div
                className="h-full rounded transition-all"
                style={{
                  width: `${(d.score / maxScore) * 100}%`,
                  backgroundColor: COLORS[d.id],
                }}
              />
            </div>
            <span className="w-12 text-right font-mono text-[10px] text-fd-muted-foreground">
              {d.score.toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-[10px] text-fd-muted-foreground">
        <span>
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />{" "}
          正确（GPT-4o+退货）
        </span>
        <span>
          <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />{" "}
          部分匹配
        </span>
        <span>
          <span className="inline-block h-2 w-2 rounded-full bg-rose-500" />{" "}
          偏题
        </span>
        <span>
          <span className="inline-block h-2 w-2 rounded-full bg-slate-400" />{" "}
          无关
        </span>
      </div>

      <p className="mt-2 text-xs text-fd-muted-foreground">
        向量检索把"退货流程"D3 排前（语义近但不是 GPT-4o）；BM25
        把"GPT-4o-mini"D2 排前（字面匹配但型号错）。 混合 RRF
        综合两者；重排（Cross-Encoder）精确判断同时含"GPT-4o"和"退货"的 D1/D6
        最相关，把 mini 降权。
      </p>
    </div>
  );
}
