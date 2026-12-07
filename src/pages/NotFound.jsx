import { useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Button from '../components/Button.jsx';

export default function NotFound({ home = '/' }) {
  const { t } = useApp();
  const navigate = useNavigate();
  return (
    <div className="app-main">
      <div className="page center-page">
        <EmptyState
          icon={Compass}
          title={t('errors.notFoundTitle')}
          text={t('errors.notFoundText')}
          action={<Button onClick={() => navigate(home)}>{t('errors.goHome')}</Button>}
        />
      </div>
    </div>
  );
}
