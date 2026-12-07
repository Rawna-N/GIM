import { AlertTriangle, CalendarClock, Gauge, Repeat, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { levelFit } from '../data/sports.js';
import { formatDate, formatTime } from '../utils/date.js';

// Banner comparing the event's level with the player's quiz result.
export function LevelFitNote({ event, compact = false }) {
  const { t, data } = useApp();
  const navigate = useNavigate();
  const myLevel = data.quizResults[event.sport]?.level;
  const fit = levelFit(event.level, myLevel);
  const params = { sport: t(`sports.${event.sport}`), level: myLevel ? t(`levels.${myLevel}`) : '' };
  const tone = fit === 'match' ? 'success' : fit === 'unknown' ? 'info' : 'warning';
  const key = { match: 'event.fitMatch', harder: 'event.fitHarder', easier: 'event.fitEasier', unknown: 'event.fitUnknown' }[fit];
  if (fit === 'match' && event.level === 'all' && !myLevel) return null;
  return (
    <div className={`note-banner tone-${tone} ${compact ? 'compact' : ''}`} data-fit={fit}>
      {fit === 'match' ? <Gauge size={18} aria-hidden="true" /> : fit === 'unknown' ? <Gauge size={18} aria-hidden="true" /> : <AlertTriangle size={18} aria-hidden="true" />}
      <div className="grow">
        {!compact && <strong>{t('event.fitTitle')}</strong>}
        <p>{t(key, params)}</p>
        {fit !== 'match' && !compact && (
          <button className="link-btn" onClick={() => navigate(`/player/quiz/${event.sport}`)}>{t('event.takeQuiz')}</button>
        )}
      </div>
    </div>
  );
}

// Card explaining a time clash with another booking.
export function ConflictNote({ conflict }) {
  const { t, tx, lang } = useApp();
  const navigate = useNavigate();
  if (!conflict) return null;
  const ev = conflict.event;
  return (
    <div className="note-banner tone-danger" data-testid="conflict">
      <CalendarClock size={18} aria-hidden="true" />
      <div className="grow">
        <strong>{t('event.conflictTitle')}</strong>
        <p>{t('event.conflictText', { event: tx(ev.title), time: formatTime(ev.time, lang) })} <span className="muted">({formatDate(ev.date, lang)})</span></p>
        <button className="link-btn" onClick={() => navigate(`/player/event/${ev.id}`)}>{tx(ev.title)}</button>
      </div>
    </div>
  );
}

export function SeriesBadge({ event }) {
  const { t } = useApp();
  if (!event?.seriesTotal) return null;
  return <span className="badge badge-purple"><Repeat size={12} aria-hidden="true" />{t('org.weekly', { i: event.seriesIndex, n: event.seriesTotal })}</span>;
}

// 1–5 star display or input.
export function Stars({ value = 0, onChange, size = 22, label }) {
  const interactive = !!onChange;
  return (
    <div className={`stars ${interactive ? 'interactive' : ''}`} role={interactive ? 'radiogroup' : 'img'} aria-label={label ? `${label}: ${value}/5` : `${value}/5`}>
      {[1, 2, 3, 4, 5].map((n) => (interactive ? (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n}`} className={n <= value ? 'on' : ''} onClick={() => onChange(n)}>
          <Star size={size} />
        </button>
      ) : (
        <span key={n} className={n <= Math.round(value) ? 'on' : ''}><Star size={size} /></span>
      )))}
    </div>
  );
}
