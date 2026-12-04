// Suggerimento «Metti CalcioLercio nella schermata Home»: su iPhone/iPad e Android, con i passi del browser in uso, finché non lo si chiude
// o l'app non è già installata. Compare in tutte le pagine e nella pagina d'accesso.
import { useState } from 'react';
import { installGuide } from '../domain/installGuide';

const KEY = 'calcio_install_hint';

const isStandalone = (): boolean =>
  (window.navigator as Navigator & { standalone?: boolean }).standalone === true ||
  (window.matchMedia != null && window.matchMedia('(display-mode: standalone)').matches);

const iPadDesktop = (): boolean => navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;

/** Testo con parti **in grassetto**. */
const rich = (text: string) => text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

/** `inPage`: dentro un'altra pagina (accesso); altrimenti in cima all'app, con lo stesso margine delle pagine. */
export function InstallHint({ inPage = false }: { inPage?: boolean }) {
  const [closed, setClosed] = useState(() => {
    try {
      return localStorage.getItem(KEY) === '1';
    } catch {
      return false;
    }
  });
  const guide = installGuide(navigator.userAgent, iPadDesktop());
  if (!guide || isStandalone() || closed) return null;
  const close = () => {
    try {
      localStorage.setItem(KEY, '1');
    } catch {
      /* memoria piena o bloccata: si richiude solo per questa volta */
    }
    setClosed(true);
  };
  const card = (
    <div className="card install-hint" id="install-hint" style={inPage ? { marginTop: 14, marginBottom: 0 } : { marginBottom: 0 }}>
      <span style={{ fontSize: 26 }}>📲</span>
      <div className="ih-txt">
        <strong>{guide.title}</strong>
        <br />
        {rich(guide.text)}
      </div>
      <button onClick={close} aria-label="Chiudi">✕</button>
    </div>
  );
  return inPage ? card : <div style={{ maxWidth: 800, margin: '0 auto', padding: '10px 8px 0' }}>{card}</div>;
}
