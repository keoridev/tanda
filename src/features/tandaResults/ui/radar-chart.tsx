import { motion } from "framer-motion";
import React, { useState } from "react";
import { ChartData } from "~entities/result-chart";

interface RadarChartProps {
  data: ChartData[];
}

export const RadarChart: React.FC<RadarChartProps> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length < 3) {
    return (
      <div className="py-10 text-center text-gray-500 text-sm">
        Для построения радарной диаграммы необходимо минимум 3 навыка.
      </div>
    );
  }

  const size = 440;
  const center = size / 2;
  const radius = center - 70;
  const angleStep = (2 * Math.PI) / data.length;
  const maxVal = Math.max(30, ...data.map((d) => d.value));

  const getPoint = (angle: number, value: number, customMax = maxVal) => {
    const normalized = Math.min(100, (value / customMax) * 100);
    const adjustedRadius = (radius * normalized) / 100;
    return {
      x: center + adjustedRadius * Math.cos(angle - Math.PI / 2),
      y: center + adjustedRadius * Math.sin(angle - Math.PI / 2),
    };
  };

  const getGridPoint = (angle: number, percent: number) => {
    const r = (radius * percent) / 100;
    return {
      x: center + r * Math.cos(angle - Math.PI / 2),
      y: center + r * Math.sin(angle - Math.PI / 2),
    };
  };

  const pathData = data.map((item, index) => {
    const angle = index * angleStep;
    return getPoint(angle, item.value);
  });

  const pathString =
    pathData
      .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
      .join(" ") + " Z";

  return (
    <div className="flex flex-col items-center justify-center relative">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[440px] h-auto overflow-visible"
      >
        <defs>
          <radialGradient id="radarFillGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0D9488" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#0D9488" stopOpacity="0.38" />
          </radialGradient>
        </defs>

        {/* Concentric polygon grid */}
        {[20, 40, 60, 80, 100].map((percent) => {
          const ringPoints = data
            .map((_, idx) => {
              const pt = getGridPoint(idx * angleStep, percent);
              return `${pt.x},${pt.y}`;
            })
            .join(" ");
          return (
            <polygon
              key={percent}
              points={ringPoints}
              fill={percent === 100 ? "rgba(248, 250, 252, 0.5)" : "none"}
              stroke="#e2e8f0"
              strokeWidth={percent === 100 ? "1.8" : "1.2"}
              strokeDasharray={percent < 100 ? "3 3" : undefined}
            />
          );
        })}

        {/* Axis spokes */}
        {data.map((_, index) => {
          const angle = index * angleStep;
          const endPoint = getGridPoint(angle, 100);
          return (
            <line
              key={index}
              x1={center}
              y1={center}
              x2={endPoint.x}
              y2={endPoint.y}
              stroke="#cbd5e1"
              strokeWidth="1.2"
            />
          );
        })}

        {/* Filled radar polygon */}
        <motion.path
          d={pathString}
          fill="url(#radarFillGrad)"
          stroke="#0D9488"
          strokeWidth="3.5"
          strokeLinejoin="round"
          initial={{ opacity: 0, scale: 0.35 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ transformOrigin: `${center}px ${center}px` }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* Vertex dots */}
        {pathData.map((point, index) => {
          const isHovered = hoveredIdx === index;
          const item = data[index];
          return (
            <g
              key={index}
              onMouseEnter={() => setHoveredIdx(index)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              {isHovered && (
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="14"
                  fill={item.color}
                  fillOpacity={0.2}
                />
              )}
              <motion.circle
                cx={point.x}
                cy={point.y}
                r={isHovered ? 7.5 : 5.5}
                fill={item.color || "#0D9488"}
                stroke="#fff"
                strokeWidth="2.5"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.4, delay: 0.35 + index * 0.06 }}
              />
            </g>
          );
        })}

        {/* Axis Labels */}
        {data.map((item, index) => {
          const angle = index * angleStep;
          const labelPoint = getGridPoint(angle, 122);
          const words = item.name.split(" ");
          const firstLine = words[0];
          const secondLine = words.slice(1).join(" ");
          const isHovered = hoveredIdx === index;

          return (
            <g
              key={index}
              onMouseEnter={() => setHoveredIdx(index)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <text
                x={labelPoint.x}
                y={labelPoint.y - (secondLine ? 8 : 2)}
                textAnchor="middle"
                dominantBaseline="middle"
                className={`text-xs transition-colors ${
                  isHovered ? "font-bold fill-gray-900" : "font-semibold fill-gray-700"
                }`}
              >
                <tspan x={labelPoint.x} dy="0">
                  {firstLine}
                </tspan>
                {secondLine && (
                  <tspan x={labelPoint.x} dy="14">
                    {secondLine}
                  </tspan>
                )}
                <tspan
                  x={labelPoint.x}
                  dy="15"
                  fill={item.color || "#0D9488"}
                  className="text-xs font-bold"
                >
                  {item.value}% ({item.absoluteValue} б.)
                </tspan>
              </text>
            </g>
          );
        })}
      </svg>

      {hoveredIdx !== null && data[hoveredIdx] && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 px-4 py-2 rounded-xl bg-gray-900 text-white text-xs font-medium shadow-lg flex items-center gap-2"
        >
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: data[hoveredIdx].color }}
          />
          <span>{data[hoveredIdx].name}:</span>
          <span className="font-bold text-emerald-300">
            {data[hoveredIdx].value}%
          </span>
          <span className="text-gray-400">
            ({data[hoveredIdx].absoluteValue} баллов)
          </span>
        </motion.div>
      )}
    </div>
  );
};
