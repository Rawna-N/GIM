import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export default function TopBar({ title, back = true, backTo, right, transparent = false }) {
  const navigate = useNavigate();
  const { t } = useApp();
  const goBack = () => {
    if (backTo) navigate(backTo);
    else if (window.history.state && window.history.state.idx > 0) navigate(-1);
    else navigate('..');
  };
  return (
    <header className={`topbar ${transparent ? 'transparent' : ''}`}>
      {back ? (
        <button className="icon-btn" onClick={goBack} aria-label={t('common.back')}>
          <ArrowLeft size={20} className="flip-rtl" />
        </button>
      ) : <span className="topbar-spacer" />}
      <h1 className="topbar-title">{title}</h1>
      {right || <span className="topbar-spacer" />}
    </header>
  );
}
