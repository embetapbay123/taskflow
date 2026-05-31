"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";

type NavItem = { label: string; href: string; icon: string };

const navItems: NavItem[] = [
  { label: "Trang chủ", href: "/", icon: "\uD83C\uDFE0" },
  { label: "Công việc của tôi", href: "/my-tasks", icon: "\uD83D\uDCCB" },
  { label: "Dự án", href: "/projects", icon: "\uD83D\uDCC2" },
  { label: "KPI", href: "/kpi", icon: "\uD83D\uDCCA" },
  { label: "OKR", href: "/okr", icon: "\uD83C\uDFAF" },
  { label: "Đánh giá hiệu suất", href: "/reviews", icon: "\u2B50" },
  { label: "Báo cáo", href: "/reports", icon: "\uD83D\uDCC8" },
  { label: "Thống kê", href: "/analytics", icon: "\uD83D\uDD0D" },
  { label: "Tự động hóa", href: "/automations", icon: "\u26A1" },
  { label: "Thông báo", href: "/notifications", icon: "\uD83D\uDD14" },
  { label: "Tổ chức", href: "/organization", icon: "\uD83D\uDC65" },
  { label: "Cài đặt", href: "/settings", icon: "\u2699\uFE0F" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
        setQuery("");
      }
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const filtered = query.trim()
    ? navItems.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()))
    : navItems;

  function navigate(href: string) {
    router.push(href);
    setOpen(false);
    setQuery("");
  }

  if (!open) return null;

  return (
    <>
      <div
        style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 999 }}
        onClick={() => setOpen(false)}
      />
      <div style={{
        position: "fixed", top: "20%", left: "50%", transform: "translateX(-50%)",
        width: "min(520px, 90vw)", background: "var(--surface)", border: "1px solid var(--border)",
        borderRadius: 12, boxShadow: "0 20px 60px rgba(0,0,0,0.3)", zIndex: 1000, overflow: "hidden"
      }}>
        <div style={{ display: "flex", alignItems: "center", padding: "12px 16px", borderBottom: "1px solid var(--border)", gap: 10 }}>
          <span style={{ fontSize: 18 }}>\uD83D\uDD0D</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="Tìm trang, tính năng…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: 1, border: "none", outline: "none", background: "transparent", fontSize: 16 }}
          />
          <kbd style={{ fontSize: 11, color: "var(--muted)", background: "var(--border)", padding: "2px 6px", borderRadius: 4 }}>ESC</kbd>
        </div>

        <div style={{ maxHeight: 320, overflowY: "auto", padding: "8px 0" }}>
          {filtered.length === 0 && (
            <p style={{ padding: "12px 16px", color: "var(--muted)", margin: 0, fontSize: 14 }}>
              Không tìm thấy kết quả.
            </p>
          )}
          {filtered.map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => navigate(item.href)}
              style={{
                display: "flex", alignItems: "center", gap: 12, width: "100%",
                padding: "10px 16px", border: "none", background: "transparent",
                cursor: "pointer", textAlign: "left", fontSize: 14
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--border)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              <span style={{ fontSize: 18, width: 24, textAlign: "center" }}>{item.icon}</span>
              <span>{item.label}</span>
              <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--muted)" }}>{item.href}</span>
            </button>
          ))}
        </div>

        <div style={{ padding: "8px 16px", borderTop: "1px solid var(--border)", fontSize: 11, color: "var(--muted)" }}>
          Điều hướng bằng mũi tên &middot; Enter để chọn &middot; ESC để đóng
        </div>
      </div>
    </>
  );
}
