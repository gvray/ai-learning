"use client";

import { useState } from "react";

// Prompt 四结构组装器：勾选各部分看组装后的 prompt 与覆盖的质量维度
const PARTS = [
  {
    key: "role",
    label: "角色设定",
    color: "#3b82f6",
    text: "你是一位资深数据分析师，擅长用简洁语言解释复杂指标。",
    covers: ["专业视角", "语气基调"],
  },
  {
    key: "task",
    label: "任务指令",
    color: "#10b981",
    text: "请解释「召回率」和「精确率」的区别，并各举一个例子。",
    covers: ["明确目标", "输出范围"],
  },
  {
    key: "context",
    label: "上下文",
    color: "#f59e0b",
    text: "读者是产品经理，没有统计学背景，要能看懂。",
    covers: ["受众适配", "背景约束"],
  },
  {
    key: "format",
    label: "输出格式",
    color: "#8b5cf6",
    text: "用 Markdown 表格对比两个指标，例子单独列出，总字数不超过 300。",
    covers: ["结构化", "长度约束"],
  },
] as const;

const ALL_COVERS: string[] = [
  "专业视角",
  "语气基调",
  "明确目标",
  "输出范围",
  "受众适配",
  "背景约束",
  "结构化",
  "长度约束",
];

export default function PromptingInteraction() {
  const [on, setOn] = useState<Record<string, boolean>>({
    role: true,
    task: true,
    context: false,
    format: false,
  });

  function toggle(k: string) {
    setOn((s) => ({ ...s, [k]: !s[k] }));
  }

  const activeParts = PARTS.filter((p) => on[p.key]);
  const covered: Set<string> = new Set(activeParts.flatMap((p) => p.covers));
  const score = Math.round((covered.size / ALL_COVERS.length) * 100);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="mb-3 flex flex-wrap gap-2">
        {PARTS.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => toggle(p.key)}
            className={`rounded-md px-3 py-1 text-xs transition ${
              on[p.key]
                ? "text-white"
                : "border border-fd-border text-fd-muted-foreground hover:bg-fd-muted"
            }`}
            style={on[p.key] ? { backgroundColor: p.color } : undefined}
          >
            {on[p.key] ? "✓ " : ""}
            {p.label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-fd-border bg-fd-muted/40 p-3">
        <div className="mb-2 text-xs font-medium text-fd-muted-foreground">
          组装后的 Prompt
        </div>
        <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-fd-foreground">
          {activeParts.length === 0
            ? "（未选择任何部分 — 模型只能靠猜你要什么）"
            : activeParts.map((p) => `[${p.label}]\n${p.text}`).join("\n\n")}
        </pre>
      </div>

      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-fd-muted-foreground">
            输出质量预估（结构完整度）
          </span>
          <span
            className={
              score >= 75
                ? "text-emerald-500"
                : score >= 50
                  ? "text-amber-500"
                  : "text-rose-500"
            }
          >
            {score}%
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-fd-muted">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${score}%`,
              backgroundColor:
                score >= 75 ? "#10b981" : score >= 50 ? "#f59e0b" : "#f43f5e",
            }}
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {ALL_COVERS.map((c) => (
            <span
              key={c}
              className={`rounded px-1.5 py-0.5 text-[10px] ${
                covered.has(c)
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : "bg-fd-muted text-fd-muted-foreground"
              }`}
            >
              {covered.has(c) ? "✓ " : ""}
              {c}
            </span>
          ))}
        </div>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        只给任务指令时模型可能答得跑题、太长或太专业。逐一加上角色、上下文、格式约束，输出更可能贴合需求。
        四部分不是死规矩，但缺得越多模型越要"猜"，质量越不可控。
      </p>
    </div>
  );
}
