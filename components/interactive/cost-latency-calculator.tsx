"use client";

import { useState } from "react";

// 成本计算器 + 模型路由对比
// 输入/输出 token × 单价 = 成本；路由 vs 全用大模型
const MODELS = {
  mini: { name: "小模型", input: 0.15, output: 0.6, color: "#10b981" }, // per 1M tokens
  standard: { name: "标准模型", input: 2.5, output: 10, color: "#3b82f6" },
  large: { name: "大模型", input: 15, output: 60, color: "#f43f5e" },
};

function fmt(n: number) {
  if (n < 0.01) return n.toFixed(4);
  if (n < 1) return n.toFixed(3);
  return n.toFixed(2);
}

export default function CostLatencyCalculator() {
  const [inputTokens, setInputTokens] = useState(2000);
  const [outputTokens, setOutputTokens] = useState(500);
  const [routing, setRouting] = useState(false);

  const cost = (m: keyof typeof MODELS) =>
    (inputTokens * MODELS[m].input + outputTokens * MODELS[m].output) /
    1_000_000;

  const allLarge = cost("large") * 100; // 100 次调用全用大模型
  const routed = routing
    ? cost("mini") * 80 + cost("large") * 20 // 80% 简单走小模型
    : cost("large") * 100;
  const saved = allLarge - routed;
  const savePct = Math.round((saved / allLarge) * 100);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs">
          <span className="w-24 text-fd-muted-foreground">输入 token</span>
          <input
            type="range"
            min={100}
            max={8000}
            step={100}
            value={inputTokens}
            onChange={(e) => setInputTokens(Number(e.target.value))}
            className="flex-1 accent-blue-500"
          />
          <code className="w-14 text-right text-fd-foreground">
            {inputTokens}
          </code>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="w-24 text-fd-muted-foreground">输出 token</span>
          <input
            type="range"
            min={50}
            max={4000}
            step={50}
            value={outputTokens}
            onChange={(e) => setOutputTokens(Number(e.target.value))}
            className="flex-1 accent-blue-500"
          />
          <code className="w-14 text-right text-fd-foreground">
            {outputTokens}
          </code>
        </div>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {(["mini", "standard", "large"] as const).map((k) => (
          <div
            key={k}
            className="rounded-lg border border-fd-border bg-fd-muted/40 p-2.5"
          >
            <div className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: MODELS[k].color }}
              />
              <span className="text-xs font-medium text-fd-foreground">
                {MODELS[k].name}
              </span>
            </div>
            <div className="mt-1 text-[10px] text-fd-muted-foreground">
              输入 ${MODELS[k].input}/M · 输出 ${MODELS[k].output}/M
            </div>
            <div
              className="mt-1 font-mono text-sm"
              style={{ color: MODELS[k].color }}
            >
              ${fmt(cost(k))}
            </div>
            <div className="text-[10px] text-fd-muted-foreground">单次调用</div>
          </div>
        ))}
      </div>

      <div className="mt-3 rounded-lg border border-fd-border p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-fd-foreground">
            100 次调用的总成本（模型路由对比）
          </span>
          <button
            type="button"
            onClick={() => setRouting((r) => !r)}
            className={`rounded-md px-2.5 py-1 text-xs ${routing ? "bg-emerald-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
          >
            {routing ? "路由：开（80% 小 + 20% 大）" : "路由：关（全用大模型）"}
          </button>
        </div>

        <div className="mt-2.5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs">
            <span className="w-28 text-fd-muted-foreground">全用大模型</span>
            <div className="h-4 flex-1 overflow-hidden rounded bg-fd-muted">
              <div className="h-full bg-rose-500" style={{ width: "100%" }} />
            </div>
            <code className="w-16 text-right text-fd-foreground">
              ${fmt(allLarge)}
            </code>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="w-28 text-fd-muted-foreground">
              {routing ? "路由后" : "同上"}
            </span>
            <div className="h-4 flex-1 overflow-hidden rounded bg-fd-muted">
              <div
                className="h-full bg-emerald-500 transition-all"
                style={{ width: `${(routed / allLarge) * 100}%` }}
              />
            </div>
            <code className="w-16 text-right text-fd-foreground">
              ${fmt(routed)}
            </code>
          </div>
        </div>

        {routing && (
          <div className="mt-2 rounded-md bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-600 dark:text-emerald-400">
            路由省了 ${fmt(saved)}（{savePct}%）—— 80%
            简单查询走小模型够用，只有 20% 复杂查询才用大模型。
          </div>
        )}
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        长输入 prompt 是成本大头（输入 token
        累积）。模型路由按难度分配模型，简单任务用小模型既便宜又快，
        是最高性价比的成本优化。注意输出 token 单价通常是输入的 3-5
        倍——控输出长度也很关键。
      </p>
    </div>
  );
}
