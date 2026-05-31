"use client";

type Cell = {
  rowLabel: string;
  colLabel: string;
  value: number;
  color?: string;
};

type Props = {
  rows: string[];
  cols: string[];
  cells: Cell[];
  maxWidth?: number;
};

function cellColor(value: number): string {
  if (value >= 85) return "var(--success)";
  if (value >= 60) return "var(--warning)";
  return "var(--danger)";
}

export function HeatmapGrid({ rows, cols, cells, maxWidth = 800 }: Props) {
  if (rows.length === 0 || cols.length === 0) return null;

  const getCell = (row: string, col: string) =>
    cells.find((c) => c.rowLabel === row && c.colLabel === col);

  return (
    <div className="heatmap-grid" style={{ maxWidth, overflowX: "auto" }}>
      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th style={{ padding: 6, textAlign: "left", fontSize: 12 }}>User</th>
            {cols.map((col) => (
              <th key={col} style={{ padding: 6, textAlign: "center", fontSize: 12, writingMode: "vertical-lr" }}>
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row}>
              <td style={{ padding: "4px 8px", fontSize: 12, whiteSpace: "nowrap" }}>{row}</td>
              {cols.map((col) => {
                const cell = getCell(row, col);
                const bg = cell ? cellColor(cell.value) : "var(--border)";
                const opacity = cell ? Math.max(0.3, cell.value / 100) : 0.1;
                return (
                  <td
                    key={col}
                    title={cell ? `${cell.value.toFixed(1)}` : "N/A"}
                    style={{
                      padding: 8,
                      textAlign: "center",
                      background: bg,
                      opacity,
                      fontSize: 12,
                      border: "1px solid var(--surface)"
                    }}
                  >
                    {cell ? Math.round(cell.value) : "-"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
