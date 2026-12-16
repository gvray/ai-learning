"use client";

import { useState } from "react";

// 规划对比：ReAct（边走边想）vs Plan-and-Execute（先规划再执行）
// 同一任务两种模式的步骤展开对比
const TASK = "分析 CSV 找销量最高的产品并画图";

const REACT_STEPS = [
  { thought: "需要先看 CSV 结构", action: "read_csv", note: "走一步看一步" },
  {
    thought: "数据有 product/sales 列，按 product 分组求和",
    action: "groupby_sum",
    note: "根据上步结果决定",
  },
  {
    thought: "产品 C 最高(1500)，现在排序确认",
    action: "sort",
    note: "逐步探索",
  },
  { thought: "确认产品 C 最高，画图", action: "plot_bar", note: "" },
  { thought: "图已生成，给答案", action: "✓ 完成", note: "5 步完成" },
];

const PLAN_STEPS = [
  {
    phase: "规划",
    thought: "先制定完整计划",
    plan: ["读CSV", "分组聚合", "排序", "画图", "写结论"],
  },
  { phase: "执行1", thought: "按计划读 CSV", action: "read_csv" },
  { phase: "执行2", thought: "分组聚合", action: "groupby_sum" },
  { phase: "执行3", thought: "排序", action: "sort" },
  { phase: "执行4", thought: "画图", action: "plot_bar" },
  { phase: "执行5", thought: "写结论", action: "✓ 完成" },
];

export default function PlanningDemo() {
  const [mode, setMode] = useState<"react" | "plan">("plan");

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMode("react")}
          className={`rounded-md px-3 py-1 text-xs ${mode === "react" ? "bg-blue-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          ReAct（边走边想）
        </button>
        <button
          type="button"
          onClick={() => setMode("plan")}
          className={`rounded-md px-3 py-1 text-xs ${mode === "plan" ? "bg-violet-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          Plan-and-Execute
        </button>
      </div>

      <div className="mb-2 rounded-md bg-fd-muted/40 px-3 py-2 text-xs">
        任务：<code className="font-mono text-fd-foreground">{TASK}</code>
      </div>

      {mode === "react" ? (
        <div className="space-y-1.5">
          {REACT_STEPS.map((s, i) => (
            <div
              key={s.action}
              className="flex items-start gap-2 rounded-md bg-fd-muted/30 px-2.5 py-1.5"
            >
              <span className="mt-0.5 w-5 shrink-0 text-right text-[10px] text-fd-muted-foreground">
                {i + 1}
              </span>
              <div className="flex-1">
                <div className="text-xs text-fd-foreground">
                  <span className="text-blue-500">想：</span>
                  {s.thought}
                </div>
                <div className="mt-0.5 text-[11px]">
                  <span className="text-emerald-500">做：</span>
                  <code className="text-fd-foreground">{s.action}</code>
                  {s.note && (
                    <span className="ml-2 text-fd-muted-foreground">
                      ← {s.note}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
          <div className="mt-2 rounded-md bg-blue-500/10 px-2.5 py-1.5 text-xs text-blue-600 dark:text-blue-400">
            每步根据上一步结果决定下一步，灵活但缺全局观——不知道总共要几步。
          </div>
        </div>
      ) : (
        <div className="space-y-1.5">
          {/* 规划阶段 */}
          <div className="rounded-md border border-violet-500/40 bg-violet-500/5 px-2.5 py-1.5">
            <div className="text-xs font-medium text-violet-600 dark:text-violet-400">
              📋 规划阶段（一次 LLM 调用）
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {PLAN_STEPS[0].plan?.map((p, i) => (
                <span
                  key={p}
                  className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] text-violet-600 dark:text-violet-400"
                >
                  {i + 1}. {p}
                </span>
              ))}
            </div>
          </div>
          {/* 执行阶段 */}
          {PLAN_STEPS.slice(1).map((s, i) => (
            <div
              key={s.phase}
              className="flex items-start gap-2 rounded-md bg-fd-muted/30 px-2.5 py-1.5"
            >
              <span className="mt-0.5 w-5 shrink-0 text-right text-[10px] text-fd-muted-foreground">
                {i + 1}
              </span>
              <div className="flex-1 text-xs text-fd-foreground">
                {s.thought}
                {s.action && (
                  <code className="ml-2 text-fd-foreground">{s.action}</code>
                )}
              </div>
            </div>
          ))}
          <div className="mt-2 rounded-md bg-violet-500/10 px-2.5 py-1.5 text-xs text-violet-600 dark:text-violet-400">
            先规划完整步骤再执行，有全局观；执行中遇意外可重新规划。
          </div>
        </div>
      )}

      <p className="mt-3 text-xs text-fd-muted-foreground">
        ReAct 灵活（每步调整）但缺全局观；Plan-and-Execute
        有全局方向但需重新规划应对意外。 多数生产 Agent 用 Plan +
        按需重新规划——先定路线，遇偏才调整。
      </p>
    </div>
  );
}
