"use client";

import { useState } from "react";

// MCP 架构：Host 内多个 Client 连多个 Server，每个 Server 接一个外部系统
const SERVERS = [
  {
    id: "s1",
    name: "GitHub Server",
    tools: ["search_issues", "create_pr", "get_file"],
    system: "GitHub API",
    color: "#3b82f6",
  },
  {
    id: "s2",
    name: "Database Server",
    tools: ["query_sql", "list_tables"],
    system: "PostgreSQL",
    color: "#10b981",
  },
  {
    id: "s3",
    name: "Filesystem Server",
    tools: ["read_file", "list_dir"],
    system: "本地文件",
    color: "#f59e0b",
  },
];

const W = 360;
const H = 230;

export default function McpArchitecture() {
  const [selected, setSelected] = useState("s1");
  const server = SERVERS.find((s) => s.id === selected) ?? SERVERS[0];
  if (!server) return null;

  const hostX = 30;
  const serverBaseX = 200;

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="MCP 架构"
      >
        {/* Host 框 */}
        <rect
          x={hostX}
          y={20}
          width={130}
          height={190}
          rx={8}
          className="fill-fd-muted/40 stroke-fd-border"
          strokeWidth={1.5}
        />
        <text
          x={hostX + 65}
          y={38}
          fontSize={11}
          textAnchor="middle"
          className="fill-fd-foreground font-medium"
        >
          Host
        </text>
        <text
          x={hostX + 65}
          y={51}
          fontSize={8}
          textAnchor="middle"
          className="fill-fd-muted-foreground"
        >
          (Claude/Cursor)
        </text>

        {/* LLM 节点 */}
        <rect
          x={hostX + 20}
          y={62}
          width={90}
          height={28}
          rx={5}
          className="fill-fd-card stroke-fd-border"
          strokeWidth={1}
        />
        <text
          x={hostX + 65}
          y={80}
          fontSize={10}
          textAnchor="middle"
          className="fill-fd-foreground"
        >
          LLM
        </text>

        {/* Client 节点 */}
        {SERVERS.map((s, i) => {
          const y = 108 + i * 32;
          const active = s.id === selected;
          return (
            // biome-ignore lint/a11y/useSemanticElements: SVG group acts as button
            <g
              key={s.id}
              role="button"
              tabIndex={-1}
              className="cursor-pointer"
              onClick={() => setSelected(s.id)}
              aria-label={s.name}
            >
              <rect
                x={hostX + 20}
                y={y}
                width={90}
                height={24}
                rx={4}
                strokeWidth={1.5}
                className="stroke-fd-border"
                fill={active ? s.color : "var(--fd-card)"}
                fillOpacity={active ? 0.2 : 1}
              />
              <text
                x={hostX + 65}
                y={y + 16}
                fontSize={9}
                textAnchor="middle"
                className="fill-fd-foreground"
              >
                Client {i + 1}
              </text>
            </g>
          );
        })}

        {/* 连线到 Server */}
        {SERVERS.map((s, i) => {
          const y1 = 120 + i * 32;
          const sx = serverBaseX + 10;
          const sy = 50 + i * 60;
          const active = s.id === selected;
          return (
            <line
              key={s.id}
              x1={hostX + 110}
              y1={y1}
              x2={sx}
              y2={sy}
              stroke={active ? s.color : "var(--fd-border)"}
              strokeWidth={active ? 2 : 1}
              strokeDasharray={active ? "0" : "3 2"}
            />
          );
        })}

        {/* Server 节点 + 外部系统 */}
        {SERVERS.map((s, i) => {
          const y = 42 + i * 60;
          const active = s.id === selected;
          return (
            // biome-ignore lint/a11y/useSemanticElements: SVG group acts as button
            <g
              key={s.id}
              role="button"
              tabIndex={-1}
              className="cursor-pointer"
              onClick={() => setSelected(s.id)}
              aria-label={s.name}
            >
              <rect
                x={serverBaseX + 10}
                y={y - 14}
                width={130}
                height={42}
                rx={6}
                strokeWidth={1.5}
                className="stroke-fd-border"
                fill={active ? s.color : "var(--fd-muted)"}
                fillOpacity={active ? 0.15 : 0.5}
              />
              <text
                x={serverBaseX + 75}
                y={y}
                fontSize={9}
                textAnchor="middle"
                className="fill-fd-foreground font-medium"
              >
                {s.name}
              </text>
              <text
                x={serverBaseX + 75}
                y={y + 12}
                fontSize={8}
                textAnchor="middle"
                className="fill-fd-muted-foreground"
              >
                → {s.system}
              </text>
            </g>
          );
        })}
      </svg>

      {/* 选中 Server 的工具详情 */}
      <div
        className="mt-2 rounded-lg border border-fd-border p-2.5"
        style={{ borderLeftColor: server.color, borderLeftWidth: 3 }}
      >
        <div className="flex items-center gap-1.5">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: server.color }}
          />
          <span className="text-xs font-medium text-fd-foreground">
            {server.name}
          </span>
          <span className="text-[10px] text-fd-muted-foreground">
            → {server.system}
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {server.tools.map((t) => (
            <span
              key={t}
              className="rounded bg-fd-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-fd-foreground"
            >
              {t}
            </span>
          ))}
        </div>
        <div className="mt-1.5 text-[10px] text-fd-muted-foreground">
          点击其他 Server 查看其工具 → 发现（list_tools）后 Host 把工具注入
          LLM，LLM 调用时 Client 转发给 Server 执行。
        </div>
      </div>

      <p className="mt-2 text-xs text-fd-muted-foreground">
        Host 内多个 Client 各连一个 Server，每个 Server 接一个外部系统。LLM
        看到所有 Server 工具的合集， 调用时透明转发。工具方写一次
        Server、应用方接一次 Client——N+M 替代 N×M。
      </p>
    </div>
  );
}
