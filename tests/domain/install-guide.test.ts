import { expect, test } from 'vitest';
import { installGuide } from '../../src/domain/installGuide';

const UA = {
  iosSafari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  iosChrome: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1',
  iosFirefox: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/133.0 Mobile/15E148 Safari/605.1.15',
  iosEdge: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 EdgiOS/131.0.2903.68 Mobile/15E148 Safari/605.1.15',
  iosInstagram: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 357.0.0.25.101',
  iPadDesktop: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  androidChrome: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  androidSamsung: 'Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36',
  androidFirefox: 'Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0',
  androidWebView: 'Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36',
  desktop: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

test('iPhone: ogni browser ha la sua guida, Safari solo per Safari', () => {
  expect(installGuide(UA.iosSafari)?.text).toMatch(/^Tocca \*\*Condividi\*\* ⬆︎ in Safari/);
  const chrome = installGuide(UA.iosChrome)!;
  expect(chrome.title).toBe("Installa CalcioLercio sull'iPhone");
  expect(chrome.text).toMatch(/^In Chrome .*barra dell'indirizzo/);
  expect(chrome.text).not.toMatch(/Safari/);
  expect(installGuide(UA.iosFirefox)?.text).toMatch(/^In Firefox .*☰/);
  expect(installGuide(UA.iosEdge)?.text).toMatch(/^In Edge /);
  expect(installGuide(UA.iosInstagram)?.text).toMatch(/Apri in Safari/);
});

test('iPad che si presenta come Mac usa la guida di Safari per iPad', () => {
  expect(installGuide(UA.iPadDesktop, true)).toMatchObject({ title: "Installa CalcioLercio sull'iPad", text: expect.stringMatching(/in Safari/) });
  expect(installGuide(UA.iPadDesktop, false)).toBeNull();
});

test('Android: Chrome, Samsung Internet, Firefox e browser interni alle app', () => {
  expect(installGuide(UA.androidChrome)?.text).toMatch(/in Chrome .*Installa app/);
  expect(installGuide(UA.androidSamsung)?.text).toMatch(/^In Samsung Internet/);
  expect(installGuide(UA.androidFirefox)?.text).toMatch(/^In Firefox/);
  expect(installGuide(UA.androidWebView)?.text).toMatch(/Apri in Chrome/);
});

test('computer: nessun banner', () => {
  expect(installGuide(UA.desktop)).toBeNull();
});
