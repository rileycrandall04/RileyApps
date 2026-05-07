import { useEffect, useState } from "react";
import { useDashboard } from "@/hooks/useDashboard";
import type { Tab } from "@/lib/types";

interface Props {
  tab: Tab | null;
  onClose: () => void;
}

export function RenameTabDialog({ tab, onClose }: Props) {
  const renameTab = useDashboard((s) => s.renameTab);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");

  useEffect(() => {
    if (tab) {
      setName(tab.name);
      setIcon(tab.icon ?? "");
    }
  }, [tab]);

  if (!tab) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!tab) return;
    await renameTab(tab.id, name.trim() || tab.name, icon || null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <form
        className="bg-surface w-full max-w-sm rounded-2xl border border-border p-4"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <h2 className="mb-3 text-lg font-semibold">Edit tab</h2>
        <label className="block text-sm">
          Name
          <input
            autoFocus
            className="input mt-1"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="mt-3 block text-sm">
          Icon (emoji)
          <input
            className="input mt-1"
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            placeholder="🏠"
          />
        </label>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
