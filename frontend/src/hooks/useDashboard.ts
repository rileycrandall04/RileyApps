import { create } from "zustand";
import { api } from "@/lib/api";
import type { Card, CardSize, Tab } from "@/lib/types";

interface State {
  tabs: Tab[];
  activeTabId: string | null;
  cardsByTab: Record<string, Card[]>;
  loading: boolean;
  error: string | null;

  /* edit-mode staging buffer */
  editing: boolean;
  draftCards: Card[] | null;        // null = no draft, mirrors live cards
  draftDeleted: Set<string>;

  loadTabs: () => Promise<void>;
  loadCards: (tabId: string) => Promise<void>;
  setActiveTab: (id: string) => void;

  beginEdit: () => void;
  cancelEdit: () => void;
  saveEdit: () => Promise<void>;

  draftReorder: (orderedIds: string[]) => void;
  draftAdd: (blockType: string, defaultSize: CardSize, defaultConfig: unknown) => void;
  draftRemove: (cardId: string) => void;
  draftResize: (cardId: string, size: CardSize) => void;
  draftConfigure: (cardId: string, config: Record<string, unknown>) => void;

  createTab: (name: string, icon?: string, owner_id?: string | null) => Promise<Tab>;
  renameTab: (id: string, name: string, icon?: string | null) => Promise<void>;
  deleteTab: (id: string) => Promise<void>;
}

const tempId = () => `tmp_${Math.random().toString(36).slice(2, 10)}`;

export const useDashboard = create<State>((set, get) => ({
  tabs: [],
  activeTabId: null,
  cardsByTab: {},
  loading: false,
  error: null,
  editing: false,
  draftCards: null,
  draftDeleted: new Set(),

  async loadTabs() {
    set({ loading: true, error: null });
    try {
      const tabs = await api<Tab[]>("/tabs");
      set((s) => ({
        tabs,
        loading: false,
        activeTabId: s.activeTabId ?? tabs[0]?.id ?? null,
      }));
      const active = get().activeTabId;
      if (active) await get().loadCards(active);
    } catch (e) {
      set({ loading: false, error: (e as Error).message });
    }
  },

  async loadCards(tabId) {
    try {
      const cards = await api<Card[]>(`/tabs/${tabId}/cards`);
      set((s) => ({ cardsByTab: { ...s.cardsByTab, [tabId]: cards } }));
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  setActiveTab(id) {
    if (get().editing) get().cancelEdit();
    set({ activeTabId: id });
    if (!get().cardsByTab[id]) void get().loadCards(id);
  },

  beginEdit() {
    const id = get().activeTabId;
    if (!id) return;
    const cards = get().cardsByTab[id] ?? [];
    set({ editing: true, draftCards: [...cards], draftDeleted: new Set() });
  },

  cancelEdit() {
    set({ editing: false, draftCards: null, draftDeleted: new Set() });
  },

  async saveEdit() {
    const { activeTabId, draftCards, draftDeleted, cardsByTab } = get();
    if (!activeTabId || !draftCards) return;
    const original = cardsByTab[activeTabId] ?? [];
    const originalById = new Map(original.map((c) => [c.id, c]));

    for (const id of draftDeleted) {
      if (originalById.has(id)) {
        await api(`/cards/${id}`, { method: "DELETE" });
      }
    }

    const reordered: { id: string; position: number }[] = [];
    for (let i = 0; i < draftCards.length; i++) {
      const c = draftCards[i];
      const orig = originalById.get(c.id);
      if (!orig) {
        const created = await api<Card>(`/tabs/${activeTabId}/cards`, {
          method: "POST",
          body: JSON.stringify({
            block_type: c.block_type,
            size: c.size,
            config: c.config,
          }),
        });
        reordered.push({ id: created.id, position: i });
      } else {
        const changed =
          orig.size !== c.size ||
          JSON.stringify(orig.config) !== JSON.stringify(c.config);
        if (changed) {
          await api(`/cards/${c.id}`, {
            method: "PATCH",
            body: JSON.stringify({ size: c.size, config: c.config }),
          });
        }
        if (orig.position !== i) reordered.push({ id: c.id, position: i });
      }
    }

    if (reordered.length) {
      await api(`/tabs/${activeTabId}/cards/reorder`, {
        method: "POST",
        body: JSON.stringify({ items: reordered }),
      });
    }

    set({ editing: false, draftCards: null, draftDeleted: new Set() });
    await get().loadCards(activeTabId);
  },

  draftReorder(orderedIds) {
    const draft = get().draftCards;
    if (!draft) return;
    const map = new Map(draft.map((c) => [c.id, c]));
    const next = orderedIds.map((id) => map.get(id)).filter((c): c is Card => Boolean(c));
    set({ draftCards: next });
  },

  draftAdd(blockType, defaultSize, defaultConfig) {
    const draft = get().draftCards;
    const tabId = get().activeTabId;
    if (!draft || !tabId) return;
    const card: Card = {
      id: tempId(),
      tab_id: tabId,
      block_type: blockType,
      position: draft.length,
      size: defaultSize,
      config: (defaultConfig as Record<string, unknown>) ?? {},
    };
    set({ draftCards: [...draft, card] });
  },

  draftRemove(cardId) {
    const { draftCards, draftDeleted } = get();
    if (!draftCards) return;
    const next = draftCards.filter((c) => c.id !== cardId);
    const deleted = new Set(draftDeleted);
    if (!cardId.startsWith("tmp_")) deleted.add(cardId);
    set({ draftCards: next, draftDeleted: deleted });
  },

  draftResize(cardId, size) {
    const draft = get().draftCards;
    if (!draft) return;
    set({ draftCards: draft.map((c) => (c.id === cardId ? { ...c, size } : c)) });
  },

  draftConfigure(cardId, config) {
    const draft = get().draftCards;
    if (!draft) return;
    set({ draftCards: draft.map((c) => (c.id === cardId ? { ...c, config } : c)) });
  },

  async createTab(name, icon, owner_id) {
    const created = await api<Tab>("/tabs", {
      method: "POST",
      body: JSON.stringify({ name, icon, owner_id }),
    });
    set((s) => ({ tabs: [...s.tabs, created], activeTabId: created.id }));
    set((s) => ({ cardsByTab: { ...s.cardsByTab, [created.id]: [] } }));
    return created;
  },

  async renameTab(id, name, icon) {
    const updated = await api<Tab>(`/tabs/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ name, icon }),
    });
    set((s) => ({ tabs: s.tabs.map((t) => (t.id === id ? updated : t)) }));
  },

  async deleteTab(id) {
    await api(`/tabs/${id}`, { method: "DELETE" });
    set((s) => {
      const tabs = s.tabs.filter((t) => t.id !== id);
      const activeTabId = s.activeTabId === id ? (tabs[0]?.id ?? null) : s.activeTabId;
      const { [id]: _gone, ...cardsByTab } = s.cardsByTab;
      return { tabs, activeTabId, cardsByTab };
    });
  },
}));
