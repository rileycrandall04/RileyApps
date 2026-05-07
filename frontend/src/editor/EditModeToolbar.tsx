import { Pencil, Save, X } from "lucide-react";
import { useState } from "react";
import { useDashboard } from "@/hooks/useDashboard";

export function EditModeToolbar() {
  const editing = useDashboard((s) => s.editing);
  const beginEdit = useDashboard((s) => s.beginEdit);
  const cancelEdit = useDashboard((s) => s.cancelEdit);
  const saveEdit = useDashboard((s) => s.saveEdit);
  const [saving, setSaving] = useState(false);

  if (!editing) {
    return (
      <button className="btn" onClick={beginEdit}>
        <Pencil className="h-4 w-4" aria-hidden /> Edit
      </button>
    );
  }
  return (
    <div className="flex gap-2">
      <button className="btn" onClick={cancelEdit} disabled={saving}>
        <X className="h-4 w-4" aria-hidden /> Cancel
      </button>
      <button
        className="btn btn-primary"
        disabled={saving}
        onClick={async () => {
          setSaving(true);
          try {
            await saveEdit();
          } finally {
            setSaving(false);
          }
        }}
      >
        <Save className="h-4 w-4" aria-hidden /> {saving ? "Saving…" : "Save"}
      </button>
    </div>
  );
}
