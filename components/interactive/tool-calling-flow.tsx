"use client";

import { useState } from "react";

// 工具调用五步流程：逐步演示消息如何在 user / model / app 之间流转
const STEPS = [
  {
    title: "① 声明工具",
    actor: "应用",
    desc: "应用把可用工具的 schema 告诉模型",
    msg: 'tools: [{ name: "get_weather", params: { city: string } }]',
    color: "#64748b",
  },
  {
    title: "② 用户提问",
    actor: "用户",
    desc: "用户问一个需要工具的问题",
    msg: "北京今天天气怎么样？",
    color: "#3b82f6",
  },
  {
    title: "③ 模型决定调用",
    actor: "模型",
    desc: "模型不直接回答，输出工具调用意图",
    msg: 'tool_call: get_weather(city="北京")',
    color: "#8b5cf6",
  },
  {
    title: "④ 应用执行工具",
    actor: "应用",
    desc: "应用实际调用天气 API，拿到结果",
    msg: 'result: "晴，25℃"',
    color: "#10b981",
  },
  {
    title: "⑤ 模型基于结果回答",
    actor: "模型",
    desc: "结果回传后，模型生成最终回答",
    msg: "北京今天晴天，气温 25℃。",
    color: "#f59e0b",
  },
];

const NODES = [
  { key: "user", label: "用户", x: 40 },
  { key: "model", label: "模型", x: 160 },
  { key: "app", label: "应用", x: 280 },
];

const W = 340;
const H = 120;

export default function ToolCallingFlow() {
  const [step, setStep] = useState(0);
  const current = STEPS[step];

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="工具调用流程"
      >
        {/* 节点 */}
        {NODES.map((n) => {
          const active = n.label === current.actor;
          return (
            <g key={n.key}>
              <circle
                cx={n.x}
                cy={45}
                r={22}
                className="stroke-fd-border"
                strokeWidth={active ? 2.5 : 1}
                fill={active ? current.color : "var(--fd-muted)"}
                fillOpacity={active ? 0.18 : 1}
              />
              <text
                x={n.x}
                y={49}
                fontSize={11}
                textAnchor="middle"
                className="fill-fd-foreground font-medium"
              >
                {n.label}
              </text>
            </g>
          );
        })}

        {/* 连线 */}
        <line
          x1={62}
          y1={45}
          x2={138}
          y2={45}
          className="stroke-fd-border"
          strokeWidth={1}
        />
        <line
          x1={182}
          y1={45}
          x2={258}
          y2={45}
          className="stroke-fd-border"
          strokeWidth={1}
        />

        {/* 当前消息气泡 */}
        <g>
          <rect
            x={20}
            y={80}
            width={W - 40}
            height={30}
            rx={6}
            fill={current.color}
            fillOpacity={0.12}
          />
          <text
            x={W / 2}
            y={99}
            fontSize={10}
            textAnchor="middle"
            className="fill-fd-foreground font-mono"
          >
            {current.msg.length > 42
              ? `${current.msg.slice(0, 40)}…`
              : current.msg}
          </text>
        </g>
      </svg>

      <div className="mt-2 rounded-md bg-fd-muted/40 px-3 py-2">
        <div className="text-sm font-semibold" style={{ color: current.color }}>
          {current.title}
        </div>
        <div className="mt-0.5 text-xs text-fd-muted-foreground">
          {current.desc}
        </div>
        <code className="mt-1 block text-[11px] text-fd-foreground">
          {current.msg}
        </code>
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
        <span className="text-xs text-fd-muted-foreground">
          {step + 1} / {STEPS.length}
        </span>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        模型本身不执行工具——它只生成"调用意图"（③），执行在应用侧（④）。这个边界是安全的关键：
        应用层可以做权限校验、人工审批、参数检查，而非让模型直接碰真实世界。
      </p>
    </div>
  );
}
