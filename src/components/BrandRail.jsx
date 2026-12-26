import { useEffect, useMemo, useRef, useState } from 'react';
import VehicleCutout from './VehicleCutout';
import '../styles/brandRail.css';

const SECONDS_PER_CAR = 9;
const RESUME_DELAY = 2200;

function CarSet({ cars, sequence, primary = false, onDetail, setRef }) {
  return (
    <ul ref={setRef} className="brand-rail__set" data-primary={primary ? 'true' : undefined} aria-hidden={!primary || undefined}>
      {sequence.map((vehicle, index) => {
        const accessible = primary && index < cars.length;
        return (
          <li key={`${vehicle.id}-${index}`} aria-hidden={!accessible || undefined} data-repeat={index >= cars.length || undefined}>
            <a
              className="brand-rail__card"
              href={`/?vehicle=${encodeURIComponent(vehicle.slug)}`}
              tabIndex={accessible ? undefined : -1}
              draggable={false}
              onClick={(event) => {
                if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                if (onDetail) {
                  event.preventDefault();
                  onDetail(vehicle);
                }
              }}
            >
              <VehicleCutout vehicle={vehicle} alt="" />
              <span className="brand-rail__make">{vehicle.make}</span>
              <span className="brand-rail__name">{vehicle.model}</span>
              <span className="brand-rail__range">{vehicle.type}{vehicle.range ? ` · ${vehicle.range}` : ''}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

// Scroll the actual overflow container rather than moving a non-scrollable CSS
// track. Mobile browsers can then handle drag, axis locking and fling natively.
function Rail({ cars, onDetail }) {
  const viewportRef = useRef(null);
  const primaryRef = useRef(null);
  const controllerRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const sequence = useMemo(() => {
    const copies = Math.max(1, Math.ceil(10 / cars.length));
    return Array.from({ length: copies }, () => cars).flat();
  }, [cars]);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(media.matches);
    if (media.addEventListener) {
      media.addEventListener('change', change);
      return () => media.removeEventListener('change', change);
    }
    media.addListener(change);
    return () => media.removeListener(change);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const primary = primaryRef.current;
    if (!viewport || !primary) return undefined;

    let setWidth = 0;
    let position = 0;
    let lastTime = 0;
    let resumeAt = 0;
    let frame = 0;
    let visible = !('IntersectionObserver' in window);
    let hover = false;
    let focused = false;
    let pointer = null;
    let suppressClick = false;
    let userScrolling = false;
    let lastManualScroll = 0;

    const pauseFor = () => {
      userScrolling = true;
      resumeAt = performance.now() + RESUME_DELAY;
      lastManualScroll = performance.now();
    };

    function measure() {
      const oldWidth = setWidth;
      setWidth = primary.getBoundingClientRect().width;
      if (!setWidth) return;
      // Preserve relative position when orientation or the card width changes.
      const phase = oldWidth ? ((viewport.scrollLeft % oldWidth) + oldWidth) % oldWidth / oldWidth : 0;
      if (pointer || (userScrolling && performance.now() - lastManualScroll < 180)) return;
      viewport.scrollLeft = reduced ? 0 : setWidth * (1 + phase);
      position = viewport.scrollLeft;
    }

    function tick(now) {
      const dt = lastTime ? Math.min(now - lastTime, 50) : 0;
      lastTime = now;
      if (!reduced && !pausedRef.current && visible && !document.hidden && !hover && !focused && !pointer &&
          now >= resumeAt && setWidth > 0) {
        if (userScrolling) {
          position = viewport.scrollLeft;
          userScrolling = false;
        }
        // Keep the scroll position in the middle duplicate. Both directions
        // have room for a native fling; never jump mid-gesture or momentum.
        if (position < setWidth * 0.5 || position >= setWidth * 2) {
          // All sets are identical, so wrapping is visually seamless.
          position = setWidth + ((position % setWidth) + setWidth) % setWidth;
        }
        position += dt * setWidth / (sequence.length * SECONDS_PER_CAR * 1000);
        viewport.scrollLeft = position;
      } else {
        position = viewport.scrollLeft;
      }
      if (visible) frame = requestAnimationFrame(tick);
    }

    function start() {
      if (!reduced && !frame && visible) {
        lastTime = 0;
        frame = requestAnimationFrame(tick);
      }
    }
    function stop() { cancelAnimationFrame(frame); frame = 0; }

    function down(event) {
      if (!event.isPrimary) return;
      suppressClick = false;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, left: viewport.scrollLeft };
      pauseFor();
    }
    function move(event) {
      if (pointer?.id !== event.pointerId) return;
      if (Math.abs(event.clientX - pointer.x) > 10 || Math.abs(viewport.scrollLeft - pointer.left) > 10) {
        suppressClick = true;
      }
    }
    function end(event) {
      if (pointer?.id !== event.pointerId) return;
      if (event.type === 'pointercancel' || Math.abs(viewport.scrollLeft - pointer.left) > 10) suppressClick = true;
      pointer = null;
      pauseFor();
    }
    function scroll() {
      if (pointer || userScrolling) pauseFor();
    }
    function wheel() { pauseFor(); }
    function keydown(event) {
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) pauseFor();
    }
    function enter(event) { if (event.pointerType === 'mouse') hover = true; }
    function leave(event) { if (event.pointerType === 'mouse') { hover = false; pauseFor(); } }
    function focusIn(event) { focused = event.target.matches(':focus-visible'); }
    function focusOut(event) { if (!viewport.contains(event.relatedTarget)) { focused = false; pauseFor(); } }
    function clickCapture(event) {
      if (suppressClick && event.detail !== 0) {
        event.preventDefault();
        event.stopPropagation();
      }
      suppressClick = false;
    }

    controllerRef.current = {
      step(direction) {
        pauseFor();
        // Move by one viewport minus the partial card at the edge.
        viewport.scrollBy({ left: direction * Math.max(160, viewport.clientWidth * 0.8), behavior: reduced ? 'auto' : 'smooth' });
      },
    };
    measure();
    const resize = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
    resize?.observe(viewport);
    resize?.observe(primary);
    if (!resize) window.addEventListener('resize', measure);
    const intersection = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else stop();
    }, { rootMargin: '80px' }) : null;
    intersection?.observe(viewport);
    viewport.addEventListener('pointerdown', down, { passive: true });
    viewport.addEventListener('pointerenter', enter);
    viewport.addEventListener('pointerleave', leave);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', end, { passive: true });
    window.addEventListener('pointercancel', end, { passive: true });
    viewport.addEventListener('scroll', scroll, { passive: true });
    viewport.addEventListener('wheel', wheel, { passive: true });
    viewport.addEventListener('keydown', keydown);
    viewport.addEventListener('focusin', focusIn);
    viewport.addEventListener('focusout', focusOut);
    viewport.addEventListener('click', clickCapture, true);
    start();

    return () => {
      stop();
      resize?.disconnect();
      if (!resize) window.removeEventListener('resize', measure);
      intersection?.disconnect();
      viewport.removeEventListener('pointerdown', down);
      viewport.removeEventListener('pointerenter', enter);
      viewport.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      viewport.removeEventListener('scroll', scroll);
      viewport.removeEventListener('wheel', wheel);
      viewport.removeEventListener('keydown', keydown);
      viewport.removeEventListener('focusin', focusIn);
      viewport.removeEventListener('focusout', focusOut);
      viewport.removeEventListener('click', clickCapture, true);
      controllerRef.current = null;
    };
  }, [sequence, reduced]);

  return (
    <>
      <div className="brand-rail__controls" aria-label="Vehicle carousel controls">
        <button type="button" className="brand-rail__control" aria-label="Previous vehicles" onClick={() => controllerRef.current?.step(-1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
        </button>
        {!reduced && <button type="button" className="brand-rail__control" aria-label={paused ? 'Play automatic scrolling' : 'Pause automatic scrolling'} onClick={() => { pausedRef.current = !pausedRef.current; setPaused(pausedRef.current); }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">{paused ? <path d="m9 5 11 7-11 7z" /> : <><path d="M9 5v14M15 5v14" /></>}</svg>
        </button>}
        <button type="button" className="brand-rail__control" aria-label="Next vehicles" onClick={() => controllerRef.current?.step(1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
        </button>
      </div>
      <div ref={viewportRef} className="brand-rail__viewport" tabIndex={0} role="region" aria-label="Scroll to browse vehicles">
        <div className="brand-rail__track">
          {!reduced && <CarSet cars={cars} sequence={sequence} onDetail={onDetail} />}
          <CarSet cars={cars} sequence={reduced ? cars : sequence} primary onDetail={onDetail} setRef={primaryRef} />
          {!reduced && <CarSet cars={cars} sequence={sequence} onDetail={onDetail} />}
        </div>
      </div>
    </>
  );
}

export default function BrandRail({ vehicles, onDetail }) {
  const brands = useMemo(() => [...new Set(vehicles.map((vehicle) => vehicle.make))], [vehicles]);
  const [brand, setBrand] = useState(brands[0] || '');
  const activeBrand = brands.includes(brand) ? brand : brands[0];
  const cars = useMemo(() => vehicles.filter((vehicle) => vehicle.make === activeBrand), [vehicles, activeBrand]);

  if (!cars.length) return null;

  return (
    <section className="brand-rail" id="brands" aria-labelledby="brand-rail-title">
      <div className="brand-rail__head">
        <h2 id="brand-rail-title">The brands.</h2>
        <div className="tabs" role="group" aria-label="Car brands">
          {brands.map((name) => (
            <button
              key={name}
              type="button"
              className={`tab${name === activeBrand ? ' active' : ''}`}
              aria-pressed={name === activeBrand}
              onClick={() => setBrand(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <Rail key={activeBrand} cars={cars} onDetail={onDetail} />
    </section>
  );
}
