import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarCheck, CalendarDays, CalendarX2, Clock, History, Hourglass, MapPin, Star, TicketX, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { DEMO_PLAYER_ID } from '../../data/sports.js';
import { eventDateTime, formatDate, formatTime, isPast } from '../../utils/date.js';
import Segmented from '../../components/Segmented.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Button from '../../components/Button.jsx';
import SportImage from '../../components/SportImage.jsx';
import SportIcon from '../../components/SportIcon.jsx';
import { StatusBadge } from '../../components/Badges.jsx';
import { ConfirmDialog, Sheet } from '../../components/Modal.jsx';
import { Stars } from '../../components/Extras.jsx';
import { Textarea } from '../../components/FormField.jsx';

function groupOf(booking, event) {
  if (booking.status === 'cancelled' || booking.status === 'rejected') return 'cancelled';
  if (booking.status === 'waitlisted') return event && isPast(event) ? 'cancelled' : 'upcoming';
  if (booking.status === 'completed' || (event && isPast(event))) return 'completed';
  return 'upcoming';
}

export default function MyBookings() {
  const { t, tx, lang, data, getLocation, cancelBooking, showToast, waitlistFor, rateBooking } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState('upcoming');
  const [toCancel, setToCancel] = useState(null);
  const [toRate, setToRate] = useState(null);
  const [rating, setRating] = useState({ organizer: 0, venue: 0, comment: '' });
  const [rateError, setRateError] = useState(false);

  const openRate = (item) => { setToRate(item); setRating({ organizer: 0, venue: 0, comment: '' }); setRateError(false); };
  const submitRate = () => {
    if (!rating.organizer || !rating.venue) { setRateError(true); return; }
    const comment = rating.comment.trim();
    rateBooking(toRate.booking.id, { organizer: rating.organizer, venue: rating.venue, comment: comment || undefined });
    setToRate(null);
    showToast(t('bookings.rateThanks'));
  };
  const isWait = toCancel?.booking.status === 'waitlisted';

  const mine = useMemo(() => data.bookings
    .filter((b) => b.playerId === DEMO_PLAYER_ID)
    .map((b) => {
      const event = data.events.find((e) => e.id === b.eventId);
      return { booking: b, event, group: groupOf(b, event) };
    })
    .filter((x) => x.event), [data.bookings, data.events]);

  const groups = {
    upcoming: mine.filter((x) => x.group === 'upcoming').sort((a, b) => eventDateTime(a.event) - eventDateTime(b.event)),
    completed: mine.filter((x) => x.group === 'completed').sort((a, b) => eventDateTime(b.event) - eventDateTime(a.event)),
    cancelled: mine.filter((x) => x.group === 'cancelled').sort((a, b) => b.booking.updatedAt - a.booking.updatedAt),
  };
  const list = groups[tab];

  const empty = {
    upcoming: [CalendarCheck, 'bookings.emptyUpcoming', 'bookings.emptyUpcomingText'],
    completed: [History, 'bookings.emptyCompleted', 'bookings.emptyCompletedText'],
    cancelled: [TicketX, 'bookings.emptyCancelled', 'bookings.emptyCancelledText'],
  }[tab];

  return (
    <div className="page">
      <div className="page-head"><h1>{t('bookings.title')}</h1></div>
      <Segmented
        value={tab}
        onChange={setTab}
        options={['upcoming', 'completed', 'cancelled'].map((g) => ({ value: g, label: t(`bookings.${g}`), count: groups[g].length }))}
      />

      {list.length === 0 ? (
        <EmptyState
          icon={empty[0]}
          title={t(empty[1])}
          text={t(empty[2])}
          action={tab === 'upcoming' && <Button onClick={() => navigate('/player/discover')}>{t('bookings.explore')}</Button>}
        />
      ) : (
        <div className="stack top-gap">
          {list.map(({ booking, event, group }) => {
            const loc = getLocation(event);
            const deleted = event.status === 'deleted';
            return (
              <article key={booking.id} className={`booking-card card ${group}`}>
                <button className="bk-main" onClick={() => !deleted && navigate(`/player/event/${event.id}`)} disabled={deleted}>
                  <SportImage src={event.image} sport={event.sport} alt={tx(event.title)} className="bk-thumb" iconSize={28} />
                  <div className="grow">
                    <span className="ec-sport"><SportIcon sport={event.sport} size={13} />{t(`sports.${event.sport}`)}</span>
                    <h3>{tx(event.title)}</h3>
                    <p className="bk-meta"><CalendarDays size={13} aria-hidden="true" />{formatDate(event.date, lang)}<Clock size={13} aria-hidden="true" className="meta-gap" /><span className="num">{formatTime(event.time, lang)}</span></p>
                    <p className="bk-meta"><MapPin size={13} aria-hidden="true" /><span className="truncate">{tx(loc?.name)}</span></p>
                  </div>
                </button>
                <div className="bk-status">
                  <div className="bk-status-item"><span className="muted tiny">{t('bookings.bookingStatus')}</span><StatusBadge status={booking.status === 'confirmed' && group === 'completed' ? 'completed' : booking.status} /></div>
                  <div className="bk-status-item"><span className="muted tiny">{t('bookings.paymentStatus')}</span><StatusBadge status={booking.paymentStatus} /></div>
                  {group === 'upcoming' && (
                    <button className="bk-cancel" onClick={() => setToCancel({ booking, event })}>
                      <XCircle size={15} aria-hidden="true" />{booking.status === 'waitlisted' ? t('bookings.leaveWaitlist') : t('bookings.cancelBooking')}
                    </button>
                  )}
                </div>
                {booking.status === 'waitlisted' && group === 'upcoming' && (
                  <p className="bk-extra"><Hourglass size={14} aria-hidden="true" />{t('bookings.waitlistPosition', { n: waitlistFor(event.id).findIndex((b) => b.id === booking.id) + 1 })}</p>
                )}
                {group === 'completed' && !deleted && (booking.review ? (
                  <div className="bk-extra between">
                    <span className="muted small">{t('bookings.yourRating')}</span>
                    <Stars value={booking.review.organizer} size={15} label={t('bookings.rateOrganizer')} />
                  </div>
                ) : (
                  <div className="bk-extra">
                    <Button size="sm" variant="secondary" icon={Star} onClick={() => openRate({ booking, event })}>{t('bookings.rate')}</Button>
                  </div>
                ))}
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!toCancel}
        icon={isWait ? Hourglass : CalendarX2}
        title={isWait ? t('bookings.leaveTitle') : t('bookings.cancelTitle')}
        text={toCancel ? t(isWait ? 'bookings.leaveText' : 'bookings.cancelText', { event: tx(toCancel.event.title) }) : ''}
        confirmLabel={isWait ? t('bookings.leaveConfirm') : t('bookings.cancelConfirm')}
        cancelLabel={isWait ? t('common.cancel') : t('bookings.keep')}
        onConfirm={() => { cancelBooking(toCancel.booking.id); setToCancel(null); showToast(t(isWait ? 'bookings.leftToast' : 'bookings.cancelledToast')); setTab('cancelled'); }}
        onCancel={() => setToCancel(null)}
      />

      <Sheet
        open={!!toRate}
        onClose={() => setToRate(null)}
        title={t('bookings.rateTitle')}
        footer={<Button full onClick={submitRate}>{t('bookings.rateSubmit')}</Button>}
      >
        {toRate && (
          <div className="stack rate-form">
            <p className="strong">{tx(toRate.event.title)}</p>
            <div className="rate-row"><span>{t('bookings.rateOrganizer')}</span><Stars value={rating.organizer} onChange={(v) => { setRating((r) => ({ ...r, organizer: v })); setRateError(false); }} label={t('bookings.rateOrganizer')} /></div>
            <div className="rate-row"><span>{t('bookings.rateVenue')}</span><Stars value={rating.venue} onChange={(v) => { setRating((r) => ({ ...r, venue: v })); setRateError(false); }} label={t('bookings.rateVenue')} /></div>
            {rateError && <p className="field-error" role="alert">{t('bookings.rateError')}</p>}
            <label className="field-label" htmlFor="rate-comment">{t('bookings.rateComment')}</label>
            <Textarea id="rate-comment" rows={3} maxLength={300} value={rating.comment} placeholder={t('bookings.rateCommentPlaceholder')} onChange={(e) => setRating((r) => ({ ...r, comment: e.target.value }))} />
          </div>
        )}
      </Sheet>
    </div>
  );
}
