import { useState } from "react";
import { Plus, MoreVertical, Pin, Pencil, Trash2 } from "lucide-react";
import clsx from "clsx";
import { useDashboard } from "@/hooks/useDashboard";
import type { Tab } from "@/lib/types";
import { NewTabDialog } from "@/editor/NewTabDialog";
import { RenameTabDialog } from "@/editor/RenameTabDialog";

export function TabBar() {
  const tabs = useDashboard((s) => s.tabs);
  const activeId = useDashboard((s) => s.activeTabId);
  const setActiveTab = useDashboard((s) => s.setActiveTab);
  const deleteTab = useDashboard((s) => s.deleteTab);

  const [newOpen, setNewOpen] = useState(false);
  const [renaming, setRenaming] = useState<Tab | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  return (
    <>
      <nav className="flex items-center gap-1 overflow-x-auto p-2 border-b border-border bg-surface/60 backdrop-blur">
        {tabs.map((tab) => {
          const active = tab.id === activeId;
          return (
            <div key={tab.id} className="relative flex items-center">
              <button
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  "px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap",
                  active ? "bg-accent text-accent-fg" : "hover:bg-elev",
                )}
              >
                {tab.is_pinned && <Pin className="inline h-3 w-3 mr-1" aria-hidden />}
                {tab.icon && <span className="mr-1">{tab.icon}</span>}
                {tab.name}
              </button>
              {active && (
                <button
                  aria-label="Tab options"
                  className="px-1 hover:bg-elev rounded"
                  onClick={() => setOpenMenu(openMenu === tab.id ? null : tab.id)}
                >
                  <MoreVertical className="h-4 w-4" aria-hidden />
                </button>
              )}
              {openMenu === tab.id && (
                <div
                  className="absolute top-full right-0 z-30 mt-1 w-44 rounded-lg border border-border bg-surface shadow-lg"
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <button
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-elev"
                    onClick={() => {
                      setRenaming(tab);
                      setOpenMenu(null);
                    }}
                  >
                    <Pencil className="h-4 w-4" aria-hidden /> Rename / icon
                  </button>
                  {!tab.is_pinned && (
                    <button
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm text-danger hover:bg-elev"
                      onClick={async () => {
                        if (confirm(`Delete the "${tab.name}" tab?`)) {
                          await deleteTab(tab.id);
                          setOpenMenu(null);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden /> Delete tab
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
        <button
          className="px-3 py-2 rounded-lg text-sm hover:bg-elev whitespace-nowrap"
          onClick={() => setNewOpen(true)}
        >
          <Plus className="inline h-4 w-4 mr-1" aria-hidden /> Tab
        </button>
      </nav>

      <NewTabDialog open={newOpen} onClose={() => setNewOpen(false)} />
      <RenameTabDialog tab={renaming} onClose={() => setRenaming(null)} />
    </>
  );
}
