import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpDown, Gauge, SearchX, Search, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { LEVELS, LOCATIONS, SPORTS, levelFit } from '../../data/sports.js';
import { eventDateTime, isPast } from '../../utils/date.js';
import EventCard from '../../components/EventCard.jsx';
import Chip from '../../components/Chip.jsx';
import SportIcon from '../../components/SportIcon.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Button from '../../components/Button.jsx';
import { Sheet } from '../../components/Modal.jsx';
import { FormField, Select } from '../../components/FormField.jsx';

const SORTS = ['date', 'priceLow', 'priceHigh', 'seats'];

// Filter key: a known venue id, or the text an organizer typed.
const locationKey = (e) => (e.locationName ? `custom:${e.locationName.trim().toLowerCase()}` : e.locationId);

export default function Discover() {
  const { t, tx, events, getLocation, seatsLeft, data } = useApp();
  const [params, setParams] = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);

  const q = params.get('q') || '';
  const sport = params.get('sport') || 'all';
  const level = params.get('level') || 'all';
  const location = params.get('location') || 'all';
  const sort = params.get('sort') || 'date';
  const fit = params.get('fit') === '1';

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all' || (key === 'sort' && value === 'date')) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const customLocations = useMemo(() => {
    const seen = new Map();
    events.forEach((e) => { if (e.locationName && !isPast(e)) seen.set(locationKey(e), e.locationName.trim()); });
    return [...seen.entries()];
  }, [events]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = events.filter((e) => {
      if (isPast(e)) return false;
      if (sport !== 'all' && e.sport !== sport) return false;
      if (level !== 'all' && e.level !== level && e.level !== 'all') return false;
      if (location !== 'all' && locationKey(e) !== location) return false;
      if (fit && levelFit(e.level, data.quizResults[e.sport]?.level) !== 'match') return false;
      if (needle) {
        const loc = getLocation(e.locationId);
        const hay = [e.title?.en, e.title?.ar, typeof e.title === 'string' ? e.title : '', t(`sports.${e.sport}`), e.sport,
          loc?.name.en, loc?.name.ar, loc?.district.en, loc?.district.ar, e.locationName].join(' ').toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
    const sorters = {
      date: (a, b) => eventDateTime(a) - eventDateTime(b),
      priceLow: (a, b) => a.price - b.price,
      priceHigh: (a, b) => b.price - a.price,
      seats: (a, b) => seatsLeft(b) - seatsLeft(a),
    };
    return list.sort(sorters[sort] || sorters.date);
  }, [events, q, sport, level, location, sort, fit, data.quizResults, getLocation, seatsLeft, t]);

  const activeFilterCount = [level !== 'all', location !== 'all', sort !== 'date'].filter(Boolean).length;
  const anyFilter = q || sport !== 'all' || fit || activeFilterCount > 0;

  return (
    <>
      <div className="page discover">
        <div className="page-head">
          <h1>{t('discover.title')}</h1>
          <p>{t('discover.subtitle')}</p>
        </div>

        <div className="search-row">
          <div className="search-bar grow">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={q}
              onChange={(e) => setParam('q', e.target.value)}
              placeholder={t('discover.searchPlaceholder')}
              aria-label={t('discover.searchPlaceholder')}
            />
            {q && <button className="clear-x" onClick={() => setParam('q', '')} aria-label={t('discover.clear')}><X size={16} /></button>}
          </div>
          <button className={`icon-btn filter-btn ${activeFilterCount ? 'has-filters' : ''}`} onClick={() => setSheetOpen(true)} aria-label={t('discover.filters')}>
            <SlidersHorizontal size={19} />
            {activeFilterCount > 0 && <span className="dot">{activeFilterCount}</span>}
          </button>
        </div>

        <div className="chip-row h-scroll">
          <Chip active={fit} onClick={() => setParam('fit', fit ? '' : '1')} icon={<Gauge size={15} />}>{t('discover.fitsMe')}</Chip>
          <Chip active={sport === 'all'} onClick={() => setParam('sport', 'all')}>{t('common.all')}</Chip>
          {SPORTS.map((s) => (
            <Chip key={s.id} active={sport === s.id} onClick={() => setParam('sport', s.id)} icon={<SportIcon sport={s.id} size={15} />}>
              {t(`sports.${s.id}`)}
            </Chip>
          ))}
        </div>

        <div className="results-bar">
          <span className="muted">{results.length === 1 ? t('discover.resultsOne') : t('discover.results', { n: results.length })}</span>
          <label className="sort-select">
            <ArrowUpDown size={14} aria-hidden="true" />
            <span className="sr-only">{t('discover.sortBy')}</span>
            <select value={sort} onChange={(e) => setParam('sort', e.target.value)} aria-label={t('discover.sortBy')}>
              {SORTS.map((s) => <option key={s} value={s}>{t(`discover.sort${s[0].toUpperCase()}${s.slice(1)}`)}</option>)}
            </select>
          </label>
        </div>

        {results.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={t('discover.emptyTitle')}
            text={t('discover.emptyText')}
            action={anyFilter && <Button variant="secondary" onClick={() => setParams({}, { replace: true })}>{t('discover.clear')}</Button>}
          />
        ) : (
          <div className="stack">
            {results.map((e) => <EventCard key={e.id} event={e} />)}
          </div>
        )}
      </div>

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={t('discover.filters')}
        footer={(
          <div className="row">
            <Button variant="ghost" onClick={() => { setParams(q ? { q } : {}, { replace: true }); }}>{t('discover.clear')}</Button>
            <Button className="grow" onClick={() => setSheetOpen(false)}>{t('discover.apply')} (<span className="num">{results.length}</span>)</Button>
          </div>
        )}
      >
        <FormField label={t('discover.sport')}>
          <div className="chip-wrap">
            <Chip active={sport === 'all'} onClick={() => setParam('sport', 'all')}>{t('common.all')}</Chip>
            {SPORTS.map((s) => (
              <Chip key={s.id} active={sport === s.id} onClick={() => setParam('sport', s.id)}>{t(`sports.${s.id}`)}</Chip>
            ))}
          </div>
        </FormField>
        <FormField label={t('discover.level')}>
          <div className="chip-wrap">
            <Chip active={level === 'all'} onClick={() => setParam('level', 'all')}>{t('common.all')}</Chip>
            {LEVELS.filter((l) => l !== 'all').map((l) => (
              <Chip key={l} active={level === l} onClick={() => setParam('level', l)}>{t(`levels.${l}`)}</Chip>
            ))}
          </div>
        </FormField>
        <FormField label={t('discover.location')} htmlFor="loc-filter">
          <Select id="loc-filter" value={location} onChange={(e) => setParam('location', e.target.value)}>
            <option value="all">{t('discover.anyLocation')}</option>
            {LOCATIONS.map((l) => <option key={l.id} value={l.id}>{tx(l.name)} – {tx(l.district)}</option>)}
            {customLocations.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </Select>
        </FormField>
        <FormField label={t('discover.sortBy')} htmlFor="sort-filter">
          <Select id="sort-filter" value={sort} onChange={(e) => setParam('sort', e.target.value)}>
            {SORTS.map((s) => <option key={s} value={s}>{t(`discover.sort${s[0].toUpperCase()}${s.slice(1)}`)}</option>)}
          </Select>
        </FormField>
      </Sheet>
    </>
  );
}
