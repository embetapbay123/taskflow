"use client";

import {
  RadarChart as RechartsRadar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer
} from "recharts";

type DataPoint = {
  category: string;
  score: number;
};

type Props = {
  data: DataPoint[];
  height?: number;
  color?: string;
};

export function RadarChart({ data, height = 250, color = "var(--brand)" }: Props) {
  if (data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsRadar data={data}>
        <PolarGrid />
        <PolarAngleAxis dataKey="category" fontSize={11} />
        <PolarRadiusAxis angle={30} domain={[0, 100]} fontSize={10} />
        <Radar dataKey="score" stroke={color} fill={color} fillOpacity={0.2} />
      </RechartsRadar>
    </ResponsiveContainer>
  );
}
