import { GripVertical, Settings, Trash2 } from "lucide-react";
import type { CardSize } from "@/lib/types";
import { SIZE_LABEL } from "@/lib/types";
import { useDashboard } from "@/hooks/useDashboard";
import { getBlock } from "@/blocks/registry";

interface Props {
  cardId: string;
  size: CardSize;
  blockType: string;
  onConfigure: () => void;
  dragListeners?: React.HTMLAttributes<HTMLButtonElement>;
}

export function CardChrome({
  cardId,
  size,
  blockType,
  onConfigure,
  dragListeners,
}: Props) {
  const draftRemove = useDashboard((s) => s.draftRemove);
  const draftResize = useDashboard((s) => s.draftResize);
  const block = getBlock(blockType);
  const sizes = block?.sizes ?? (["sm", "md", "lg", "xl"] as const);

  return (
    <div className="absolute top-2 right-2 left-2 z-10 flex items-center justify-between rounded-md bg-bg/80 p-1 backdrop-blur">
      <button
        type="button"
        aria-label="Drag to reorder"
        className="btn !p-1"
        {...dragListeners}
      >
        <GripVertical className="h-4 w-4" aria-hidden />
      </button>
      <div className="flex items-center gap-1">
        <select
          value={size}
          onChange={(e) => draftResize(cardId, e.target.value as CardSize)}
          className="input !py-1 !px-2 text-xs"
        >
          {sizes.map((s) => (
            <option key={s} value={s}>
              {SIZE_LABEL[s]}
            </option>
          ))}
        </select>
        {block?.configSchema && (
          <button
            type="button"
            aria-label="Configure"
            className="btn !p-1"
            onClick={onConfigure}
          >
            <Settings className="h-4 w-4" aria-hidden />
          </button>
        )}
        <button
          type="button"
          aria-label="Delete card"
          className="btn btn-danger !p-1"
          onClick={() => draftRemove(cardId)}
        >
          <Trash2 className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
