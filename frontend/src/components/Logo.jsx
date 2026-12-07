export default function PromptShieldLogo({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="PROMPTSHIELD Logo"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="psShieldGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="55%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id="psInnerGrad" x1="20" y1="16" x2="44" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#6366F1" stopOpacity="0.12" />
        </linearGradient>
      </defs>

      {/* Outer Shield */}
      <path
        d="M32 4L54 12.5V29.5C54 43.8 44.5 55.4 32 60C19.5 55.4 10 43.8 10 29.5V12.5L32 4Z"
        fill="#0B1224"
        stroke="url(#psShieldGrad)"
        strokeWidth="2.8"
      />
      {/* Inner Facet */}
      <path
        d="M32 10L48 16.2V29.2C48 40.2 41 49 32 53C23 49 16 40.2 16 29.2V16.2L32 10Z"
        fill="url(#psInnerGrad)"
        stroke="#38BDF8"
        strokeOpacity="0.35"
        strokeWidth="1.2"
      />
      {/* Prompt Brackets & Firewall Core */}
      <path
        d="M25 25L20.5 31L25 37"
        stroke="#22D3EE"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M39 25L43.5 31L39 37"
        stroke="#818CF8"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="31" r="4.2" fill="#22D3EE" />
      <path
        d="M32 21V24.5M32 37.5V41"
        stroke="#38BDF8"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
