import { BadgeCheck, CalendarRange, Inbox, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { DEMO_ORGANIZER_ID, ORGANIZERS } from '../../data/sports.js';
import useOrganizerData from './useOrganizerData.js';
import SettingsPanel from '../../components/SettingsPanel.jsx';

export default function OrganizerProfile() {
  const { t, tx, organizerRating } = useApp();
  const rating = organizerRating(DEMO_ORGANIZER_ID);
  const org = ORGANIZERS[DEMO_ORGANIZER_ID];
  const { events, requests } = useOrganizerData();
  return (
    <div className="page">
      <div className="profile-hero">
        <div className="profile-avatar org" aria-hidden="true">{tx(org.contact).charAt(0)}</div>
        <div className="grow">
          <h1 className="profile-name">{tx(org.contact)}</h1>
          <span className="role-pill">{t('profile.organizer')} · {tx(org.name)}</span>
        </div>
      </div>
      <div className="stat-row">
        <div className="mini-stat"><CalendarRange size={16} /><strong className="num">{events.length}</strong><span>{t('nav.events')}</span></div>
        <div className="mini-stat"><Inbox size={16} /><strong className="num">{requests.length}</strong><span>{t('nav.requests')}</span></div>
        <div className="mini-stat"><Star size={16} /><strong className="num">{rating.value}</strong><span>{t('org.rating')}</span></div>
      </div>
      <div className="card pad org-info">
        <BadgeCheck size={20} className="verified" />
        <div>
          <p className="muted tiny">{t('org.hostedBy')}</p>
          <p className="strong">{tx(org.name)}</p>
          <p className="muted small">{t('event.verified')} · {t('common.jeddah')}</p>
          {rating.count > 0 && <p className="muted small num">{t('org.ratingLine', { value: rating.value, n: rating.count })}</p>}
        </div>
      </div>
      <section className="section">
        <div className="section-head"><h2>{t('profile.settings')}</h2></div>
        <SettingsPanel />
      </section>
    </div>
  );
}
