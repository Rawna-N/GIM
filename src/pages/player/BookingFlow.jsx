import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CalendarDays, Check, CheckCircle2, Clock, CreditCard, Info, MapPin, ShieldCheck, Smartphone, Wallet, CalendarX } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { DEMO_PLAYER_ID, levelFit } from '../../data/sports.js';
import { formatDate, formatTime, isPast } from '../../utils/date.js';
import TopBar from '../../components/TopBar.jsx';
import Button from '../../components/Button.jsx';
import SportImage from '../../components/SportImage.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { LevelBadge } from '../../components/Badges.jsx';
import { ConflictNote, LevelFitNote } from '../../components/Extras.jsx';

const SERVICE_FEE = 5;
const METHODS = [
  { id: 'apple', icon: Smartphone, key: 'booking.methodApple' },
  { id: 'mada', icon: CreditCard, key: 'booking.methodMada' },
  { id: 'stc', icon: Wallet, key: 'booking.methodStc' },
];

function Steps({ step }) {
  const { t } = useApp();
  const labels = [t('booking.stepReview'), t('booking.stepPayment'), t('booking.stepDone')];
  return (
    <ol className="steps" aria-label="progress">
      {labels.map((l, i) => (
        <li key={l} className={i < step ? 'done' : i === step ? 'current' : ''}>
          <span className="step-dot">{i < step ? <Check size={13} strokeWidth={3} /> : <span className="num">{i + 1}</span>}</span>
          <span className="step-label">{l}</span>
        </li>
      ))}
    </ol>
  );
}

