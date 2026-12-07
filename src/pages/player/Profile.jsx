import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Pencil } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { DEMO_PLAYER_ID, HOME_AREAS, SPORTS } from '../../data/sports.js';
import SportIcon from '../../components/SportIcon.jsx';
import Chip from '../../components/Chip.jsx';
import Button from '../../components/Button.jsx';
import SettingsPanel from '../../components/SettingsPanel.jsx';
import { LevelBadge } from '../../components/Badges.jsx';
import { Sheet } from '../../components/Modal.jsx';
import { FormField, Input, Select } from '../../components/FormField.jsx';

export default function PlayerProfile() {
  const { t, tx, data, updateProfile, showToast } = useApp();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');

  const myBookings = data.bookings.filter((b) => b.playerId === DEMO_PLAYER_ID);
  const completed = myBookings.filter((b) => b.status === 'completed').length;
  const prefs = data.profile.preferredSports || [];
  const displayName = tx(data.profile.name);

  const togglePref = (id) => {
    const next = prefs.includes(id) ? prefs.filter((p) => p !== id) : [...prefs, id];
    updateProfile({ preferredSports: next });
  };

  const openEdit = () => { setName(displayName); setNameError(''); setEditing(true); };
  const saveName = () => {
    if (name.trim().length < 2) { setNameError(t('profile.nameError')); return; }
    updateProfile({ name: name.trim() });
    setEditing(false);
    showToast(t('profile.savedToast'));
  };

  return (
    <div className="page">
      <div className="profile-hero">
        <div className="profile-avatar" aria-hidden="true">{displayName.charAt(0).toUpperCase()}</div>
        <div className="grow">
          <h1 className="profile-name">{displayName}</h1>
          <span className="role-pill">{t('profile.player')} · {t('common.jeddah')}</span>
        </div>
        <button className="icon-btn" onClick={openEdit} aria-label={t('profile.editName')}><Pencil size={18} /></button>
      </div>

      <div className="stat-row">
        <div className="mini-stat"><strong className="num">{myBookings.length}</strong><span>{t('profile.bookingsCount')}</span></div>
        <div className="mini-stat"><strong className="num">{completed}</strong><span>{t('profile.completedCount')}</span></div>
        <div className="mini-stat"><strong className="num">{prefs.length}</strong><span>{t('profile.sportsCount')}</span></div>
      </div>

      <section className="section">
        <div className="section-head"><h2>{t('profile.preferredSports')}</h2></div>
        <p className="section-sub">{t('profile.preferredHint')}</p>
        <div className="chip-wrap">
          {SPORTS.map((s) => (
            <Chip key={s.id} active={prefs.includes(s.id)} onClick={() => togglePref(s.id)}
              icon={prefs.includes(s.id) ? <Check size={15} strokeWidth={3} /> : <SportIcon sport={s.id} size={15} />}>
              {t(`sports.${s.id}`)}
            </Chip>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>{t('profile.skillLevels')}</h2>
          <Link to="/player/skills" className="link">{t('common.seeAll')}</Link>
        </div>
        <div className="card levels-card">
          {SPORTS.map((s) => {
            const r = data.quizResults[s.id];
            return (
              <div key={s.id} className="level-row">
                <span className={`lr-icon tile-${s.id}`}><SportIcon sport={s.id} size={18} /></span>
                <span className="grow">
                  <span className="strong">{t(`sports.${s.id}`)}</span>
                  {r && <span className="muted tiny block">{t('profile.score', { score: r.score })}</span>}
                </span>
                {r ? <LevelBadge level={r.level} /> : (
                  <Link to={`/player/quiz/${s.id}`} className="btn btn-sm btn-secondary">{t('profile.takeQuiz')}</Link>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>{t('profile.homeArea')}</h2></div>
        <p className="section-sub">{t('profile.homeAreaHint')}</p>
        <Select id="home-area" aria-label={t('profile.homeArea')} value={data.profile.homeArea || 'rawdah'} onChange={(e) => { updateProfile({ homeArea: e.target.value }); showToast(t('profile.savedToast')); }}>
          {HOME_AREAS.map((a) => <option key={a.id} value={a.id}>{tx(a.name)}</option>)}
        </Select>
      </section>

      <section className="section">
        <div className="section-head"><h2>{t('profile.settings')}</h2></div>
        <SettingsPanel />
      </section>

      <Sheet
        open={editing}
        onClose={() => setEditing(false)}
        title={t('profile.editName')}
        footer={<Button full onClick={saveName}>{t('common.save')}</Button>}
      >
        <FormField label={t('profile.nameLabel')} htmlFor="pname" error={nameError}>
          <Input id="pname" value={name} maxLength={40} onChange={(e) => { setName(e.target.value); setNameError(''); }} autoFocus />
        </FormField>
      </Sheet>
    </div>
  );
}
