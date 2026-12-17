import {
  Area,
  AreaChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const BRAND = "#0B7A4B";
const BRAND_LIGHT = "#139A5F";

/** Подпись оси: длинные названия переносятся на две строки, чтобы не обрезаться */
const AngleTick = ({
  x,
  y,
  cx,
  payload,
}: {
  x?: number;
  y?: number;
  cx?: number;
  payload?: { value: string };
}) => {
  const words = (payload?.value ?? "").split(" ");
  const anchor = (x ?? 0) > (cx ?? 0) + 4 ? "start" : (x ?? 0) < (cx ?? 0) - 4 ? "end" : "middle";
  return (
    <text x={x} y={y} textAnchor={anchor} fill="#334155" fontSize={11} fontWeight={500}>
      {words.map((w, i) => (
        <tspan key={i} x={x} dy={i === 0 ? (words.length > 1 ? -6 : 4) : 14}>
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
  <div className="h-72 w-full sm:h-80">
    <ResponsiveContainer>
      <RadarChart data={data} outerRadius="70%" margin={{ top: 14, right: 56, bottom: 14, left: 56 }}>
        <defs>
          <radialGradient id="skillRadarFill" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={BRAND_LIGHT} stopOpacity={0.1} />
            <stop offset="100%" stopColor={BRAND} stopOpacity={0.28} />
          </radialGradient>
        </defs>
        <PolarGrid stroke="#E2E8F0" strokeDasharray="3 3" />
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
          strokeWidth={2}
          fill="url(#skillRadarFill)"
          dot={{ r: 3.5, fill: BRAND, stroke: "#FFFFFF", strokeWidth: 2 }}
          activeDot={{ r: 5.5, fill: "#166534", stroke: "#FFFFFF", strokeWidth: 2 }}
        />
        <Tooltip
          contentStyle={{
            borderRadius: "10px",
            border: "1px solid #E2E8F0",
            boxShadow: "0 8px 20px -4px rgb(15 23 42 / 0.08)",
            fontSize: "13px",
          }}
          formatter={(v) => [`${v}%`, "Уровень"]}
        />
      </RadarChart>
    </ResponsiveContainer>
  </div>
);

export const ForecastChart = ({
  data,
}: {
  data: { year: number; growth: number; type: string }[];
}) => {
  const firstForecast = data.find((d) => d.type === "forecast")?.year;
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -22 }}>
          <defs>
            <linearGradient id="forecastFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={BRAND_LIGHT} stopOpacity={0.25} />
              <stop offset="100%" stopColor={BRAND_LIGHT} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#F1F5F9" vertical={false} />
          <XAxis dataKey="year" tick={{ fontSize: 12, fill: "#64748B" }} />
          <YAxis tick={{ fontSize: 12, fill: "#64748B" }} unit="%" />
          <Tooltip
            contentStyle={{
              borderRadius: "10px",
              border: "1px solid #E2E8F0",
              boxShadow: "0 8px 20px -4px rgb(15 23 42 / 0.08)",
              fontSize: "13px",
            }}
            formatter={(v) => [`+${v}%`, "Рост спроса"]}
            labelFormatter={(y) =>
              `${y}${firstForecast && Number(y) >= firstForecast ? " (прогноз)" : ""}`
            }
          />
          <Area
            type="monotone"
            dataKey="growth"
            stroke={BRAND}
            strokeWidth={2}
            fill="url(#forecastFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