export default function BookingFlow() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, tx, lang, getEvent, getLocation, seatsLeft, formatPrice, createBooking, data, findConflict } = useApp();
  const event = getEvent(id);
  const [step, setStep] = useState(0);
  const [agree, setAgree] = useState(false);
  const [agreeError, setAgreeError] = useState(false);
  const [method, setMethod] = useState('apple');
  const [processing, setProcessing] = useState(false);
  const [bookingId, setBookingId] = useState(null);
  const [levelAck, setLevelAck] = useState(false);
  const [levelAckError, setLevelAckError] = useState(false);

  const alreadyBooked = event && data.bookings.some((b) => b.eventId === event.id && b.playerId === DEMO_PLAYER_ID && (b.status === 'pending' || b.status === 'confirmed') && b.id !== bookingId);
  const unavailable = !event || event.status === 'deleted' || (step < 2 && (isPast(event) || seatsLeft(event) <= 0 || alreadyBooked));
  const conflict = event && step < 2 && !unavailable ? findConflict(event) : null;

  if (conflict) {
    return (
      <>
        <TopBar title={t('booking.reviewTitle')} />
        <div className="page stack">
          <ConflictNote conflict={conflict} />
          <Button variant="secondary" onClick={() => navigate('/player/bookings')}>{t('booking.goToBookings')}</Button>
        </div>
      </>
    );
  }

  if (unavailable) {
    return (
      <>
        <TopBar title={t('booking.reviewTitle')} />
        <div className="page">
          <EmptyState icon={CalendarX} title={t('booking.unavailable')} action={<Button onClick={() => navigate('/player/discover')}>{t('bookings.explore')}</Button>} />
        </div>
      </>
    );
  }

  const loc = getLocation(event);
  const isFree = Number(event.price) === 0;
  const fee = isFree ? 0 : SERVICE_FEE;
  const total = Number(event.price) + fee;

  const fit = levelFit(event.level, data.quizResults[event.sport]?.level);
  const needsAck = fit === 'harder' || fit === 'easier';

  const confirmReview = () => {
    let bad = false;
    if (needsAck && !levelAck) { setLevelAckError(true); bad = true; }
    if (!agree) { setAgreeError(true); bad = true; }
    if (bad) return;
    if (isFree) {
      setBookingId(createBooking(event.id));
      setStep(2);
    } else setStep(1);
  };

  const pay = () => {
    setProcessing(true);
    setTimeout(() => {
      setBookingId(createBooking(event.id));
      setProcessing(false);
      setStep(2);
    }, 1500);
  };

  const summary = (
    <div className="booking-summary card">
      <SportImage src={event.image} sport={event.sport} alt={tx(event.title)} className="bs-thumb" iconSize={30} />
      <div className="grow">
        <h3>{tx(event.title)}</h3>
        <p className="muted small row gap-xs"><MapPin size={13} aria-hidden="true" />{tx(loc?.name)}</p>
        <p className="muted small row gap-xs"><CalendarDays size={13} aria-hidden="true" />{formatDate(event.date, lang)} · <Clock size={13} aria-hidden="true" /><span className="num">{formatTime(event.time, lang)}</span></p>
      </div>
    </div>
  );

  if (step === 2) {
    return (
      <div className="page success-page">
        <div className="success-burst" aria-hidden="true"><span className="ring" /><CheckCircle2 size={56} /></div>
        <h1>{isFree ? t('booking.successFreeTitle') : t('booking.successTitle')}</h1>
        <p className="muted">{t('booking.successText')}</p>
        {summary}
        <div className="receipt card">
          <div className="row between"><span className="muted">{t('booking.bookingRef')}</span><strong className="num">#{(bookingId || '').slice(-6).toUpperCase()}</strong></div>
          <div className="row between"><span className="muted">{t('booking.paid')}</span><strong className="num">{formatPrice(total)}</strong></div>
          <div className="row between"><span className="muted">{t('bookings.bookingStatus')}</span><span className="badge badge-warning">{t('status.pending')}</span></div>
        </div>
        <p className="demo-note center"><Info size={14} aria-hidden="true" />{t('common.demoBadge')}</p>
        <div className="stack">
          <Button full onClick={() => navigate('/player/bookings', { replace: true })}>{t('booking.goToBookings')}</Button>
          <Button full variant="ghost" onClick={() => navigate('/player', { replace: true })}>{t('booking.backHome')}</Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <TopBar
        title={step === 0 ? t('booking.reviewTitle') : t('booking.paymentTitle')}
        right={<span className="topbar-spacer" />}
      />
      <div className="page with-cta booking-page">
        <Steps step={step} />
        {summary}

        {step === 0 && (
          <>
            <div className="card pad">
              <div className="row between line"><span className="muted">{t('booking.player')}</span><strong>{tx(data.profile.name)}</strong></div>
              <div className="row between line"><span className="muted">{t('event.level')}</span><LevelBadge level={event.level} subtle /></div>
              <div className="row between line"><span className="muted">{t('event.duration')}</span><strong>{t('common.minutes', { n: event.duration })}</strong></div>
            </div>
            <div className="card pad">
              <h3 className="card-title">{t('booking.summary')}</h3>
              <div className="row between line"><span className="muted">{t('booking.subtotal')}</span><span className="num">{formatPrice(event.price)}</span></div>
              {!isFree && <div className="row between line"><span className="muted">{t('booking.serviceFee')}</span><span className="num">{formatPrice(fee)}</span></div>}
              <div className="row between line total"><span>{t('booking.total')}</span><strong className="num">{formatPrice(total)}</strong></div>
            </div>
            <div className="notes card pad">
              <h3 className="card-title">{t('booking.notesTitle')}</h3>
              <ul>
                <li><Check size={15} aria-hidden="true" />{t('booking.note1')}</li>
                <li><Check size={15} aria-hidden="true" />{t('booking.note2')}</li>
              </ul>
            </div>
            {fit !== 'match' && <LevelFitNote event={event} />}
            {needsAck && (
              <>
                <label className={`checkbox ${levelAckError ? 'error' : ''}`}>
                  <input type="checkbox" checked={levelAck} onChange={(e) => { setLevelAck(e.target.checked); setLevelAckError(false); }} />
                  <span className="check-box" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>
                  <span>{t('booking.levelWarnAck')}</span>
                </label>
                {levelAckError && <p className="field-error" role="alert">{t('booking.levelWarnError')}</p>}
              </>
            )}
            <label className={`checkbox ${agreeError ? 'error' : ''}`}>
              <input type="checkbox" checked={agree} onChange={(e) => { setAgree(e.target.checked); setAgreeError(false); }} />
              <span className="check-box" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>
              <span>{t('booking.agree')}</span>
            </label>
            {agreeError && <p className="field-error" role="alert">{t('booking.agreeError')}</p>}
          </>
        )}

        {step === 1 && (
          <>
            <div className="demo-pay-banner">
              <ShieldCheck size={22} aria-hidden="true" />
              <div>
                <strong>{t('booking.demoPayment')}</strong>
                <p>{t('booking.demoPaymentText')}</p>
              </div>
            </div>
            <div className="card pad">
              <h3 className="card-title">{t('booking.method')}</h3>
              <div className="pay-methods" role="radiogroup" aria-label={t('booking.method')}>
                {METHODS.map(({ id: mid, icon: Icon, key }) => (
                  <button key={mid} role="radio" aria-checked={method === mid} className={`pay-method ${method === mid ? 'active' : ''}`} onClick={() => setMethod(mid)}>
                    <Icon size={20} aria-hidden="true" />
                    <span className="grow">{t(key)}</span>
                    <span className="radio" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
            <div className="card pad">
              <div className="row between line total"><span>{t('booking.total')}</span><strong className="num">{formatPrice(total)}</strong></div>
            </div>
          </>
        )}

        <div className="cta-bar">
          {step === 0 ? (
            <Button full onClick={confirmReview}>{t('booking.confirmBooking')}</Button>
          ) : (
            <Button full loading={processing} onClick={pay}>
              {processing ? t('booking.processing') : t('booking.payNow', { amount: formatPrice(total) })}
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
