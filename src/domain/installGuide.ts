// Guida «Installa CalcioLercio» adattata a telefono e browser, a partire dallo user agent.
// Le parti tra **asterischi** vanno in grassetto.

export interface InstallGuide {
  title: string;
  text: string;
}

const end = ": si aprirà come un'app, a schermo intero.";

/** `iPadDesktop`: iPad che si presenta come Mac (Safari in modalità desktop). */
export function installGuide(ua: string, iPadDesktop = false): InstallGuide | null {
  const ios = /iPhone|iPad|iPod/.test(ua) || iPadDesktop;
  if (ios) {
    const title = /iPad/.test(ua) || iPadDesktop ? "Installa CalcioLercio sull'iPad" : "Installa CalcioLercio sull'iPhone";
    const addHome = '**«Aggiungi alla schermata Home»**';
    // browser dentro altre app (Instagram, Facebook, Google…): da lì non si installa
    if (/FBAN|FBAV|FB_IAB|Instagram|Line\/|GSA\/|Snapchat|TikTok|musical_ly/.test(ua))
      return { title, text: `Da qui non si può installare: tocca il menu e scegli **«Apri in Safari»** (o «Apri nel browser»), poi tocca **Condividi** ⬆︎ e ${addHome}${end}` };
    if (/CriOS\//.test(ua)) return { title, text: `In Chrome tocca **Condividi** ⬆︎ nella barra dell'indirizzo, in alto a destra, e poi ${addHome}${end}` };
    if (/FxiOS\//.test(ua)) return { title, text: `In Firefox tocca il menu **☰**, poi **Condividi** e ${addHome}${end}` };
    if (/EdgiOS\//.test(ua)) return { title, text: `In Edge tocca il menu **⋯**, poi **Condividi** e ${addHome}${end}` };
    if (/OPiOS\/|OPT\//.test(ua)) return { title, text: `In Opera tocca **Condividi** ⬆︎ e poi ${addHome}${end}` };
    if (/Safari\//.test(ua) || iPadDesktop) return { title, text: `Tocca **Condividi** ⬆︎ in Safari e poi ${addHome}${end}` };
    return { title, text: `Apri questa pagina in **Safari**, tocca **Condividi** ⬆︎ e poi ${addHome}${end}` };
  }
  if (/Android/.test(ua)) {
    const title = 'Installa CalcioLercio sul telefono';
    if (/FBAN|FBAV|FB_IAB|Instagram|Line\/|; wv\)|Snapchat|TikTok|musical_ly/.test(ua))
      return { title, text: `Da qui non si può installare: tocca il menu **⋮** e scegli **«Apri in Chrome»** (o «Apri nel browser»), poi segui le istruzioni${end}` };
    if (/SamsungBrowser\//.test(ua)) return { title, text: `In Samsung Internet tocca il menu **☰**, poi **«Aggiungi pagina a»** e **«Schermata Home»**${end}` };
    if (/Firefox\//.test(ua)) return { title, text: `In Firefox tocca il menu **⋮** e poi **«Installa»** (o «Aggiungi alla schermata Home»)${end}` };
    if (/EdgA\//.test(ua)) return { title, text: `In Edge tocca il menu **⋯** e poi **«Aggiungi al telefono»** (o «Aggiungi alla schermata Home»)${end}` };
    if (/OPR\/|Opera/.test(ua)) return { title, text: `In Opera tocca il menu **⋮**, poi **«Aggiungi a»** e **«Schermata Home»**${end}` };
    return { title, text: `Tocca **⋮** in Chrome e poi **«Installa app»** (o «Aggiungi a schermata Home»)${end}` };
  }
  return null;
}
