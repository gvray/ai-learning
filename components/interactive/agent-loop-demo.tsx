"use client";

import { useState } from "react";

// Agent 循环演示：逐步展示观察→思考→行动，直到给最终答案
// 任务："查北京天气，如果高于 30℃ 提醒防晒"
const STEPS = [
  {
    phase: "观察",
    detail: "用户目标：查北京天气，高温则提醒防晒。当前无工具结果。",
    action: null,
    color: "#3b82f6",
  },
  {
    phase: "思考",
    detail: "需要先查北京当前天气。选择 get_weather 工具，参数 city=北京。",
    action: 'get_weather(city="北京")',
    color: "#8b5cf6",
  },
  {
    phase: "行动",
    detail: "执行 get_weather → 返回：晴，32℃",
    action: "结果: 晴，32℃",
    color: "#10b981",
  },
  {
    phase: "观察",
    detail: "拿到天气：晴，32℃。32℃ > 30℃，需要提醒防晒。",
    action: null,
    color: "#3b82f6",
  },
  {
    phase: "思考",
    detail: "温度 32℃ 高于 30℃，任务要求提醒防晒。已有足够信息，给出最终答案。",
    action: null,
    color: "#8b5cf6",
  },
  {
    phase: "行动",
    detail: "返回最终答案，循环结束。",
    action: "✓ 北京今天晴，32℃，温度较高请注意防晒。",
    color: "#f59e0b",
  },
];

export default function AgentLoopDemo() {
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const isFinal = step === STEPS.length - 1;

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="mb-3 rounded-md bg-fd-muted/40 px-3 py-2 text-xs">
        任务：
        <code className="font-mono text-fd-foreground">
          查北京天气，如果高于 30℃ 提醒防晒
        </code>
      </div>

      {/* 循环可视化 */}
      <div className="mb-3 flex items-center justify-center gap-2">
        {["观察", "思考", "行动"].map((p) => {
          const active = current.phase === p;
          const color =
            p === "观察" ? "#3b82f6" : p === "思考" ? "#8b5cf6" : "#10b981";
          return (
            <div key={p} className="flex items-center gap-2">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full border-2 text-[10px] font-medium transition-all"
                style={{
                  borderColor: active ? color : "var(--fd-border)",
                  backgroundColor: active ? color : "transparent",
                  color: active ? "white" : "var(--fd-muted-foreground)",
                }}
              >
                {p}
              </div>
              {p !== "行动" && (
                <span className="text-fd-muted-foreground">→</span>
              )}
            </div>
          );
        })}
        {isFinal && (
          <>
            <span className="text-fd-muted-foreground">→</span>
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-amber-500 bg-amber-500 text-[10px] font-medium text-white">
              完成
            </div>
          </>
        )}
      </div>

      {/* 当前步骤详情 */}
      <div
        className="rounded-lg border border-fd-border p-3"
        style={{ borderLeftColor: current.color, borderLeftWidth: 3 }}
      >
        <div className="flex items-center gap-2">
          <span
            className="rounded px-1.5 py-0.5 text-[10px] font-medium text-white"
            style={{ backgroundColor: current.color }}
          >
            {current.phase}
          </span>
          <span className="text-[10px] text-fd-muted-foreground">
            步骤 {step + 1} / {STEPS.length}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-fd-foreground">{current.detail}</p>
        {current.action && (
          <code className="mt-1.5 block rounded bg-fd-muted/60 px-2 py-1 text-[11px] text-fd-foreground">
            {current.action}
          </code>
        )}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="rounded-md border border-fd-border px-2.5 py-1 text-xs disabled:opacity-40 hover:bg-fd-muted"
        >
          ← 上一步
        </button>
        <button
          type="button"
          onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
          disabled={step === STEPS.length - 1}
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
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        每轮 LLM
        观察当前状态（含工具返回），思考下一步，行动（调工具或给答案）。
        没给最终答案就带新结果继续循环；给了答案则结束。max_steps
        是安全网——防这种循环无限转。
      </p>
    </div>
  );
}
