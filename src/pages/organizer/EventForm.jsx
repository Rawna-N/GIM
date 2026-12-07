import { useMemo, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, ImagePlus, CalendarX, AlertCircle, Repeat } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { DEMO_ORGANIZER_ID, IMAGE_LIBRARY, LEVELS, SPORTS } from '../../data/sports.js';
import { todayISO } from '../../utils/date.js';
import TopBar from '../../components/TopBar.jsx';
import Button from '../../components/Button.jsx';
import Chip from '../../components/Chip.jsx';
import SportIcon from '../../components/SportIcon.jsx';
import SportImage from '../../components/SportImage.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { FormField, Input, Select, Textarea } from '../../components/FormField.jsx';

const EMPTY = { title: '', sport: '', description: '', image: null, location: '', date: '', time: '', duration: '90', price: '', capacity: '', level: '' };

// Resize an uploaded image in the browser so it fits comfortably in localStorage.
function resizeImage(file, max = 900) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function EventForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, tx, lang, getEvent, getLocation, saveEvent, showToast, registeredCount } = useApp();
  const existing = id ? getEvent(id) : null;
  const isEdit = Boolean(id);
  const fileRef = useRef();

  const initial = useMemo(() => {
    if (!existing) return EMPTY;
    return {
      ...EMPTY,
      ...existing,
      title: tx(existing.title),
      description: tx(existing.description),
      location: tx(getLocation(existing)?.name),
      duration: String(existing.duration),
      price: String(existing.price),
      capacity: String(existing.capacity),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existing?.id, lang]);

  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [weeks, setWeeks] = useState('4');
  const [uploaded, setUploaded] = useState(existing?.image?.startsWith('data:') ? existing.image : null);

  if (isEdit && (!existing || existing.status === 'deleted' || existing.organizerId !== DEMO_ORGANIZER_ID)) {
    return (
      <>
        <TopBar title={t('form.editTitle')} backTo="/organizer/events" />
        <div className="page"><EmptyState icon={CalendarX} title={t('event.notFound')} /></div>
      </>
    );
  }

  const minCapacity = existing ? registeredCount(existing) : 0;

  const validate = (v) => {
    const e = {};
    const req = t('form.errors.required');
    if (!v.title.trim()) e.title = req; else if (v.title.trim().length < 3) e.title = t('form.errors.titleShort');
    if (!v.sport) e.sport = req;
    if (!v.description.trim()) e.description = req; else if (v.description.trim().length < 10) e.description = t('form.errors.descriptionShort');
    if (!v.location.trim()) e.location = req; else if (v.location.trim().length < 3) e.location = t('form.errors.locationShort');
    if (!v.date) e.date = req; else if (v.date < todayISO() && (!existing || v.date !== existing.date)) e.date = t('form.errors.datePast');
    if (!v.time) e.time = req;
    const dur = Number(v.duration);
    if (v.duration === '') e.duration = req; else if (!Number.isFinite(dur) || dur < 15 || dur > 480) e.duration = t('form.errors.durationRange');
    const price = Number(v.price);
    if (v.price === '') e.price = req; else if (!Number.isFinite(price) || price < 0 || price > 2000) e.price = t('form.errors.priceRange');
    const cap = Number(v.capacity);
    if (v.capacity === '') e.capacity = req;
    else if (!Number.isInteger(cap) || cap < 1 || cap > 200) e.capacity = t('form.errors.capacityRange');
    else if (cap < minCapacity) e.capacity = t('form.errors.capacityBelow', { n: minCapacity });
    if (!v.level) e.level = req;
    return e;
  };

  const set = (key, value) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (submitted) setErrors(validate(next));
  };

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImage(file);
      setUploaded(dataUrl);
      set('image', dataUrl);
      setErrors((er) => ({ ...er, image: undefined }));
    } catch {
      setErrors((er) => ({ ...er, image: t('form.errors.imageTooLarge') }));
    }
    e.target.value = '';
  };

  const onSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = document.querySelector('.field.has-error');
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    // Keep bilingual seed content: only replace the language being edited.
    const mergeText = (orig, value) => (orig && typeof orig === 'object'
      ? (orig[lang] === value.trim() ? orig : { ...orig, [lang]: value.trim() })
      : value.trim());
    const payload = {
      title: mergeText(existing?.title, values.title),
      description: mergeText(existing?.description, values.description),
      sport: values.sport,
      image: values.image || null,
      // Keep the original venue if the organizer didn't change the text; otherwise store what she typed.
      ...(existing && !existing.locationName && values.location.trim() === tx(getLocation(existing)?.name)
        ? { locationId: existing.locationId, locationName: undefined }
        : { locationId: undefined, locationName: values.location.trim() }),
      date: values.date,
      time: values.time,
      duration: Number(values.duration),
      price: Number(values.price),
      capacity: Number(values.capacity),
      level: values.level,
    };
    const repeatWeeks = !isEdit && repeat ? Number(weeks) : 1;
    const savedId = saveEvent(payload, existing?.id, { repeatWeeks });
    showToast(isEdit ? t('form.updatedToast') : repeatWeeks > 1 ? t('form.createdSeriesToast', { n: repeatWeeks }) : t('form.createdToast'));
    navigate(`/organizer/event/${savedId}`, { replace: true });
  };

  const errorCount = Object.values(errors).filter(Boolean).length;
  const imageOptions = [...IMAGE_LIBRARY, ...(uploaded ? [{ id: 'upload', src: uploaded }] : [])];

  return (
    <>
      <TopBar title={isEdit ? t('form.editTitle') : t('form.createTitle')} back={isEdit} backTo={isEdit ? `/organizer/event/${id}` : undefined} />
      <form className="page event-form" onSubmit={onSubmit} noValidate>
        {submitted && errorCount > 0 && (
          <div className="form-alert" role="alert"><AlertCircle size={18} />{t('form.fixErrors')}</div>
        )}

        <FormField label={t('form.titleLabel')} htmlFor="f-title" error={errors.title}>
          <Input id="f-title" value={values.title} maxLength={60} placeholder={t('form.titlePlaceholder')} onChange={(e) => set('title', e.target.value)} />
        </FormField>

        <FormField label={t('form.sportLabel')} error={errors.sport}>
          <div className="sport-picker">
            {SPORTS.map((s) => (
              <button type="button" key={s.id} className={`sport-pick tile-${s.id} ${values.sport === s.id ? 'active' : ''}`} onClick={() => set('sport', s.id)} aria-pressed={values.sport === s.id}>
                <SportIcon sport={s.id} size={22} />
                <span>{t(`sports.${s.id}`)}</span>
              </button>
            ))}
          </div>
        </FormField>

        <FormField label={t('form.descriptionLabel')} htmlFor="f-desc" error={errors.description}>
          <Textarea id="f-desc" rows={4} maxLength={500} value={values.description} placeholder={t('form.descriptionPlaceholder')} onChange={(e) => set('description', e.target.value)} />
        </FormField>

        <FormField label={t('form.imageLabel')} hint={t('form.imageHint')} error={errors.image}>
          <div className="image-picker">
            <button type="button" className={`img-opt ${!values.image ? 'active' : ''}`} onClick={() => set('image', null)} aria-pressed={!values.image}>
              <SportImage src={null} sport={values.sport || 'running'} iconSize={24} />
              <span className="img-opt-label">{t('form.sportCover')}</span>
              {!values.image && <span className="img-check"><Check size={13} strokeWidth={3} /></span>}
            </button>
            {imageOptions.map((img) => (
              <button type="button" key={img.id} className={`img-opt ${values.image === img.src ? 'active' : ''}`} onClick={() => set('image', img.src)} aria-pressed={values.image === img.src}>
                <img src={img.src} alt="" />
                {values.image === img.src && <span className="img-check"><Check size={13} strokeWidth={3} /></span>}
              </button>
            ))}
            <button type="button" className="img-opt upload" onClick={() => fileRef.current?.click()}>
              <ImagePlus size={22} />
              <span className="img-opt-label">{t('form.upload')}</span>
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={onUpload} />
          </div>
        </FormField>

        <FormField label={t('form.locationLabel')} htmlFor="f-loc" error={errors.location} hint={t('form.locationHint')}>
          <Input id="f-loc" icon={MapPin} value={values.location} maxLength={80} placeholder={t('form.locationPlaceholder')} onChange={(e) => set('location', e.target.value)} />
        </FormField>

        <div className="form-grid">
          <FormField label={t('form.dateLabel')} htmlFor="f-date" error={errors.date}>
            <Input id="f-date" type="date" min={todayISO()} value={values.date} onChange={(e) => set('date', e.target.value)} />
          </FormField>
          <FormField label={t('form.timeLabel')} htmlFor="f-time" error={errors.time}>
            <Input id="f-time" type="time" value={values.time} onChange={(e) => set('time', e.target.value)} />
          </FormField>
          <FormField label={t('form.durationLabel')} htmlFor="f-dur" error={errors.duration}>
            <Input id="f-dur" type="number" inputMode="numeric" min={15} max={480} step={15} value={values.duration} onChange={(e) => set('duration', e.target.value)} />
          </FormField>
          <FormField label={t('form.priceLabel')} htmlFor="f-price" error={errors.price} hint={t('form.priceHint')}>
            <Input id="f-price" type="number" inputMode="decimal" min={0} value={values.price} onChange={(e) => set('price', e.target.value)} />
          </FormField>
        </div>

        <FormField label={t('form.capacityLabel')} htmlFor="f-cap" error={errors.capacity}>
          <Input id="f-cap" type="number" inputMode="numeric" min={1} max={200} value={values.capacity} onChange={(e) => set('capacity', e.target.value)} />
        </FormField>

        <FormField label={t('form.levelLabel')} error={errors.level}>
          <div className="chip-wrap">
            {LEVELS.map((l) => (
              <Chip key={l} active={values.level === l} onClick={() => set('level', l)}>{t(`levels.${l}`)}</Chip>
            ))}
          </div>
        </FormField>

        {!isEdit && (
          <div className="repeat-box card pad">
            <label className="checkbox">
              <input type="checkbox" id="f-repeat" checked={repeat} onChange={(e) => setRepeat(e.target.checked)} />
              <span className="check-box" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>
              <span className="row gap-xs"><Repeat size={16} aria-hidden="true" /><strong>{t('form.repeatLabel')}</strong></span>
            </label>
            <p className="field-hint">{t('form.repeatHint')}</p>
            {repeat && (
              <FormField label={t('form.repeatWeeks')} htmlFor="f-weeks">
                <Select id="f-weeks" value={weeks} onChange={(e) => setWeeks(e.target.value)}>
                  {[2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{t('form.weeksOption', { n })}</option>)}
                </Select>
              </FormField>
            )}
          </div>
        )}

        <Button type="submit" full size="lg" className="top-gap">{isEdit ? t('form.submitEdit') : t('form.submitCreate')}</Button>
      </form>
    </>
  );
}
