import { AlertCircle } from 'lucide-react';

export function FormField({ label, htmlFor, error, hint, children, className = '' }) {
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      {label && <label className="field-label" htmlFor={htmlFor}>{label}</label>}
      {children}
      {error ? (
        <p className="field-error" role="alert"><AlertCircle size={14} aria-hidden="true" />{error}</p>
      ) : hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );
}

export function Input({ icon: Icon, className = '', ...rest }) {
  return (
    <div className={`input-wrap ${Icon ? 'with-icon' : ''} ${className}`}>
      {Icon && <Icon size={18} className="input-icon" aria-hidden="true" />}
      <input className="input" {...rest} />
    </div>
  );
}

export function Select({ children, className = '', ...rest }) {
  return (
    <div className={`input-wrap select-wrap ${className}`}>
      <select className="input" {...rest}>{children}</select>
    </div>
  );
}

export function Textarea(props) {
  return <textarea className="input textarea" {...props} />;
}
