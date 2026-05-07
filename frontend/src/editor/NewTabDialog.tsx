import { useState } from "react";
import { useDashboard } from "@/hooks/useDashboard";

interface Props {
  open: boolean;
  onClose: () => void;
}

const SUGGESTED_ICONS = ["🏠", "👤", "💰", "🗓️", "🩺", "🍽️", "🧒", "🎯", "✈️", "🎄"];

export function NewTabDialog({ open, onClose }: Props) {
  const createTab = useDashboard((s) => s.createTab);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("🏠");
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      await createTab(name.trim(), icon || undefined);
      setName("");
      onClose();
    } finally {
      setBusy(false);
    }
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
        <h2 className="mb-3 text-lg font-semibold">New tab</h2>
        <label className="block text-sm">
          Name
          <input
            autoFocus
            className="input mt-1"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Riley, Finance"
          />
        </label>
        <div className="mt-3">
          <div className="text-sm mb-1">Icon</div>
          <div className="flex flex-wrap gap-1">
            {SUGGESTED_ICONS.map((emoji) => (
              <button
                type="button"
                key={emoji}
                onClick={() => setIcon(emoji)}
                className={`btn !p-2 text-lg ${
                  icon === emoji ? "border-accent" : ""
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            Create
          </button>
        </div>
      </form>
    </div>
  );
}
