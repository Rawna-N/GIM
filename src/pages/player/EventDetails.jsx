import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, CalendarDays, Clock, MapPin, Star, Timer, Users, CalendarX, ListPlus, Hourglass } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { DEMO_PLAYER_ID } from '../../data/sports.js';
import { formatDate, formatTime, isPast } from '../../utils/date.js';
import SportImage from '../../components/SportImage.jsx';
import SportIcon from '../../components/SportIcon.jsx';
import Button from '../../components/Button.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import TopBar from '../../components/TopBar.jsx';
import { LevelBadge } from '../../components/Badges.jsx';
import { ConfirmDialog } from '../../components/Modal.jsx';
import { ConflictNote, LevelFitNote, SeriesBadge } from '../../components/Extras.jsx';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, tx, lang, getEvent, getLocation, getOrganizer, seatsLeft, formatPrice, data, findConflict, waitlistFor, organizerRating, venueRating, createBooking, showToast } = useApp();
  const event = getEvent(id);
  const [askWaitlist, setAskWaitlist] = useState(false);

  if (!event || event.status === 'deleted') {
    return (
      <>
        <TopBar title="" />
        <div className="page"><EmptyState icon={CalendarX} title={t('event.notFound')} action={<Button onClick={() => navigate('/player/discover')}>{t('bookings.explore')}</Button>} /></div>
      </>
    );
  }

  const loc = getLocation(event);
  const org = getOrganizer(event.organizerId);
  const left = seatsLeft(event);
  const ended = isPast(event);
  const myBooking = data.bookings.find((b) => b.eventId === event.id && b.playerId === DEMO_PLAYER_ID && (b.status === 'pending' || b.status === 'confirmed'));
  const waitlist = waitlistFor(event.id);
  const myWaitIdx = waitlist.findIndex((b) => b.playerId === DEMO_PLAYER_ID);
  const conflict = !ended && !myBooking && myWaitIdx < 0 ? findConflict(event) : null;
  const orgRating = organizerRating(event.organizerId);
  const vRating = venueRating(event);
  const fillPct = Math.min(100, Math.round(((event.capacity - left) / event.capacity) * 100));

  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/player/discover'));

  return (
    <div className="page flush details with-cta">
      <div className="details-hero">
        <SportImage src={event.image} sport={event.sport} alt={tx(event.title)} iconSize={88} />
        <div className="hero-scrim" />
        <button className="icon-btn on-image hero-back" onClick={goBack} aria-label={t('common.back')}>
          <ArrowLeft size={20} className="flip-rtl" />
        </button>
        <span className="badge sport-badge on-image hero-sport"><SportIcon sport={event.sport} size={14} />{t(`sports.${event.sport}`)}</span>
      </div>

      <div className="details-body">
        <h1 className="details-title">{tx(event.title)}</h1>
        <div className="row wrap gap-sm">
          <LevelBadge level={event.level} />
          <SeriesBadge event={event} />
        </div>

        {!ended && <LevelFitNote event={event} />}
        <ConflictNote conflict={conflict} />

        <div className="info-grid">
          <div className="info-tile">
            <CalendarDays size={18} />
            <span className="it-label">{t('event.date')}</span>
            <span className="it-value">{formatDate(event.date, lang, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          </div>
          <div className="info-tile">
            <Clock size={18} />
            <span className="it-label">{t('event.time')}</span>
            <span className="it-value num">{formatTime(event.time, lang)}</span>
          </div>
          <div className="info-tile">
            <Timer size={18} />
            <span className="it-label">{t('event.duration')}</span>
            <span className="it-value">{t('common.minutes', { n: event.duration })}</span>
          </div>
          <div className="info-tile">
            <Users size={18} />
            <span className="it-label">{t('event.spots')}</span>
            <span className="it-value">{left > 0 ? t('event.spotsValue', { left, total: event.capacity }) : t('common.full')}</span>
          </div>
        </div>

        <div className="capacity">
          <div className="capacity-bar"><span style={{ width: `${fillPct}%` }} /></div>
          {(waitlist.length > 0 || myWaitIdx >= 0) && (
            <p className="small muted row gap-xs top-gap-sm"><Hourglass size={14} aria-hidden="true" />
              {myWaitIdx >= 0 ? <strong className="accent">{t('event.onWaitlist', { n: myWaitIdx + 1 })}</strong> : t('event.waitlistCount', { n: waitlist.length })}
            </p>
          )}
        </div>

        <section className="details-section">
          <h2>{t('event.about')}</h2>
          <p className="details-desc">{tx(event.description)}</p>
        </section>

        <section className="details-section">
          <h2>{t('event.location')}</h2>
          <div className="location-card card">
            <div className="map-thumb" aria-hidden="true"><MapPin size={22} /></div>
            <div className="grow">
              <p className="strong">{tx(loc?.name)}</p>
              <p className="muted small">{loc?.district ? `${tx(loc.district)}${lang === 'ar' ? '، ' : ', '}` : ''}{t('common.jeddah')}</p>
            </div>
            {vRating && <span className="rating num" title={t('event.venueRating', { value: vRating.value, n: vRating.count })}><Star size={14} aria-hidden="true" />{vRating.value}</span>}
          </div>
        </section>

        <section className="details-section">
          <h2>{t('event.organizer')}</h2>
          <div className="org-card card">
            <span className="avatar">{tx(org?.name).charAt(0)}</span>
            <div className="grow">
              <p className="strong">{tx(org?.name)}</p>
              <p className="muted small row gap-xs"><BadgeCheck size={14} className="verified" aria-hidden="true" />{t('event.verified')}</p>
              {orgRating.count > 0 && <p className="muted tiny">{t('event.reviewsCount', { n: orgRating.count })}</p>}
            </div>
            <span className="rating num"><Star size={14} aria-hidden="true" />{orgRating.value}</span>
          </div>
        </section>
      </div>

      <div className="cta-bar">
        <div className="cta-price">
          <span className="muted small">{t('event.price')}</span>
          <strong className="num">{formatPrice(event.price)}</strong>
        </div>
        {ended ? (
          <Button disabled className="grow">{t('event.past')}</Button>
        ) : myBooking ? (
          <Button variant="secondary" className="grow" onClick={() => navigate('/player/bookings')}>{t('event.viewBooking')}</Button>
        ) : myWaitIdx >= 0 ? (
          <Button variant="secondary" className="grow" onClick={() => navigate('/player/bookings')}>{t('event.onWaitlist', { n: myWaitIdx + 1 })}</Button>
        ) : conflict ? (
          <Button disabled className="grow">{t('event.conflictButton')}</Button>
        ) : left <= 0 ? (
          <Button variant="secondary" className="grow" icon={ListPlus} onClick={() => setAskWaitlist(true)}>{t('event.joinWaitlist')}</Button>
        ) : (
          <Button className="grow" onClick={() => navigate(`/player/book/${event.id}`)}>{t('common.bookNow')}</Button>
        )}
      </div>

      <ConfirmDialog
        open={askWaitlist}
        tone="primary"
        icon={ListPlus}
        title={t('event.waitlistTitle')}
        text={t('event.waitlistText', { event: tx(event.title) })}
        confirmLabel={t('event.joinWaitlist')}
        onConfirm={() => { createBooking(event.id, { waitlist: true }); setAskWaitlist(false); showToast(t('event.waitlistJoinedToast')); }}
        onCancel={() => setAskWaitlist(false)}
      />
    </div>
  );
}
