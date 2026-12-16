import { useEffect, useRef, useState } from 'react';
import { activeBrand } from '../data/brands';
import '../styles/vehicleDetail.css';

function Specs({ items }) {
  return <dl className="vehicle-specs">
    {items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>;
}

function ExteriorStudio({ colors, dimensions, start, bleed }) {
  const hasSide = colors.some((item) => item.side);
  const [colorIndex, setColorIndex] = useState(start ?? colors.length - 1);
  const [view, setView] = useState(hasSide ? 'side' : 'front');
  const [mode, setMode] = useState('gallery');
  const color = colors[colorIndex];
  const gallery = mode === 'gallery' || !dimensions;
  const angle = hasSide && view === 'side' ? 'side' : 'front';
  return <section className="vd-studio" aria-label="Exterior">
    <div className={`vd-studio-stage${gallery ? '' : ' is-dimensions'}${bleed && gallery ? ' is-bleed' : ''}`}>
      {dimensions && <div className="vd-studio-modes" role="tablist" aria-label="Exterior display">
        <button type="button" role="tab" aria-selected={!gallery} className={gallery ? '' : 'is-active'} onClick={() => setMode('dimensions')}>Dimensions</button>
        <button type="button" role="tab" aria-selected={gallery} className={gallery ? 'is-active' : ''} onClick={() => setMode('gallery')}>Gallery</button>
      </div>}
      <img src={gallery ? color[angle] : dimensions} alt={gallery ? (hasSide ? `${color.name}, ${angle} view` : color.name) : 'Vehicle dimensions'} />
      {gallery && <div className="vd-studio-bar">
        <div role="radiogroup" aria-label="Colour">
          {colors.map((item, index) => <button
            key={item.name}
            type="button"
            role="radio"
            aria-label={item.name}
            aria-checked={index === colorIndex}
            className={index === colorIndex ? 'is-active' : ''}
            style={{ background: item.swatch }}
            onClick={() => setColorIndex(index)}
          />)}
        </div>
        {hasSide && <div role="radiogroup" aria-label="View">
          <button type="button" role="radio" aria-checked={view === 'front'} className={view === 'front' ? 'is-active' : ''} onClick={() => setView('front')}>Front View</button>
          <button type="button" role="radio" aria-checked={view === 'side'} className={view === 'side' ? 'is-active' : ''} onClick={() => setView('side')}>Side View</button>
        </div>}
      </div>}
    </div>
  </section>;
}

function Chapters({ chapters }) {
  return chapters.map((chapter) => {
    if (chapter.type === 'banner') {
      return <section className="vd-banner" key={chapter.title}>
        <img src={chapter.media} alt="" />
        <div className="vd-banner-copy">
          <h2>{chapter.title}</h2>
          {chapter.text && <p>{chapter.text}</p>}
        </div>
      </section>;
    }
    if (chapter.type === 'clip') {
      return <section className="vd-clip" key={chapter.media}>
        <video src={chapter.media} autoPlay muted loop playsInline />
      </section>;
    }
    if (chapter.type === 'studio') {
      return <ExteriorStudio key="studio" colors={chapter.colors} dimensions={chapter.dimensions} start={chapter.start} bleed={chapter.bleed} />;
    }
    if (chapter.type === 'split') {
      return <section className="vd-split" key={chapter.title}>
        <div>
          <h2>{chapter.title}</h2>
          <p>{chapter.text}</p>
        </div>
        <img src={chapter.media} alt="" />
      </section>;
    }
    if (chapter.type === 'pair' || chapter.type === 'mosaic') {
      return <section className={chapter.type === 'mosaic' ? 'vd-mosaic' : 'vd-pair'} key={chapter.items[0][0]}>
        {chapter.items.map(([src, caption]) => <figure key={src}>
          <img src={src} alt={caption} />
          <figcaption>{caption}</figcaption>
        </figure>)}
      </section>;
    }
    if (chapter.type === 'frame') {
      return <section className="vd-frame" key={chapter.title}>
        <img src={chapter.media} alt="" />
        <h2>{chapter.title}</h2>
        {chapter.text && <p>{chapter.text}</p>}
      </section>;
    }
    if (chapter.type === 'platform') {
      return <section className="vd-platform" key={chapter.title} aria-labelledby="vd-platform-title">
        <div className="vd-platform-hero">
          <img src={chapter.media} alt="" />
          <h2 id="vd-platform-title">{chapter.title}</h2>
        </div>
        <div className="vd-platform-track">
          {chapter.items.map(([src, title, text]) => <article key={title}>
            <img src={src} alt="" />
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </article>)}
        </div>
      </section>;
    }
    if (chapter.type === 'cards') {
      return <section className="vd-cards" key={chapter.title} aria-labelledby="vd-cards-title">
        <h2 id="vd-cards-title">{chapter.title}</h2>
        <div>
          {chapter.items.map(([src, title, text, fit]) => <article key={title}>
            <img src={src} alt="" className={fit === 'contain' ? 'is-contain' : ''} />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>)}
        </div>
      </section>;
    }
    return null;
  });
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
  const fuel = trim.fuel || vehicle.fuel || 'Electric';
  const name = `${vehicle.make} ${vehicle.model}`;
  useEffect(() => {
    const previous = document.title;
    document.title = `${name} | ${activeBrand.shortName}`;
    return () => { document.title = previous; };
  }, [name]);

  return <>
    <a className="skip-link" href="#vehicle-content">Skip to vehicle details</a>
    <header className="vd-nav">
      <a className="vd-nav-logo" href="./" aria-label={`${activeBrand.shortName} home`}>
        <img src={activeBrand.logo} alt="" width="553" height="148" />
      </a>
      <a className="vd-nav-back" href="./#inventory">Collection</a>
      <button className="vd-nav-cta" type="button" onClick={() => onQuote(vehicle, trim)}>Request a quote</button>
    </header>
    <main className="vehicle-detail" id="vehicle-content">
      {vehicle.hero ? (
        <section className={`vd-film${vehicle.slug === 'g700' ? ' vd-film-front' : ''}`} aria-label={name}>
          {vehicle.hero.video
            ? <video src={vehicle.hero.video} autoPlay muted loop playsInline />
            : <img className="vd-film-still" src={vehicle.hero.still} alt="" />}
          <div className="vd-stage-copy">
            <h1>{name}</h1>
            <p>{vehicle.hero.subtitle}</p>
          </div>
          <img className="vd-cutout" src={vehicle.hero.cutout} alt="" />
        </section>
      ) : (
        <section className="vd-stage">
          <div className="vd-stage-copy">
            <h1>{name}</h1>
            <p>{vehicle.type} · Battery electric</p>
          </div>
          <Gallery photos={vehicle.photos} note={vehicle.photoNote} />
        </section>
      )}
      <section className={`vd-panel${vehicle.hero ? ' vd-panel-film' : ''}`}>
        <dl className="vd-stats">
          {trim.range != null && <div><dt>{fuel === 'Plug-in hybrid' ? 'Electric range' : `${trim.rangeCycle || vehicle.rangeCycle || 'CLTC'} range`}</dt><dd>{trim.range}<span> km</span></dd></div>}
          {trim.battery != null && <div><dt>Battery</dt><dd>{trim.battery}<span> kWh</span></dd></div>}
          {trim.chargeMinutes != null && <div><dt>Fast charge</dt><dd>{trim.chargeMinutes}<span> min</span></dd></div>}
          {trim.power != null && <div><dt>{fuel === 'Petrol' ? 'Power' : 'Motor'}</dt><dd>{trim.power}<span> kW</span></dd></div>}
          {vehicle.screen != null && <div><dt>Screen</dt><dd>{vehicle.screen}<span> in</span></dd></div>}
          {vehicle.seats != null && <div><dt>Seats</dt><dd>{vehicle.seats}</dd></div>}
        </dl>
        {vehicle.trims.length > 1 ? (
          <div className="vd-trims" role="radiogroup" aria-label="Choose a trim">
            {vehicle.trims.map((item, index) => (
              <button
                key={item.name}
                type="button"
                role="radio"
                aria-checked={index === trimIndex}
                className={index === trimIndex ? 'is-active' : ''}
                onClick={() => setTrimIndex(index)}
              >
                {item.year ? `${item.year} · ${item.name}` : item.name}
              </button>
            ))}
          </div>
        ) : !vehicle.chapters && <p className="vd-single-trim">{trim.year} · {trim.name}</p>}
        {!vehicle.chapters && <div className="vd-highlights">
          <h2>Trim highlights</h2>
          <ul>{trim.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
          <p className="vehicle-detail-note">Price on request. Ask about Ghana pricing, delivery and availability for this trim.</p>
          <button className="button button-solid" type="button" onClick={() => onQuote(vehicle, trim)}>Request a quote</button>
        </div>}
      </section>
      {vehicle.chapters && <Chapters chapters={vehicle.chapters} />}
      {vehicle.chapters && <section className="vd-close">
        <p>Price on request. Ask about Ghana pricing, delivery and availability.</p>
        <button className="button button-solid" type="button" onClick={() => onQuote(vehicle, trim)}>Request a quote</button>
      </section>}
      <section className="vehicle-detail-more" aria-labelledby="vehicle-spec-title">
        <h2 id="vehicle-spec-title">Specifications</h2>
        {trim.specs ? <details>
          <summary>{fuel === 'Petrol' ? 'Engine' : 'Powertrain'}</summary>
          <Specs items={trim.specs} />
        </details> : vehicle.fuel === 'Petrol' ? <details>
          <summary>Engine</summary>
          <Specs items={[
            ['Fuel', 'Petrol'],
            vehicle.engine && ['Engine', vehicle.engine],
            trim.power != null && ['Power', trim.horsepower ? `${trim.power} kW (${trim.horsepower} HP)` : `${trim.power} kW`],
          ].filter(Boolean)} />
        </details> : <details>
          <summary>Battery and charging</summary>
          <Specs items={[
            trim.battery != null && ['Battery capacity', `${trim.battery} kWh`],
            trim.chemistry !== null && ['Battery chemistry', trim.chemistry || 'Lithium iron phosphate (LFP)'],
            trim.range != null && ['Rated electric range', `${trim.range} km (${trim.rangeCycle || vehicle.rangeCycle || 'CLTC'})`],
            ['DC fast charging', trim.charging ?? 'Ask about charging for this trim'],
            vehicle.screen != null && ['Centre screen', `${vehicle.screen} inch${vehicle.make === 'BYD' ? ', rotating' : ''}`],
            (trim.acCharging || vehicle.acCharging) && ['AC charging', trim.acCharging || vehicle.acCharging],
            (trim.v2l || vehicle.v2l) && ['Vehicle-to-load', trim.v2l || vehicle.v2l],
            vehicle.boot && ['Boot', vehicle.boot],
          ].filter(Boolean)} />
          <p>{trim.rangeCycle || vehicle.rangeCycle || 'CLTC'} is a laboratory test cycle. Driving conditions and air conditioning affect real-world range.</p>
        </details>}
        {trim.chargeSpecs && <details>
          <summary>Battery and charging</summary>
          <Specs items={trim.chargeSpecs} />
        </details>}
        {trim.power != null && fuel === 'Electric' && <details>
          <summary>Motor and performance</summary>
          <Specs items={[
            (trim.drive || vehicle.drive) && ['Drivetrain', trim.drive || vehicle.drive],
            ['Motor power', `${trim.power} kW`],
            trim.torque != null && ['Motor torque', `${trim.torque} Nm`],
            trim.acceleration && ['0–100 km/h', trim.acceleration],
            trim.topSpeed && ['Top speed', trim.topSpeed],
          ].filter(Boolean)} />
        </details>}
        {vehicle.dimensions && <details>
          <summary>Dimensions and seating</summary>
          <Specs items={[
            ['Length × width × height', vehicle.dimensions], ['Wheelbase', vehicle.wheelbase],
            vehicle.tyres && ['Tyres', vehicle.tyres],
            (trim.clearance || vehicle.clearance) && ['Ground clearance', trim.clearance || vehicle.clearance],
            trim.wading && ['Wading depth', trim.wading],
            (trim.bed || vehicle.bed) && ['Bed', trim.bed || vehicle.bed],
            vehicle.boot && vehicle.fuel && vehicle.fuel !== 'Electric' && ['Boot', vehicle.boot],
            trim.payload && ['Payload', trim.payload],
            trim.towing && ['Braked towing', trim.towing],
            trim.weight != null && ['Kerb weight', `${trim.weight.toLocaleString('en-GH')} kg`],
            vehicle.seats != null && ['Seats', vehicle.seats],
          ].filter(Boolean)} />
        </details>}
        <p className="vehicle-detail-note">{vehicle.photoNote ? 'Specifications are from the supplier brochure.' : 'Images are illustrative vehicle renders. Specifications are from the supplier brochure.'} Confirm equipment, charge-port compatibility and warranty with Neon Auto for the vehicle supplied.</p>
      </section>
    </main>
  </>;
}
