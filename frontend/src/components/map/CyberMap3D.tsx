import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { regionById, regions } from "../../data/regions";
import { canReachRegion, getEffectiveUpkeep } from "../../engine/selectors";
import type { GameState, LocaleCode, MapMode, RegionId } from "../../engine/types";
import { t } from "../../locales/i18n";
import { RoleIcon } from "../common/GameIcons";
import { ZeroDayIcon } from "../common/ZeroDayIcon";
import { NewsTickerBar } from "../hud/NewsTickerBar";
import type { MapFxItem } from "./MapEffectsLayer";
import {
  buildGlobeArc,
  generateFallbackLandGlyphs,
  latLonToVec3,
  projectVec3,
  REGION_GEO_COORDS,
  rotateVec3,
  sampleLandGlyphsFromSvg,
  type GlobeGlyphPoint,
  type Vec3,
} from "./cyberGeoData";

interface CyberMap3DProps {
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

interface GlobeEdge {
  key: string;
  from: RegionId;
  to: RegionId;
  arc: Vec3[];
}

interface StarParticle {
  x: number;
  y: number;
  size: number;
  speed: number;
  alpha: number;
  char?: string;
}

const REGION_VECS: Record<RegionId, Vec3> = Object.fromEntries(
  regions.map((r) => {
    const c = REGION_GEO_COORDS[r.id];
    return [r.id, latLonToVec3(c.lat, c.lon, 1)];
  }),
) as Record<RegionId, Vec3>;

export function CyberMap3D({
  game,
  selectedRegionId,
  locale,
  mapEffects,
  shaking,
  mapMode,
  onChangeMapMode,
  onSelectRegion,
  onClaimBubble,
}: CyberMap3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nodeRefs = useRef<Partial<Record<RegionId, HTMLButtonElement | null>>>({});
  const bubbleRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Camera state stored in refs for silky 60fps animation without React re-renders
  const camRef = useRef({
    yaw: -0.78, // initial focus facing Europe / Africa / Middle East / India
    pitch: -0.34, // negative pitch tilts Northern Hemisphere toward viewer
    velYaw: 0,
    velPitch: 0,
    zoom: 1,
    targetZoom: 1,
    dragging: false,
    lastX: 0,
    lastY: 0,
    lastInteractMs: 0,
    pinchDist: 0,
  });

  const [zoomReadout, setZoomReadout] = useState(100);
  const landRef = useRef<GlobeGlyphPoint[]>(generateFallbackLandGlyphs());
  const gameRef = useRef(game);
  const selectedRef = useRef(selectedRegionId);

  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  useEffect(() => {
    selectedRef.current = selectedRegionId;
  }, [selectedRegionId]);

  // Sample sharper continents from the clean SVG once
  useEffect(() => {
    sampleLandGlyphsFromSvg("/world-map-placeholder.svg", (pts) => {
      landRef.current = pts;
    });
  }, []);

  const edges = useMemo<GlobeEdge[]>(() => {
    const seen = new Set<string>();
    const list: GlobeEdge[] = [];
    for (const region of regions) {
      for (const route of region.routes) {
        const pair = [region.id, route.to].sort().join("--");
        if (seen.has(pair)) continue;
        seen.add(pair);
        list.push({
          key: pair,
          from: region.id,
          to: route.to,
          arc: buildGlobeArc(REGION_VECS[region.id], REGION_VECS[route.to], 0.14, 24),
        });
      }
    }
    return list;
  }, []);

  const stars = useMemo<StarParticle[]>(() => {
    const arr: StarParticle[] = [];
    const chars = ["0", "1", "·", "+"];
    for (let i = 0; i < 64; i += 1) {
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const r2 = ((seed * 7 + 131) % 233280) / 233280;
      arr.push({
        x: r1,
        y: r2,
        size: i % 5 === 0 ? 10 : 1 + (i % 2),
        speed: 0.004 + (i % 4) * 0.002,
        alpha: 0.14 + (i % 5) * 0.06,
        char: i % 9 === 0 ? chars[i % chars.length] : undefined,
      });
    }
    return arr;
  }, []);

  // Focus camera gently when a user selects a region on the 3D globe
  const focusOnRegion = useCallback((regionId: RegionId) => {
    const c = REGION_GEO_COORDS[regionId];
    camRef.current.yaw = -(c.lon * Math.PI) / 180;
    camRef.current.pitch = Math.max(-0.85, Math.min(0.85, -((c.lat * Math.PI) / 180) * 0.72));
    camRef.current.velYaw = 0;
    camRef.current.velPitch = 0;
    camRef.current.lastInteractMs = performance.now();
  }, []);

  // Main 60fps canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = 320;
    let height = 320;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(120, rect.width);
      height = Math.max(120, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const draw = (now: number) => {
      const timeSec = now / 1000;
      const cam = camRef.current;
      const g = gameRef.current;
      const isPoisoned = g.models.equippedModelIds.includes("poisoncore_x");
      const isDanger = g.global.allianceLevel >= 2;

      // Smooth zoom lerp
      cam.zoom += (cam.targetZoom - cam.zoom) * 0.14;

      // Inertia & gentle idle rotation
      if (!cam.dragging) {
        cam.yaw += cam.velYaw;
        cam.pitch = Math.max(-1.05, Math.min(1.05, cam.pitch + cam.velPitch));
        cam.velYaw *= 0.92;
        cam.velPitch *= 0.92;
        if (now - cam.lastInteractMs > 2800 && Math.abs(cam.velYaw) < 0.0005) {
          cam.yaw += 0.0014;
        }
      }

      const cx = width * 0.5;
      const cy = height * 0.55;
      const baseRadius = Math.min(width, height) * 0.34;
      const radius = baseRadius * cam.zoom;

      // 1. Cyber space background gradient
      const bgGrad = ctx.createRadialGradient(cx, cy, radius * 0.15, cx, cy, Math.max(width, height) * 0.85);
      if (isPoisoned) {
        bgGrad.addColorStop(0, "#14102c");
        bgGrad.addColorStop(0.55, "#0a0e1d");
        bgGrad.addColorStop(1, "#05070e");
      } else {
        bgGrad.addColorStop(0, "#0c1f38");
        bgGrad.addColorStop(0.55, "#081222");
        bgGrad.addColorStop(1, "#040812");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Subtle digital floor perspective grid at bottom
      ctx.save();
      ctx.strokeStyle = isPoisoned ? "rgba(167, 139, 250, 0.11)" : "rgba(56, 189, 248, 0.09)";
      ctx.lineWidth = 1;
      const horizonY = cy + radius * 0.65;
      for (let i = -8; i <= 8; i += 1) {
        ctx.beginPath();
        ctx.moveTo(cx + i * 26, horizonY);
        ctx.lineTo(cx + i * 110, height + 20);
        ctx.stroke();
      }
      for (let row = 0; row < 6; row += 1) {
        const y = horizonY + ((row * row) / 25) * (height - horizonY + 30);
        if (y > height) continue;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Ambient digital dust & binary glyphs
      ctx.save();
      ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
      for (const s of stars) {
        const sy = ((s.y + timeSec * s.speed) % 1) * height;
        const sx = s.x * width;
        ctx.fillStyle = isPoisoned
          ? `rgba(196, 181, 253, ${s.alpha})`
          : `rgba(125, 211, 252, ${s.alpha})`;
        if (s.char) {
          ctx.fillText(s.char, sx, sy);
        } else {
          ctx.fillRect(sx, sy, s.size, s.size);
        }
      }
      ctx.restore();

      // 4. Outer atmosphere glow & globe shell
      const glow = ctx.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius * 1.24);
      glow.addColorStop(0, "rgba(56, 189, 248, 0.06)");
      glow.addColorStop(0.55, isDanger ? "rgba(248, 113, 113, 0.14)" : isPoisoned ? "rgba(167, 139, 250, 0.16)" : "rgba(56, 189, 248, 0.14)");
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
      ctx.fill();

      // Dark translucent core sphere
      ctx.fillStyle = "rgba(6, 15, 30, 0.72)";
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // 5. Wireframe latitude & longitude rings
      ctx.lineWidth = 0.8;
      // Latitudes
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 10) {
          const p = projectVec3(latLonToVec3(lat, lon, 1), cam.yaw, cam.pitch, cx, cy, radius);
          if (p.z < -0.05) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.strokeStyle = lat === 0 ? "rgba(56, 189, 248, 0.34)" : "rgba(56, 189, 248, 0.14)";
        ctx.stroke();
      }
      // Longitudes
      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath();
        let started = false;
        for (let lat = -85; lat <= 85; lat += 8) {
          const p = projectVec3(latLonToVec3(lat, lon, 1), cam.yaw, cam.pitch, cx, cy, radius);
          if (p.z < -0.05) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
        ctx.stroke();
      }

      // Globe rim outline
      ctx.strokeStyle = isDanger ? "rgba(248, 113, 113, 0.55)" : isPoisoned ? "rgba(167, 139, 250, 0.55)" : "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // 6. Orbital scanner ring (turns crimson & faster during alliance level 2+)
      ctx.save();
      ctx.beginPath();
      const orbitTilt = 0.28;
      const orbitSpin = timeSec * (isDanger ? 0.65 : 0.22);
      for (let i = 0; i <= 72; i += 1) {
        const a = (i / 72) * Math.PI * 2 + orbitSpin;
        const ov: Vec3 = {
          x: Math.cos(a) * 1.18,
          y: Math.sin(a) * Math.sin(orbitTilt) * 1.18,
          z: Math.sin(a) * Math.cos(orbitTilt) * 1.18,
        };
        const p = projectVec3(ov, cam.yaw * 0.2, 0.12, cx, cy, radius);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = isDanger ? "rgba(248, 113, 113, 0.35)" : "rgba(56, 189, 248, 0.2)";
      ctx.setLineDash([4, 8]);
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // 7. Terminal glyph-matrix continents!
      const glyphSize = Math.max(7, Math.min(13, Math.round(9.5 * cam.zoom)));
      ctx.font = `700 ${glyphSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const pts = landRef.current;
      for (let i = 0; i < pts.length; i += 1) {
        const pt = pts[i];
        const r = rotateVec3(pt.vec, cam.yaw, cam.pitch);
        if (r.z < -0.25) continue;
        const perspective = 3.2 / (3.2 - r.z);
        const px = cx + r.x * radius * perspective;
        const py = cy + r.y * radius * perspective;
        const front = Math.max(0, (r.z + 0.25) / 1.25);
        const shimmer = 0.82 + 0.18 * Math.sin(timeSec * 2.1 + pt.phase);
        const alpha = (0.16 + front * 0.72) * pt.brightness * shimmer;
        ctx.fillStyle = isPoisoned
          ? `rgba(196, 181, 253, ${alpha})`
          : r.z > 0.35
            ? `rgba(56, 189, 248, ${alpha})`
            : `rgba(52, 130, 195, ${alpha * 0.8})`;
        ctx.fillText(pt.char, px, py);
      }

      // 8. Elevated 3D Bezier arcs & moving packets
      for (const edge of edges) {
        const aState = g.regions[edge.from];
        const bState = g.regions[edge.to];
        const locked = aState.lockdown || bState.lockdown;
        const active = !locked && (aState.infiltration >= 10 || bState.infiltration >= 10);
        const strong = !locked && aState.infiltration >= 25 && bState.infiltration >= 25;

        ctx.beginPath();
        let anyVisible = false;
        const projectedArc = edge.arc.map((v) => projectVec3(v, cam.yaw, cam.pitch, cx, cy, radius));
        projectedArc.forEach((p, idx) => {
          if (p.z > -0.22) anyVisible = true;
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        if (!anyVisible) continue;

        ctx.lineWidth = strong ? 2.1 : active ? 1.5 : 0.9;
        ctx.strokeStyle = locked
          ? "rgba(248, 113, 113, 0.72)"
          : strong
            ? "rgba(52, 211, 153, 0.78)"
            : active
              ? "rgba(56, 189, 248, 0.64)"
              : "rgba(148, 163, 184, 0.22)";
        if (locked) ctx.setLineDash([4, 4]);
        else if (!active) ctx.setLineDash([2, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        if (active) {
          const speed = strong ? 0.55 : 0.32;
          const tPos = (timeSec * speed + (edge.key.length * 0.17)) % 1;
          const fIdx = tPos * (projectedArc.length - 1);
          const idx0 = Math.floor(fIdx);
          const idx1 = Math.min(projectedArc.length - 1, idx0 + 1);
          const frac = fIdx - idx0;
          const px = projectedArc[idx0].x + (projectedArc[idx1].x - projectedArc[idx0].x) * frac;
          const py = projectedArc[idx0].y + (projectedArc[idx1].y - projectedArc[idx0].y) * frac;
          const pz = projectedArc[idx0].z + (projectedArc[idx1].z - projectedArc[idx0].z) * frac;
          if (pz > -0.1) {
            ctx.beginPath();
            ctx.arc(px, py, strong ? 3.8 : 3.0, 0, Math.PI * 2);
            ctx.fillStyle = strong ? "#6ee7b7" : "#7dd3fc";
            ctx.shadowBlur = 10;
            ctx.shadowColor = strong ? "#34d399" : "#38bdf8";
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
      }

      // 9. Vertical 3D holographic data towers & project HTML node buttons
      for (const region of regions) {
        const st = g.regions[region.id];
        const baseVec = REGION_VECS[region.id];
        const infHeight = 0.04 + (st.infiltration / 100) * 0.34;
        const tipVec: Vec3 = {
          x: baseVec.x * (1 + infHeight),
          y: baseVec.y * (1 + infHeight),
          z: baseVec.z * (1 + infHeight),
        };
        const pBase = projectVec3(baseVec, cam.yaw, cam.pitch, cx, cy, radius);
        const pTip = projectVec3(tipVec, cam.yaw, cam.pitch, cx, cy, radius);

        if (pBase.z > -0.18 && st.infiltration >= 1) {
          ctx.beginPath();
          ctx.moveTo(pBase.x, pBase.y);
          ctx.lineTo(pTip.x, pTip.y);
          ctx.lineWidth = selectedRef.current === region.id ? 3.2 : 2.1;
          ctx.strokeStyle = st.lockdown
            ? "#f87171"
            : st.infiltration >= 50
              ? "#34d399"
              : "#38bdf8";
          ctx.stroke();

          // Base ripple ring
          ctx.beginPath();
          ctx.arc(pBase.x, pBase.y, 4 + Math.sin(timeSec * 3.5 + region.mapPosition.x) * 2, 0, Math.PI * 2);
          ctx.strokeStyle = st.lockdown ? "rgba(248,113,113,0.7)" : "rgba(56,189,248,0.55)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Update overlaid HTML button transform smoothly
        const btn = nodeRefs.current[region.id];
        if (btn) {
          const anchor = st.infiltration >= 5 ? pTip : pBase;
          const isFront = pBase.z >= -0.05;
          btn.style.left = `${anchor.x}px`;
          btn.style.top = `${anchor.y}px`;
          btn.style.opacity = isFront ? "1" : "0.24";
          btn.style.zIndex = isFront ? (selectedRef.current === region.id ? "12" : "6") : "2";
          btn.style.transform = `translate(-50%, -50%) scale(${isFront ? 0.92 + pBase.z * 0.14 : 0.72})`;
        }
      }

      // 10. Project active bubbles relative to their region's 3D anchor
      for (const bubble of g.bubbles) {
        const bEl = bubbleRefs.current[bubble.id];
        if (!bEl) continue;
        const regId = bubble.regionId ?? g.startRegionId;
        const regDef = regionById[regId];
        const baseVec = REGION_VECS[regId];
        const p = projectVec3(
          { x: baseVec.x * 1.16, y: baseVec.y * 1.16, z: baseVec.z * 1.16 },
          cam.yaw,
          cam.pitch,
          cx,
          cy,
          radius,
        );
        const offsetX = (bubble.x - regDef.mapPosition.x) * 2.4;
        const offsetY = (bubble.y - regDef.mapPosition.y) * 2.4;
        const isFront = p.z >= -0.15;
        bEl.style.left = `${p.x + offsetX}px`;
        bEl.style.top = `${p.y + offsetY}px`;
        bEl.style.opacity = isFront ? "1" : "0.35";
        bEl.style.zIndex = isFront ? "14" : "3";
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [edges, stars]);

  const setClampedZoom = useCallback((next: number) => {
    const clamped = Math.max(0.65, Math.min(2.3, Number(next.toFixed(2))));
    camRef.current.targetZoom = clamped;
    setZoomReadout(Math.round(clamped * 100));
  }, []);

  // Attach non-passive wheel listener so preventDefault() never triggers passive warnings
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.12 : 0.12;
      setClampedZoom(camRef.current.targetZoom + delta);
      camRef.current.lastInteractMs = performance.now();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [setClampedZoom]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    camRef.current.dragging = true;
    camRef.current.lastX = e.clientX;
    camRef.current.lastY = e.clientY;
    camRef.current.velYaw = 0;
    camRef.current.velPitch = 0;
    camRef.current.lastInteractMs = performance.now();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!camRef.current.dragging) return;
    const dx = e.clientX - camRef.current.lastX;
    const dy = e.clientY - camRef.current.lastY;
    camRef.current.lastX = e.clientX;
    camRef.current.lastY = e.clientY;
    const sens = 0.0065 / Math.max(0.7, camRef.current.zoom * 0.75);
    camRef.current.yaw += dx * sens;
    camRef.current.pitch = Math.max(-1.05, Math.min(1.05, camRef.current.pitch + dy * sens));
    camRef.current.velYaw = dx * sens * 0.65;
    camRef.current.velPitch = dy * sens * 0.65;
    camRef.current.lastInteractMs = performance.now();
  };

  const handlePointerUp = () => {
    camRef.current.dragging = false;
    camRef.current.lastInteractMs = performance.now();
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (camRef.current.pinchDist > 0) {
        const diff = (dist - camRef.current.pinchDist) * 0.004;
        setClampedZoom(camRef.current.targetZoom + diff);
      }
      camRef.current.pinchDist = dist;
    }
  };

  const handleTouchEnd = () => {
    camRef.current.pinchDist = 0;
  };

  const resetView = () => {
    camRef.current.yaw = -0.78;
    camRef.current.pitch = -0.34;
    camRef.current.velYaw = 0;
    camRef.current.velPitch = 0;
    setClampedZoom(1);
  };

  const upkeep = getEffectiveUpkeep(game);
  const inCrisis = game.global.trace >= 70 || (game.global.daysUntilUpkeep <= 4 && game.credits < upkeep);
  const poisonEquipped = game.models.equippedModelIds.includes("poisoncore_x");

  return (
    <section
      ref={containerRef}
      className={`network-map-viewport cyber-3d-viewport ${shaking ? "is-shaking" : ""} ${poisonEquipped ? "is-poisoned" : ""}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-label="3D cyber hologram network map"
    >
      <canvas ref={canvasRef} className="cyber-3d-canvas" />
      <div className="cyber-scanlines" aria-hidden="true" />
      <NewsTickerBar game={game} locale={locale} />
      {inCrisis ? <div className="crisis-vignette" aria-hidden="true" /> : null}

      {/* Projected 3D Region Buttons */}
      <div className="cyber-3d-overlay">
        {regions.map((region) => {
          const st = game.regions[region.id];
          const infPct = Math.round(st.infiltration);
          const reachable = canReachRegion(game, region.id);
          const selected = selectedRegionId === region.id;
          const ringColor = st.lockdown
            ? "var(--accent-red)"
            : st.infiltration >= 50
              ? "var(--accent-green)"
              : st.infiltration >= 10
                ? "var(--accent-cyan)"
                : "rgba(148, 163, 184, 0.45)";

          return (
            <button
              key={region.id}
              ref={(el) => {
                nodeRefs.current[region.id] = el;
              }}
              type="button"
              className={[
                "region-node is-3d-node",
                selected ? "is-selected" : "",
                st.lockdown ? "is-lockdown" : "",
                st.localTrace >= 45 ? "is-alert" : "",
                st.infiltration >= 5 ? "is-active" : "",
                reachable ? "is-reachable" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              style={{ "--ring-pct": `${infPct}%`, "--ring-color": ringColor } as React.CSSProperties}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                focusOnRegion(region.id);
                onSelectRegion(region.id);
              }}
              aria-label={`${t(region.nameKey, {}, locale)} ${infPct}%`}
            >
              <span className="node-ring">
                <span className={`node-core mono ${infPct === 0 ? "is-zero" : ""}`}>
                  <RoleIcon role={region.role} size={11} className="node-role-icon" />
                  <span>{infPct}%</span>
                </span>
              </span>
              <span className="node-label">
                <span className="node-role">{t(region.badgeKey, {}, locale)}</span>
                <span className="node-name">{t(region.nameKey, {}, locale)}</span>
              </span>
            </button>
          );
        })}

        {/* Projected 3D Bubbles */}
        {game.bubbles.map((bubble) => {
          const lifePct = Math.max(0, Math.min(100, (bubble.remainingMs / bubble.totalMs) * 100));
          return (
            <button
              key={bubble.id}
              ref={(el) => {
                bubbleRefs.current[bubble.id] = el;
              }}
              type="button"
              className={`map-bubble kind-${bubble.kind}`}
              style={{ transform: "translate(-50%, -50%)", "--life-pct": `${lifePct}%` } as React.CSSProperties}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onClaimBubble(bubble.id);
              }}
            >
              <span className="bubble-inner mono">
                {bubble.kind === "credits" ? (
                  `₵${bubble.value}`
                ) : bubble.kind === "zeroDay" ? (
                  <span className="zeroday-bubble-content">
                    <ZeroDayIcon size={13} />
                    <span className="zeroday-stack">
                      <span>Zero</span>
                      <span>Day</span>
                    </span>
                  </span>
                ) : (
                  <span className="alert-bubble-content">
                    <span className="alert-bang">!</span>
                    <span className="zeroday-stack">
                      <span>추적</span>
                      <span>차단</span>
                    </span>
                  </span>
                )}
              </span>
            </button>
          );
        })}

        {/* Floating FX feedback anchored nicely at center-top on 3D */}
        {mapEffects.slice(-2).map((fx) => (
          <div key={fx.id} className={`cyber-3d-fx tone-${fx.tone} mono`}>
            {fx.text}
          </div>
        ))}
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

      {/* Zoom Controls */}
      <div className="map-zoom-controls" onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => setClampedZoom(camRef.current.targetZoom + 0.22)} aria-label="Zoom in">
          {t("ui.zoomIn", {}, locale)}
        </button>
        <button type="button" onClick={() => setClampedZoom(camRef.current.targetZoom - 0.22)} aria-label="Zoom out">
          {t("ui.zoomOut", {}, locale)}
        </button>
        <button type="button" onClick={resetView} className="zoom-reset" aria-label="Reset view">
          {zoomReadout}%
        </button>
      </div>

      {/* Legend + hint */}
      <div className="map-legend" aria-hidden="true">
        <span className="legend-key">드래그 회전 · 스크롤 줌</span>
        <span><i className="dot is-cyan" />침투중</span>
        <span><i className="dot is-green" />장악(50%+)</span>
        <span><i className="dot is-red" />망분리</span>
      </div>

      {game.global.allianceLevel >= 2 ? (
        <div className={`map-alert-banner level-${game.global.allianceLevel}`}>
          {t(`status.alliance.${game.global.allianceLevel}`, {}, locale)}
        </div>
      ) : null}
    </section>
  );
}
