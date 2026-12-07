import { NavLink } from 'react-router-dom';

export default function BottomNav({ items }) {
  return (
    <nav className="bottom-nav" aria-label="Main">
      {items.map(({ to, icon: Icon, label, end, badge, create }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-item ${create ? 'create' : ''} ${isActive ? 'active' : ''}`}>
          <span className="nav-icon"><Icon size={create ? 24 : 21} strokeWidth={2} aria-hidden="true" /></span>
          <span>{label}</span>
          {badge ? <span className="badge-dot" aria-hidden="true" /> : null}
        </NavLink>
      ))}
    </nav>
  );
}
