export default function Loader({ size = 20, className = '' }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-2 border-[#272930]/20 border-t-[#FFD400] ${className}`}
      style={{ width: size, height: size }}
    />
  );
}