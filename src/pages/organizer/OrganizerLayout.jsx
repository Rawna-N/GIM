import { Outlet, useLocation } from 'react-router-dom';
import { CalendarRange, Inbox, LayoutDashboard, Plus, UserRound } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { DEMO_ORGANIZER_ID } from '../../data/sports.js';
import BottomNav from '../../components/BottomNav.jsx';

const TAB_PATHS = ['/organizer', '/organizer/events', '/organizer/create', '/organizer/requests', '/organizer/profile', '/organizer/notifications'];

export default function OrganizerLayout() {
  const { t, data } = useApp();
  const { pathname } = useLocation();
  const showNav = TAB_PATHS.includes(pathname.replace(/\/$/, ''));
  const myEventIds = new Set(data.events.filter((e) => e.organizerId === DEMO_ORGANIZER_ID).map((e) => e.id));
  const pending = data.bookings.some((b) => myEventIds.has(b.eventId) && b.status === 'pending');
  const items = [
    { to: '/organizer', icon: LayoutDashboard, label: t('nav.dashboard'), end: true },
    { to: '/organizer/events', icon: CalendarRange, label: t('nav.events') },
    { to: '/organizer/create', icon: Plus, label: t('nav.create'), create: true },
    { to: '/organizer/requests', icon: Inbox, label: t('nav.requests'), badge: pending },
    { to: '/organizer/profile', icon: UserRound, label: t('nav.profile') },
  ];
  return (
    <>
      <main className="app-main organizer" key="org-main">
        <Outlet />
      </main>
      {showNav && <BottomNav items={items} />}
    </>
  );
}
