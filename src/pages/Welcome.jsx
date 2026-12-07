import { useNavigate } from 'react-router-dom';
import { ArrowRight, ClipboardList, Globe, Info, Moon, Sparkles, Sun, Trophy } from 'lucide-react';
import HeroCourt from '../components/HeroCourt.jsx';
import { useApp } from '../context/AppContext.jsx';
import Logo from '../components/Logo.jsx';
import SportIcon from '../components/SportIcon.jsx';

export default function Welcome() {
  const { t, lang, setLang, theme, setTheme, setRole } = useApp();
  const navigate = useNavigate();

  const choose = (role) => {
    setRole(role);
    navigate(`/${role}`, { replace: true });
  };

  return (
    <div className="app-main welcome">
      <div className="welcome-top">
        <Logo size={30} />
        <div className="row gap-sm">
          <button className="pill-btn" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} lang={lang === 'ar' ? 'en' : 'ar'}>
            <Globe size={16} aria-hidden="true" />{t('welcome.language')}
          </button>
          <button className="icon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={t('profile.theme')}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>

      <section className="hero-card">
        <HeroCourt />
        <div className="hero-fade" aria-hidden="true" />
        <div className="hero-text">
          <span className="hero-kicker"><Sparkles size={15} aria-hidden="true" />{t('welcome.heroKicker')}</span>
          <h1 className="hero-title">{t('welcome.heroTitle')}</h1>
          <p className="hero-sub">{t('welcome.heroSub')}</p>
        </div>
      </section>

      <section className="welcome-hero">
        <p className="welcome-intro">{t('welcome.intro')}</p>
        <div className="welcome-sports">
          {['padel', 'tennis', 'running', 'volleyball'].map((s) => (
            <span key={s} className="ws-chip"><SportIcon sport={s} size={14} />{t(`sports.${s}`)}</span>
          ))}
        </div>
      </section>

      <section className="role-section">
        <h2>{t('welcome.chooseRole')}</h2>
        <button className="role-card player" onClick={() => choose('player')}>
          <span className="role-icon"><Trophy size={24} /></span>
          <span className="grow">
            <span className="role-title">{t('welcome.playerTitle')}</span>
            <span className="role-desc">{t('welcome.playerDesc')}</span>
          </span>
          <ArrowRight size={20} className="flip-rtl role-arrow" />
        </button>
        <button className="role-card organizer" onClick={() => choose('organizer')}>
          <span className="role-icon"><ClipboardList size={24} /></span>
          <span className="grow">
            <span className="role-title">{t('welcome.organizerTitle')}</span>
            <span className="role-desc">{t('welcome.organizerDesc')}</span>
          </span>
          <ArrowRight size={20} className="flip-rtl role-arrow" />
        </button>
        <p className="demo-note center"><Info size={14} aria-hidden="true" />{t('common.demoRoles')}</p>
      </section>
    </div>
  );
}
