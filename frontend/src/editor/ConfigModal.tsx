import { useState } from "react";
import type { Card } from "@/lib/types";
import { useDashboard } from "@/hooks/useDashboard";

interface Props {
  card: Card | null;
  onClose: () => void;
}

export function ConfigModal({ card, onClose }: Props) {
  const draftConfigure = useDashboard((s) => s.draftConfigure);
  const [text, setText] = useState(() =>
    card ? JSON.stringify(card.config ?? {}, null, 2) : "{}",
  );
  const [err, setErr] = useState<string | null>(null);

  if (!card) return null;

  function save() {
    if (!card) return;
    try {
      const parsed = JSON.parse(text);
      draftConfigure(card.id, parsed);
      onClose();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface w-full max-w-md rounded-2xl border border-border p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-2 text-lg font-semibold">Configure {card.block_type}</h2>
        <p className="text-muted text-xs mb-2">
          Edit the JSON config. Block-specific forms ship in later phases.
        </p>
        <textarea
          className="input font-mono text-xs"
          rows={10}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setErr(null);
          }}
        />
        {err && <div className="text-danger text-xs mt-1">{err}</div>}
        <div className="mt-3 flex justify-end gap-2">
          <button className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={save}>
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}
