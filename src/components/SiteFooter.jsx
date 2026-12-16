import { activeBrand } from '../data/brands';
import { business } from '../data/business';

const explore = [
  ['featured-ev', 'Featured EVs'],
  ['inventory', 'Browse Collection'],
  ['how-it-works', 'How It Works'],
  ['running-costs', 'Running Costs'],
  ['financing-estimator', 'Government workers'],
  ['source', 'Vehicle Sourcing'],
];

export default function SiteFooter({ onContact, home = '' }) {
  return <footer>
    <div className="footer-container">
      <div className="footer-top">
        <div className="footer-brand-col">
          <a className="footer-logo" href={home || '#'} aria-label={`${business.name}, ${home ? 'home' : 'back to top'}`}>
            <img src={activeBrand.logoOnDark} alt={business.name} width="553" height="148" decoding="async" />
          </a>
          <p className="footer-tagline">
            Premium electric vehicles, verified sourcing, and advisory for Ghana.
          </p>
        </div>

        <div className="footer-cols">
          <nav aria-label="Explore" className="footer-nav-col">
            <h2>Explore</h2>
            <div className="footer-nav-grid">
              {explore.map(([id, label]) => <a key={id} href={`${home}#${id}`}>{label}</a>)}
            </div>
          </nav>
          <div className="footer-contact-col">
            <h2>{business.name}</h2>
            <p>Accra, Ghana</p>
            <p>EV Advisory & Certified Sourcing</p>
          </div>
        </div>

        <div className="footer-cta-col">
          <h2>Get in Touch</h2>
          <button className="button button-on-brand" type="button" onClick={onContact}>Start a conversation</button>
        </div>
      </div>

      <div className="footer-bottom">
        <p className="footer-legal">© {new Date().getFullYear()} {business.name}. All rights reserved. Pricing and vehicle specifications are confirmed on enquiry.</p>
        <button className="footer-cookies" type="button" onClick={() => window.dispatchEvent(new Event('neon-cookie-settings'))}>Cookie settings</button>
      </div>
    </div>
  </footer>;
}
