import type { BlockDefinition } from "./types";
import { weatherBlock } from "./WeatherCard";
import { taskListBlock } from "./TaskList";
import { familyMapBlock } from "./FamilyMap";

const ALL: BlockDefinition[] = [
  weatherBlock as BlockDefinition,
  taskListBlock as BlockDefinition,
  familyMapBlock as BlockDefinition,
];

export const BLOCKS: Record<string, BlockDefinition> = Object.fromEntries(
  ALL.map((b) => [b.type, b]),
);

export const BLOCK_LIST = ALL;

export function getBlock(type: string): BlockDefinition | undefined {
  return BLOCKS[type];
}
