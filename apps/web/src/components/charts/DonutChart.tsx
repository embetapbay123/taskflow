"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

type Slice = {
  name: string;
  value: number;
  color: string;
};

type Props = {
  data: Slice[];
  height?: number;
  innerRadius?: number;
};

export function DonutChart({ data, height = 200, innerRadius = 60 }: Props) {
  if (data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={innerRadius}
          outerRadius={innerRadius + 30}
          dataKey="value"
        >
          {data.map((slice, index) => (
            <Cell key={index} fill={slice.color} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}
