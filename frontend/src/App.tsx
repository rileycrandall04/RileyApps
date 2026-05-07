import { useEffect } from "react";
import clsx from "clsx";
import { AuthGate } from "@/auth/AuthGate";
import { TabBar } from "@/tabs/TabBar";
import { TabRenderer } from "@/tabs/TabRenderer";
import { EditModeToolbar } from "@/editor/EditModeToolbar";
import { ThemePicker } from "@/components/ThemePicker";
import { useDashboard } from "@/hooks/useDashboard";
import { isKiosk } from "@/lib/kiosk";

export default function App() {
  return (
    <AuthGate>
      <Dashboard />
    </AuthGate>
  );
}

function Dashboard() {
  const loadTabs = useDashboard((s) => s.loadTabs);
  const loading = useDashboard((s) => s.loading);
  const error = useDashboard((s) => s.error);
  const kiosk = isKiosk();

  useEffect(() => {
    void loadTabs();
  }, [loadTabs]);

  return (
    <div className={clsx("min-h-screen flex flex-col", kiosk && "text-lg")}>
      <header className="flex items-center justify-between gap-2 p-3 border-b border-border bg-surface">
        <h1 className="font-serif text-xl sm:text-2xl">Family Dashboard</h1>
        <div className="flex items-center gap-2">
          <EditModeToolbar />
          <ThemePicker />
        </div>
      </header>
      <TabBar />
      <main className="flex-1 p-3 sm:p-4">
        {error && <div className="card text-danger text-sm mb-3">{error}</div>}
        {loading ? <div className="text-muted">Loading…</div> : <TabRenderer />}
      </main>
    </div>
  );
}
