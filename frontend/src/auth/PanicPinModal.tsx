import { useState } from "react";
import { api } from "@/lib/api";

interface Props {
  open: boolean;
  onSuccess: () => void;
  onClose: () => void;
}

export function PanicPinModal({ open, onSuccess, onClose }: Props) {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!open) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await api("/auth/panic-pin/verify", {
        method: "POST",
        body: JSON.stringify({ pin }),
      });
      onSuccess();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <form
        className="bg-surface w-full max-w-xs rounded-2xl border border-border p-4"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <h2 className="mb-2 text-lg font-semibold">Enter PIN</h2>
        <input
          autoFocus
          inputMode="numeric"
          maxLength={8}
          className="input text-center text-xl tracking-widest"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
        />
        {err && <div className="text-danger text-xs mt-1">{err}</div>}
        <div className="mt-3 flex justify-end gap-2">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy || !pin}>
            Unlock
          </button>
        </div>
      </form>
    </div>
  );
}
