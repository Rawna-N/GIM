import { Bell, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import Logo from './Logo.jsx';

// App header with logo and notification bell (used on role home screens).
export default function HomeHeader({ audience, base }) {
  const { t, data } = useApp();
  const unread = data.notifications.filter((n) => n.audience === audience && !n.read).length;
  return (
    <header className="home-header">
      <Logo size={30} />
      <span className="grow" />
      {audience === 'player' && (
        <Link to="/player/assistant" className="icon-btn" aria-label={t('assistant.title')} title={t('assistant.title')}>
          <Sparkles size={20} />
        </Link>
      )}
      <Link to={`${base}/notifications`} className="icon-btn" aria-label={`${t('notifications.title')} (${unread})`}>
        <Bell size={20} />
        {unread > 0 && <span className="dot">{unread > 9 ? '9+' : unread}</span>}
      </Link>
    </header>
  );
}
