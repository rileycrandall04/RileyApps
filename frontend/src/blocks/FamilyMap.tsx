import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { z } from "zod";
import type { BlockDefinition, BlockProps } from "./types";

const schema = z.object({
  centerLat: z.number().default(40.2969),
  centerLon: z.number().default(-111.6946),
  zoom: z.number().default(11),
  showZones: z.boolean().default(true),
});
type Config = z.infer<typeof schema>;

function FamilyMap({ config }: BlockProps<Config>) {
  const ref = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (!ref.current || map.current) return;
    map.current = new maplibregl.Map({
      container: ref.current,
      style: "https://tiles.openfreemap.org/styles/positron",
      center: [config.centerLon, config.centerLat],
      zoom: config.zoom,
      attributionControl: { compact: true },
    });
    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [config.centerLat, config.centerLon, config.zoom]);

  return <div ref={ref} className="h-64 w-full overflow-hidden rounded-lg" />;
}

export const familyMapBlock: BlockDefinition<Config> = {
  type: "family_map",
  name: "Family Map",
  description: "Live family locations on a map.",
  icon: "MapPin",
  defaultSize: "xl",
  sizes: ["lg", "xl"],
  configSchema: schema,
  defaultConfig: {
    centerLat: 40.2969,
    centerLon: -111.6946,
    zoom: 11,
    showZones: true,
  },
  component: FamilyMap,
};
