import { z } from "zod";
import { ListTodo } from "lucide-react";
import type { BlockDefinition, BlockProps } from "./types";

const schema = z.object({
  owner: z.string().default("family"),
  limit: z.number().int().positive().max(20).default(5),
});
type Config = z.infer<typeof schema>;

const SAMPLE = [
  "Pick up Liam from school",
  "Order groceries",
  "Mail birthday card",
  "Call insurance",
];

function TaskList({ config }: BlockProps<Config>) {
  const items = SAMPLE.slice(0, config.limit);
  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-center gap-2 text-muted text-sm">
        <ListTodo className="h-4 w-4" aria-hidden />
        Tasks · {config.owner}
      </div>
      <ul className="flex flex-col gap-2">
        {items.map((t) => (
          <li key={t} className="flex items-center gap-2">
            <input type="checkbox" className="h-4 w-4 accent-[rgb(var(--accent))]" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const taskListBlock: BlockDefinition<Config> = {
  type: "task_list",
  name: "Tasks",
  description: "Shared or per-person to-do list.",
  icon: "ListTodo",
  defaultSize: "lg",
  sizes: ["md", "lg"],
  configSchema: schema,
  defaultConfig: { owner: "family", limit: 5 },
  component: TaskList,
};
