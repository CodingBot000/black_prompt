import type { CSSProperties } from "react";

export interface MapFxItem {
  id: string;
  x: number; // percent
  y: number; // percent
  text: string;
  tone: "cyan" | "green" | "amber" | "red" | "violet";
}

interface MapEffectsLayerProps {
  effects: MapFxItem[];
}

export function MapEffectsLayer({ effects }: MapEffectsLayerProps) {
  if (effects.length === 0) return null;
  return (
    <div className="map-fx-layer" aria-hidden="true">
      {effects.map((fx) => {
        const style = {
          left: `${fx.x}%`,
          top: `${fx.y}%`,
        } as CSSProperties;
        return (
          <div key={fx.id} className={`map-fx-anchor tone-${fx.tone}`} style={style}>
            <span className="fx-wave" />
            <span className="fx-float mono">{fx.text}</span>
          </div>
        );
      })}
    </div>
  );
}
