import { Link, useNavigate } from 'react-router-dom';
import { CalendarRange, CheckCircle2, ChevronRight, Inbox, Plus, TrendingUp, Bell, CalendarClock } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { ORGANIZERS, DEMO_ORGANIZER_ID } from '../../data/sports.js';
import { eventDateTime, formatDate, isPast, timeAgo } from '../../utils/date.js';
import useOrganizerData from './useOrganizerData.js';
import HomeHeader from '../../components/HomeHeader.jsx';
import SportIcon from '../../components/SportIcon.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Button from '../../components/Button.jsx';
import { StatusBadge } from '../../components/Badges.jsx';

export default function Dashboard() {
  const { t, tx, lang, registeredCount, playerName, getEvent } = useApp();
  const navigate = useNavigate();
  const { events, requests } = useOrganizerData();
  const org = ORGANIZERS[DEMO_ORGANIZER_ID];

  const upcoming = events.filter((e) => !isPast(e)).sort((a, b) => eventDateTime(a) - eventDateTime(b));
  const pending = requests.filter((r) => r.status === 'pending');
  const confirmed = requests.filter((r) => r.status === 'confirmed' || r.status === 'completed');
  const recent = [...requests].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5);

  const stats = [
    { label: t('org.totalEvents'), value: events.length, icon: CalendarRange, tone: 'purple', to: '/organizer/events' },
    { label: t('org.totalRequests'), value: requests.length, icon: Inbox, tone: 'lime', to: '/organizer/requests' },
    { label: t('org.confirmed'), value: confirmed.length, icon: CheckCircle2, tone: 'success', to: '/organizer/requests?tab=confirmed' },
    { label: t('org.upcomingEvents'), value: upcoming.length, icon: CalendarClock, tone: 'info', to: '/organizer/events' },
  ];

  return (
    <>
      <HomeHeader audience="organizer" base="/organizer" />
      <div className="page">
        <div className="greeting">
          <h1>{t('org.welcome', { name: tx(org.contact) })}</h1>
          <p>{tx(org.name)}</p>
        </div>

        {pending.length > 0 && (
          <Link to="/organizer/requests" className="alert-card">
            <span className="alert-icon"><Bell size={20} /></span>
            <span className="grow strong">{pending.length === 1 ? t('org.pendingAlertOne') : t('org.pendingAlert', { n: pending.length })}</span>
            <span className="alert-cta">{t('org.review')}<ChevronRight size={16} className="flip-rtl" /></span>
          </Link>
        )}

        <div className="stats-grid">
          {stats.map(({ label, value, icon: Icon, tone, to }) => (
            <Link key={label} to={to} className={`stat-card card tone-${tone}`}>
              <span className="stat-icon"><Icon size={19} /></span>
              <strong className="stat-value num">{value}</strong>
              <span className="stat-label">{label}</span>
            </Link>
          ))}
        </div>

        <section className="section">
          <div className="section-head">
            <h2>{t('org.capacity')}</h2>
            <Link to="/organizer/events" className="link">{t('common.seeAll')}</Link>
          </div>
          {upcoming.length === 0 ? (
            <div className="card pad">
              <EmptyState icon={CalendarRange} title={t('org.noEvents')} text={t('org.noEventsText')}
                action={<Button icon={Plus} onClick={() => navigate('/organizer/create')}>{t('org.createEvent')}</Button>} />
            </div>
          ) : (
            <div className="card capacity-list">
              {upcoming.slice(0, 5).map((e) => {
                const reg = registeredCount(e);
                const pct = Math.min(100, Math.round((reg / e.capacity) * 100));
                return (
                  <Link key={e.id} to={`/organizer/event/${e.id}`} className="cap-row">
                    <span className={`lr-icon tile-${e.sport}`}><SportIcon sport={e.sport} size={16} /></span>
                    <span className="grow">
                      <span className="row between">
                        <span className="strong truncate">{tx(e.title)}</span>
                        <span className="num small muted">{reg}/{e.capacity}</span>
                      </span>
                      <span className="capacity-bar sm"><span style={{ width: `${pct}%` }} className={pct >= 100 ? 'full' : ''} /></span>
                      <span className="tiny muted">{formatDate(e.date, lang)}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="section">
          <div className="section-head">
            <h2>{t('org.recentActivity')}</h2>
            <Link to="/organizer/requests" className="link">{t('common.seeAll')}</Link>
          </div>
          {recent.length === 0 ? (
            <p className="muted">{t('org.noActivity')}</p>
          ) : (
            <ul className="activity card">
              {recent.map((r) => {
                const ev = getEvent(r.eventId);
                return (
                  <li key={r.id}>
                    <Link to={`/organizer/requests?open=${r.id}`} className="activity-row">
                      <span className="avatar sm">{playerName(r.playerId).charAt(0)}</span>
                      <span className="grow">
                        <span className="strong block truncate">{playerName(r.playerId)}</span>
                        <span className="muted tiny block truncate">{tx(ev?.title)} · {timeAgo(r.updatedAt, lang)}</span>
                      </span>
                      <StatusBadge status={r.status} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="trend-note"><TrendingUp size={16} aria-hidden="true" /><span>{t('common.demoBadge')}</span></div>
      </div>
    </>
  );
}
