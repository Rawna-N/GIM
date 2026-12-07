import { CalendarDays, MapPin, Users, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { formatDate, formatTime } from '../utils/date.js';
import SportImage from './SportImage.jsx';
import SportIcon from './SportIcon.jsx';
import { LevelBadge } from './Badges.jsx';

function SeatsText({ left }) {
  const { t } = useApp();
  if (left <= 0) return <span className="seats full">{t('common.full')}</span>;
  return (
    <span className={`seats ${left <= 3 ? 'low' : ''}`}>
      <Users size={14} aria-hidden="true" />
      {left === 1 ? t('common.seatsLeftOne') : t('common.seatsLeft', { n: left })}
    </span>
  );
}

// Reusable event card. variant: "featured" (large, horizontal carousels) | "list" (full-width) | "compact" (row).
export default function EventCard({ event, variant = 'list', basePath = '/player' }) {
  const { t, tx, lang, getLocation, seatsLeft, formatPrice } = useApp();
  const navigate = useNavigate();
  const loc = getLocation(event);
  const left = seatsLeft(event);
  const open = () => navigate(`${basePath}/event/${event.id}`);
  const title = tx(event.title);

  if (variant === 'compact') {
    return (
      <button className="event-compact card" onClick={open}>
        <SportImage src={event.image} sport={event.sport} alt={title} className="ec-thumb" iconSize={28} />
        <div className="ec-body">
          <span className="ec-sport"><SportIcon sport={event.sport} size={13} />{t(`sports.${event.sport}`)}</span>
          <h3 className="truncate">{title}</h3>
          <p className="ec-meta truncate">
            <CalendarDays size={13} aria-hidden="true" />
            <span>{formatDate(event.date, lang)} · <span className="num">{formatTime(event.time, lang)}</span></span>
          </p>
        </div>
        <span className="ec-price num">{formatPrice(event.price)}</span>
      </button>
    );
  }

  return (
    <article className={`event-card card ${variant}`}>
      <button className="event-media" onClick={open} aria-label={title}>
        <SportImage src={event.image} sport={event.sport} alt={title} />
        <span className="badge sport-badge on-image"><SportIcon sport={event.sport} size={13} />{t(`sports.${event.sport}`)}</span>
        <span className="price-pill num">{formatPrice(event.price)}</span>
      </button>
      <div className="event-body">
        <button className="event-title" onClick={open}><h3>{title}</h3></button>
        <ul className="event-meta">
          <li><MapPin size={14} aria-hidden="true" /><span className="truncate">{tx(loc?.name)}{loc?.district ? ` · ${tx(loc.district)}` : ''}</span></li>
          <li>
            <CalendarDays size={14} aria-hidden="true" />
            <span>{formatDate(event.date, lang)}</span>
            <Clock size={14} aria-hidden="true" className="meta-gap" />
            <span className="num">{formatTime(event.time, lang)}</span>
          </li>
        </ul>
        <div className="event-foot">
          <div className="event-tags">
            <LevelBadge level={event.level} subtle />
            <SeatsText left={left} />
          </div>
          <button className={`btn btn-sm ${left > 0 ? 'btn-primary' : 'btn-secondary'}`} onClick={open}>
            {left > 0 ? t('common.book') : t('common.viewDetails')}
          </button>
        </div>
      </div>
    </article>
  );
}
