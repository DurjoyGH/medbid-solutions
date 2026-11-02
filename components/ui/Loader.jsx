import { DotsLoader } from './LoadingState';

export default function Loader({ size = 20, className = '' }) {
  const dotSize = size < 18 ? 'sm' : size < 28 ? 'md' : 'lg';
  return (
    <span role="status" aria-label="Loading" className="inline-flex items-center">
      <DotsLoader size={dotSize} className={className} />
    </span>
  );
}