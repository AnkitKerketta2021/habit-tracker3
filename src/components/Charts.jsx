import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { COLORS } from "../config/trackers";

export const CHART_TYPES = ["bar", "line", "area", "donut", "radar"];

export default function Chart({ type, data, title }) {
  const axes = [
    <XAxis key="x" dataKey="name" stroke="var(--muted)" />,
    <YAxis key="y" width={40} stroke="var(--muted)" />,
    <Tooltip key="t" />,
  ];
  const charts = {
    bar: (
      <BarChart data={data}>
        {axes}
        <Bar dataKey="value" fill="var(--accent)" radius={4} />
      </BarChart>
    ),
    line: (
      <LineChart data={data}>
        {axes}
        <Line dataKey="value" stroke="var(--accent)" strokeWidth={3} />
      </LineChart>
    ),
    area: (
      <AreaChart data={data}>
        {axes}
        <Area
          dataKey="value"
          stroke="var(--accent)"
          fill="var(--accent)"
          fillOpacity={0.2}
        />
      </AreaChart>
    ),
    donut: (
      <PieChart>
        <Tooltip />
        <Pie
          data={data}
          dataKey="value"
          innerRadius="55%"
          label={(d) => d.name}
        >
          {data.map((d, i) => (
            <Cell key={d.name} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
      </PieChart>
    ),
    radar: (
      <RadarChart data={data}>
        <PolarGrid />
        <PolarAngleAxis dataKey="name" />
        <Tooltip />
        <Radar
          dataKey="value"
          stroke="var(--accent)"
          fill="var(--accent)"
          fillOpacity={0.3}
        />
      </RadarChart>
    ),
  };
  return (
    <section className="panel">
      <h3>{title}</h3>
      {data.length ? (
        <ResponsiveContainer height={240}>{charts[type]}</ResponsiveContainer>
      ) : (
        <p className="muted">Add an entry to see this chart.</p>
      )}
    </section>
  );
}
