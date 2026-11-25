// components/ui/Button.jsx
import Link from 'next/link';
import Spinner from './Spinner';

const VARIANTS = {
  primary: 'btn-primary',
  signal: 'btn-signal',
  outline: 'btn-outline',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
  onDark: 'btn-on-dark',
};
const SIZES = { sm: 'btn-sm', md: '', lg: 'btn-lg' };

/**
 * Single button primitive. Renders a Next <Link> when `href` is given,
 * otherwise a <button>. `loading` keeps the label width stable and shows a
 * spinner, announcing the busy state to assistive tech.
 */
export default function Button({
  href,
  variant = 'primary',
  size = 'md',
  block = false,
  icon = false,
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  const cls = ['btn', VARIANTS[variant] || VARIANTS.primary, SIZES[size], block && 'btn-block', icon && 'btn-icon', className]
    .filter(Boolean)
    .join(' ');

  if (href) {
    return (
      <Link href={href} className={cls} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <Spinner size={size === 'sm' ? 14 : 16} /> : null}
      {children}
    </button>
  );
}
