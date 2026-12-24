interface ZeroDayIconProps {
  size?: number;
  className?: string;
}

/** Breached shield icon representing a Zero-Day vulnerability resource. */
export function ZeroDayIcon({ size = 13, className = "" }: ZeroDayIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={`zeroday-icon ${className}`.trim()}
      aria-hidden="true"
    >
      <path
        d="M12 2.5L4.5 5.5V11.2C4.5 16.2 7.7 20.6 12 22C16.3 20.6 19.5 16.2 19.5 11.2V5.5L12 2.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="rgba(34, 211, 238, 0.16)"
      />
      <path
        d="M13 6.5L9.5 12.2H12.7L10.8 17.5L14.8 11.2H11.8L13 6.5Z"
        fill="currentColor"
      />
    </svg>
  );
}
