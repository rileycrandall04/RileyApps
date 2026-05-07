import { Plus } from "lucide-react";
import { BLOCK_LIST } from "@/blocks/registry";
import { useDashboard } from "@/hooks/useDashboard";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function BlockPicker({ open, onClose }: Props) {
  const draftAdd = useDashboard((s) => s.draftAdd);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 sm:items-center"
      onClick={onClose}
    >
      <div
        className="bg-surface w-full max-w-xl rounded-t-2xl sm:rounded-2xl border border-border p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-3 text-lg font-semibold">Add a card</h2>
        <div className="grid grid-cols-2 gap-3">
          {BLOCK_LIST.map((b) => (
            <button
              key={b.type}
              className="card text-left hover:border-accent hover:shadow"
              onClick={() => {
                draftAdd(b.type, b.defaultSize, b.defaultConfig);
                onClose();
              }}
            >
              <div className="flex items-center gap-2 font-medium">
                <Plus className="h-4 w-4 text-accent" aria-hidden />
                {b.name}
              </div>
              {b.description && (
                <div className="text-muted text-xs mt-1">{b.description}</div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
