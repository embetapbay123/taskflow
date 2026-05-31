"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, createContext, useContext, useMemo, useState } from "react";
import { logoutAction } from "@/app/actions";
import { dictionaries } from "@/lib/utils";
import { CommandPalette } from "@/components/command-palette";
import type { Locale, User } from "@/lib/types";

const LocaleContext = createContext<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
}>({
  locale: "vi",
  setLocale: () => undefined
});

export function useLocale() {
  return useContext(LocaleContext);
}

const nav = [
  { href: "/", key: "dashboard" },
  { href: "/projects", key: "projects" },
  { href: "/my-tasks", key: "myTasks" },
  { href: "/calendar", key: "calendar" },
  { href: "/analytics", key: "analytics" },
  { href: "/organization", key: "organization" },
  { href: "/kpi", key: "kpi" },
  { href: "/okr", key: "okr" },
  { href: "/reviews", key: "reviews" },
  { href: "/reports", key: "reports" },
  { href: "/search", key: "searchHub" },
  { href: "/notifications", key: "notifications" },
  { href: "/automations", key: "automations" },
  { href: "/settings", key: "settings" }
];

export function AppShell({
  children,
  currentUser
}: {
  children: ReactNode;
  currentUser: User | null;
}) {
  const [locale, setLocale] = useState<Locale>("vi");
  const pathname = usePathname();
  const value = useMemo(() => ({ locale, setLocale }), [locale]);
  const labels = dictionaries[locale];
  const isLoginPage = pathname === "/login";

  return (
    <LocaleContext.Provider value={value}>
      <CommandPalette />
      <div className="app-shell" style={isLoginPage ? { gridTemplateColumns: "1fr" } : undefined}>
        {!isLoginPage && (
          <aside className="sidebar">
            <div className="sidebar-panel">
              <div className="brand-lockup">
                <div className="section-kicker">TaskFlow KPI</div>
                <h1>Work execution with KPI alignment</h1>
                <p>Build fullstack bám roadmap: task execution, organization, KPI foundation và luồng mở rộng cho các phase sau.</p>
              </div>

              <nav className="nav-list">
                {nav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-link ${pathname === item.href ? "active" : ""}`}
                  >
                    {labels[item.key] ?? item.key}
                  </Link>
                ))}
              </nav>

              <div className="stack">
                <div className="sidebar-foot">
                  <div className="section-kicker">Current owner</div>
                  <h3 style={{ marginBottom: 6 }}>{currentUser?.name}</h3>
                  <p className="muted" style={{ margin: 0 }}>
                    {currentUser?.role} · {currentUser?.department}
                  </p>
                </div>
                <div className="sidebar-foot">
                  <div className="row">
                    <strong>Locale</strong>
                    <div className="row">
                      <button
                        type="button"
                        className={`ghost-button ${locale === "vi" ? "active" : ""}`}
                        onClick={() => setLocale("vi")}
                      >
                        VI
                      </button>
                      <button
                        type="button"
                        className={`ghost-button ${locale === "en" ? "active" : ""}`}
                        onClick={() => setLocale("en")}
                      >
                        EN
                      </button>
                    </div>
                  </div>
                </div>
                <form action={logoutAction}>
                  <button type="submit" className="button" style={{ width: "100%" }}>
                    Đăng xuất
                  </button>
                </form>
              </div>
            </div>
          </aside>
        )}

        <main className="content-shell">{children}</main>
      </div>
    </LocaleContext.Provider>
  );
}
