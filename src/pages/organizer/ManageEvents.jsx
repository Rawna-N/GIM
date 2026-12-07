import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, CalendarRange, Eye, MapPin, Pencil, Plus, Trash2, Users, Wallet, Hourglass } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { eventDateTime, formatDate, formatTime, isPast } from '../../utils/date.js';
import useOrganizerData from './useOrganizerData.js';
import Segmented from '../../components/Segmented.jsx';
import SportImage from '../../components/SportImage.jsx';
import SportIcon from '../../components/SportIcon.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Button from '../../components/Button.jsx';
import { StatusBadge } from '../../components/Badges.jsx';
import { SeriesBadge } from '../../components/Extras.jsx';
import { ConfirmDialog } from '../../components/Modal.jsx';

export function eventStatus(event, left) {
  if (isPast(event)) return 'ended';
  if (left <= 0) return 'fullStatus';
  return 'active';
}

export default function ManageEvents() {
  const { t, tx, lang, getLocation, registeredCount, seatsLeft, formatPrice, deleteEvent, showToast, waitlistFor } = useApp();
  const navigate = useNavigate();
  const { events } = useOrganizerData();
  const [filter, setFilter] = useState('upcoming');
  const [toDelete, setToDelete] = useState(null);

  const upcoming = events.filter((e) => !isPast(e)).sort((a, b) => eventDateTime(a) - eventDateTime(b));
  const past = events.filter((e) => isPast(e)).sort((a, b) => eventDateTime(b) - eventDateTime(a));
  const list = filter === 'upcoming' ? upcoming : filter === 'past' ? past : [...upcoming, ...past];

  return (
    <div className="page">
      <div className="page-head row between">
        <div>
          <h1>{t('org.manageTitle')}</h1>
          <p>{t('org.manageSubtitle')}</p>
        </div>
        <Button size="sm" icon={Plus} onClick={() => navigate('/organizer/create')}>{t('nav.create')}</Button>
      </div>

      <Segmented
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'upcoming', label: t('org.filterUpcoming'), count: upcoming.length },
          { value: 'past', label: t('org.filterPast'), count: past.length },
          { value: 'all', label: t('org.filterAll'), count: events.length },
        ]}
      />

      {list.length === 0 ? (
        <EmptyState icon={CalendarRange} title={t('org.noEvents')} text={t('org.noEventsText')}
          action={<Button icon={Plus} onClick={() => navigate('/organizer/create')}>{t('org.createEvent')}</Button>} />
      ) : (
        <div className="stack top-gap">
          {list.map((e) => {
            const loc = getLocation(e);
            const reg = registeredCount(e);
            const left = seatsLeft(e);
            const pct = Math.min(100, Math.round((reg / e.capacity) * 100));
            return (
              <article key={e.id} className="org-event card">
                <button className="oe-main" onClick={() => navigate(`/organizer/event/${e.id}`)}>
                  <SportImage src={e.image} sport={e.sport} alt={tx(e.title)} className="oe-thumb" iconSize={30} />
                  <div className="grow">
                    <div className="row between gap-xs">
                      <span className="ec-sport"><SportIcon sport={e.sport} size={13} />{t(`sports.${e.sport}`)}</span>
                      <StatusBadge status={eventStatus(e, left)} />
                    </div>
                    <h3>{tx(e.title)}</h3>
                    {e.seriesTotal && <SeriesBadge event={e} />}
                    <p className="bk-meta"><CalendarDays size={13} aria-hidden="true" />{formatDate(e.date, lang)} · <span className="num">{formatTime(e.time, lang)}</span></p>
                    <p className="bk-meta"><MapPin size={13} aria-hidden="true" /><span className="truncate">{tx(loc?.name)}</span></p>
                  </div>
                </button>
                <div className="oe-stats">
                  <span><Wallet size={14} aria-hidden="true" /><span className="num">{formatPrice(e.price)}</span></span>
                  <span><Users size={14} aria-hidden="true" />{t('org.registered')}: <strong className="num">{reg}/{e.capacity}</strong></span>
                  {waitlistFor(e.id).length > 0 && <span><Hourglass size={14} aria-hidden="true" />{t('event.waitlistCount', { n: waitlistFor(e.id).length })}</span>}
                </div>
                <div className="capacity-bar sm"><span style={{ width: `${pct}%` }} className={pct >= 100 ? 'full' : ''} /></div>
                <div className="oe-actions">
                  <button onClick={() => navigate(`/organizer/event/${e.id}`)}><Eye size={16} />{t('common.viewDetails')}</button>
                  <button onClick={() => navigate(`/organizer/event/${e.id}#participants`)}><Users size={16} />{t('org.participants')}</button>
                  <button onClick={() => navigate(`/organizer/event/${e.id}/edit`)} aria-label={t('common.edit')}><Pencil size={16} />{t('common.edit')}</button>
                  <button className="danger" onClick={() => setToDelete(e)} aria-label={t('common.delete')}><Trash2 size={16} /></button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        icon={Trash2}
        title={t('org.deleteTitle')}
        text={toDelete ? t('org.deleteText', { event: tx(toDelete.title) }) : ''}
        confirmLabel={t('org.deleteConfirm')}
        onConfirm={() => { deleteEvent(toDelete.id); setToDelete(null); showToast(t('org.deletedToast')); }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
