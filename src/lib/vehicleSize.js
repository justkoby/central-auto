// Catalogue scale is length relative to a fixed 4,800 mm car, not to whatever
// happens to be on screen. imageScale and imageOffsetY are optional corrections.
// Cutout frames are measured by scripts/measure-cutouts.py.

export const REFERENCE_LENGTH_MM = 4800;
const BODY_FIT = 0.78;
const BASELINE = 0.9;
const TIGHT_BOX = 0.82;

const FALLBACK_SCALE = {
  'Mini EV': 0.7,
  'Compact hatchback': 0.76,
  Hatchback: 0.81,
  'Compact sedan': 0.85,
  'Compact SUV': 0.88,
  'Mid-size sedan': 0.91,
  'Mid-size SUV': 0.93,
  'Large sedan': 0.96,
  'Full-size SUV': 1,
  Pickup: 1.03,
  'Pickup truck': 1.03,
  'Large MPV': 1.03,
  Sedan: 0.91,
  SUV: 0.93,
};

const firstMm = (part) => {
  const match = String(part).match(/\d[\d,]*/);
  if (!match) return null;
  const value = Number(match[0].replace(/,/g, ''));
  return value >= 800 && value <= 8000 ? value : null;
};

export function parseDimensions(text) {
  if (!text || typeof text !== 'string' || text.startsWith('/')) return null;
  const parts = text.split('×');
  if (parts.length < 3) return null;
  const lengthMm = firstMm(parts[0]);
  const widthMm = firstMm(parts[1]);
  const heightMm = firstMm(parts[2]);
  if (lengthMm == null || widthMm == null || heightMm == null) return null;
  return { lengthMm, widthMm, heightMm };
}

export function vehicleSize(vehicle) {
  const parsed = parseDimensions(vehicle.dimensions);
  const lengthMm = vehicle.lengthMm ?? parsed?.lengthMm ?? null;
  const widthMm = vehicle.widthMm ?? parsed?.widthMm ?? null;
  const heightMm = vehicle.heightMm ?? parsed?.heightMm ?? null;
  const bodyType = vehicle.bodyType || vehicle.type || 'SUV';
  const fromLength = lengthMm ? lengthMm / REFERENCE_LENGTH_MM : null;
  const fallback = FALLBACK_SCALE[bodyType] ?? FALLBACK_SCALE[vehicle.type] ?? FALLBACK_SCALE.SUV;
  const imageScale = Number.isFinite(vehicle.imageScale) ? vehicle.imageScale : 1;
  return {
    lengthMm,
    widthMm,
    heightMm,
    bodyType,
    imageScale: Number.isFinite(vehicle.imageScale) ? vehicle.imageScale : null,
    imageOffsetY: Number.isFinite(vehicle.imageOffsetY) ? vehicle.imageOffsetY : 0,
    scale: (fromLength ?? fallback) * imageScale,
    sizedFrom: fromLength == null ? 'body type' : 'length',
  };
}

export function cutoutPlacement(frame, scale) {
  const bodyWidth = Math.max(0.2, frame.br - frame.bl);
  const aspect = frame.h / frame.w;
  const center = (frame.bl + frame.br) / 2;
  let used = scale;
  const measure = (value) => {
    const wf = value * BODY_FIT / bodyWidth;
    const height = wf * aspect / TIGHT_BOX;
    const top = BASELINE - frame.bb * height;
    return {
      wf,
      solidTop: top + frame.bt * height,
      solidBottom: top + frame.bb * height,
      solidLeft: 0.5 - center * wf + frame.bl * wf,
      solidRight: 0.5 - center * wf + frame.br * wf,
    };
  };
  let lay = measure(used);
  for (let guard = 0; guard < 18 && (lay.solidTop < 0.03 || lay.solidBottom > 0.94 || lay.solidLeft < 0.015 || lay.solidRight > 0.985); guard += 1) {
    used *= 0.96;
    lay = measure(used);
  }
  return {
    '--wf': lay.wf.toFixed(4),
    '--cx': center.toFixed(4),
    '--bb': frame.bb.toFixed(4),
    '--aspect': aspect.toFixed(4),
    '--base': String(BASELINE),
    appliedScale: used,
    clamped: used < scale - 0.004,
  };
}
