"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("App error:", error);
  }, [error]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", gap: 16, padding: 24 }}>
      <div style={{ fontSize: 48 }}>&#x26A0;&#xFE0F;</div>
      <h2 style={{ margin: 0 }}>C&#xF3; l&#x1ED7;i x&#x1EA3;y ra</h2>
      <p style={{ color: "var(--muted)", margin: 0 }}>{error.message ?? "&#x110;&#xE3; c&#xF3; l&#x1ED7;i kh&#xF4;ng x&#xE1;c &#x111;&#x1ECB;nh."}</p>
      <button type="button" className="button" onClick={reset}>
        Th&#x1EED; l&#x1EA1;i
      </button>
    </div>
  );
}
