"use client";

import { useState } from "react";
import { Card, SectionTitle } from "@/components/ui";

type ReviewRow = {
  entryId: string;
  revieweeName: string;
  cycleName: string;
  baseSalary: number;
  currentBonus: number;
  performanceScore: number;
};

type Props = { rows: ReviewRow[] };

type SimResult = {
  multiplier: number;
  totalCurrent: number;
  totalSimulated: number;
  rows: { revieweeName: string; cycleName: string; baseSalary: number; currentBonus: number; simulatedBonus: number; performanceScore: number }[];
};

export function BonusCalculator({ rows }: Props) {
  const [multiplier, setMultiplier] = useState(1.0);
  const [result, setResult] = useState<SimResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSimulate() {
    setLoading(true);
    try {
      const res = await fetch("/api/reports/bonus-simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ multiplier })
      });
      setResult(await res.json());
    } finally {
      setLoading(false);
    }
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(n);

  return (
    <Card>
      <SectionTitle>Bonus calculator</SectionTitle>

      <p className="muted" style={{ fontSize: 13, margin: "0 0 8px" }}>{rows.length} nhân viên trong bộ lọc</p>

      <div className="mini-card">
        <div className="row">
          <strong>Global multiplier</strong>
          <span className="tag">{multiplier.toFixed(2)}&times;</span>
        </div>
        <input
          type="range" min={0.5} max={2.0} step={0.05}
          value={multiplier}
          onChange={(e) => setMultiplier(Number(e.target.value))}
          style={{ width: "100%", marginTop: 8 }}
        />
        <div className="row" style={{ fontSize: 12 }}>
          <span className="muted">0.5&times; (cut)</span>
          <span className="muted">1.0&times; (base)</span>
          <span className="muted">2.0&times; (max)</span>
        </div>
      </div>

      <div className="row" style={{ marginTop: 12 }}>
        <button type="button" className="button" onClick={handleSimulate} disabled={loading}>
          {loading ? "Đang tính…" : "Run simulation"}
        </button>
        {result && (
          <div className="row">
            <span className="muted">Hiện tại:</span>
            <strong>{fmt(result.totalCurrent)}</strong>
            <span className="muted">&rarr; Ước tính:</span>
            <strong style={{ color: result.totalSimulated > result.totalCurrent ? "var(--success)" : "var(--danger)" }}>
              {fmt(result.totalSimulated)}
            </strong>
          </div>
        )}
      </div>

      {result && (
        <div style={{ marginTop: 16, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)", textAlign: "left" }}>
                <th style={{ padding: "6px 8px" }}>Nhân viên</th>
                <th style={{ padding: "6px 8px" }}>Chu kỳ</th>
                <th style={{ padding: "6px 8px" }}>Perf. score</th>
                <th style={{ padding: "6px 8px" }}>Hiện tại</th>
                <th style={{ padding: "6px 8px" }}>Ước tính</th>
                <th style={{ padding: "6px 8px" }}>&Delta;</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row, i) => {
                const delta = row.simulatedBonus - row.currentBonus;
                return (
                  <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td style={{ padding: "6px 8px" }}>{row.revieweeName}</td>
                    <td style={{ padding: "6px 8px" }}>{row.cycleName}</td>
                    <td style={{ padding: "6px 8px" }}>{row.performanceScore.toFixed(1)}</td>
                    <td style={{ padding: "6px 8px" }}>{fmt(row.currentBonus)}</td>
                    <td style={{ padding: "6px 8px", fontWeight: 600 }}>{fmt(row.simulatedBonus)}</td>
                    <td style={{ padding: "6px 8px", color: delta >= 0 ? "var(--success)" : "var(--danger)" }}>
                      {delta >= 0 ? "+" : ""}{fmt(delta)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {result && (
        <div style={{ marginTop: 12 }}>
          <button
            type="button"
            className="ghost-button"
            onClick={() => {
              const csv = [
                ["Nhân viên", "Chu kỳ", "Perf Score", "Hiện tại (VND)", "Ước tính (VND)", "Delta (VND)"].join(","),
                ...result.rows.map((r) =>
                  [r.revieweeName, r.cycleName, r.performanceScore, r.currentBonus, r.simulatedBonus, r.simulatedBonus - r.currentBonus].join(",")
                )
              ].join("\n");
              const blob = new Blob([csv], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url; a.download = "bonus-simulation.csv"; a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Export CSV
          </button>
        </div>
      )}
    </Card>
  );
}
