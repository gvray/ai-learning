"use client";

import { useState } from "react";

// 分块策略对比：固定长度 vs 递归 vs 结构化
// 展示不同策略对同一文本的切分边界
const SAMPLE = `# 退货政策

顾客在收到商品后 7 天内可以申请退货。商品需保持原包装完好。

## 退款方式

退款将原路返回支付账户，预计 3-5 个工作日到账。如遇节假日顺延。

## 特殊情况

定制商品不支持退货。生鲜食品因品质问题可当场退换。`;

function fixedChunks(text: string, size: number, overlap: number): string[] {
  const clean = text.replace(/^#.*$/gm, "").trim();
  const out: string[] = [];
  for (let i = 0; i < clean.length; i += size - overlap) {
    out.push(clean.slice(i, i + size));
    if (i + size >= clean.length) break;
  }
  return out;
}

function recursiveChunks(text: string): string[] {
  // 按段落切，过长的再按句切
  const paras = text
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const out: string[] = [];
  for (const p of paras) {
    if (p.length <= 60) {
      out.push(p);
    } else {
      const sents = p.split(/(?<=。)/);
      let cur = "";
      for (const s of sents) {
        if ((cur + s).length > 60 && cur) {
          out.push(cur);
          cur = s;
        } else {
          cur += s;
        }
      }
      if (cur) out.push(cur);
    }
  }
  return out;
}

function structuralChunks(text: string): string[] {
  // 按 Markdown 标题切，每块带标题上下文
  const lines = text.split("\n");
  const out: string[] = [];
  let curHeading = "";
  let buf: string[] = [];
  const flush = () => {
    if (buf.length) {
      out.push(
        `${curHeading ? `${curHeading}\n` : ""}${buf.join("\n").trim()}`,
      );
      buf = [];
    }
  };
  for (const line of lines) {
    if (/^#{1,3}\s/.test(line)) {
      flush();
      curHeading = line;
    } else if (line.trim()) {
      buf.push(line);
    }
  }
  flush();
  return out;
}

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#f43f5e",
  "#06b6d4",
];

export default function ChunkingDemo() {
  const [strategy, setStrategy] = useState<
    "fixed" | "recursive" | "structural"
  >("recursive");
  const [size, setSize] = useState(40);

  const chunks: string[] =
    strategy === "fixed"
      ? fixedChunks(SAMPLE, size, Math.floor(size * 0.15))
      : strategy === "recursive"
        ? recursiveChunks(SAMPLE)
        : structuralChunks(SAMPLE);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setStrategy("fixed")}
          className={`rounded-md px-3 py-1 text-xs ${strategy === "fixed" ? "bg-rose-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          固定长度
        </button>
        <button
          type="button"
          onClick={() => setStrategy("recursive")}
          className={`rounded-md px-3 py-1 text-xs ${strategy === "recursive" ? "bg-blue-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          递归分块
        </button>
        <button
          type="button"
          onClick={() => setStrategy("structural")}
          className={`rounded-md px-3 py-1 text-xs ${strategy === "structural" ? "bg-emerald-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          结构化分块
        </button>
        {strategy === "fixed" && (
          <div className="ml-auto flex items-center gap-1.5 text-xs">
            <span className="text-fd-muted-foreground">块大小</span>
            <input
              type="range"
              min={20}
              max={80}
              step={5}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="accent-rose-500 w-24"
            />
            <code className="w-8 text-right text-fd-foreground">{size}</code>
          </div>
        )}
      </div>

      <div className="space-y-2">
        {chunks.map((c, i) => (
          <div
            key={c}
            className="rounded-lg border-l-4 bg-fd-muted/40 px-3 py-2"
            style={{ borderLeftColor: COLORS[i % COLORS.length] }}
          >
            <div className="mb-1 flex items-center gap-2">
              <span
                className="rounded px-1.5 py-0.5 text-[10px] font-medium text-white"
                style={{ backgroundColor: COLORS[i % COLORS.length] }}
              >
                块 {i + 1}
              </span>
              <span className="text-[10px] text-fd-muted-foreground">
                {c.length} 字符
              </span>
            </div>
            <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-fd-foreground">
              {c}
            </pre>
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        {strategy === "fixed" &&
          "固定长度在字符中间硬切，可能切断句子和语义。调大块大小看边界变化。"}
        {strategy === "recursive" &&
          "递归分块按段落→句子层级切，尽量在自然边界断开，语义更完整。"}
        {strategy === "structural" &&
          "结构化分块按 Markdown 标题切，每块带所属标题上下文，保留文档层级。"}
      </p>
    </div>
  );
}
