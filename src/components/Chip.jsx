export default function Chip({ active = false, icon, children, className = '', ...rest }) {
  return (
    <button type="button" className={`chip ${active ? 'active' : ''} ${className}`} aria-pressed={active} {...rest}>
      {icon}
      <span>{children}</span>
    </button>
  );
}
