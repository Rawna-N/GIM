import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Languages, Moon, Sun, RotateCcw, Repeat, ChevronRight, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { ConfirmDialog } from './Modal.jsx';

// Language + theme + demo controls, shared by player and organizer profiles.
export default function SettingsPanel() {
  const { t, lang, setLang, theme, setTheme, setRole, resetDemoData, showToast } = useApp();
  const navigate = useNavigate();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <>
      <div className="settings card">
        <div className="setting-row">
          <span className="setting-icon"><Languages size={18} /></span>
          <span className="grow setting-label">{t('profile.language')}</span>
          <div className="mini-seg" role="radiogroup" aria-label={t('profile.language')}>
            <button role="radio" aria-checked={lang === 'ar'} className={lang === 'ar' ? 'active' : ''} onClick={() => setLang('ar')} lang="ar">العربية</button>
            <button role="radio" aria-checked={lang === 'en'} className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')} lang="en">English</button>
          </div>
        </div>
        <div className="setting-row">
          <span className="setting-icon">{theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}</span>
          <span className="grow setting-label">{t('profile.theme')}</span>
          <button
            className={`theme-toggle ${theme}`}
            role="switch"
            aria-checked={theme === 'dark'}
            aria-label={`${t('profile.theme')}: ${theme === 'dark' ? t('profile.dark') : t('profile.light')}`}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            <span className="tt-icon sun"><Sun size={14} /></span>
            <span className="tt-icon moon"><Moon size={14} /></span>
            <span className="tt-knob" />
          </button>
          <span className="theme-label">{theme === 'dark' ? t('profile.dark') : t('profile.light')}</span>
        </div>
        <button className="setting-row as-button" onClick={() => { setRole(null); navigate('/'); }}>
          <span className="setting-icon"><Repeat size={18} /></span>
          <span className="grow">
            <span className="setting-label">{t('profile.switchRole')}</span>
            <span className="setting-sub">{t('profile.switchRoleText')}</span>
          </span>
          <ChevronRight size={18} className="flip-rtl muted" />
        </button>
        <button className="setting-row as-button danger" onClick={() => setConfirmReset(true)}>
          <span className="setting-icon"><RotateCcw size={18} /></span>
          <span className="grow setting-label">{t('profile.resetData')}</span>
          <ChevronRight size={18} className="flip-rtl muted" />
        </button>
      </div>
      <p className="demo-note"><ShieldAlert size={14} aria-hidden="true" />{t('profile.demoNote')}</p>
      <ConfirmDialog
        open={confirmReset}
        icon={RotateCcw}
        title={t('profile.resetTitle')}
        text={t('profile.resetText')}
        confirmLabel={t('profile.resetData')}
        onConfirm={() => { resetDemoData(); setConfirmReset(false); showToast(t('profile.resetDone')); }}
        onCancel={() => setConfirmReset(false)}
      />
    </>
  );
}
