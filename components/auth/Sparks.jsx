// components/auth/Sparks.jsx — three short yellow strokes, as on the cart picture.
export default function Sparks({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className={className}>
      <g className="stroke-signal" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M9 30 L5 6" />
        <path d="M20 34 L34 14" />
        <path d="M26 44 L44 39" />
      </g>
    </svg>
  );
}
