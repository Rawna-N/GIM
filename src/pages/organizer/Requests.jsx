import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, ChevronRight, Inbox, X, XCircle, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { formatDate, formatDateTime } from '../../utils/date.js';
import useOrganizerData from './useOrganizerData.js';
import Segmented from '../../components/Segmented.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Button from '../../components/Button.jsx';
import SportIcon from '../../components/SportIcon.jsx';
import { LevelBadge, StatusBadge } from '../../components/Badges.jsx';
import { ConfirmDialog, Sheet } from '../../components/Modal.jsx';

const TAB_STATUSES = {
  pending: ['pending'],
  confirmed: ['confirmed', 'completed'],
  rejected: ['rejected', 'cancelled'],
};

export default function Requests() {
  const { t, tx, lang, getEvent, playerName, respondToRequest, showToast, formatPrice, seatsLeft } = useApp();
  const { requests } = useOrganizerData();
  const [params, setParams] = useSearchParams();
  const openId = params.get('open');
  const openReq = requests.find((r) => r.id === openId);
  const [tabState, setTab] = useState(null);
  const tab = tabState || params.get('tab') || (openReq ? Object.keys(TAB_STATUSES).find((k) => TAB_STATUSES[k].includes(openReq.status)) : 'pending');
  const [toReject, setToReject] = useState(null);

  const grouped = useMemo(() => {
    const g = {};
    Object.entries(TAB_STATUSES).forEach(([k, statuses]) => {
      g[k] = requests.filter((r) => statuses.includes(r.status)).sort((a, b) => b.createdAt - a.createdAt);
    });
    return g;
  }, [requests]);

  const openDetails = (id) => { const next = new URLSearchParams(params); next.set('open', id); setParams(next, { replace: true }); };
  const closeDetails = () => { const next = new URLSearchParams(params); next.delete('open'); setParams(next, { replace: true }); };

  const accept = (r) => {
    respondToRequest(r.id, true);
    showToast(t('org.acceptedToast'));
    closeDetails();
  };
  const reject = (r) => {
    respondToRequest(r.id, false);
    showToast(t('org.rejectedToast'), 'info');
    setToReject(null);
    closeDetails();
  };

  const list = grouped[tab] || [];

  return (
    <div className="page">
      <div className="page-head"><h1>{t('org.requestsTitle')}</h1></div>
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'pending', label: t('org.pending'), count: grouped.pending.length },
          { value: 'confirmed', label: t('org.accepted'), count: grouped.confirmed.length },
          { value: 'rejected', label: t('org.rejectedTab'), count: grouped.rejected.length },
        ]}
      />

      {list.length === 0 ? (
        <EmptyState icon={Inbox} title={t('org.noRequests')} text={t('org.noRequestsText')} />
      ) : (
        <div className="stack top-gap">
          {list.map((r) => {
            const ev = getEvent(r.eventId);
            const name = playerName(r.playerId);
            return (
              <article key={r.id} className="request-card card">
                <button className="rq-main" onClick={() => openDetails(r.id)}>
                  <span className="avatar">{name.charAt(0)}</span>
                  <span className="grow">
                    <span className="strong truncate">{name}</span>
                    <span className="rq-event truncate"><SportIcon sport={ev?.sport} size={13} />{tx(ev?.title)}</span>
                    <span className="row gap-xs wrap">
                      <StatusBadge status={r.status} />
                      <LevelBadge level={r.playerLevel} subtle />
                      <span className="tiny muted">{formatDateTime(r.createdAt, lang)}</span>
                    </span>
                  </span>
                  <ChevronRight size={18} className="flip-rtl muted" />
                </button>
                {r.status === 'pending' && (
                  <div className="rq-actions">
                    <Button variant="danger-soft" size="sm" icon={X} onClick={() => setToReject(r)}>{t('org.reject')}</Button>
                    <Button size="sm" icon={Check} onClick={() => accept(r)}>{t('org.accept')}</Button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Sheet
        open={!!openReq}
        onClose={closeDetails}
        title={t('org.requestDetails')}
        footer={openReq?.status === 'pending' ? (
          <div className="row">
            <Button variant="danger-soft" className="grow" icon={X} onClick={() => setToReject(openReq)}>{t('org.reject')}</Button>
            <Button className="grow" icon={Check} onClick={() => accept(openReq)}>{t('org.accept')}</Button>
          </div>
        ) : null}
      >
        {openReq && (() => {
          const ev = getEvent(openReq.eventId);
          const name = playerName(openReq.playerId);
          return (
            <>
              <div className="row request-head">
                <span className="avatar lg">{name.charAt(0)}</span>
                <div className="grow">
                  <p className="strong">{name}</p>
                  <StatusBadge status={openReq.status} />
                </div>
              </div>
              {openReq.status === 'pending' && ev && seatsLeft(ev) <= 0 && (
                <p className="form-alert warn"><AlertTriangle size={16} />{t('org.fullWarning')}</p>
              )}
              <div className="kv-list plain">
                <div><span className="muted">{t('org.eventName')}</span><strong>{tx(ev?.title)}</strong></div>
                <div><span className="muted">{t('event.date')}</span><strong>{ev ? formatDate(ev.date, lang) : '—'}</strong></div>
                <div><span className="muted">{t('org.bookingDate')}</span><strong className="num">{formatDateTime(openReq.createdAt, lang)}</strong></div>
                <div><span className="muted">{t('org.playerLevel')}</span><LevelBadge level={openReq.playerLevel} subtle /></div>
                <div><span className="muted">{t('org.requiredLevel')}</span><LevelBadge level={ev?.level} subtle /></div>
                <div><span className="muted">{t('org.amount')}</span><strong className="num">{formatPrice(openReq.amount)}</strong></div>
                <div><span className="muted">{t('bookings.paymentStatus')}</span><StatusBadge status={openReq.paymentStatus} /></div>
              </div>
            </>
          );
        })()}
      </Sheet>

      <ConfirmDialog
        open={!!toReject}
        icon={XCircle}
        title={t('org.rejectTitle')}
        text={toReject ? t('org.rejectText', { player: playerName(toReject.playerId) }) : ''}
        confirmLabel={t('org.reject')}
        onConfirm={() => reject(toReject)}
        onCancel={() => setToReject(null)}
      />
    </div>
  );
}
