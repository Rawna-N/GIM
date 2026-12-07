import { Outlet, useLocation } from 'react-router-dom';
import { Compass, Gauge, Home, Ticket, UserRound } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import BottomNav from '../../components/BottomNav.jsx';

const TAB_PATHS = ['/player', '/player/discover', '/player/bookings', '/player/skills', '/player/profile', '/player/notifications'];

export default function PlayerLayout() {
  const { t } = useApp();
  const { pathname } = useLocation();
  const showNav = TAB_PATHS.includes(pathname.replace(/\/$/, ''));
  const items = [
    { to: '/player', icon: Home, label: t('nav.home'), end: true },
    { to: '/player/discover', icon: Compass, label: t('nav.discover') },
    { to: '/player/bookings', icon: Ticket, label: t('nav.bookings') },
    { to: '/player/skills', icon: Gauge, label: t('nav.skills') },
    { to: '/player/profile', icon: UserRound, label: t('nav.profile') },
  ];
  return (
    <>
      <main className="app-main" key="player-main">
        <Outlet />
      </main>
      {showNav && <BottomNav items={items} />}
    </>
  );
}
