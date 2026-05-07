import { z } from "zod";
import { Cloud } from "lucide-react";
import type { BlockDefinition, BlockProps } from "./types";

const schema = z.object({
  units: z.enum(["imperial", "metric"]).default("imperial"),
});
type Config = z.infer<typeof schema>;

function WeatherCard(_props: BlockProps<Config>) {
  return (
    <div className="flex h-full items-center justify-between">
      <div>
        <div className="text-muted text-sm">Provo, UT</div>
        <div className="text-4xl font-semibold">72°</div>
        <div className="text-muted">Partly cloudy</div>
      </div>
      <Cloud className="h-12 w-12 text-accent" aria-hidden />
    </div>
  );
}

export const weatherBlock: BlockDefinition<Config> = {
  type: "weather",
  name: "Weather",
  description: "Current conditions and short forecast.",
  icon: "Cloud",
  defaultSize: "md",
  sizes: ["sm", "md"],
  configSchema: schema,
  defaultConfig: { units: "imperial" },
  component: WeatherCard,
};
