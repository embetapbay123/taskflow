"use client";

import {
  LineChart as RechartsLine,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from "recharts";

type DataPoint = {
  label: string;
  value: number;
  target?: number;
};

type Props = {
  data: DataPoint[];
  height?: number;
  color?: string;
};

export function LineChart({ data, height = 200, color = "var(--brand)" }: Props) {
  if (data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsLine data={data}>
        <XAxis dataKey="label" fontSize={12} tickLine={false} />
        <YAxis fontSize={12} tickLine={false} />
        <Tooltip />
        {data[0]?.target !== undefined && (
          <ReferenceLine y={data[0].target} stroke="var(--warning)" strokeDasharray="4 4" />
        )}
        <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={{ r: 3 }} />
      </RechartsLine>
    </ResponsiveContainer>
  );
}
