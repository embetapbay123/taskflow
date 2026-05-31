function SkeletonBlock({ width = "100%", height = 16, radius = 4 }: { width?: string | number; height?: number; radius?: number }) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: radius,
        background: "linear-gradient(90deg, var(--surface) 25%, var(--border) 50%, var(--surface) 75%)",
        backgroundSize: "200% 100%",
        animation: "skeleton-shimmer 1.4s ease-in-out infinite"
      }}
    />
  );
}

export function TaskCardSkeleton() {
  return (
    <div className="task-card">
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <SkeletonBlock width={60} height={20} radius={10} />
        <SkeletonBlock width={80} height={20} radius={10} />
      </div>
      <SkeletonBlock height={18} />
      <div style={{ marginTop: 8 }}>
        <SkeletonBlock width="60%" height={14} />
      </div>
    </div>
  );
}

export function KpiCardSkeleton() {
  return (
    <div className="mini-card">
      <SkeletonBlock width={120} height={14} />
      <div style={{ marginTop: 12 }}>
        <SkeletonBlock height={8} radius={4} />
      </div>
      <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
        <SkeletonBlock width={40} height={20} radius={10} />
        <SkeletonBlock width={60} height={20} radius={10} />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ cols = 4 }: { cols?: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} style={{ padding: "10px 8px" }}>
          <SkeletonBlock height={14} width={i === 0 ? "80%" : "60%"} />
        </td>
      ))}
    </tr>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="page-grid">
      <div className="hero-grid">
        <div className="task-card">
          <SkeletonBlock width={200} height={22} />
          <div style={{ marginTop: 16 }}><SkeletonBlock height={14} /></div>
          <div style={{ marginTop: 8 }}><SkeletonBlock width="80%" height={14} /></div>
          <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="mini-card" style={{ flex: 1 }}>
                <SkeletonBlock width={60} height={12} />
                <div style={{ marginTop: 8 }}><SkeletonBlock width={40} height={28} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="task-card">
          {[1, 2, 3].map((i) => (
            <div key={i} className="mini-card" style={{ marginBottom: 8 }}>
              <SkeletonBlock height={14} />
              <div style={{ marginTop: 8 }}><SkeletonBlock height={8} radius={4} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
