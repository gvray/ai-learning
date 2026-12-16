"use client";

import { useMemo, useState } from "react";

const W = 360;
const H = 120;

// 模拟三种分词策略对同一文本的切分
type Mode = "word" | "char" | "bpe";

const TEXTS: Record<string, { word: string[]; char: string[]; bpe: string[] }> =
  {
    lowest: {
      word: ["lowest"],
      char: ["l", "o", "w", "e", "s", "t"],
      bpe: ["▁low", "est"],
    },
    unhappiness: {
      word: ["unhappiness"],
      char: ["u", "n", "h", "a", "p", "p", "i", "n", "e", "s", "s"],
      bpe: ["▁un", "happi", "ness"],
    },
    tokenization: {
      word: ["tokenization"],
      char: ["t", "o", "k", "e", "n", "i", "z", "a", "t", "i", "o", "n"],
      bpe: ["▁token", "ization"],
    },
    中文测试: {
      word: ["中文测试"],
      char: ["中", "文", "测", "试"],
      bpe: ["中", "文", "测", "试"], // 中文优化词表
    },
  };

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#f43f5e",
  "#06b6d4",
];

export default function TokenizationVisualizer() {
  const words = Object.keys(TEXTS);
  const [word, setWord] = useState(words[0]);
  const [mode, setMode] = useState<Mode>("bpe");

  const tokens = TEXTS[word][mode];
  const tokenCount = tokens.length;

  // 计算每个 token 的渲染宽度（按字符数）
  const layout = useMemo(() => {
    let x = 10;
    return tokens.map((t, i) => {
      const w = Math.max(36, t.length * 11 + 16);
      const seg = { x, w, token: t, color: COLORS[i % COLORS.length] };
      x += w + 6;
      return seg;
    });
  }, [tokens]);

  const totalW = layout.length
    ? layout[layout.length - 1].x + layout[layout.length - 1].w + 10
    : W;

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${Math.max(totalW, W)} ${H}`}
        className="w-full"
        role="img"
        aria-label="分词策略对比"
      >
        {layout.map((seg, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static token layout, index is stable
          <g key={i}>
            <rect
              x={seg.x}
              y={30}
              width={seg.w}
              height={36}
              rx={6}
              fill={`${seg.color}22`}
              stroke={seg.color}
              strokeWidth={1.5}
            />
            <text
              x={seg.x + seg.w / 2}
              y={53}
              fontSize={13}
              fill={seg.color}
              textAnchor="middle"
              fontWeight="bold"
            >
              {seg.token}
            </text>
            <text
              x={seg.x + seg.w / 2}
              y={86}
              fontSize={10}
              className="fill-fd-muted-foreground"
              textAnchor="middle"
            >
              token {i + 1}
            </text>
          </g>
        ))}
      </svg>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {words.map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => setWord(w)}
            className={`rounded-md px-2.5 py-1 text-xs ${word === w ? "bg-fd-primary text-fd-primary-foreground" : "border border-fd-border hover:bg-fd-muted"}`}
          >
            {w}
          </button>
        ))}
        <div className="mx-1 h-5 w-px bg-fd-border" />
        {(["word", "char", "bpe"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-md px-2.5 py-1 text-xs ${mode === m ? "bg-fd-primary text-fd-primary-foreground" : "border border-fd-border hover:bg-fd-muted"}`}
          >
            {m === "word" ? "按词" : m === "char" ? "按字符" : "BPE 子词"}
          </button>
        ))}
      </div>

      <div className="mt-3 grid gap-2 font-mono text-sm sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-md bg-fd-muted/40 px-2.5 py-1.5">
          <span className="text-fd-muted-foreground text-xs">token 数</span>
          <span className="text-blue-500">{tokenCount}</span>
        </div>
        <div className="flex items-center justify-between rounded-md bg-fd-muted/40 px-2.5 py-1.5">
          <span className="text-fd-muted-foreground text-xs">字符数</span>
          <span className="text-fd-foreground">{word.length}</span>
        </div>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        按词：整词一个 token，但词表要覆盖所有词、OOV 无法表示。按字符：无 OOV
        但序列太长。 BPE
        子词：常见词缀复用（"low"+"est"、"token"+"ization"），无 OOV
        且序列短——这就是现代 LLM 的选择。
      </p>
    </div>
  );
}
