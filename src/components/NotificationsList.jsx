import { useNavigate } from 'react-router-dom';
import { Bell, BellRing, CalendarClock, CheckCircle2, PartyPopper, PencilLine, UserPlus, UserMinus, XCircle, Ticket, CheckCheck, Hourglass, ArrowUpCircle, Star } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { timeAgo } from '../utils/date.js';
import EmptyState from './EmptyState.jsx';
import TopBar from './TopBar.jsx';

const ICONS = {
  bookingConfirmed: [Ticket, 'purple'],
  accepted: [CheckCircle2, 'success'],
  rejected: [XCircle, 'danger'],
  reminder: [CalendarClock, 'lime'],
  eventUpdated: [PencilLine, 'info'],
  eventCancelled: [XCircle, 'danger'],
  welcome: [PartyPopper, 'purple'],
  newRequest: [UserPlus, 'purple'],
  playerCancelled: [UserMinus, 'danger'],
  orgReminder: [BellRing, 'lime'],
  waitlistJoined: [Hourglass, 'purple'],
  waitlistJoinedOrg: [Hourglass, 'purple'],
  promoted: [ArrowUpCircle, 'success'],
  promotedOrg: [ArrowUpCircle, 'purple'],
  newReview: [Star, 'lime'],
};

export default function NotificationsList({ audience }) {
  const { t, lang, data, renderNotification, markNotificationRead, markAllRead } = useApp();
  const navigate = useNavigate();
  const list = data.notifications.filter((n) => n.audience === audience).sort((a, b) => b.createdAt - a.createdAt);
  const unread = list.filter((n) => !n.read);
  const read = list.filter((n) => n.read);

  const openNotification = (n) => {
    markNotificationRead(n.id);
    const ev = data.events.find((e) => e.id === n.eventId);
    if (audience === 'player') {
      if (['bookingConfirmed', 'accepted', 'rejected', 'eventCancelled', 'waitlistJoined', 'promoted'].includes(n.type)) navigate('/player/bookings');
      else if (n.type === 'welcome') navigate('/player/skills');
      else if (ev && ev.status !== 'deleted') navigate(`/player/event/${n.eventId}`);
    } else if (n.type === 'newRequest' || n.type === 'promotedOrg') navigate(`/organizer/requests${n.bookingId ? `?open=${n.bookingId}` : ''}`);
    else if (ev && ev.status !== 'deleted') navigate(`/organizer/event/${n.eventId}`);
  };

  const renderItem = (n) => {
    const [Icon, tone] = ICONS[n.type] || [Bell, 'purple'];
    const { title, body } = renderNotification(n);
    return (
      <li key={n.id}>
        <button className={`notif ${n.read ? '' : 'unread'}`} onClick={() => openNotification(n)}>
          <span className={`notif-icon tone-${tone}`}><Icon size={19} /></span>
          <span className="grow">
            <span className="notif-title">{title}</span>
            <span className="notif-body">{body}</span>
            <span className="notif-time">{timeAgo(n.createdAt, lang)}</span>
          </span>
          {!n.read && <span className="unread-dot" aria-label={t('notifications.new')} />}
        </button>
      </li>
    );
  };

  return (
    <>
      <TopBar
        title={t('notifications.title')}
        right={(
          <button className="icon-btn" onClick={() => markAllRead(audience)} aria-label={t('notifications.markAll')} title={t('notifications.markAll')} disabled={!unread.length}>
            <CheckCheck size={19} />
          </button>
        )}
      />
      <div className="page">
        {list.length === 0 && <EmptyState icon={Bell} title={t('notifications.empty')} text={t('notifications.emptyText')} />}
        {unread.length > 0 && (
          <>
            <p className="list-label">{t('notifications.new')} · <span className="num">{unread.length}</span></p>
            <ul className="notif-list">{unread.map(renderItem)}</ul>
          </>
        )}
        {read.length > 0 && (
          <>
            <p className="list-label">{t('notifications.earlier')}</p>
            <ul className="notif-list">{read.map(renderItem)}</ul>
          </>
        )}
      </div>
    </>
  );
}
