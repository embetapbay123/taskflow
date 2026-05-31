import type { Metadata } from "next";
import "@/app/globals.css";
import { AppShell } from "@/components/app-shell";
import { getCurrentUserSafe } from "@/lib/repository";

export const metadata: Metadata = {
  title: "TaskFlow KPI",
  description: "Task management and KPI-oriented execution workspace"
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const currentUser = await getCurrentUserSafe();
  return (
    <html lang="vi">
      <body>
        <AppShell currentUser={currentUser}>{children}</AppShell>
      </body>
    </html>
  );
}
