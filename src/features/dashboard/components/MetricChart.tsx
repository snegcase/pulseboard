import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface MetricChartProps {
  data: number[];
  color: string;
}

function formatMetric(value: unknown): string {
  const num =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number.parseFloat(value)
        : Number.NaN;

  return Number.isFinite(num) ? num.toFixed(2) : "—";
}

export function MetricChart({ data, color }: MetricChartProps) {
  // Генерируем скользящее окно. В качестве индекса оси X используем длину данных.
  // Это гарантирует, что график всегда сдвигается влево при поступлении новых данных.
  const chartData = data.map((value, index) => ({
    time: index,
    value: value,
  }));

  return (
    <div className="h-48 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          {/* XAxis скрыт, но домен заставляет Recharts сдвигать окно */}
          <XAxis dataKey="time" hide domain={["dataMin", "dataMax"]} />
          <YAxis domain={["auto", "auto"]} hide />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0f172a",
              borderColor: "#1e293b",
            }}
            itemStyle={{ color: "#e2e8f0" }}
            labelStyle={{ display: "none" }}
            formatter={(value) => [formatMetric(value), "Значение"]}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false} // Важно для данных в реальном времени
            connectNulls={true}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
