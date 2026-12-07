import { Loader2 } from 'lucide-react';

export default function Button({
  variant = 'primary', size = 'md', full = false, icon: Icon, iconEnd: IconEnd, loading = false,
  className = '', children, disabled, ...rest
}) {
  return (
    <button
      className={`btn btn-${variant} btn-${size} ${full ? 'btn-full' : ''} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Loader2 size={18} className="spin" aria-hidden="true" /> : Icon && <Icon size={18} aria-hidden="true" />}
      {children && <span>{children}</span>}
      {IconEnd && !loading && <IconEnd size={18} aria-hidden="true" className="flip-rtl" />}
    </button>
  );
}
