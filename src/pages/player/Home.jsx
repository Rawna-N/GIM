import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Gauge, Search, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { SPORTS } from '../../data/sports.js';
import { DEMO_PLAYER_ID } from '../../data/sports.js';
import { isPast, eventDateTime } from '../../utils/date.js';
import HomeHeader from '../../components/HomeHeader.jsx';
import EventCard from '../../components/EventCard.jsx';
import SportIcon from '../../components/SportIcon.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { Ticket } from 'lucide-react';

export default function PlayerHome() {
  const { t, tx, events, data, seatsLeft } = useApp();
  const navigate = useNavigate();

  const upcomingEvents = useMemo(
    () => events.filter((e) => !isPast(e)).sort((a, b) => eventDateTime(a) - eventDateTime(b)),
    [events]
  );

  const featured = upcomingEvents.filter((e) => e.featured).slice(0, 5);

  const myUpcoming = useMemo(() => data.bookings
    .filter((b) => b.playerId === DEMO_PLAYER_ID && (b.status === 'pending' || b.status === 'confirmed'))
    .map((b) => ({ booking: b, event: events.find((e) => e.id === b.eventId) }))
    .filter((x) => x.event && !isPast(x.event))
    .sort((a, b) => eventDateTime(a.event) - eventDateTime(b.event)), [data.bookings, events]);

  const recommended = useMemo(() => {
    const prefs = data.profile.preferredSports || [];
    const bookedIds = new Set(myUpcoming.map((x) => x.event.id));
    const levelOk = (e) => {
      const lvl = data.quizResults[e.sport]?.level;
      return e.level === 'all' || !lvl || e.level === lvl;
    };
    return upcomingEvents
      .filter((e) => !bookedIds.has(e.id) && seatsLeft(e) > 0)
      .map((e) => ({ e, score: (prefs.includes(e.sport) ? 2 : 0) + (levelOk(e) ? 1 : 0) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => x.e);
  }, [upcomingEvents, data.profile.preferredSports, data.quizResults, myUpcoming, seatsLeft]);

  const assessedCount = Object.keys(data.quizResults).length;

  return (
    <>
      <HomeHeader audience="player" base="/player" />
      <div className="page">
        <div className="greeting">
          <h1>{t('home.greeting', { name: tx(data.profile.name) })} <span aria-hidden="true">👋</span></h1>
          <p>{t('home.greetingSub')}</p>
        </div>

        <form
          className="search-bar"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const q = new FormData(e.currentTarget).get('q');
            navigate(`/player/discover${q ? `?q=${encodeURIComponent(q)}` : ''}`);
          }}
        >
          <Search size={18} aria-hidden="true" />
          <input name="q" type="search" placeholder={t('home.searchPlaceholder')} aria-label={t('home.searchPlaceholder')} />
        </form>

        <Link to="/player/assistant" className="ai-entry">
          <span className="ai-entry-icon" aria-hidden="true"><Sparkles size={22} /></span>
          <span className="grow">
            <strong>{t('assistant.entryTitle')}</strong>
            <span>{t('assistant.entryText')}</span>
          </span>
          <ChevronRight size={20} className="flip-rtl" aria-hidden="true" />
        </Link>

        <section className="section">
          <div className="section-head"><h2>{t('home.categories')}</h2></div>
          <div className="sport-tiles">
            {SPORTS.map((s) => (
              <Link key={s.id} to={`/player/discover?sport=${s.id}`} className={`sport-tile tile-${s.id}`}>
                <span className="sport-tile-icon"><SportIcon sport={s.id} size={24} /></span>
                <span>{t(`sports.${s.id}`)}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <h2>{t('home.featured')}</h2>
            <Link to="/player/discover" className="link">{t('common.seeAll')}</Link>
          </div>
          <div className="h-scroll">
            {featured.map((e) => <EventCard key={e.id} event={e} variant="featured" />)}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <h2>{t('home.upcoming')}</h2>
            {myUpcoming.length > 0 && <Link to="/player/bookings" className="link">{t('common.seeAll')}</Link>}
          </div>
          {myUpcoming.length === 0 ? (
            <div className="card pad"><EmptyState icon={Ticket} title={t('home.noUpcoming')} /></div>
          ) : (
            <div className="stack">
              {myUpcoming.slice(0, 3).map(({ booking, event }) => (
                <div key={booking.id} className="upcoming-wrap">
                  <EventCard event={event} variant="compact" />
                </div>
              ))}
            </div>
          )}
        </section>

        {assessedCount < 4 && (
          <Link to="/player/skills" className="quiz-banner">
            <span className="qb-icon"><Gauge size={26} /></span>
            <span className="grow">
              <span className="qb-title">{t('home.quizBannerTitle')}</span>
              <span className="qb-text">{t('home.quizBannerText')}</span>
            </span>
            <span className="qb-cta"><ChevronRight size={20} className="flip-rtl" /></span>
          </Link>
        )}

        <section className="section">
          <div className="section-head"><h2>{t('home.recommended')}</h2></div>
          <p className="section-sub"><Sparkles size={13} aria-hidden="true" /> {t('home.recommendedHint')}</p>
          <div className="stack">
            {recommended.map((e) => <EventCard key={e.id} event={e} />)}
          </div>
        </section>
      </div>
    </>
  );
}
