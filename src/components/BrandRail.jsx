import { useMemo, useState } from 'react';
import VehicleCutout from './VehicleCutout';
import '../styles/brandRail.css';

const SECONDS_PER_CAR = 9;

function sequenceFor(cars) {
  const copies = Math.max(1, Math.ceil(10 / cars.length));
  return Array.from({ length: copies }, () => cars).flat();
}

function CarSet({ cars, onDetail, hidden = false }) {
  return (
    <ul className="brand-rail__set" aria-hidden={hidden || undefined}>
      {cars.map((vehicle, index) => (
        <li key={`${vehicle.id}-${index}`}>
          <button type="button" className="brand-rail__card" tabIndex={hidden ? -1 : undefined} onClick={() => onDetail(vehicle)}>
            <VehicleCutout vehicle={vehicle} />
            <span className="brand-rail__make">{vehicle.make}</span>
            <span className="brand-rail__name">{vehicle.model}</span>
            <span className="brand-rail__range">{vehicle.type}{vehicle.range ? ` · ${vehicle.range}` : ''}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function BrandRail({ vehicles, onDetail }) {
  const brands = useMemo(() => [...new Set(vehicles.map((vehicle) => vehicle.make))], [vehicles]);
  const [brand, setBrand] = useState(brands[0] || '');
  const cars = useMemo(() => vehicles.filter((vehicle) => vehicle.make === brand), [vehicles, brand]);
  const sequence = useMemo(() => sequenceFor(cars), [cars]);
  const duration = `${sequence.length * SECONDS_PER_CAR}s`;

  if (!brands.length) return null;

  return (
    <section className="brand-rail" id="brands" aria-labelledby="brand-rail-title">
      <div className="brand-rail__head">
        <h2 id="brand-rail-title">The brands.</h2>
        <div className="tabs" role="group" aria-label="Car brands">
          {brands.map((name) => (
            <button
              key={name}
              type="button"
              className={`tab${name === brand ? ' active' : ''}`}
              aria-pressed={name === brand}
              onClick={() => setBrand(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="brand-rail__viewport" key={brand}>
        <div className="brand-rail__track" style={{ '--brand-duration': duration }}>
          <CarSet cars={sequence} onDetail={onDetail} />
          <CarSet cars={sequence} onDetail={onDetail} hidden />
        </div>
      </div>
    </section>
  );
}
