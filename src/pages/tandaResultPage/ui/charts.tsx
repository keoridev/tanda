import {
  Area,
  AreaChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const BRAND = "#0c7d70";

export const SkillRadar = ({
  data,
}: {
  data: { name: string; percent: number }[];
}) => (
  <div className="h-72 w-full sm:h-80">
    <ResponsiveContainer>
      <RadarChart data={data} outerRadius="68%">
        <PolarGrid stroke="#d6ede9" />
        <PolarAngleAxis
          dataKey="name"
          tick={{ fill: "#374151", fontSize: 12 }}
        />
        <Radar
          dataKey="percent"
          stroke={BRAND}
          strokeWidth={2}
          fill={BRAND}
          fillOpacity={0.25}
          dot={{ r: 3, fill: BRAND }}
        />
        <Tooltip formatter={(v) => [`${v}%`, "Ваш уровень"]} />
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
    <div className="h-56 w-full">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20 }}>
          <defs>
            <linearGradient id="forecastFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={BRAND} stopOpacity={0.35} />
              <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#eef2f1" vertical={false} />
          <XAxis dataKey="year" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} unit="%" />
          <Tooltip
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
