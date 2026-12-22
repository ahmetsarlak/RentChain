export default function Logo({ collapsed = false }) {
  return (
    <div className="brand-logo">
      <svg
        width="34"
        height="34"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M32 5L56 19V45L32 59L8 45V19Z"
          stroke="var(--accent)"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M20 43V22H33C47 22 47 36 33 36H20M33 36L44 46"
          stroke="var(--text-primary)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {!collapsed && (
        <span className="brand-wordmark">
          RentChain<span>.</span>
        </span>
      )}
    </div>
  );
}