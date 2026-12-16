"use client";

import { useState } from "react";

// 结构化输出：自由生成 vs 约束解码
// 自由生成会出现各种 JSON 格式错误；约束解码保证合法
const SCHEMA = `{
  "name": string,
  "age": number,
  "email": string
}`;

const FREE_OUTPUTS = [
  {
    text: '{"name": "张三", "age": 25, "email": "z@x.com"}',
    ok: true,
    err: "",
  },
  {
    text: '好的，这是提取的结果：\n{"name": "张三", "age": 25, "email": "z@x.com"}',
    ok: false,
    err: "输出含多余文本，JSON 前有前缀",
  },
  {
    text: '{"name": "张三", "age": "二十五", "email": "z@x.com",}',
    ok: false,
    err: "age 类型错（string 非 number）+ 尾随逗号",
  },
  {
    text: '{"name": "张三", "age": 25, "email": "z@x.com"}\n\n需要更多信息请告诉我。',
    ok: false,
    err: "JSON 后有多余文本",
  },
  {
    text: '{"name": "张三", "age": 25, "email": "z@x.com"}',
    ok: true,
    err: "",
  },
];

const CONSTRAINED_OUTPUT = '{"name": "张三", "age": 25, "email": "z@x.com"}';

export default function StructuredOutputDemo() {
  const [mode, setMode] = useState<"free" | "constrained">("free");
  const [idx, setIdx] = useState(0);

  const current =
    mode === "free"
      ? FREE_OUTPUTS[idx % FREE_OUTPUTS.length]
      : { text: CONSTRAINED_OUTPUT, ok: true, err: "" };

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setMode("free");
            setIdx(0);
          }}
          className={`rounded-md px-3 py-1 text-xs ${mode === "free" ? "bg-rose-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          自由生成
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("constrained");
            setIdx(0);
          }}
          className={`rounded-md px-3 py-1 text-xs ${mode === "constrained" ? "bg-emerald-500 text-white" : "border border-fd-border hover:bg-fd-muted"}`}
        >
          约束解码
        </button>
        {mode === "free" && (
          <button
            type="button"
            onClick={() => setIdx((i) => (i + 1) % FREE_OUTPUTS.length)}
            className="ml-auto rounded-md border border-fd-border px-2.5 py-1 text-xs hover:bg-fd-muted"
          >
            下一个样本 →
          </button>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg border border-fd-border bg-fd-muted/40 p-2.5">
          <div className="mb-1.5 text-[10px] font-medium uppercase tracking-wide text-fd-muted-foreground">
            目标 Schema
          </div>
          <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-fd-foreground">
            {SCHEMA}
          </pre>
        </div>
        <div
          className={`rounded-lg border p-2.5 ${current.ok ? "border-emerald-500/40 bg-emerald-500/5" : "border-rose-500/40 bg-rose-500/5"}`}
        >
          <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide">
            <span className={current.ok ? "text-emerald-500" : "text-rose-500"}>
              {current.ok ? "✓ 解析成功" : "✗ 解析失败"}
            </span>
          </div>
          <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-fd-foreground">
            {current.text}
          </pre>
        </div>
      </div>

      {current.err && (
        <div className="mt-2 rounded-md bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-600 dark:text-rose-400">
          错误：{current.err}
        </div>
      )}

      <p className="mt-3 text-xs text-fd-muted-foreground">
        自由生成时模型可能加前后缀、类型写错、多逗号——下游{" "}
        <code className="text-fd-foreground">json.parse</code> 直接崩。
        约束解码在生成时只允许符合 schema 的
        token，输出必然合法。代价是要预先定义 schema、且并非所有供应商都支持。
      </p>
    </div>
  );
}
