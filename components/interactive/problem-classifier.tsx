"use client";

import { useState } from "react";

type Answer = "regression" | "classification" | "clustering";

const QUESTIONS = [
  {
    text: "根据房屋面积、房龄、楼层预测售价（万元）",
    answer: "regression" as Answer,
    why: "售价是连续数值（320 万、148 万…），输出任意大小——回归。",
  },
  {
    text: "判断一封邮件是垃圾邮件还是正常邮件",
    answer: "classification" as Answer,
    why: "标签是离散两类（垃圾/正常），输出属于哪类——二分类。",
  },
  {
    text: "把 10 万用户按消费行为分成几个群体，做精准营销",
    answer: "clustering" as Answer,
    why: "没有预设标签，只想发现用户内在分群——无监督聚类。",
  },
  {
    text: "预测明天某支股票的收盘价",
    answer: "regression" as Answer,
    why: "收盘价是连续数值——回归。（注意：能预测≠能赚钱，噪声极大）",
  },
  {
    text: "识别图片里的动物是猫、狗、鸟还是鱼",
    answer: "classification" as Answer,
    why: "标签是离散多类（4 种动物），输出类别——多分类。",
  },
  {
    text: "给一批没有标注的客户评论做主题归类，发现常见话题",
    answer: "clustering" as Answer,
    why: "无预设标签，发现内在结构（主题）——无监督聚类。",
  },
  {
    text: "根据用户评分 1-5 星预测他会打几分",
    answer: "classification" as Answer,
    why: "1-5 看似数字，实为有序等级类别——分类（有序分类），不是回归。",
  },
  {
    text: "预测下周某商品的销量（件数）",
    answer: "regression" as Answer,
    why: "销量是连续计数值——回归。",
  },
];

const OPTIONS: { key: Answer; label: string; color: string }[] = [
  { key: "regression", label: "回归", color: "text-blue-500" },
  { key: "classification", label: "分类", color: "text-rose-500" },
  { key: "clustering", label: "聚类", color: "text-emerald-500" },
];

export default function ProblemClassifier() {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<Answer | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = QUESTIONS[idx];

  const pick = (a: Answer) => {
    if (picked) return;
    setPicked(a);
    if (a === q.answer) setScore((s) => s + 1);
  };

  const next = () => {
    if (idx + 1 >= QUESTIONS.length) {
      setDone(true);
    } else {
      setIdx(idx + 1);
      setPicked(null);
    }
  };

  const reset = () => {
    setIdx(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  if (done) {
    return (
      <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4 text-center">
        <div className="text-lg font-semibold">
          得分 {score} / {QUESTIONS.length}
        </div>
        <p className="mt-2 text-sm text-fd-muted-foreground">
          {score === QUESTIONS.length
            ? "全对——范式判定直觉扎实。"
            : score >= QUESTIONS.length * 0.7
              ? "基本掌握，错题看解析里的标签类型判断。"
              : "重点复习：连续值→回归、离散类别→分类、无标签→聚类。评分等级是分类不是回归是常见坑。"}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-4 rounded-md bg-fd-primary px-3 py-1.5 text-sm text-fd-primary-foreground hover:opacity-90"
        >
          重新开始
        </button>
      </div>
    );
  }

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="mb-3 flex items-center justify-between text-xs text-fd-muted-foreground">
        <span>
          第 {idx + 1} / {QUESTIONS.length} 题
        </span>
        <span>当前得分 {score}</span>
      </div>

      <div className="rounded-md bg-fd-muted/40 p-3 text-sm">{q.text}</div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {OPTIONS.map((o) => {
          const isCorrect = o.key === q.answer;
          const isPicked = picked === o.key;
          let cls = "border border-fd-border hover:bg-fd-muted";
          if (picked) {
            if (isCorrect) cls = "border-emerald-500 bg-emerald-500/15";
            else if (isPicked) cls = "border-rose-500 bg-rose-500/15";
            else cls = "border border-fd-border opacity-50";
          }
          return (
            <button
              key={o.key}
              type="button"
              disabled={!!picked}
              onClick={() => pick(o.key)}
              className={`rounded-md px-3 py-2 text-sm font-medium ${cls}`}
            >
              <span className={o.color}>{o.label}</span>
            </button>
          );
        })}
      </div>

      {picked && (
        <div className="mt-3 rounded-md bg-fd-muted/30 p-3 text-sm">
          <div
            className={
              picked === q.answer ? "text-emerald-500" : "text-rose-500"
            }
          >
            {picked === q.answer ? "✓ 正确" : "✗ 再想想"}
          </div>
          <p className="mt-1 text-fd-muted-foreground">{q.why}</p>
          <button
            type="button"
            onClick={next}
            className="mt-3 rounded-md bg-fd-primary px-3 py-1.5 text-sm text-fd-primary-foreground hover:opacity-90"
          >
            {idx + 1 >= QUESTIONS.length ? "查看结果" : "下一题"}
          </button>
        </div>
      )}
      <p className="mt-3 text-xs text-fd-muted-foreground">
        判定口诀：看标签——连续值→回归，离散类别→分类，无标签→聚类。注意"数字标签"不一定是回归，等级评分是分类。
      </p>
    </div>
  );
}
