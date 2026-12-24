import type { CSSProperties } from "react";
import type { ActiveBubble } from "../../engine/types";
import { ZeroDayIcon } from "../common/ZeroDayIcon";

interface BubbleLayerProps {
  bubbles: ActiveBubble[];
  zoom: number;
  onClaim: (bubbleId: string) => void;
}

export function BubbleLayer({ bubbles, zoom, onClaim }: BubbleLayerProps) {
  const invScale = Math.max(0.55, Math.min(1.15, 1 / zoom));

  return (
    <div className="bubble-layer" aria-label="Resource bubbles">
      {bubbles.map((bubble) => {
        const lifePct = Math.max(0, Math.min(100, (bubble.remainingMs / bubble.totalMs) * 100));
        const style = {
          left: `${bubble.x}%`,
          top: `${bubble.y}%`,
          transform: `translate(-50%, -50%) scale(${invScale})`,
          "--life-pct": `${lifePct}%`,
        } as CSSProperties;

        return (
          <button
            key={bubble.id}
            type="button"
            className={`map-bubble kind-${bubble.kind}`}
            style={style}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onClaim(bubble.id);
            }}
            aria-label={bubble.kind === "credits" ? `Credits ${bubble.value}` : bubble.kind === "zeroDay" ? "Zero Day" : "Alert"}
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
    </div>
  );
}
