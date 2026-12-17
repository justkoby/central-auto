import { activeBrand } from './brands.js';
import { brochureVehicles } from './brochureVehicles.js';
import { vehicleSize } from '../lib/vehicleSize.js';

const status = 'Enquire for Availability';
const catalogueCutouts = new Set(['sealion-05', 'sealion-06', 'qin-l', 'sealion-7', 'dolphin-surf', 'atto-2', 'atto-3-evo', 'seal', 'han', 'seal-u', 'tang', 'dolphin', 'deepal-s07', 'deepal-s05', 'nevo-q05', 'nevo-a07', 'nammi-box', 'nammi-06', 'nammi-007', 'avatr-06', 'avatr-11', 'avatr-12', 'firefly', 'radar-6', 'p7-plus', 'g9', 'l03', 'gx', 'zeekr-001', 'su7', 'yu7', 'tai-7', 'shark-6', 'rox-01', 'f700', 'g700', 'uni-k']);
const featuredLifestyle = {
  'sealion-05': '/assets/vehicles/sealion-05/cutout.png',
  'sealion-06': '/assets/vehicles/sealion-06/cutout.png',
  'qin-l': '/assets/vehicles/qin-l/cutout.png',
  dolphin: '/assets/vehicles/dolphin/coast.webp',
  han: '/assets/vehicles/han/road.webp',
  'seal-u': '/assets/vehicles/seal-u/coast.webp',
  tang: '/assets/vehicles/tang/still.webp',
  'deepal-s07': '/assets/vehicles/deepal-s07/canopy.webp',
  'deepal-s05': '/assets/vehicles/deepal-s05/court.webp',
  'nevo-q05': '/assets/vehicles/nevo-q05/court.webp',
  'nevo-a07': '/assets/vehicles/nevo-a07/road.webp',
  'nammi-box': '/assets/vehicles/nammi-box/cafe.webp',
  'nammi-06': '/assets/vehicles/nammi-06/roof.webp',
  'nammi-007': '/assets/vehicles/nammi-007/shore.webp',
  'avatr-06': '/assets/vehicles/avatr-06/road.webp',
  'avatr-11': '/assets/vehicles/avatr-11/road.webp',
  'avatr-12': '/assets/vehicles/avatr-12/studio.webp',
  firefly: '/assets/vehicles/firefly/studio.webp',
  'radar-6': '/assets/vehicles/radar-6/lake.webp',
  'p7-plus': '/assets/vehicles/p7-plus/cafe.webp',
  g9: '/assets/vehicles/g9/dusk.webp',
  l03: '/assets/vehicles/l03/steps.webp',
  gx: '/assets/vehicles/gx/plain.webp',
  'zeekr-001': '/assets/vehicles/zeekr-001/terrace.webp',
  su7: '/assets/vehicles/su7/shore.webp',
  yu7: '/assets/vehicles/yu7/bamboo.webp',
  'tai-7': '/assets/vehicles/tai-7/ridge.webp',
  'shark-6': '/assets/vehicles/shark-6/sand.webp',
  'rox-01': '/assets/vehicles/rox-01/desert.webp',
  f700: '/assets/vehicles/f700/dusk.webp',
  g700: '/assets/vehicles/g700/desert.webp',
  'uni-k': '/assets/vehicles/uni-k/plain.webp',
  seal: '/assets/vehicles/seal/road.webp',
};

export const vehicles = brochureVehicles.map((vehicle) => {
  const ranges = [...new Set(vehicle.trims.map((trim) => trim.range).filter((value) => Number.isFinite(value)))].sort((a, b) => a - b);
  const batteries = [...new Set(vehicle.trims.map((trim) => trim.battery).filter((value) => value != null))].sort((a, b) => a - b);
  const years = [...new Set(vehicle.trims.map((trim) => trim.year))].sort((a, b) => a - b);
  const photos = vehicle.photos.map((photo) => ({
    ...photo, src: `/assets/vehicle-gallery/${vehicle.slug}-${photo.angle}.webp?v=2`,
  }));
  const galleryImage = photos[0].src;
  const catalogueImage = vehicle.catalogueImage
    || (catalogueCutouts.has(vehicle.slug) ? `/assets/vehicles/${vehicle.slug}/cutout.png` : galleryImage);
  const size = vehicleSize(vehicle);
  return {
    ...vehicle, photos, image: galleryImage, year: years.at(-1), years,
    lengthMm: size.lengthMm, widthMm: size.widthMm, heightMm: size.heightMm,
    bodyType: size.bodyType, displayScale: size.scale, sizedFrom: size.sizedFrom,
    catalogueImage,
    featuredImage: vehicle.featuredImage || featuredLifestyle[vehicle.slug] || galleryImage,
    galleryImages: vehicle.galleryImages || photos,
    catalogueCutout: catalogueImage.endsWith('.png'),
    range: vehicle.catalogueLine || (ranges.length ? `${ranges.join('–')} km ${vehicle.rangeCycle || 'CLTC'}` : (vehicle.engine || '')), battery: batteries.length ? `${batteries.join('–')} kWh` : '',
    fuel: vehicle.fuel || 'Electric', transmission: 'Automatic', price: null, status, availabilityTier: status,
    visibility: 'public', brands: ['neon'], collections: vehicle.collections ?? [vehicle.type, status, 'Everyday'],
  };
});

export const publicVehicles = vehicles.filter(
  (v) => v.visibility === 'public' && v.brands.includes(activeBrand.id),
);

export const collectionFilters = [
  { id: 'All', label: 'All' },
  { id: 'SUV', label: 'Electric SUVs' },
  { id: 'Hatchback', label: 'Hatchbacks' },
  { id: 'Everyday', label: 'City & Commute' },
  { id: 'Sedan', label: 'Electric Sedans' },
];

export const matchesCollection = (vehicle, category) => {
  if (category === 'All') return true;
  if (['SUV', 'Hatchback', 'Sedan'].includes(category) && vehicle.fuel === 'Petrol') return false;
  return vehicle.type === category ||
    vehicle.status === category ||
    vehicle.availabilityTier === category ||
    vehicle.collections?.includes(category);
};
export const money = (n) => Number.isFinite(n) ? 'GH₵ ' + n.toLocaleString('en-GH') : 'Price on request';
export const vehicleImage = (v,w=900) => v.image.startsWith('/')?v.image:`https://images.unsplash.com/${v.image}?auto=format&fit=crop&w=${w}&q=80`;

if (typeof process !== 'undefined' && process.argv?.[1]?.includes('vehicles.js')) {
  if (!vehicles.every((v) => v.brands.includes('neon'))) throw new Error('catalog must be assigned to neon');
  if (publicVehicles.length !== vehicles.length) throw new Error('public filter dropped a neon vehicle');
  console.log('vehicles ok');
}
