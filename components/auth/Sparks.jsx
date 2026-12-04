// components/auth/Sparks.jsx — three short yellow strokes that burst out of a corner, and a yellow
// edge around that corner, as on the Google button in the design. Place it so its anchor point
// (36, 24 in its own box) sits on the corner: e.g. `absolute -right-4 -top-6` on a 52×40 box.
export default function Sparks({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 52 40" width="52" height="40" className={className}>
      <g className="stroke-signal" strokeLinecap="round" fill="none">
        <path d="M2 24 H24 Q36 24 36 36 V38" strokeWidth="1.5" strokeOpacity="0.85" />
        <path d="M19 2.5 L17 18" strokeWidth="4.5" />
        <path d="M36.5 9.5 L27 24.5" strokeWidth="4.5" />
        <path d="M44.75 26 L33 32" strokeWidth="4.5" />
      </g>
    </svg>
  );
}
