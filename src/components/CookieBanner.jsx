import { useEffect, useState } from 'react';
import { readConsent, writeConsent } from '../lib/consent';
import '../styles/cookies.css';

const openEvent = 'neon-cookie-settings';

export default function CookieBanner() {
  const [consent, setConsent] = useState(readConsent);
  const [open, setOpen] = useState(() => !readConsent().chosen);
  const [manage, setManage] = useState(false);
  const [draft, setDraft] = useState(() => readConsent());

  useEffect(() => {
    const reopen = () => {
      const current = readConsent();
      setDraft(current);
      setManage(true);
      setOpen(true);
    };
    window.addEventListener(openEvent, reopen);
    return () => window.removeEventListener(openEvent, reopen);
  }, []);

  if (!open) return null;

  function save(next) {
    const stored = writeConsent(next);
    setConsent(stored);
    setOpen(false);
    setManage(false);
  }

  return (
    <aside className="cookie-banner" role="dialog" aria-labelledby="cookie-title" aria-describedby="cookie-copy">
      <h2 id="cookie-title">Your privacy matters</h2>
      {manage ? (
        <>
          <p id="cookie-copy">Choose what Neon Auto can remember on this browser. Optional cookies stay off until you allow them.</p>
          <ul className="cookie-choices">
            <li>
              <label>
                <input type="checkbox" checked disabled />
                <span>
                  <strong>Essential</strong>
                  <small>Remembers this choice and the preferences the site needs to work.</small>
                </span>
              </label>
            </li>
            <li>
              <label>
                <input type="checkbox" checked={draft.functional} onChange={(event) => setDraft({ ...draft, functional: event.target.checked })} />
                <span>
                  <strong>Functional</strong>
                  <small>Remembers saved cars, catalogue filters and recently viewed vehicles on later visits.</small>
                </span>
              </label>
            </li>
            <li>
              <label>
                <input type="checkbox" checked={draft.analytics} onChange={(event) => setDraft({ ...draft, analytics: event.target.checked })} />
                <span>
                  <strong>Analytics</strong>
                  <small>Helps Neon Auto see which vehicles are viewed and which enquiries are started. Nothing is sent until this is on.</small>
                </span>
              </label>
            </li>
          </ul>
          <div className="cookie-actions">
            <button className="button button-brand" type="button" onClick={() => save(draft)}>Save preferences</button>
            <button className="text-link" type="button" onClick={() => { setManage(false); if (consent.chosen) setOpen(false); }}>Cancel</button>
          </div>
        </>
      ) : (
        <>
          <p id="cookie-copy">We use cookies to personalise your experience, remember your preferences and understand how visitors explore our vehicles.</p>
          <div className="cookie-actions">
            <button className="button button-brand" type="button" onClick={() => save({ functional: true, analytics: true })}>Accept all</button>
            <button className="button button-outline" type="button" onClick={() => save({ functional: false, analytics: false })}>Reject optional</button>
            <button className="text-link" type="button" onClick={() => { setDraft(consent); setManage(true); }}>Manage preferences</button>
          </div>
        </>
      )}
    </aside>
  );
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(openEvent));
}
