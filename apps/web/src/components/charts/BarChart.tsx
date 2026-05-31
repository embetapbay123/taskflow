"use client";

import {
  BarChart as RechartsBar,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

type DataPoint = {
  label: string;
  value: number;
  fill?: string;
};

type Props = {
  data: DataPoint[];
  height?: number;
  color?: string;
};

export function BarChart({ data, height = 200, color = "var(--brand)" }: Props) {
  if (data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsBar data={data}>
        <XAxis dataKey="label" fontSize={12} tickLine={false} />
        <YAxis fontSize={12} tickLine={false} />
        <Tooltip />
        <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
      </RechartsBar>
    </ResponsiveContainer>
  );
}
