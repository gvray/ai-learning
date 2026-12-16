"use client";

import { useState } from "react";

// 量化对比：FP16 / INT8 / INT4 / INT2 的显存、速度、质量权衡
const FORMATS = [
  {
    key: "fp16",
    label: "FP16",
    bits: 16,
    color: "#3b82f6",
    size: 14,
    speed: 1,
    quality: 100,
    note: "基准，无损失",
  },
  {
    key: "int8",
    label: "INT8",
    bits: 8,
    color: "#10b981",
    size: 7,
    speed: 1.5,
    quality: 99,
    note: "几乎无损，显存减半",
  },
  {
    key: "int4",
    label: "INT4",
    bits: 4,
    color: "#f59e0b",
    size: 4,
    speed: 2,
    quality: 97,
    note: "小损，性价比最高",
  },
  {
    key: "int2",
    label: "INT2",
    bits: 2,
    color: "#f43f5e",
    size: 2.5,
    speed: 2.3,
    quality: 82,
    note: "明显损失，仅显存极紧时",
  },
];

const MAX_SIZE = 14;
const MAX_SPEED = 2.5;

export default function QuantizationDemo() {
  const [selected, setSelected] = useState("int4");
  const fmt = FORMATS.find((f) => f.key === selected) ?? FORMATS[0];
  if (!fmt) return null;

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="mb-2 text-xs text-fd-muted-foreground">
        7B 模型不同量化格式对比（点击切换）
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {FORMATS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setSelected(f.key)}
            className={`rounded-md px-3 py-1 text-xs ${selected === f.key ? "text-white" : "border border-fd-border hover:bg-fd-muted"}`}
            style={
              selected === f.key ? { backgroundColor: f.color } : undefined
            }
          >
            {f.label}（{f.bits}-bit）
          </button>
        ))}
      </div>

      {/* 三个维度对比 */}
      <div className="space-y-2.5">
        {/* 显存 */}
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-fd-muted-foreground">
              显存占用（GB，7B 模型）
            </span>
            <span className="font-mono text-fd-foreground">{fmt.size} GB</span>
          </div>
          <div className="h-4 overflow-hidden rounded bg-fd-muted">
            <div
              className="h-full rounded transition-all"
              style={{
                width: `${(fmt.size / MAX_SIZE) * 100}%`,
                backgroundColor: fmt.color,
              }}
            />
          </div>
        </div>

        {/* 速度 */}
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-fd-muted-foreground">
              相对速度（权重读取）
            </span>
            <span className="font-mono text-fd-foreground">{fmt.speed}x</span>
          </div>
          <div className="h-4 overflow-hidden rounded bg-fd-muted">
            <div
              className="h-full rounded transition-all"
              style={{
                width: `${(fmt.speed / MAX_SPEED) * 100}%`,
                backgroundColor: fmt.color,
              }}
            />
          </div>
        </div>

        {/* 质量 */}
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-fd-muted-foreground">
              模型质量（相对保留）
            </span>
            <span
              className={`font-mono ${fmt.quality >= 95 ? "text-emerald-500" : fmt.quality >= 90 ? "text-amber-500" : "text-rose-500"}`}
            >
              {fmt.quality}%
            </span>
          </div>
          <div className="h-4 overflow-hidden rounded bg-fd-muted">
            <div
              className="h-full rounded transition-all"
              style={{
                width: `${fmt.quality}%`,
                backgroundColor:
                  fmt.quality >= 95
                    ? "#10b981"
                    : fmt.quality >= 90
                      ? "#f59e0b"
                      : "#f43f5e",
              }}
            />
          </div>
        </div>
      </div>

      {/* 全格式横向对比表 */}
      <div className="mt-4">
        <div className="mb-1.5 text-[10px] text-fd-muted-foreground">
          全格式横向对比
        </div>
        <div className="space-y-1">
          {FORMATS.map((f) => (
            <div key={f.key} className="flex items-center gap-2 text-[10px]">
              <span className="w-14" style={{ color: f.color }}>
                {f.label}
              </span>
              <div className="flex flex-1 gap-0.5">
                <div
                  className="h-3 rounded-sm"
                  style={{
                    width: `${(f.size / MAX_SIZE) * 40}%`,
                    backgroundColor: f.color,
                    opacity: 0.4,
                  }}
                  title="显存"
                />
                <div
                  className="h-3 rounded-sm"
                  style={{
                    width: `${(f.speed / MAX_SPEED) * 30}%`,
                    backgroundColor: f.color,
                    opacity: 0.7,
                  }}
                  title="速度"
                />
                <div
                  className="h-3 rounded-sm"
                  style={{
                    width: `${f.quality * 0.3}%`,
                    backgroundColor:
                      f.quality >= 95
                        ? "#10b981"
                        : f.quality >= 90
                          ? "#f59e0b"
                          : "#f43f5e",
                    opacity: 0.6,
                  }}
                  title="质量"
                />
              </div>
              <span className="w-32 text-fd-muted-foreground">{f.note}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 rounded-md bg-fd-muted/40 px-2.5 py-1.5 text-xs">
        <span className="font-medium" style={{ color: fmt.color }}>
          {fmt.label}：
        </span>
        <span className="text-fd-foreground"> {fmt.note}。</span>
        {fmt.key === "int4" && (
          <span className="text-fd-foreground">
            {" "}
            Q4_K_M / NF4 是多数场景的甜点。
          </span>
        )}
        {fmt.key === "int2" && (
          <span className="text-rose-500"> 质量明显下降，谨慎使用。</span>
        )}
      </div>

      <p className="mt-2 text-xs text-fd-muted-foreground">
        量化用精度换显存和速度。INT8 几乎无损、INT4
        性价比最高（多数场景选它）、INT2 明显损失。 LLM 对权重量化 surprisingly
        鲁棒——权重集中分布使低位宽仍能保留大部分能力。
      </p>
    </div>
  );
}
