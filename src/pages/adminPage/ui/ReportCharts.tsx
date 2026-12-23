import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CHART_TOOLTIP } from "~shared/ui/chart-tooltip";
import { Application, localDay } from "~entities/crm";

/** Ученики по дням: видно, когда были выезды */
export const DaysChart = ({ applications }: { applications: Application[] }) => {
  const byDay = new Map<string, number>();
  applications.forEach((a) => {
    const day = localDay(a.createdAt);
    byDay.set(day, (byDay.get(day) ?? 0) + 1);
  });
  const data = [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-30)
    .map(([day, count]) => ({
      day: day.slice(8, 10) + "." + day.slice(5, 7),
      count,
    }));

  if (!data.length) {
    return (
      <p className="py-10 text-center text-sm text-slate-500">
        Здесь появится график, когда придут первые ученики.
      </p>
    );
  }
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 5, right: 5, left: -25 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--chart-tick)" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--chart-tick)" }} />
          <Tooltip formatter={(v) => [v, "Учеников"]} contentStyle={CHART_TOOLTIP} itemStyle={{ color: "var(--chart-tick)" }} cursor={{ fill: "var(--field-bg-soft)" }} />
          <Bar dataKey="count" fill="var(--chart-brand)" radius={[6, 6, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

/** Горизонтальные полосы: подписи длинные, так их легче читать */
export const BarList = ({
  rows,
  empty,
  tone = "brand",
}: {
  rows: { label: string; hint?: string; value: number }[];
  empty: string;
  tone?: "brand" | "sun";
}) => {
  const visible = rows.filter((r) => r.value > 0);
  if (!visible.length) {
    return <p className="py-6 text-center text-sm text-slate-500">{empty}</p>;
  }
  const max = Math.max(...visible.map((r) => r.value));
  return (
    <ul className="space-y-3">
      {visible.map((r) => (
        <li key={r.label + (r.hint ?? "")}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-slate-800">
              {r.label}
              {r.hint && <span className="text-xs text-slate-500"> · {r.hint}</span>}
            </span>
            <span className="shrink-0 font-semibold tabular-nums text-slate-900">
              {r.value}
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full ${tone === "brand" ? "bg-brand-600" : "bg-sun-400"}`}
              style={{ width: `${(r.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
};
