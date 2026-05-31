"use client";

type Props = {
  value: number;
  max?: number;
  size?: number;
  thresholds?: { red: number; yellow: number };
};

function tone(value: number, max: number, thresholds: { red: number; yellow: number }) {
  const pct = (value / max) * 100;
  if (pct >= thresholds.yellow) return "var(--success)";
  if (pct >= thresholds.red) return "var(--warning)";
  return "var(--danger)";
}

export function GaugeChart({
  value,
  max = 100,
  size = 140,
  thresholds = { red: 60, yellow: 85 }
}: Props) {
  const pct = Math.min(value / max, 1);
  const color = tone(value, max, thresholds);
  const circumference = 2 * Math.PI * 48;
  const offset = circumference * (1 - pct);

  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="48" fill="none" stroke="var(--border)" strokeWidth="8" />
      <circle
        cx="60"
        cy="60"
        r="48"
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 60 60)"
      />
      <text x="60" y="60" textAnchor="middle" dominantBaseline="central" fontSize="22" fontWeight="700" fill="var(--text)">
        {Math.round(pct * 100)}%
      </text>
    </svg>
  );
}
