import type { HardwareKey, ModelCategory, OperationId, RegionRole } from "../../engine/types";

interface IconProps {
  size?: number;
  className?: string;
}

export function RoleIcon({ role, size = 14, className = "" }: IconProps & { role: RegionRole }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: `game-icon ${className}`.trim(),
    "aria-hidden": true as const,
  };

  switch (role) {
    case "finance":
      // Vault / coin
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M14.5 9.2c-.6-.7-1.5-1.1-2.5-1.1-1.7 0-2.8.8-2.8 1.9 0 2.5 5.6 1.2 5.6 3.9 0 1.2-1.2 2-2.9 2-1.1 0-2.1-.4-2.7-1.1" />
          <line x1="12" y1="6.4" x2="12" y2="17.6" />
        </svg>
      );
    case "cloud_hub":
      // Cloud server
      return (
        <svg {...props}>
          <path d="M6.5 18h11a4 4 0 0 0 .7-7.9A5.5 5.5 0 0 0 7.6 8.4 3.8 3.8 0 0 0 6.5 18Z" />
        </svg>
      );
    case "media":
      // Megaphone / broadcast
      return (
        <svg {...props}>
          <path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1Z" />
          <path d="M17 8.5a5 5 0 0 1 0 7" />
        </svg>
      );
    case "hardware":
      // CPU chip
      return (
        <svg {...props}>
          <rect x="7" y="7" width="10" height="10" rx="2" />
          <path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4" />
        </svg>
      );
    case "fortress":
      // Shield wall
      return (
        <svg {...props}>
          <path d="M12 3L5 6v6c0 4.5 3 8 7 9 4-1 7-4.5 7-9V6l-7-3Z" />
          <path d="M12 8v8" />
        </svg>
      );
    case "shadow":
      // Ghost / mask
      return (
        <svg {...props}>
          <path d="M12 3a7 7 0 0 0-7 7v9l2.5-2 2.5 2 2-2 2 2 2.5-2 2.5 2v-9a7 7 0 0 0-7-7Z" />
          <circle cx="9.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "growth":
      // Network bars / crowd
      return (
        <svg {...props}>
          <circle cx="9" cy="9" r="3" />
          <circle cx="16.5" cy="10" r="2.2" />
          <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
          <path d="M15 14.5a4 4 0 0 1 5.5 3.7" />
        </svg>
      );
    case "spread":
    default:
      // Signal antenna
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="2" fill="currentColor" />
          <path d="M8.5 15.5a5 5 0 0 1 0-7" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M5.5 18.5a9.2 9.2 0 0 1 0-13" />
          <path d="M18.5 5.5a9.2 9.2 0 0 1 0 13" />
        </svg>
      );
  }
}

export function ModelCategoryIcon({ category, size = 16 }: IconProps & { category: ModelCategory }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (category) {
    case "stealth":
      return (
        <svg {...props}>
          <path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z" />
          <line x1="4" y1="4" x2="20" y2="20" />
        </svg>
      );
    case "spread":
      return (
        <svg {...props}>
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="6" r="2.5" />
          <circle cx="18" cy="18" r="2.5" />
          <line x1="8.3" y1="10.8" x2="15.7" y2="7.2" />
          <line x1="8.3" y1="13.2" x2="15.7" y2="16.8" />
        </svg>
      );
    case "recon":
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="6.5" />
          <line x1="16" y1="16" x2="20.5" y2="20.5" />
          <circle cx="11" cy="11" r="2" fill="currentColor" stroke="none" />
        </svg>
      );
    case "heist":
      return (
        <svg {...props}>
          <rect x="3.5" y="6.5" width="17" height="12" rx="2.5" />
          <circle cx="12" cy="12.5" r="2.5" />
        </svg>
      );
    case "propaganda":
      return (
        <svg {...props}>
          <path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1Z" />
          <path d="M17.5 8a5.5 5.5 0 0 1 0 8" />
        </svg>
      );
    case "evasion":
      return (
        <svg {...props}>
          <path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3Z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    case "forbidden":
    default:
      return (
        <svg {...props}>
          <polygon points="12 3 21 19 3 19 12 3" />
          <line x1="12" y1="9.5" x2="12" y2="13.5" />
          <circle cx="12" cy="16.3" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

export function HardwareIcon({ type, size = 16 }: IconProps & { type: HardwareKey }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (type) {
    case "vram":
      return (
        <svg {...props}>
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5" />
        </svg>
      );
    case "proxy":
      return (
        <svg {...props}>
          <circle cx="6" cy="18" r="2.5" />
          <circle cx="12" cy="6" r="2.5" />
          <circle cx="18" cy="18" r="2.5" />
          <path d="M7.2 15.8L10.8 8.2M13.2 8.2l3.6 7.6" />
        </svg>
      );
    case "bandwidth":
      return (
        <svg {...props}>
          <polyline points="4 16 9 11 13 14 20 7" />
          <polyline points="15 7 20 7 20 12" />
        </svg>
      );
    case "cooling":
    default:
      return (
        <svg {...props}>
          <path d="M12 2.5v19M2.5 12h19M5.5 5.5l13 13M18.5 5.5l-13 13" />
          <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

export function OperationIcon({ op, size = 14 }: IconProps & { op: OperationId }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (op) {
    case "breach":
      return (
        <svg {...props}>
          <path d="M5 12h14" />
          <polyline points="13 6 19 12 13 18" />
        </svg>
      );
    case "heist":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M14.2 9.5c-.5-.6-1.3-1-2.2-1-1.5 0-2.5.7-2.5 1.7 0 2.2 5 1 5 3.4 0 1-1 1.8-2.6 1.8-1 0-1.9-.3-2.4-1" />
        </svg>
      );
    case "false_flag":
      return (
        <svg {...props}>
          <path d="M5 4v16" />
          <path d="M5 5h12l-2.5 4.5L17 14H5" />
        </svg>
      );
    case "dump":
    default:
      return (
        <svg {...props}>
          <path d="M4 11v2a1 1 0 0 0 1 1h2.5l5.5 4V6L7.5 10H5a1 1 0 0 0-1 1Z" />
          <path d="M16.5 8.5a5 5 0 0 1 0 7" />
        </svg>
      );
  }
}

export function LockBadgeIcon({ size = 12 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="11" width="14" height="10" rx="2" fill="rgba(239, 68, 68, 0.3)" />
      <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
    </svg>
  );
}
