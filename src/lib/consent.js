const consentKey = 'neon-auto-consent';
export const consentEvent = 'neon-consent';

const empty = { essential: true, functional: false, analytics: false, chosen: false };

export function readConsent() {
  try {
    const stored = JSON.parse(localStorage.getItem(consentKey) || 'null');
    if (!stored || stored.essential !== true) return empty;
    return {
      essential: true,
      functional: Boolean(stored.functional),
      analytics: Boolean(stored.analytics),
      chosen: Boolean(stored.chosen),
    };
  } catch {
    return empty;
  }
}

export function consentAllows(category) {
  if (category === 'essential') return true;
  const consent = readConsent();
  return Boolean(consent.chosen && consent[category]);
}

export function writeConsent(partial) {
  const next = {
    essential: true,
    functional: Boolean(partial.functional),
    analytics: Boolean(partial.analytics),
    chosen: true,
  };
  try { localStorage.setItem(consentKey, JSON.stringify(next)); } catch {}
  window.dispatchEvent(new CustomEvent(consentEvent, { detail: next }));
  return next;
}

export function onConsentChange(listener) {
  const handler = (event) => listener(event.detail || readConsent());
  window.addEventListener(consentEvent, handler);
  return () => window.removeEventListener(consentEvent, handler);
}
