// Pannello a tutto schermo con intestazione "‹ titolo" (si chiude con ‹ o Esc). Lo usano le voci del menu laterale.
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { repairViewport } from './Dialogs';

export function Sheet({ title, onClose, children, id, swipeBack = true, admin = false, staff = false }: { title: string; onClose: () => void; children: ReactNode; id?: string; swipeBack?: boolean; /** schermata che apre solo l'admin: intestazione con fascia viola */ admin?: boolean; /** schermata che aprono solo redazione e admin: fascia verde */ staff?: boolean }) {
  const start = useRef<{ x: number; y: number; time: number } | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const close = useRef(onClose);
  const closing = useRef(false);
  useLayoutEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && sheet.current && !sheet.current.closest('[inert]')) close.current();
    };
    document.addEventListener('keydown', k);
    return () => { document.removeEventListener('keydown', k); window.clearTimeout(timer.current); repairViewport(); };
  }, []);
  useLayoutEffect(() => {
    start.current = null;
    closing.current = false;
    window.clearTimeout(timer.current);
    const el = sheet.current;
    if (!el) return;
    el.style.transition = 'none';
    el.style.transform = '';
    el.style.willChange = '';
    el.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    el.querySelector('.sheet-b')?.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [id, title]);
  const finish = () => {
    if (!closing.current) return;
    closing.current = false;
    window.clearTimeout(timer.current);
    close.current();
  };
  return (
    <div ref={sheet} className={`sheet${admin ? ' sheet-admin' : ''}${staff ? ' sheet-staff' : ''}`} role="dialog" aria-modal="true" aria-label={title} id={id}
      onTouchStart={(e) => {
        if (closing.current) return;
        const t = e.touches[0];
        start.current = swipeBack && e.touches.length === 1 && t && t.clientX >= window.innerWidth - 32 ? { x: t.clientX, y: t.clientY, time: performance.now() } : null;
        if (start.current && sheet.current) sheet.current.style.willChange = 'transform';
      }}
      onTouchMove={(e) => {
        const origin = start.current;
        const t = e.touches[0];
        if (!origin || !t || !sheet.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const dx = t.clientX - origin.x;
        const dy = Math.abs(t.clientY - origin.y);
        if (dx < 0 && -dx > dy * 1.5) {
          sheet.current.style.transition = 'none';
          sheet.current.style.transform = `translateX(${dx}px)`;
        }
      }}
      onTouchEnd={(e) => {
        const origin = start.current;
        start.current = null;
        const t = e.changedTouches[0];
        if (!origin || !t) return;
        const dx = t.clientX - origin.x;
        const dy = Math.abs(t.clientY - origin.y);
        const el = sheet.current;
        const width = el?.offsetWidth ?? window.innerWidth;
        const success = dx <= -80 && -dx > dy * 1.5;
        if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { if (success) close.current(); return; }
        const remaining = success ? Math.max(0, width + dx) : Math.max(0, -dx);
        if (!remaining) { if (!success) el.style.transform = 'translateX(0)'; el.style.willChange = ''; if (success) close.current(); return; }
        const speed = Math.max(1.5, -dx / Math.max(1, performance.now() - origin.time));
        const duration = Math.min(90, Math.max(30, remaining / speed));
        el.style.transition = `transform ${duration}ms ease-out`;
        el.style.transform = success ? 'translateX(-100%)' : 'translateX(0)';
        if (success) {
          closing.current = true;
          timer.current = window.setTimeout(finish, duration + 16);
        }
      }}
      onTransitionEnd={(e) => {
        if (e.target !== e.currentTarget || e.propertyName !== 'transform') return;
        if (closing.current) finish();
        else e.currentTarget.style.willChange = '';
      }}
      onTouchCancel={() => { start.current = null; if (sheet.current) { sheet.current.style.transition = 'transform 150ms ease-out'; sheet.current.style.transform = 'translateX(0)'; sheet.current.style.willChange = ''; } }}>
      <div className="sheet-h">
        <button type="button" onClick={onClose} aria-label="Indietro">‹</button>
        <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</span>
      </div>
      <div className="sheet-b">{children}</div>
    </div>
  );
}
