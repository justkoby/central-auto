import { useEffect, useRef, useState } from 'react';
import { activeBrand } from '../data/brands';
import '../styles/vehicleDetail.css';

function Specs({ items }) {
  return <dl className="vehicle-specs">
    {items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>;
}

function Gallery({ photos, note }) {
  const [index, setIndex] = useState(0);
  const lightbox = useRef(null);
  const touchStart = useRef(null);
  const photo = photos[index];
  const advance = (step) => setIndex((previous) => (previous + step + photos.length) % photos.length);
  function onKeyDown(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      advance(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }
  function onTouchEnd(event) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const distance = touch.clientX - start.clientX;
    if (Math.abs(distance) > 45 && Math.abs(distance) > Math.abs(touch.clientY - start.clientY)) {
      advance(distance < 0 ? 1 : -1);
    }
  }
  return <section className="vehicle-gallery" aria-label="Vehicle photos" onKeyDown={onKeyDown}>
    <figure>
      <div className="vehicle-photo-stage"
        onTouchStart={(event) => { touchStart.current = event.touches[0]; }}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => { touchStart.current = null; }}>
        <button className="vehicle-photo-open" type="button" onClick={() => lightbox.current.showModal()} aria-label={`Enlarge photo. ${photo.caption}`}>
          <img src={photo.src} alt={photo.caption} /><span aria-hidden="true">Enlarge photo</span>
        </button>
        {photos.length > 1 && <>
          <button className="vehicle-photo-prev" type="button" onClick={() => advance(-1)} aria-label="Previous photo">‹</button>
          <button className="vehicle-photo-next" type="button" onClick={() => advance(1)} aria-label="Next photo">›</button>
        </>}
      </div>
      <figcaption aria-live="polite">
        <span>{photo.caption}</span>
        {photos.length > 1 && <span>{index + 1} / {photos.length}</span>}
      </figcaption>
    </figure>
    {photos.length > 1 && <div className="vehicle-thumbnails" role="group" aria-label="Choose a photo">
      {photos.map((item, position) => <button key={item.src} type="button" aria-label={item.caption}
        aria-pressed={position === index} onClick={() => setIndex(position)}><img src={item.src} alt="" loading="lazy" /></button>)}
    </div>}
    <dialog ref={lightbox} className="vehicle-lightbox" aria-label="Enlarged vehicle photo">
      <button className="close" type="button" aria-label="Close enlarged photo" onClick={() => lightbox.current.close()}>×</button>
      <img src={photo.src} alt={photo.caption} loading="lazy" />
      <p aria-live="polite">{photo.caption}</p>
      {photos.length > 1 && <div>
        <button type="button" className="button button-outline" onClick={() => advance(-1)}>Previous</button>
        <button type="button" className="button button-outline" onClick={() => advance(1)}>Next</button>
      </div>}
    </dialog>
    {note && <p className="vehicle-detail-note">{note}</p>}
  </section>;
}

export default function VehicleDetail({ vehicle, onQuote }) {
  const [trimIndex, setTrimIndex] = useState(0);
  const trim = vehicle.trims[trimIndex];
  const name = `${vehicle.make} ${vehicle.model}`;
  useEffect(() => {
    const previous = document.title;
    document.title = `${name} | ${activeBrand.shortName}`;
    return () => { document.title = previous; };
  }, [name]);

  return <>
    <a className="skip-link" href="#vehicle-content">Skip to vehicle details</a>
    <header className="vehicle-detail-header">
      <a href="./"><img src={activeBrand.logo} alt={`${activeBrand.shortName} home`} width="553" height="148" /></a>
      <a href="./#inventory">← Back to the collection</a>
    </header>
    <main className="vehicle-detail" id="vehicle-content">
      <div className="vehicle-detail-top">
        <div className="vehicle-detail-intro">
          <p>{vehicle.type} · Battery electric</p><h1>{name}</h1>
        </div>
        <Gallery photos={vehicle.photos} note={vehicle.photoNote} />
        <div className="vehicle-detail-summary">
          {vehicle.trims.length > 1 ? <label className="vehicle-trim">
            Choose a trim
            <select value={trimIndex} onChange={(event) => setTrimIndex(Number(event.target.value))}>
              {vehicle.trims.map((item, index) => <option key={item.name} value={index}>{item.year} · {item.name}</option>)}
            </select>
          </label> : <p className="vehicle-trim">{trim.year} · {trim.name}</p>}
          <Specs items={[['CLTC range', `${trim.range} km`], ['Battery', `${trim.battery} kWh`], ['Seats', vehicle.seats]]} />
          <button className="button button-solid" type="button" onClick={() => onQuote(vehicle, trim)}>Request a quote</button>
          <p className="vehicle-detail-note">Ask about Ghana pricing, delivery and availability for this trim.</p>
          <h2>Trim highlights</h2>
          <ul>{trim.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
        </div>
      </div>
      <section className="vehicle-detail-more" aria-labelledby="vehicle-spec-title">
        <h2 id="vehicle-spec-title">Specifications</h2>
        <details>
          <summary>Battery and charging</summary>
          <Specs items={[
            ['Battery capacity', `${trim.battery} kWh`],
            ['Battery chemistry', 'Lithium iron phosphate (LFP)'],
            ['Rated electric range', `${trim.range} km (CLTC)`],
            ['DC fast charging', trim.charging ?? 'Ask about charging for this trim'],
          ]} />
          <p>CLTC is a laboratory test cycle. Driving conditions and air conditioning affect real-world range.</p>
        </details>
        <details>
          <summary>Motor and performance</summary>
          <Specs items={[[ 'Drivetrain', vehicle.drive], ['Motor power', `${trim.power} kW`], ['Motor torque', `${trim.torque} Nm`]]} />
        </details>
        <details>
          <summary>Dimensions and seating</summary>
          <Specs items={[
            ['Length × width × height', vehicle.dimensions], ['Wheelbase', vehicle.wheelbase], ['Tyres', vehicle.tyres],
            ['Kerb weight', `${trim.weight.toLocaleString('en-GH')} kg`], ['Seats', vehicle.seats],
          ]} />
        </details>
        <p className="vehicle-detail-note">{vehicle.photoNote ? 'Specifications are from the supplier brochure.' : 'Images are illustrative vehicle renders. Specifications are from the supplier brochure.'} Confirm equipment, charge-port compatibility and warranty with Neon Auto for the vehicle supplied.</p>
      </section>
    </main>
  </>;
}
