import { useMemo, useRef, useState } from "react";
import { regionById, regions } from "../../data/regions";
import { canReachRegion, getEffectiveUpkeep } from "../../engine/selectors";
import type { GameState, LocaleCode, RegionId } from "../../engine/types";
import { t } from "../../locales/i18n";
import { NewsTickerBar } from "../hud/NewsTickerBar";
import { BubbleLayer } from "./BubbleLayer";
import { MapEffectsLayer, type MapFxItem } from "./MapEffectsLayer";
import { RegionNode } from "./RegionNode";

interface NetworkMapProps {
  game: GameState;
  selectedRegionId: RegionId | null;
  locale: LocaleCode;
  mapEffects: MapFxItem[];
  shaking: boolean;
  onSelectRegion: (regionId: RegionId) => void;
  onClaimBubble: (bubbleId: string) => void;
}

interface RouteEdge {
  key: string;
  from: RegionId;
  to: RegionId;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export function NetworkMap({
  game,
  selectedRegionId,
  locale,
  mapEffects,
  shaking,
  onSelectRegion,
  onClaimBubble,
}: NetworkMapProps) {
  const upkeep = getEffectiveUpkeep(game);
  const inCrisis = game.global.trace >= 70 || (game.global.daysUntilUpkeep <= 4 && game.credits < upkeep);
  const poisonEquipped = game.models.equippedModelIds.includes("poisoncore_x");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  // Deduplicate undirected route pairs so lines render cleanly
  const edges = useMemo<RouteEdge[]>(() => {
    const seen = new Set<string>();
    const list: RouteEdge[] = [];
    for (const region of regions) {
      for (const route of region.routes) {
        const pair = [region.id, route.to].sort().join("--");
        if (seen.has(pair)) continue;
        seen.add(pair);
        const target = regionById[route.to];
        list.push({
          key: pair,
          from: region.id,
          to: route.to,
          x1: region.mapPosition.x,
          y1: region.mapPosition.y,
          x2: target.mapPosition.x,
          y2: target.mapPosition.y,
        });
      }
    }
    return list;
  }, []);

  const clampZoom = (next: number) => Math.max(0.85, Math.min(2.2, Number(next.toFixed(2))));

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan({
      x: Math.max(-220, Math.min(220, dragRef.current.origX + dx)),
      y: Math.max(-160, Math.min(160, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((prev) => clampZoom(prev + delta));
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <section
      className={`network-map-viewport ${shaking ? "is-shaking" : ""} ${poisonEquipped ? "is-poisoned" : ""}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      aria-label="Global network map"
    >
      <NewsTickerBar game={game} locale={locale} />
      {game.global.trace >= 25 ? (
        <div
          className={`radar-sweep level-${game.global.allianceLevel}`}
          aria-hidden="true"
        />
      ) : null}
      {inCrisis ? <div className="crisis-vignette" aria-hidden="true" /> : null}

      <div
        className="network-map-stage"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        }}
      >
        <img
          src="/world-map-placeholder.svg"
          alt="World network map"
          className="network-map-bg"
          draggable={false}
        />

        {/* Dynamic SVG routes & moving packets */}
        <svg className="network-routes-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
          {edges.map((edge) => {
            const a = game.regions[edge.from];
            const b = game.regions[edge.to];
            const locked = a.lockdown || b.lockdown;
            const active = !locked && (a.infiltration >= 10 || b.infiltration >= 10);
            const strong = !locked && a.infiltration >= 25 && b.infiltration >= 25;
            const midX = (edge.x1 + edge.x2) / 2;
            const midY = (edge.y1 + edge.y2) / 2;

            return (
              <g key={edge.key}>
                <line
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  className={[
                    "route-line",
                    locked ? "is-lockdown" : strong ? "is-strong" : active ? "is-active" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                />
                {active ? (
                  <line
                    x1={edge.x1}
                    y1={edge.y1}
                    x2={edge.x2}
                    y2={edge.y2}
                    className={`route-packet ${strong ? "is-strong" : ""}`}
                  />
                ) : null}
                {locked ? (
                  <g className="route-lock-x" transform={`translate(${midX}, ${midY})`}>
                    <line x1="-1.1" y1="-1.1" x2="1.1" y2="1.1" />
                    <line x1="1.1" y1="-1.1" x2="-1.1" y2="1.1" />
                  </g>
                ) : null}
              </g>
            );
          })}
        </svg>

        {/* Interactive Nodes */}
        {regions.map((region) => (
          <RegionNode
            key={region.id}
            region={region}
            state={game.regions[region.id]}
            selected={selectedRegionId === region.id}
            reachable={canReachRegion(game, region.id)}
            zoom={zoom}
            locale={locale}
            onSelect={() => onSelectRegion(region.id)}
          />
        ))}

        {/* Clickable Resource & Alert Bubbles */}
        <BubbleLayer bubbles={game.bubbles} zoom={zoom} onClaim={onClaimBubble} />

        {/* Shockwaves & Floating Texts */}
        <MapEffectsLayer effects={mapEffects} />
      </div>

      {/* Floating Zoom Controls */}
      <div className="map-zoom-controls" onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => setZoom((z) => clampZoom(z + 0.2))} aria-label="Zoom in">
          {t("ui.zoomIn", {}, locale)}
        </button>
        <button type="button" onClick={() => setZoom((z) => clampZoom(z - 0.2))} aria-label="Zoom out">
          {t("ui.zoomOut", {}, locale)}
        </button>
        <button type="button" onClick={resetView} className="zoom-reset" aria-label="Reset view">
          {Math.round(zoom * 100)}%
        </button>
      </div>

      {/* Subtle ring color legend */}
      <div className="map-legend" aria-hidden="true">
        <span className="legend-key">원 % = 침투율</span>
        <span><i className="dot is-idle" />미침투</span>
        <span><i className="dot is-cyan" />침투중</span>
        <span><i className="dot is-green" />장악(50%+)</span>
        <span><i className="dot is-red" />망분리</span>
      </div>

      {/* Subtle status overlay when alliance escalates */}
      {game.global.allianceLevel >= 2 ? (
        <div className={`map-alert-banner level-${game.global.allianceLevel}`}>
          {t(`status.alliance.${game.global.allianceLevel}`, {}, locale)}
        </div>
      ) : null}
    </section>
  );
}
