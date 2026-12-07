// Pannello a tutto schermo con intestazione "‹ titolo". Lo usano le voci del menu laterale.
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { repairViewport } from './Dialogs';

// Si chiude solo con ‹ (o Esc, o il tasto Indietro del telefono): niente swipe.
export function Sheet({ title, onClose, children, id, admin = false, staff = false }: { title: string; onClose: () => void; children: ReactNode; id?: string; /** schermata che apre solo l'admin: intestazione con fascia viola */ admin?: boolean; /** schermata che aprono solo redazione e admin: fascia verde */ staff?: boolean }) {
  const sheet = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useLayoutEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && sheet.current && !sheet.current.closest('[inert]')) close.current();
    };
    document.addEventListener('keydown', k);
    return () => { document.removeEventListener('keydown', k); repairViewport(); };
  }, []);
  useLayoutEffect(() => {
    const el = sheet.current;
    if (!el) return;
    el.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    el.querySelector('.sheet-b')?.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [id, title]);
  return (
    <div ref={sheet} className={`sheet${admin ? ' sheet-admin' : ''}${staff ? ' sheet-staff' : ''}`} role="dialog" aria-modal="true" aria-label={title} id={id}>
      <div className="sheet-h">
        <button type="button" onClick={onClose} aria-label="Indietro">‹</button>
        <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</span>
      </div>
      <div className="sheet-b">{children}</div>
    </div>
  );
}
