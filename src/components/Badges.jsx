import { useApp } from '../context/AppContext.jsx';

const STATUS_TONE = {
  pending: 'warning', confirmed: 'success', completed: 'info', cancelled: 'neutral', rejected: 'danger',
  paid: 'success', refunded: 'info', unpaid: 'warning', free: 'lime', active: 'success', ended: 'neutral', fullStatus: 'purple', waitlisted: 'purple', notCharged: 'neutral',
};

export function StatusBadge({ status }) {
  const { t } = useApp();
  return <span className={`badge badge-${STATUS_TONE[status] || 'neutral'}`}>{t(`status.${status}`)}</span>;
}

export function LevelBadge({ level, subtle = false }) {
  const { t } = useApp();
  if (!level) return <span className="badge badge-neutral">{t('levels.notAssessed')}</span>;
  return <span className={`badge level-badge level-${level} ${subtle ? 'subtle' : ''}`}>{t(`levels.${level}`)}</span>;
}

export function SportBadge({ sport, onImage = false }) {
  const { t } = useApp();
  return <span className={`badge sport-badge ${onImage ? 'on-image' : ''}`}>{t(`sports.${sport}`)}</span>;
}
