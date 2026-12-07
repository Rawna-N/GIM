import { CheckCircle2, Info } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  const Icon = toast.tone === 'info' ? Info : CheckCircle2;
  return (
    <div className={`toast tone-${toast.tone}`} role="status" aria-live="polite" key={toast.id}>
      <Icon size={18} aria-hidden="true" />
      <span>{toast.message}</span>
    </div>
  );
}
