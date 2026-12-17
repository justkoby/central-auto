import { PAYMENT_MESSAGE, openWhatsApp } from '../lib/runningCosts';
import '../styles/paymentEnquiry.css';

export default function PaymentEnquiry({ onEnquire }) {
  const chat = () => {
    if (!openWhatsApp(PAYMENT_MESSAGE) && onEnquire) onEnquire('Payment enquiry');
  };

  return (
    <section className="pay-enquiry" id="payment-enquiries" aria-labelledby="pay-enquiry-title">
      <div className="pay-enquiry__grid">
        <figure className="pay-enquiry__figure">
          <img
            src="/assets/vehicles/seal/road.webp"
            alt="BYD Seal on an open road. A portrait of a customer beside a vehicle is not on file yet."
            width="960"
            height="720"
          />
          <figcaption>Vehicle photograph. A portrait beside the car will replace this.</figcaption>
        </figure>
        <div className="pay-enquiry__copy">
          <p className="pay-enquiry__label">Payment enquiries</p>
          <h2 id="pay-enquiry-title">Let's discuss your payment options.</h2>
          <p className="pay-enquiry__lead">
            Interested in owning an electric vehicle? Speak with our team about vehicle pricing, availability and potential payment arrangements.
          </p>
          <div className="pay-enquiry__actions">
            <button type="button" className="button button-brand" onClick={() => onEnquire?.('Payment enquiry')}>
              Request a Quote
            </button>
            <button type="button" className="button button-outline" onClick={chat}>
              Chat on WhatsApp
            </button>
          </div>
          <p className="pay-enquiry__note">Payment arrangements are subject to availability and confirmation.</p>
        </div>
      </div>
    </section>
  );
}
