import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Bot, CalendarDays, Clock, MapPin, RotateCcw, SendHorizontal, Sparkles, WifiOff } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { DEMO_PLAYER_ID, HOME_AREAS, levelFit } from '../../data/sports.js';
import { formatDate, formatTime } from '../../utils/date.js';
import { findMatches, parseLocal, parseWithClaude, probeClaude } from '../../assistant/engine.js';
import TopBar from '../../components/TopBar.jsx';
import Button from '../../components/Button.jsx';
import SportImage from '../../components/SportImage.jsx';
import SportIcon from '../../components/SportIcon.jsx';
import { LevelBadge } from '../../components/Badges.jsx';
import { LevelFitNote } from '../../components/Extras.jsx';

const STORE = 'gim:assistant';
const SERVICE_FEE = 5;
const newId = () => Math.random().toString(36).slice(2, 10);

function loadChat() {
  try { return JSON.parse(sessionStorage.getItem(STORE)) || []; } catch { return []; }
}

export default function Assistant() {
  const { t, tx, lang, data, events, getEvent, getLocation, seatsLeft, formatPrice, findConflict, createBooking, waitlistFor } = useApp();
  const navigate = useNavigate();
  const [messages, setMessages] = useState(loadChat);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [claudeReady, setClaudeReady] = useState(null);
  const endRef = useRef(null);

  useEffect(() => { probeClaude().then(setClaudeReady); }, []);
  useEffect(() => { sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-40))); }, [messages]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, busy]);

  const push = (...msgs) => setMessages((m) => [...m, ...msgs.map((x) => ({ id: newId(), ...x }))]);
  const patch = (id, change) => setMessages((m) => m.map((x) => (x.id === id ? { ...x, ...change } : x)));

  const myActiveBooking = (eventId) => data.bookings.find((b) => b.eventId === eventId && b.playerId === DEMO_PLAYER_ID && ['pending', 'confirmed', 'waitlisted'].includes(b.status));

  const send = async (raw) => {
    const text = (raw ?? input).trim();
    if (!text || busy) return;
    setInput('');
    push({ role: 'user', text });
    setBusy(true);
    let intent = null;
    let source = 'offline';
    if (claudeReady !== false) {
      intent = await parseWithClaude(text);
      if (intent) source = 'claude';
    }
    if (!intent) intent = parseLocal(text);
    setBusy(false);

    if (intent.offTopic) {
      push({ role: 'bot', source, text: source === 'claude' && intent.reply ? intent.reply : t('assistant.offTopic') });
      return;
    }
    const { results, relaxed, home } = findMatches(intent, {
      events, seatsLeft, quizResults: data.quizResults, homeArea: data.profile.homeArea, findConflict,
    });
    const top = results[0];
    const msgs = [{
      role: 'bot', kind: 'results', source, intent,
      reply: source === 'claude' ? intent.reply : '',
      relaxed, homeArea: home.id,
      results: results.map((r) => ({ eventId: r.event.id, km: r.km })),
    }];
    // "Find it and book it": offer to book the best match right away (the player still confirms).
    if (intent.wantsBooking && top && !top.conflict && !myActiveBooking(top.event.id)) {
      msgs.push({ role: 'bot', kind: 'confirm', eventId: top.event.id, waitlist: top.left <= 0, state: 'open' });
    }
    push(...msgs);
  };

  const askToBook = (eventId) => {
    const ev = getEvent(eventId);
    const conflict = findConflict(ev);
    if (conflict) { push({ role: 'bot', text: t('assistant.conflictMsg', { event: tx(conflict.event.title) }) }); return; }
    push({ role: 'bot', kind: 'confirm', eventId, waitlist: seatsLeft(ev) <= 0, state: 'open' });
  };

  const confirmBooking = (msg) => {
    const ev = getEvent(msg.eventId);
    if (!ev || ev.status === 'deleted') { patch(msg.id, { state: 'done' }); push({ role: 'bot', text: t('booking.unavailable') }); return; }
    if (myActiveBooking(ev.id)) { patch(msg.id, { state: 'done' }); push({ role: 'bot', text: t('event.alreadyBooked') }); return; }
    const conflict = findConflict(ev);
    if (conflict) { patch(msg.id, { state: 'done' }); push({ role: 'bot', text: t('assistant.conflictMsg', { event: tx(conflict.event.title) }) }); return; }
    const full = seatsLeft(ev) <= 0;
    createBooking(ev.id, { waitlist: full });
    patch(msg.id, { state: 'done' });
    const total = Number(ev.price) > 0 ? formatPrice(Number(ev.price) + SERVICE_FEE) : '';
    push({
      role: 'bot', kind: 'booked', eventId: ev.id,
      text: full
        ? t('assistant.bookedWait', { n: waitlistFor(ev.id).length + 1, event: tx(ev.title) })
        : Number(ev.price) > 0 ? t('assistant.booked', { event: tx(ev.title), total }) : t('assistant.bookedFree', { event: tx(ev.title) }),
    });
  };

  const declineBooking = (msg) => { patch(msg.id, { state: 'done' }); push({ role: 'bot', text: t('assistant.declined') }); };

  const summaryChips = (intent) => {
    const chips = [];
    if (intent.sport !== 'any') chips.push(t(`sports.${intent.sport}`));
    if (intent.level === 'mine') chips.push(t('assistant.myLevel'));
    else if (intent.level !== 'any') chips.push(t(`levels.${intent.level}`));
    if (intent.dates?.length) chips.push(intent.dates.slice(0, 3).map((d) => formatDate(d, lang, { weekday: 'short', day: 'numeric' })).join(lang === 'ar' ? '، ' : ', '));
    if (intent.timeOfDay !== 'any') chips.push(t(`assistant.times.${intent.timeOfDay}`));
    if (intent.nearMe) chips.push(t('assistant.near'));
    if (intent.freeOnly) chips.push(t('assistant.freeOnly'));
    else if (intent.maxPrice > 0) chips.push(t('assistant.maxPrice', { n: intent.maxPrice }));
    return chips.length ? chips : [t('assistant.anything')];
  };

  const renderResult = (r, i, msg) => {
    const ev = getEvent(r.eventId);
    if (!ev || ev.status === 'deleted') return null;
    const loc = getLocation(ev);
    const left = seatsLeft(ev);
    const mine = myActiveBooking(ev.id);
    const conflict = !mine && findConflict(ev);
    const fit = levelFit(ev.level, data.quizResults[ev.sport]?.level);
    return (
      <article key={ev.id} className={`ai-result card ${i === 0 ? 'top' : ''}`}>
        {i === 0 && <span className="ai-best"><Sparkles size={12} aria-hidden="true" />{t('assistant.bestMatch')}</span>}
        <button className="ai-result-main" onClick={() => navigate(`/player/event/${ev.id}`)} aria-label={`${t('assistant.details')}: ${tx(ev.title)}`}>
          <SportImage src={ev.image} sport={ev.sport} alt="" className="ai-thumb" iconSize={24} />
          <div className="grow">
            <span className="ec-sport"><SportIcon sport={ev.sport} size={12} />{t(`sports.${ev.sport}`)}</span>
            <h4>{tx(ev.title)}</h4>
            <p className="bk-meta nowrap"><CalendarDays size={12} aria-hidden="true" />{formatDate(ev.date, lang)}<Clock size={12} aria-hidden="true" className="meta-gap" /><span className="num">{formatTime(ev.time, lang)}</span></p>
            <p className="bk-meta"><MapPin size={12} aria-hidden="true" /><span className="truncate">{tx(loc?.name)}</span></p>
            {msg.intent.nearMe && r.km != null && <p className="ai-km num">{t('assistant.kmFrom', { km: r.km.toFixed(1), area: tx(findArea(msg.homeArea)?.name) })}</p>}
          </div>
        </button>
        <div className="ai-result-foot">
          <LevelBadge level={ev.level} subtle />
          {fit !== 'match' && fit !== 'unknown' && <span className="badge badge-warning"><AlertTriangle size={11} aria-hidden="true" />{t('assistant.levelDiff')}</span>}
          <strong className="num ai-price">{formatPrice(ev.price)}</strong>
          {mine ? (
            <span className="badge badge-success">{t('assistant.alreadyBooked')}</span>
          ) : conflict ? (
            <span className="badge badge-danger">{t('assistant.conflictShort')}</span>
          ) : (
            <Button size="sm" variant={left > 0 ? 'primary' : 'secondary'} onClick={() => askToBook(ev.id)}>
              {left > 0 ? t('assistant.bookThis') : t('assistant.joinWaitlist')}
            </Button>
          )}
        </div>
      </article>
    );
  };

  const renderConfirm = (msg) => {
    const ev = getEvent(msg.eventId);
    if (!ev) return null;
    const isFree = Number(ev.price) === 0;
    const total = formatPrice(Number(ev.price) + (isFree ? 0 : SERVICE_FEE));
    const params = { event: tx(ev.title), date: formatDate(ev.date, lang, { weekday: 'long', day: 'numeric', month: 'short' }), time: formatTime(ev.time, lang), total };
    const text = msg.waitlist ? t('assistant.confirmWaitlist', params) : isFree ? t('assistant.confirmFree', params) : t('assistant.confirmText', params);
    return (
      <div className="ai-confirm card" data-testid="ai-confirm">
        <strong>{t('assistant.confirmTitle')}</strong>
        <p>{text}</p>
        <LevelFitNote event={ev} compact />
        {msg.state === 'open' && (
          <div className="row gap-sm">
            <Button size="sm" className="grow" onClick={() => confirmBooking(msg)}>
              {msg.waitlist ? t('assistant.joinWaitlist') : isFree ? t('assistant.confirmYesFree') : t('assistant.confirmYes')}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => declineBooking(msg)}>{t('assistant.notNow')}</Button>
          </div>
        )}
      </div>
    );
  };

  const renderBot = (msg) => {
    if (msg.kind === 'results') {
      const n = msg.results.length;
      return (
        <>
          {msg.reply && <p>{msg.reply}</p>}
          <div className="ai-intent">
            <span className="muted tiny">{t('assistant.searching')}:</span>
            {summaryChips(msg.intent).map((c) => <span key={c} className="ai-chip">{c}</span>)}
          </div>
          {n === 0 ? <p>{t('assistant.none')}</p> : (
            <>
              {msg.relaxed.length > 0 && <p className="muted small">{t('assistant.relaxedNote', { what: msg.relaxed.map((k) => t(`assistant.relax.${k}`)).join(t('assistant.and')) })}</p>}
              <p>{n === 1 ? t('assistant.foundOne') : t('assistant.found', { n })}</p>
              <div className="ai-results">{msg.results.map((r, i) => renderResult(r, i, msg))}</div>
            </>
          )}
        </>
      );
    }
    if (msg.kind === 'confirm') return renderConfirm(msg);
    if (msg.kind === 'booked') {
      return (
        <>
          <p>{msg.text}</p>
          <Button size="sm" variant="secondary" onClick={() => navigate('/player/bookings')}>{t('assistant.viewBookings')}</Button>
        </>
      );
    }
    return <p>{msg.text}</p>;
  };

  const suggestions = ['s1', 's2', 's3', 's4'].map((k) => t(`assistant.${k}`));

  return (
    <div className="assistant-page">
      <TopBar
        title={t('assistant.title')}
        right={messages.length > 0
          ? <button className="icon-btn" onClick={() => setMessages([])} aria-label={t('assistant.newChat')} title={t('assistant.newChat')}><RotateCcw size={18} /></button>
          : null}
      />
      <div className="ai-mode">
        {claudeReady === null ? null : claudeReady ? (
          <span className="badge badge-purple" data-testid="ai-mode"><Sparkles size={12} aria-hidden="true" />{t('assistant.modeClaude')}</span>
        ) : (
          <span className="badge badge-neutral" data-testid="ai-mode" title={t('assistant.modeOfflineHint')}><WifiOff size={12} aria-hidden="true" />{t('assistant.modeOffline')}</span>
        )}
        {claudeReady === false && <span className="tiny muted">{t('assistant.modeOfflineHint')}</span>}
      </div>

      <div className="ai-thread" aria-live="polite">
        <div className="ai-msg bot">
          <span className="ai-avatar" aria-hidden="true"><Bot size={16} /></span>
          <div className="ai-bubble"><p>{t('assistant.welcome', { name: tx(data.profile.name) })}</p></div>
        </div>
        {messages.map((m) => (
          m.role === 'user' ? (
            <div key={m.id} className="ai-msg user"><div className="ai-bubble">{m.text}</div></div>
          ) : (
            <div key={m.id} className="ai-msg bot">
              <span className="ai-avatar" aria-hidden="true"><Bot size={16} /></span>
              <div className="ai-bubble wide">{renderBot(m)}</div>
            </div>
          )
        ))}
        {busy && (
          <div className="ai-msg bot">
            <span className="ai-avatar" aria-hidden="true"><Bot size={16} /></span>
            <div className="ai-bubble typing"><span /><span /><span /><span className="sr-only">{t('assistant.thinking')}</span></div>
          </div>
        )}
        {messages.length === 0 && (
          <div className="ai-suggestions">
            {suggestions.map((s) => <button key={s} className="ai-suggestion" onClick={() => send(s)}>{s}</button>)}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form className="ai-composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input
          className="input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('assistant.placeholder')}
          aria-label={t('assistant.placeholder')}
          maxLength={300}
          dir="auto"
        />
        <button type="submit" className="ai-send" disabled={!input.trim() || busy} aria-label={t('assistant.send')}>
          <SendHorizontal size={19} className="flip-rtl" />
        </button>
      </form>
    </div>
  );
}

function findArea(id) {
  return HOME_AREAS.find((a) => a.id === id);
}
