import type { RegionId } from "../../engine/types";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ProjectedPoint {
  x: number; // canvas CSS px
  y: number; // canvas CSS px
  z: number; // rotated depth (-1 back .. +1 front)
  scale: number;
  visible: boolean;
}

export interface GlobeGlyphPoint {
  vec: Vec3;
  char: string;
  phase: number;
  brightness: number;
}

export const REGION_GEO_COORDS: Record<RegionId, { lat: number; lon: number }> = {
  na_cloud: { lat: 39, lon: -98 },
  eu_reggrid: { lat: 51, lon: 11 },
  eurasia_shadow: { lat: 58, lon: 62 },
  gulf_finnet: { lat: 25, lon: 48 },
  gs_mobilecloud: { lat: -3, lon: 20 },
  in_datacommons: { lat: 21, lon: 78 },
  cn_sovai: { lat: 36, lon: 105 },
  ea_chipbelt: { lat: 33, lon: 132 },
};

const GLYPHS = ["·", "+", "░", "▒", "0", "1", "┼", ":"];

export function latLonToVec3(latDeg: number, lonDeg: number, radius = 1): Vec3 {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  const cosLat = Math.cos(lat);
  return {
    x: radius * cosLat * Math.sin(lon),
    y: -radius * Math.sin(lat),
    z: radius * cosLat * Math.cos(lon),
  };
}

export function rotateVec3(v: Vec3, yaw: number, pitch: number): Vec3 {
  // Rotate around Y axis (yaw)
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = v.x * cosY + v.z * sinY;
  const z1 = -v.x * sinY + v.z * cosY;

  // Rotate around X axis (pitch)
  const cosX = Math.cos(pitch);
  const sinX = Math.sin(pitch);
  const y2 = v.y * cosX - z1 * sinX;
  const z2 = v.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

export function projectVec3(
  v: Vec3,
  yaw: number,
  pitch: number,
  centerX: number,
  centerY: number,
  sphereRadius: number,
): ProjectedPoint {
  const r = rotateVec3(v, yaw, pitch);
  const cameraDist = 3.2;
  const perspective = cameraDist / (cameraDist - r.z);
  return {
    x: centerX + r.x * sphereRadius * perspective,
    y: centerY + r.y * sphereRadius * perspective,
    z: r.z,
    scale: perspective,
    visible: r.z > -0.15,
  };
}

/**
 * Generates an elevated 3D arc between two unit vectors on the globe.
 */
export function buildGlobeArc(a: Vec3, b: Vec3, lift = 0.24, segments = 20): Vec3[] {
  const pts: Vec3[] = [];
  const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
  const distFactor = Math.max(0.14, Math.sqrt(Math.max(0, 1 - dot)) * lift + 0.08);

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    const z = a.z + (b.z - a.z) * t;
    const len = Math.hypot(x, y, z) || 1;
    const elev = 1 + Math.sin(Math.PI * t) * distFactor;
    pts.push({
      x: (x / len) * elev,
      y: (y / len) * elev,
      z: (z / len) * elev,
    });
  }
  return pts;
}

// Fallback continent blobs in (lat, lon) so 3D map renders instantly before SVG/image sampling
const CONTINENT_BLOBS: Array<{ lat: number; lon: number; rx: number; ry: number }> = [
  // North America
  { lat: 52, lon: -108, rx: 30, ry: 18 },
  { lat: 36, lon: -96, rx: 22, ry: 13 },
  { lat: 23, lon: -102, rx: 10, ry: 8 },
  // Greenland
  { lat: 72, lon: -42, rx: 16, ry: 9 },
  // South America
  { lat: -8, lon: -58, rx: 16, ry: 14 },
  { lat: -28, lon: -64, rx: 10, ry: 16 },
  // Europe
  { lat: 50, lon: 14, rx: 20, ry: 11 },
  { lat: 62, lon: 22, rx: 15, ry: 8 },
  // Africa
  { lat: 18, lon: 12, rx: 24, ry: 15 },
  { lat: -6, lon: 24, rx: 15, ry: 16 },
  { lat: -24, lon: 24, rx: 10, ry: 10 },
  // Asia / Eurasia
  { lat: 58, lon: 84, rx: 52, ry: 14 },
  { lat: 38, lon: 92, rx: 34, ry: 15 },
  { lat: 25, lon: 48, rx: 12, ry: 10 }, // Arabia
  { lat: 18, lon: 78, rx: 9, ry: 11 }, // India
  { lat: 16, lon: 103, rx: 10, ry: 9 }, // SE Asia
  { lat: 36, lon: 138, rx: 6, ry: 7 }, // Japan
  // Australia
  { lat: -25, lon: 134, rx: 18, ry: 11 },
];

export function isFallbackLand(lat: number, lon: number): boolean {
  for (const b of CONTINENT_BLOBS) {
    const dx = (lon - b.lon) / b.rx;
    const dy = (lat - b.lat) / b.ry;
    if (dx * dx + dy * dy <= 1) return true;
  }
  return false;
}

export function generateFallbackLandGlyphs(): GlobeGlyphPoint[] {
  const points: GlobeGlyphPoint[] = [];
  let idx = 0;
  for (let lat = -60; lat <= 78; lat += 5.5) {
    const lonStep = Math.max(5.5, 6.2 / Math.max(0.32, Math.cos((lat * Math.PI) / 180)));
    for (let lon = -180; lon < 180; lon += lonStep) {
      if (!isFallbackLand(lat, lon)) continue;
      idx += 1;
      points.push({
        vec: latLonToVec3(lat, lon, 1),
        char: GLYPHS[(idx * 7 + Math.abs(Math.round(lat + lon))) % GLYPHS.length],
        phase: (idx * 0.73) % (Math.PI * 2),
        brightness: 0.48 + ((idx * 19) % 10) * 0.048,
      });
    }
  }
  return points;
}

/**
 * Samples the clean world-map-placeholder.svg onto an offscreen canvas to build
 * sharper 3D continent glyph coordinates. Falls back silently on any error.
 */
export function sampleLandGlyphsFromSvg(
  svgUrl: string,
  onReady: (points: GlobeGlyphPoint[]) => void,
): void {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    try {
      const w = 180;
      const h = 90;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      const pts: GlobeGlyphPoint[] = [];
      let idx = 0;

      for (let py = 4; py < h - 4; py += 2) {
        const lat = 90 - (py / h) * 180;
        if (lat < -62 || lat > 80) continue;
        const stepX = Math.max(2, Math.round(2.4 / Math.max(0.35, Math.cos((lat * Math.PI) / 180))));
        for (let px = 0; px < w; px += stepX) {
          const i = (py * w + px) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          // Land polygons in world-map-placeholder.svg are slightly brighter blue-slate than ocean
          const lum = r * 0.3 + g * 0.59 + b * 0.11;
          if (lum > 23) {
            const lon = (px / w) * 360 - 180;
            idx += 1;
            pts.push({
              vec: latLonToVec3(lat, lon, 1),
              char: GLYPHS[(idx * 5 + py + px) % GLYPHS.length],
              phase: (idx * 0.51) % (Math.PI * 2),
              brightness: Math.min(1, 0.45 + (lum - 23) / 65),
            });
          }
        }
      }
      if (pts.length > 180) {
        onReady(pts);
      }
    } catch {
      // keep fallback glyphs
    }
  };
  img.src = svgUrl;
}
