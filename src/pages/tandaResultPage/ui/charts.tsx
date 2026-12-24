import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { CHART_TOOLTIP } from "~shared/ui/chart-tooltip";

const BRAND = "var(--chart-brand)";

/** Подпись оси: длинные названия переносятся на две строки, чтобы не обрезаться */
const AngleTick = ({
  x,
  y,
  cx,
  cy,
  payload,
}: {
  x?: number;
  y?: number;
  cx?: number;
  cy?: number;
  payload?: { value: string };
}) => {
  const raw = payload?.value ?? "";
  // длинное слово переносим с дефисом, чтобы подпись не обрезалась
  const words =
    !raw.includes(" ") && raw.length > 12
      ? [`${raw.slice(0, 8)}-`, raw.slice(8)]
      : raw.split(" ");
  const anchor = (x ?? 0) > (cx ?? 0) + 4 ? "start" : (x ?? 0) < (cx ?? 0) - 4 ? "end" : "middle";
  // нижнюю подпись не поднимаем, иначе она наезжает на сетку
  const below = anchor === "middle" && (y ?? 0) > (cy ?? 0);
  const first = below ? 10 : words.length > 1 ? -6 : 4;
  return (
    <text x={x} y={y} textAnchor={anchor} style={{ fill: "var(--chart-tick)" }} fontSize={12} fontWeight={700}>
      {words.map((w, i) => (
        <tspan key={i} x={x} dy={i === 0 ? first : 14}>
          {w}
        </tspan>
      ))}
    </text>
  );
};

export const SkillRadar = ({
  data,
}: {
  data: { name: string; percent: number }[];
}) => (
  <div className="h-72 sm:h-[24rem]">
    <ResponsiveContainer>
      <RadarChart data={data} outerRadius="92%" margin={{ top: 22, right: 78, bottom: 22, left: 78 }}>
        <PolarGrid stroke="var(--chart-grid)" />
        <PolarRadiusAxis
          angle={90}
          domain={[0, 100]}
          tick={false}
          axisLine={false}
        />
        <PolarAngleAxis
          dataKey="name"
          tick={<AngleTick />}
        />
        <Radar
          dataKey="percent"
          stroke={BRAND}
          strokeWidth={3}
          fill={BRAND}
          fillOpacity={0.35}
          isAnimationActive={!window.matchMedia("(prefers-reduced-motion: reduce)").matches}
          animationBegin={150}
          animationDuration={1100}
          animationEasing="ease-out"
          dot={{ r: 3.5, fill: BRAND, stroke: "var(--color-surface)", strokeWidth: 2 }}
          activeDot={{ r: 5.5, fill: "var(--chart-brand)", stroke: "var(--color-surface)", strokeWidth: 2 }}
        />
        <Tooltip
          contentStyle={CHART_TOOLTIP}
          itemStyle={{ color: "var(--chart-tick)" }}
          formatter={(v) => [`${v}%`, "Уровень"]}
        />
      </RadarChart>
    </ResponsiveContainer>
  </div>
);
