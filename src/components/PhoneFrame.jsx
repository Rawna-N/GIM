import { useEffect, useState } from 'react';
import { BatteryFull, Signal, Wifi, Info } from 'lucide-react';
import Toast from './Toast.jsx';
import { useApp } from '../context/AppContext.jsx';

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30 * 1000);
    return () => clearInterval(id);
  }, []);
  return <span>{now.getHours()}:{String(now.getMinutes()).padStart(2, '0')}</span>;
}

// Desktop: realistic phone frame. Mobile (<700px): full-screen app, frame hidden by CSS.
export default function PhoneFrame({ children }) {
  const { t } = useApp();
  return (
    <div className="stage">
      <div className="phone">
        <span className="phone-btn power" aria-hidden="true" />
        <span className="phone-btn vol-up" aria-hidden="true" />
        <span className="phone-btn vol-down" aria-hidden="true" />
        <div className="island" aria-hidden="true" />
        <div className="screen">
          <div className="status-bar" aria-hidden="true">
            <Clock />
            <span className="sb-icons"><Signal size={15} strokeWidth={2.5} /><Wifi size={15} strokeWidth={2.5} /><BatteryFull size={20} strokeWidth={2} /></span>
          </div>
          {children}
          <Toast />
          <div id="modal-root" />
        </div>
      </div>
      <p className="stage-caption"><Info size={14} aria-hidden="true" />{t('common.demoBadge')}</p>
    </div>
  );
}
