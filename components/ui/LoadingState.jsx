// components/ui/LoadingState.jsx

export function DotsLoader({ size = 'lg', className = '', color = 'bg-[#FFD400]' }) {
  const dotSize = size === 'sm' ? 'h-1.5 w-1.5' : size === 'md' ? 'h-2 w-2' : 'h-2.5 w-2.5';
  const gapClass = size === 'sm' ? 'gap-1' : 'gap-1.5';

  return (
    <div className={`inline-flex items-center ${gapClass} ${className}`}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`inline-block ${dotSize} rounded-full ${color} animate-bounce`}
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}

export default function LoadingState({
  text = 'Loading…',
  className = '',
  fullScreen = false,
  size = 'lg',
}) {
  const content = (
    <div className={`flex flex-col items-center justify-center ${fullScreen ? '' : className || 'py-20'}`}>
      <div className="mb-4">
        <DotsLoader size={size} />
      </div>
      {text && (
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-black/50">
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white">
        {content}
      </div>
    );
  }

  return content;
}
