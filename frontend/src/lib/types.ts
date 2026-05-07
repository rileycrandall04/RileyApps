export interface Tab {
  id: string;
  name: string;
  icon: string | null;
  position: number;
  owner_id: string | null;
  layout_mode: "grid" | "stack";
  is_pinned: boolean;
}

export interface Card {
  id: string;
  tab_id: string;
  block_type: string;
  position: number;
  size: CardSize;
  config: Record<string, unknown>;
}

export type CardSize = "sm" | "md" | "lg" | "xl";

export const SIZE_LABEL: Record<CardSize, string> = {
  sm: "Small",
  md: "Medium",
  lg: "Large",
  xl: "Full width",
};
