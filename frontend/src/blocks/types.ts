import type { ComponentType } from "react";
import type { z } from "zod";
import type { CardSize } from "@/lib/types";

export interface BlockProps<TConfig = unknown> {
  config: TConfig;
  size: CardSize;
}

export interface BlockDefinition<TConfig = unknown> {
  type: string;
  name: string;
  description?: string;
  icon: string;
  defaultSize: CardSize;
  sizes: readonly CardSize[];
  configSchema?: z.ZodTypeAny;
  defaultConfig?: TConfig;
  component: ComponentType<BlockProps<TConfig>>;
}
