import { useState } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";

import { useDashboard } from "@/hooks/useDashboard";
import type { Card } from "@/lib/types";
import { SortableCard } from "@/editor/SortableCard";
import { BlockPicker } from "@/editor/BlockPicker";
import { ConfigModal } from "@/editor/ConfigModal";

export function TabRenderer() {
  const activeId = useDashboard((s) => s.activeTabId);
  const editing = useDashboard((s) => s.editing);
  const draftCards = useDashboard((s) => s.draftCards);
  const cardsByTab = useDashboard((s) => s.cardsByTab);
  const draftReorder = useDashboard((s) => s.draftReorder);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [configCard, setConfigCard] = useState<Card | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  if (!activeId) return null;
  const cards = editing ? draftCards ?? [] : cardsByTab[activeId] ?? [];

  function onDragEnd(e: DragEndEvent) {
    if (!e.over || e.active.id === e.over.id) return;
    const ids = cards.map((c) => c.id);
    const oldIndex = ids.indexOf(String(e.active.id));
    const newIndex = ids.indexOf(String(e.over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    draftReorder(arrayMove(ids, oldIndex, newIndex));
  }

  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={cards.map((c) => c.id)} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-8 md:grid-cols-12 md:gap-4">
            {cards.map((card) => (
              <SortableCard
                key={card.id}
                card={card}
                editing={editing}
                onConfigure={setConfigCard}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {editing && (
        <button
          className="btn btn-primary mt-4 w-full"
          onClick={() => setPickerOpen(true)}
        >
          <Plus className="h-4 w-4" aria-hidden /> Add card
        </button>
      )}

      <BlockPicker open={pickerOpen} onClose={() => setPickerOpen(false)} />
      <ConfigModal card={configCard} onClose={() => setConfigCard(null)} />
    </>
  );
}
