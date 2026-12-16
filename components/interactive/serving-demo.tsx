"use client";

import { useState } from "react";

// Prefill vs Decode 两阶段 + KV Cache 可视化
// 逐步生成展示：Prefill 并行算输入，Decode 逐个生成 + KV Cache 累积
const PROMPT_TOKENS = ["解释", "RAG", "是什么"];

export default function ServingDemo() {
  const [step, setStep] = useState(0);
  // step 0: 初始; 1-3: prefill 算 3 个 token; 4+: decode 生成
  const maxStep = 7;
  const generated = ["RAG", "是", "检索", "增强", "生成"];

  const inPrefill = step >= 1 && step <= 3;
  const prefillDone = step > 3;
  const decodedCount = Math.max(0, step - 3);
  const isDone = step >= maxStep;

  function kvCells(filled: number, total: number, color: string) {
    return Array.from({ length: total }).map((_, i) => (
      // biome-ignore format: keep key on opening tag
      // biome-ignore lint/suspicious/noArrayIndexKey: static cache cells, index is stable
      <div key={i}
        className="h-6 w-6 rounded text-[8px] leading-6 text-center"
        style={{
          backgroundColor: i < filled ? color : "var(--fd-muted)",
          color: i < filled ? "white" : "var(--fd-muted-foreground)",
          opacity: i < filled ? 1 : 0.5,
        }}
      >
        {i < filled ? "K" : "·"}
      </div>
    ));
  }

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="rounded-md border border-fd-border px-2.5 py-1 text-xs disabled:opacity-40 hover:bg-fd-muted"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => setStep((s) => Math.min(maxStep, s + 1))}
          disabled={step >= maxStep}
          className="rounded-md border border-fd-border px-2.5 py-1 text-xs disabled:opacity-40 hover:bg-fd-muted"
        >
          下一步 →
        </button>
        <button
          type="button"
          onClick={() => setStep(0)}
          className="ml-auto rounded-md border border-fd-border px-2.5 py-1 text-xs hover:bg-fd-muted"
        >
          重置
        </button>
        <span className="text-xs text-fd-muted-foreground">
          {step} / {maxStep}
        </span>
      </div>

      {/* 阶段指示 */}
      <div className="mb-3 flex items-center gap-2 text-xs">
        <span
          className={`rounded px-2 py-0.5 ${inPrefill ? "bg-blue-500 text-white" : prefillDone ? "bg-blue-500/20 text-blue-600 dark:text-blue-400" : "bg-fd-muted text-fd-muted-foreground"}`}
        >
          Prefill {prefillDone ? "✓" : inPrefill ? "…" : ""}
        </span>
        <span className="text-fd-muted-foreground">→</span>
        <span
          className={`rounded px-2 py-0.5 ${decodedCount > 0 && !isDone ? "bg-emerald-500 text-white" : isDone ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-fd-muted text-fd-muted-foreground"}`}
        >
          Decode {isDone ? "✓" : decodedCount > 0 ? "…" : ""}
        </span>
      </div>

      {/* Prompt tokens */}
      <div className="mb-2">
        <div className="mb-1 text-[10px] text-fd-muted-foreground">
          输入 prompt
        </div>
        <div className="flex flex-wrap gap-1">
          {PROMPT_TOKENS.map((t) => (
            <span
              key={t}
              className="rounded bg-fd-muted/60 px-1.5 py-0.5 text-[10px] text-fd-foreground"
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* KV Cache */}
      <div className="mb-2">
        <div className="mb-1 text-[10px] text-fd-muted-foreground">
          KV Cache（显存中，随生成累积）
        </div>
        <div className="flex flex-wrap gap-1">
          {kvCells(Math.min(step, 3), 3, "#3b82f6")}
          {prefillDone && kvCells(decodedCount, 5, "#10b981")}
        </div>
      </div>

      {/* 生成输出 */}
      <div className="mb-2">
        <div className="mb-1 text-[10px] text-fd-muted-foreground">
          生成输出
        </div>
        <div className="min-h-[24px] flex flex-wrap gap-1">
          {prefillDone &&
            generated.slice(0, decodedCount).map((t) => (
              <span
                key={t}
                className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-600 dark:text-emerald-400"
              >
                {t}
              </span>
            ))}
          {!prefillDone && (
            <span className="text-[10px] text-fd-muted-foreground">
              （等待 Prefill 完成）
            </span>
          )}
        </div>
      </div>

      {/* 阶段说明 */}
      <div className="rounded-md bg-fd-muted/40 px-2.5 py-1.5 text-[11px]">
        {step === 0 && "点击「下一步」开始。Prompt 有 3 个 token。"}
        {inPrefill && (
          <span className="text-blue-600 dark:text-blue-400">
            Prefill 阶段：并行算第 {step} 个 prompt token 的 K/V
            存入缓存。计算密集，GPU 算力打满。决定首 token 延迟（TTFT）。
          </span>
        )}
        {step === 4 && (
          <span className="text-emerald-600 dark:text-emerald-400">
            Decode 阶段：基于 KV Cache 生成第一个输出 token。访存密集（读全部
            K/V），GPU 算力闲置。决定生成速度。
          </span>
        )}
        {decodedCount > 1 && !isDone && (
          <span className="text-emerald-600 dark:text-emerald-400">
            继续 Decode：每步只算新 token 的 K/V
            追加到缓存（不用重算前文），读已有 K/V 生成下一个。KV Cache
            随生成线性增长。
          </span>
        )}
        {isDone && (
          <span className="text-fd-foreground">
            ✓ 完成。Prefill（计算密集）+
            Decode（访存密集）两阶段瓶颈不同，优化手段不同。KV Cache
            用显存换速度，长上下文时是显存大户。
          </span>
        )}
      </div>

      <p className="mt-2 text-xs text-fd-muted-foreground">
        注意 KV
        Cache（下方格子）随生成不断累积——这就是长上下文/高并发时显存被吃掉的原因。PagedAttention
        正是为了高效管理这些缓存块。
      </p>
    </div>
  );
}
