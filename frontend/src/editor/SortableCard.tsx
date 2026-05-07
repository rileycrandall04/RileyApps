import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import clsx from "clsx";
import type { Card } from "@/lib/types";
import { CardShell } from "@/components/CardShell";
import { CardChrome } from "./CardChrome";
import { getBlock } from "@/blocks/registry";

interface Props {
  card: Card;
  editing: boolean;
  onConfigure: (card: Card) => void;
}

export function SortableCard({ card, editing, onConfigure }: Props) {
  const block = getBlock(card.block_type);
  const sortable = useSortable({ id: card.id, disabled: !editing });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(sortable.transform),
    transition: sortable.transition,
  };

  if (!block) {
    return (
      <CardShell size={card.size}>
        <div className="text-muted text-sm">Unknown block: {card.block_type}</div>
      </CardShell>
    );
  }
  const Block = block.component;

  return (
    <div ref={sortable.setNodeRef} style={style} className="contents">
      <CardShell
        size={card.size}
        className={clsx("relative", editing && "ring-1 ring-accent/40")}
      >
        {editing && (
          <CardChrome
            cardId={card.id}
            size={card.size}
            blockType={card.block_type}
            onConfigure={() => onConfigure(card)}
            dragListeners={{ ...sortable.attributes, ...sortable.listeners }}
          />
        )}
        <div className={clsx(editing && "pt-8 pointer-events-none select-none")}>
          <Block config={card.config} size={card.size} />
        </div>
      </CardShell>
    </div>
  );
}
