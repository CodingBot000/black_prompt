import { useMemo, useRef, useState } from "react";
import { regionById, regions } from "../../data/regions";
import { canReachRegion, getEffectiveUpkeep } from "../../engine/selectors";
import type { GameState, LocaleCode, MapMode, RegionId } from "../../engine/types";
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
  mapMode: MapMode;
  onChangeMapMode: (mode: MapMode) => void;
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
  cx: number;
  cy: number;
  pathD: string;
  midX: number;
  midY: number;
}

export function NetworkMap({
  game,
  selectedRegionId,
  locale,
  mapEffects,
  shaking,
  mapMode,
  onChangeMapMode,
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

  // Deduplicate undirected route pairs and compute smooth Bezier curves
  const edges = useMemo<RouteEdge[]>(() => {
    const seen = new Set<string>();
    const list: RouteEdge[] = [];
    for (const region of regions) {
      for (const route of region.routes) {
        const pair = [region.id, route.to].sort().join("--");
        if (seen.has(pair)) continue;
        seen.add(pair);
        const target = regionById[route.to];
        const x1 = region.mapPosition.x;
        const y1 = region.mapPosition.y;
        const x2 = target.mapPosition.x;
        const y2 = target.mapPosition.y;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 1;
        const curveOffset = Math.min(8, len * 0.16) * (list.length % 2 === 0 ? -1 : 1);
        const cx = (x1 + x2) / 2 - (dy / len) * curveOffset;
        const cy = (y1 + y2) / 2 + (dx / len) * curveOffset;
        // Quadratic Bezier point at t = 0.5
        const midX = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
        const midY = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
        list.push({
          key: pair,
          from: region.id,
          to: route.to,
          x1,
          y1,
          x2,
          y2,
          cx,
          cy,
          pathD: `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`,
          midX,
          midY,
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
          src="/world-map-bg.jpg"
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.src.endsWith("world-map-placeholder.svg")) {
              img.src = "/world-map-placeholder.svg";
            }
          }}
          alt="World network map"
          className="network-map-bg"
          draggable={false}
        />

        {/* Dynamic curved SVG routes & moving glowing packets */}
        <svg className="network-routes-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
          {edges.map((edge) => {
            const a = game.regions[edge.from];
            const b = game.regions[edge.to];
            const locked = a.lockdown || b.lockdown;
            const active = !locked && (a.infiltration >= 10 || b.infiltration >= 10);
            const strong = !locked && a.infiltration >= 25 && b.infiltration >= 25;

            return (
              <g key={edge.key}>
                <path
                  d={edge.pathD}
                  fill="none"
                  className={[
                    "route-line",
                    locked ? "is-lockdown" : strong ? "is-strong" : active ? "is-active" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                />
                {active ? (
                  <>
                    <path
                      d={edge.pathD}
                      fill="none"
                      className={`route-packet ${strong ? "is-strong" : ""}`}
                    />
                    <circle
                      r={strong ? 0.72 : 0.56}
                      fill={strong ? "#34d399" : "#38bdf8"}
                      className="route-dot"
                    >
                      <animateMotion
                        dur={strong ? "2.4s" : "3.6s"}
                        repeatCount="indefinite"
                        path={edge.pathD}
                      />
                    </circle>
                  </>
                ) : null}
                {locked ? (
                  <g className="route-lock-x" transform={`translate(${edge.midX}, ${edge.midY})`}>
                    <circle r="1.7" fill="#0f172a" stroke="#f87171" strokeWidth="0.35" />
                    <line x1="-0.8" y1="-0.8" x2="0.8" y2="0.8" />
                    <line x1="0.8" y1="-0.8" x2="-0.8" y2="0.8" />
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

      {/* 2D / 3D Mode Switcher */}
      <div className="map-mode-toggle" onPointerDown={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={mapMode === "2d" ? "is-active" : ""}
          onClick={() => onChangeMapMode("2d")}
        >
          2D
        </button>
        <button
          type="button"
          className={mapMode === "3d" ? "is-active" : ""}
          onClick={() => onChangeMapMode("3d")}
        >
          3D
        </button>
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
