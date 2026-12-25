"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function StatsChart({ data }: { data: [string, unknown][] }) {
  const rows = data.filter(([key]) => !/revenue|sales/i.test(key)).map(([key, value]) => ({
    name: key.replace(/^total/, "").replace(/([A-Z])/g, " $1").trim().replace(/^./, (l) => l.toUpperCase()),
    Count: Number(value),
  }));
  return (
    <div className="chart-card">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={rows} margin={{ left: -20 }}>
          <CartesianGrid vertical={false} stroke="#e8eee9" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
          <Tooltip cursor={{ fill: "#eff7dc" }} />
          <Bar dataKey="Count" fill="#2d7048" radius={[6, 6, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
