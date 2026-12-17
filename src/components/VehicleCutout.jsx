import { useEffect, useState } from 'react';
import frames from '../data/cutoutFrames.json';
import { cutoutPlacement, vehicleSize } from '../lib/vehicleSize';
import '../styles/vehicleScale.css';

export default function VehicleCutout({ vehicle, alt = '', priority = false }) {
  const src = vehicle.catalogueImage || vehicle.image;
  const [current, setCurrent] = useState(src);
  useEffect(() => setCurrent(src), [src]);
  const frame = frames[vehicle.slug];
  const sized = vehicleSize(vehicle);
  const placed = frame && current === src ? cutoutPlacement(frame, sized.scale) : null;
  const style = placed ? {
    '--wf': placed['--wf'],
    '--cx': placed['--cx'],
    '--bb': placed['--bb'],
    '--aspect': placed['--aspect'],
    '--base': placed['--base'],
    '--shift': `${sized.imageOffsetY}px`,
  } : undefined;

  return (
    <span className={`vfit${placed ? '' : ' is-plain'}`} style={style}>
      <img
        src={current}
        alt={alt}
        width={frame?.w}
        height={frame?.h}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        onError={() => { if (vehicle.image && current !== vehicle.image) setCurrent(vehicle.image); }}
      />
    </span>
  );
}
