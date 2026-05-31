"use client";

import { HeatmapGrid } from "@/components/charts";

type Props = {
  data: {
    rows: string[];
    cols: string[];
    cells: { rowLabel: string; colLabel: string; value: number }[];
  };
};

export function KpiHeatmap({ data }: Props) {
  if (data.rows.length === 0 || data.cols.length === 0) {
    return <p className="muted">No heatmap data available.</p>;
  }

  return (
    <div>
      <p className="muted" style={{ marginBottom: 12, fontSize: 12 }}>
        User × KPI matrix — 🟢 ≥85, 🟡 60–84, 🔴 {"<"}60
      </p>
      <HeatmapGrid rows={data.rows} cols={data.cols} cells={data.cells} />
    </div>
  );
}
