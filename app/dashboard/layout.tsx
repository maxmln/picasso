import { ReactNode } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";

// Dashboard is accessible without login (auth check disabled).
export default function LayoutPrivate({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[var(--dashboard-bg)]">
      <DashboardSidebar />
      <main className="flex-1 ml-64 transition-all duration-300 ease-in-out min-h-screen">
        {children}
      </main>
    </div>
  );
}
