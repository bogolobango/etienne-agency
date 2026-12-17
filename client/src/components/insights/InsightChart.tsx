/**
 * Horizontal bar chart for an insight post.
 * Width starts at a fixed size so prerender and the first client paint match,
 * then a resize observer fits the column. Animation stays off.
 */

import { useEffect, useRef, useState } from "react";
import { Bar, BarChart, LabelList, XAxis, YAxis } from "recharts";
import type { ChartBlock } from "@/content/insights/types";

const TEAL = "#00D4AA";
const INK = "#0A0F1C";
const MUTED = "#4A5568";

export function InsightChart({ block }: { block: ChartBlock }) {
  if (block.chartType !== "horizontal-bar") {
    return <ChartTable block={block} className="mt-4 w-full text-sm" />;
  }
  return <HorizontalBarChart block={block} />;
}

function AxisTick({
  x = 0,
  y = 0,
  payload,
  compact,
}: {
  x?: number;
  y?: number;
  payload?: { value?: string };
  compact?: boolean;
}) {
  const label = payload?.value ?? "";
  return (
    <text
      x={Number(x) - 8}
      y={Number(y)}
      textAnchor="end"
      dominantBaseline="middle"
      fill={MUTED}
      fontSize={compact ? 11 : 12}
    >
      {label}
    </text>
  );
}

function HorizontalBarChart({ block }: { block: ChartBlock }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const compact = width < 560;
  const height = block.points.length * (compact ? 48 : 52) + 8;
  const axisWidth = compact ? 128 : 172;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const next = Math.floor(el.clientWidth);
      if (next > 0) setWidth(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const summary = block.points
    .map((point) => `${point.label}: ${point.detail}, ${point.value}%`)
    .join(". ");

  return (
    <figure className="not-prose my-8">
      <figcaption className="mb-4">
        <p className="font-display text-2xl text-foreground">{block.title}</p>
        {block.caption ? (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{block.caption}</p>
        ) : null}
      </figcaption>
      <div ref={ref} className="w-full min-w-0 overflow-x-auto" aria-hidden="true">
        <BarChart
          width={Math.max(width, 280)}
          height={height}
          data={block.points}
          layout="vertical"
          margin={{ top: 4, right: compact ? 44 : 64, bottom: 4, left: 0 }}
          barCategoryGap={12}
        >
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis
            type="category"
            dataKey="label"
            width={axisWidth}
            tick={(props) => <AxisTick {...props} compact={compact} />}
            axisLine={false}
            tickLine={false}
          />
          <Bar dataKey="value" fill={TEAL} radius={[0, 4, 4, 0]} barSize={16} isAnimationActive={false}>
            <LabelList
              dataKey="value"
              content={(props) => {
                const { x = 0, y = 0, width: barWidth = 0, height: barHeight = 0, value } = props as {
                  x?: number;
                  y?: number;
                  width?: number;
                  height?: number;
                  value?: number;
                };
                return (
                  <text
                    x={Number(x) + Number(barWidth) + 8}
                    y={Number(y) + Number(barHeight) / 2}
                    fill={INK}
                    fontSize={12}
                    fontWeight={600}
                    dominantBaseline="middle"
                  >
                    {value}%
                  </text>
                );
              }}
            />
          </Bar>
        </BarChart>
      </div>
      <p className="sr-only">{summary}</p>
      <ChartTable block={block} className="sr-only" />
    </figure>
  );
}

function ChartTable({ block, className }: { block: ChartBlock; className?: string }) {
  return (
    <table className={className}>
      <caption>{block.title}</caption>
      <thead>
        <tr>
          <th scope="col">Leak</th>
          <th scope="col">Share</th>
          <th scope="col">Count</th>
        </tr>
      </thead>
      <tbody>
        {block.points.map((point) => (
          <tr key={point.label}>
            <td>{point.label}</td>
            <td>{point.value}%</td>
            <td>{point.detail}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
