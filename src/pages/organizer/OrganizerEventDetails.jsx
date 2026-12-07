import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { CalendarDays, CalendarX, Clock, MapPin, Pencil, Timer, Trash2, Users, Wallet, Gauge, Hourglass, UserCheck, UserX } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { DEMO_ORGANIZER_ID } from '../../data/sports.js';
import { formatDate, formatTime, isPast, timeAgo } from '../../utils/date.js';
import TopBar from '../../components/TopBar.jsx';
import SportImage from '../../components/SportImage.jsx';
import SportIcon from '../../components/SportIcon.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Button from '../../components/Button.jsx';
import { LevelBadge, StatusBadge } from '../../components/Badges.jsx';
import { ConfirmDialog } from '../../components/Modal.jsx';
import { eventStatus } from './ManageEvents.jsx';
import { SeriesBadge, Stars } from '../../components/Extras.jsx';

export default function OrganizerEventDetails() {
  const { id } = useParams();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { t, tx, lang, getEvent, getLocation, registeredCount, seatsLeft, formatPrice, data, playerName, deleteEvent, showToast, waitlistFor, setAttendance } = useApp();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const event = getEvent(id);

  useEffect(() => {
    if (hash === '#participants') {
      setTimeout(() => document.getElementById('participants')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    }
  }, [hash]);

  if (!event || event.status === 'deleted' || event.organizerId !== DEMO_ORGANIZER_ID) {
    return (
      <>
        <TopBar title="" backTo="/organizer/events" />
        <div className="page"><EmptyState icon={CalendarX} title={t('event.notFound')} /></div>
      </>
    );
  }

  const loc = getLocation(event);
  const reg = registeredCount(event);
  const left = seatsLeft(event);
  const participants = data.bookings
    .filter((b) => b.eventId === event.id && ['pending', 'confirmed', 'completed'].includes(b.status))
    .sort((a, b) => a.createdAt - b.createdAt);
  const waitlist = waitlistFor(event.id);
  const ended = isPast(event);
  const attendees = participants.filter((b) => b.status === 'confirmed' || b.status === 'completed');
  const attendedN = attendees.filter((b) => b.attendance === 'attended').length;
  const noShowN = attendees.filter((b) => b.attendance === 'noShow').length;
  const reviews = participants.filter((b) => b.review).sort((a, b) => b.review.at - a.review.at);

  return (
    <>
      <TopBar
        title={t('org.eventDetails')}
        backTo="/organizer/events"
        right={<button className="icon-btn" onClick={() => navigate(`/organizer/event/${event.id}/edit`)} aria-label={t('common.edit')}><Pencil size={18} /></button>}
      />
      <div className="page">
        <div className="org-hero">
          <SportImage src={event.image} sport={event.sport} alt={tx(event.title)} iconSize={60} />
          <span className="badge sport-badge on-image hero-sport"><SportIcon sport={event.sport} size={13} />{t(`sports.${event.sport}`)}</span>
        </div>
        <div className="row between top-gap">
          <h1 className="details-title sm">{tx(event.title)}</h1>
          <StatusBadge status={eventStatus(event, left)} />
        </div>
        {event.seriesTotal && <div className="row"><SeriesBadge event={event} /></div>}
        <p className="details-desc">{tx(event.description)}</p>

        <div className="card kv-list">
          <div><CalendarDays size={16} /><span className="muted">{t('event.date')}</span><strong>{formatDate(event.date, lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</strong></div>
          <div><Clock size={16} /><span className="muted">{t('event.time')}</span><strong className="num">{formatTime(event.time, lang)}</strong></div>
          <div><Timer size={16} /><span className="muted">{t('event.duration')}</span><strong>{t('common.minutes', { n: event.duration })}</strong></div>
          <div><MapPin size={16} /><span className="muted">{t('event.location')}</span><strong>{tx(loc?.name)}</strong></div>
          <div><Wallet size={16} /><span className="muted">{t('event.price')}</span><strong className="num">{formatPrice(event.price)}</strong></div>
          <div><Gauge size={16} /><span className="muted">{t('event.level')}</span><LevelBadge level={event.level} subtle /></div>
          <div><Users size={16} /><span className="muted">{t('org.registered')}</span><strong className="num">{reg}/{event.capacity}</strong></div>
        </div>

        <section className="section" id="participants">
          <div className="section-head"><h2>{t('org.participantsTitle')} (<span className="num">{reg}</span>)</h2></div>
          {ended && attendees.length > 0 && (
            <p className="muted small bottom-gap">{t('org.markAttendance')} · <strong className="num">{t('org.attendanceSummary', { a: attendedN, n: noShowN })}</strong></p>
          )}
          {participants.length === 0 && !event.baseRegistered ? (
            <div className="card pad"><EmptyState icon={Users} title={t('org.noParticipants')} text={t('org.noParticipantsText')} /></div>
          ) : (
            <ul className="activity card">
              {participants.map((b) => (
                <li key={b.id}>
                  <button className="activity-row" onClick={() => navigate(`/organizer/requests?open=${b.id}`)}>
                    <span className="avatar sm">{playerName(b.playerId).charAt(0)}</span>
                    <span className="grow">
                      <span className="strong block truncate">{playerName(b.playerId)}</span>
                      <span className="tiny block"><LevelBadge level={b.playerLevel} subtle /></span>
                    </span>
                    {!ended && <StatusBadge status={b.status} />}
                  </button>
                  {ended && (b.status === 'confirmed' || b.status === 'completed') && (
                    <div className="attend-toggle" role="group" aria-label={t('org.attendance')}>
                      <button className={b.attendance === 'attended' ? 'on good' : ''} aria-pressed={b.attendance === 'attended'} onClick={() => setAttendance(b.id, b.attendance === 'attended' ? null : 'attended')} title={t('org.attended')}>
                        <UserCheck size={16} aria-hidden="true" /><span>{t('org.attended')}</span>
                      </button>
                      <button className={b.attendance === 'noShow' ? 'on bad' : ''} aria-pressed={b.attendance === 'noShow'} onClick={() => setAttendance(b.id, b.attendance === 'noShow' ? null : 'noShow')} title={t('org.noShow')}>
                        <UserX size={16} aria-hidden="true" /><span>{t('org.noShow')}</span>
                      </button>
                    </div>
                  )}
                </li>
              ))}
              {event.baseRegistered > 0 && (
                <li className="activity-row muted small">{t('org.otherRegistrations', { n: event.baseRegistered })}</li>
              )}
            </ul>
          )}
        </section>

        {waitlist.length > 0 && (
          <section className="section" id="waitlist">
            <div className="section-head"><h2>{t('org.waitlist')} (<span className="num">{waitlist.length}</span>)</h2></div>
            <ul className="activity card">
              {waitlist.map((b, i) => (
                <li key={b.id} className="activity-row">
                  <span className="wait-pos num">{i + 1}</span>
                  <span className="grow">
                    <span className="strong block truncate">{playerName(b.playerId)}</span>
                    <span className="tiny block muted">{timeAgo(b.createdAt, lang)}</span>
                  </span>
                  <Hourglass size={16} className="muted" aria-hidden="true" />
                </li>
              ))}
            </ul>
          </section>
        )}

        {ended && (
          <section className="section" id="reviews">
            <div className="section-head"><h2>{t('org.reviews')}</h2></div>
            {reviews.length === 0 ? <p className="muted small">{t('org.noReviews')}</p> : (
              <ul className="review-list">
                {reviews.map((b) => (
                  <li key={b.id} className="card pad">
                    <div className="row between">
                      <strong>{playerName(b.playerId)}</strong>
                      <span className="tiny muted">{timeAgo(b.review.at, lang)}</span>
                    </div>
                    <div className="row between small"><span className="muted">{t('bookings.rateOrganizer')}</span><Stars value={b.review.organizer} size={14} /></div>
                    <div className="row between small"><span className="muted">{t('bookings.rateVenue')}</span><Stars value={b.review.venue} size={14} /></div>
                    {b.review.comment && <p className="small review-comment">“{tx(b.review.comment)}”</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <div className="row top-gap">
          <Button variant="secondary" className="grow" icon={Pencil} onClick={() => navigate(`/organizer/event/${event.id}/edit`)}>{t('common.edit')}</Button>
          <Button variant="danger-soft" className="grow" icon={Trash2} onClick={() => setConfirmDelete(true)}>{t('common.delete')}</Button>
        </div>
      </div>
      <ConfirmDialog
        open={confirmDelete}
        icon={Trash2}
        title={t('org.deleteTitle')}
        text={t('org.deleteText', { event: tx(event.title) })}
        confirmLabel={t('org.deleteConfirm')}
        onConfirm={() => { deleteEvent(event.id); setConfirmDelete(false); showToast(t('org.deletedToast')); navigate('/organizer/events', { replace: true }); }}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
