import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import Button from './Button.jsx';

function Portal({ children }) {
  const [node, setNode] = useState(null);
  useEffect(() => setNode(document.getElementById('modal-root') || document.body), []);
  return node ? createPortal(children, node) : null;
}

// Bottom sheet style modal rendered inside the phone screen.
export function Sheet({ open, onClose, title, children, footer }) {
  const { t } = useApp();
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <Portal>
      <div className="overlay" onClick={onClose}>
        <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
          <div className="sheet-grip" aria-hidden="true" />
          {title && (
            <div className="sheet-head">
              <h2>{title}</h2>
              <button className="icon-btn ghost" onClick={onClose} aria-label={t('common.close')}><X size={20} /></button>
            </div>
          )}
          <div className="sheet-body">{children}</div>
          {footer && <div className="sheet-footer">{footer}</div>}
        </div>
      </div>
    </Portal>
  );
}

// Centered confirmation dialog.
export function ConfirmDialog({ open, title, text, confirmLabel, cancelLabel, tone = 'danger', icon: Icon, onConfirm, onCancel }) {
  const { t } = useApp();
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onCancel?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);
  if (!open) return null;
  return (
    <Portal>
      <div className="overlay center" onClick={onCancel}>
        <div className="dialog" role="alertdialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
          {Icon && <div className={`dialog-icon tone-${tone}`}><Icon size={26} /></div>}
          <h2>{title}</h2>
          {text && <p>{text}</p>}
          <div className="dialog-actions">
            <Button variant={tone === 'danger' ? 'danger' : 'primary'} full onClick={onConfirm}>{confirmLabel || t('common.confirm')}</Button>
            <Button variant="ghost" full onClick={onCancel}>{cancelLabel || t('common.cancel')}</Button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
