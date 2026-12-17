import { useEffect, useRef } from 'react';
import '../styles/howItWorks.css';

const STEPS = [
  {
    num: '01',
    title: 'Explore',
    desc: 'Browse our collection and find a vehicle that suits your lifestyle.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
    ),
  },
  {
    num: '02',
    title: 'Request a Quote',
    desc: 'Get personalised pricing, specifications and availability.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 4h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H11l-4 3v-3H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
        <path d="M8 9h8M8 12h5" />
      </svg>
    ),
  },
  {
    num: '03',
    title: 'Confirm Your Order',
    desc: 'Agree on sourcing, payment and delivery arrangements.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 3h8l4 4v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
        <path d="M15 3v5h5" />
        <path d="m9 14 2 2 4-4" />
      </svg>
    ),
  },
  {
    num: '04',
    title: 'Take Delivery',
    desc: 'Receive your vehicle and enjoy the drive.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="8" cy="15" r="3" />
        <path d="M10.5 13.2 20 4" />
        <path d="M16 8h4M16 8v4" />
      </svg>
    ),
  },
];

export default function HowItWorks() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      section.classList.add('is-playing');
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      section.classList.add('is-playing');
      observer.disconnect();
    }, { threshold: 0.35 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="how-it-works" id="how-it-works" aria-labelledby="how-it-works-title">
      <div className="how-it-works__container">
        <header className="how-it-works__header">
          <h2 id="how-it-works-title" className="how-it-works__title">From enquiry to delivery.</h2>
          <p className="how-it-works__subtitle">Four simple steps to getting behind the wheel of your next vehicle.</p>
        </header>
        <div className="how-it-works__track">
          <div className="how-it-works__line" aria-hidden="true" />
          <ol className="how-it-works__steps">
            {STEPS.map((step, index) => (
              <li key={step.num} className="how-it-works__step" style={{ '--i': index }}>
                <div className="how-it-works__marker">
                  <span className="how-it-works__num">{step.num}</span>
                  <div className="how-it-works__icon" aria-hidden="true">{step.icon}</div>
                </div>
                <div className="how-it-works__content">
                  <h3 className="how-it-works__step-title">{step.title}</h3>
                  <p className="how-it-works__step-desc">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
