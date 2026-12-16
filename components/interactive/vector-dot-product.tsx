"use client";

import { useCallback, useRef, useState } from "react";

const W = 320;
const H = 320;
const ORIGIN = { x: W / 2, y: H / 2 };
const UNIT = 26; // 1 数学单位 = 26px，范围约 ±6
const MAX = 6;

type Vec = { x: number; y: number };

function toPx(v: Vec) {
  return { x: ORIGIN.x + v.x * UNIT, y: ORIGIN.y - v.y * UNIT };
}

function clamp(v: Vec): Vec {
  const len = Math.hypot(v.x, v.y);
  if (len <= MAX) return v;
  return { x: (v.x / len) * MAX, y: (v.y / len) * MAX };
}

function snap(v: Vec): Vec {
  return clamp({ x: Math.round(v.x * 2) / 2, y: Math.round(v.y * 2) / 2 });
}

export default function VectorDotProduct() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [a, setA] = useState<Vec>({ x: 3, y: 2 });
  const [b, setB] = useState<Vec>({ x: -1, y: 3 });
  const [drag, setDrag] = useState<"a" | "b" | null>(null);

  const aLen = Math.hypot(a.x, a.y);
  const bLen = Math.hypot(b.x, b.y);
  const dot = a.x * b.x + a.y * b.y;
  const cos = aLen > 0 && bLen > 0 ? dot / (aLen * bLen) : 0;
  const angleRad = Math.acos(Math.max(-1, Math.min(1, cos)));
  const angleDeg = (angleRad * 180) / Math.PI;
  // a 在 b 方向上的投影长度（带符号）
  const projLen = bLen > 0 ? dot / bLen : 0;
  const projVec =
    bLen > 0
      ? { x: (b.x / bLen) * projLen, y: (b.y / bLen) * projLen }
      : { x: 0, y: 0 };

  const pointerToVec = useCallback((clientX: number, clientY: number): Vec => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const local = pt.matrixTransform(ctm.inverse());
    return clamp({
      x: (local.x - ORIGIN.x) / UNIT,
      y: -(local.y - ORIGIN.y) / UNIT,
    });
  }, []);

  const onPointerDown = (which: "a" | "b") => (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDrag(which);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const v = pointerToVec(e.clientX, e.clientY);
    if (drag === "a") setA(snap(v));
    else setB(snap(v));
  };
  const endDrag = () => setDrag(null);

  const ap = toPx(a);
  const bp = toPx(b);
  const pp = toPx(projVec);

  // 角度弧线：从 b 方向到 a 方向
  const startAngle = Math.atan2(-b.y, b.x); // SVG y 向下
  const endAngle = Math.atan2(-a.y, a.x);
  const arcR = 22;
  const largeArc = Math.abs(endAngle - startAngle) > Math.PI ? 1 : 0;
  const sweep = endAngle > startAngle ? 1 : 0;
  const arcStart = {
    x: ORIGIN.x + arcR * Math.cos(startAngle),
    y: ORIGIN.y + arcR * Math.sin(startAngle),
  };
  const arcEnd = {
    x: ORIGIN.x + arcR * Math.cos(endAngle),
    y: ORIGIN.y + arcR * Math.sin(endAngle),
  };

  const signColor =
    dot > 0.01
      ? "text-emerald-500"
      : dot < -0.01
        ? "text-rose-500"
        : "text-fd-muted-foreground";

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-none select-none"
        role="img"
        aria-label="向量点积交互可视化"
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
      >
        {/* 网格 */}
        {Array.from({ length: MAX * 2 + 1 }, (_, i) => {
          const g = i - MAX;
          const vx = toPx({ x: g, y: 0 }).x;
          const vy = toPx({ x: 0, y: g }).y;
          return (
            <g key={`g-${g}`} className="text-fd-muted-foreground/20">
              <line
                x1={vx}
                y1={0}
                x2={vx}
                y2={H}
                stroke="currentColor"
                strokeWidth={0.5}
              />
              <line
                x1={0}
                y1={vy}
                x2={W}
                y2={vy}
                stroke="currentColor"
                strokeWidth={0.5}
              />
            </g>
          );
        })}
        {/* 坐标轴 */}
        <line
          x1={0}
          y1={ORIGIN.y}
          x2={W}
          y2={ORIGIN.y}
          className="stroke-fd-border"
          strokeWidth={1}
        />
        <line
          x1={ORIGIN.x}
          y1={0}
          x2={ORIGIN.x}
          y2={H}
          className="stroke-fd-border"
          strokeWidth={1}
        />

        {/* 角度弧 */}
        {aLen > 0.01 && bLen > 0.01 && (
          <path
            d={`M ${arcStart.x} ${arcStart.y} A ${arcR} ${arcR} 0 ${largeArc} ${sweep} ${arcEnd.x} ${arcEnd.y}`}
            fill="none"
            className="stroke-fd-muted-foreground"
            strokeWidth={1}
            strokeDasharray="3 2"
          />
        )}

        {/* 投影虚线：a 端点到投影点 */}
        {aLen > 0.01 && bLen > 0.01 && (
          <>
            <line
              x1={ap.x}
              y1={ap.y}
              x2={pp.x}
              y2={pp.y}
              className="stroke-fd-muted-foreground"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            {/* 投影段在 b 上 */}
            <line
              x1={ORIGIN.x}
              y1={ORIGIN.y}
              x2={pp.x}
              y2={pp.y}
              className="stroke-amber-500"
              strokeWidth={4}
              strokeLinecap="round"
              opacity={0.6}
            />
          </>
        )}

        {/* 向量 a */}
        <VectorArrow from={ORIGIN} to={ap} color="stroke-blue-500" label="a" />
        <circle
          cx={ap.x}
          cy={ap.y}
          r={7}
          fill="var(--fd-background, #fff)"
          stroke="#3b82f6"
          strokeWidth={2}
          className="cursor-grab"
          onPointerDown={onPointerDown("a")}
        />
        {/* 向量 b */}
        <VectorArrow from={ORIGIN} to={bp} color="stroke-rose-500" label="b" />
        <circle
          cx={bp.x}
          cy={bp.y}
          r={7}
          fill="var(--fd-background, #fff)"
          stroke="#f43f5e"
          strokeWidth={2}
          className="cursor-grab"
          onPointerDown={onPointerDown("b")}
        />
      </svg>

      <div className="mt-4 grid gap-2 font-mono text-sm sm:grid-cols-2">
        <Readout label="a" value={`(${a.x}, ${a.y})`} color="text-blue-500" />
        <Readout label="b" value={`(${b.x}, ${b.y})`} color="text-rose-500" />
        <Readout
          label="|a| · |b| · cosθ"
          value={`${aLen.toFixed(2)} · ${bLen.toFixed(2)} · ${cos.toFixed(2)}`}
        />
        <Readout label="a · b" value={dot.toFixed(2)} color={signColor} />
        <Readout label="夹角 θ" value={`${angleDeg.toFixed(1)}°`} />
        <Readout label="a 在 b 上投影" value={projLen.toFixed(2)} />
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        拖动蓝/红圆点改变两个向量。看 <code>a·b</code>{" "}
        如何随夹角变：同向为正、垂直归零、反向为负。 琥珀色段是 a 在 b
        方向上的投影，虚线是投影的"落差"。
      </p>
    </div>
  );
}

function VectorArrow({
  from,
  to,
  color,
  label,
}: {
  from: { x: number; y: number };
  to: { x: number; y: number };
  color: string;
  label: string;
}) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const headLen = 8;
  const p1 = {
    x: to.x - headLen * Math.cos(angle - 0.4),
    y: to.y - headLen * Math.sin(angle - 0.4),
  };
  const p2 = {
    x: to.x - headLen * Math.cos(angle + 0.4),
    y: to.y - headLen * Math.sin(angle + 0.4),
  };
  return (
    <g className={color}>
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path
        d={`M ${to.x} ${to.y} L ${p1.x} ${p1.y} L ${p2.x} ${p2.y} Z`}
        fill="currentColor"
      />
      <text
        x={to.x + 6}
        y={to.y - 6}
        fontSize={11}
        fill="currentColor"
        className="font-mono"
      >
        {label}
      </text>
    </g>
  );
}

function Readout({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-md bg-fd-muted/40 px-2.5 py-1.5">
      <span className="text-fd-muted-foreground text-xs">{label}</span>
      <span className={color}>{value}</span>
    </div>
  );
}
