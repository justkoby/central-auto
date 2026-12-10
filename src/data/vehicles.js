import { activeBrand } from './brands.js';
import { brochureVehicles } from './brochureVehicles.js';

const status = 'Enquire for Availability';
export const vehicles = brochureVehicles.map((vehicle) => {
  const ranges = [...new Set(vehicle.trims.map((trim) => trim.range))].sort((a, b) => a - b);
  const batteries = [...new Set(vehicle.trims.map((trim) => trim.battery))].sort((a, b) => a - b);
  const years = [...new Set(vehicle.trims.map((trim) => trim.year))].sort((a, b) => a - b);
  const photos = vehicle.photos.map((photo) => ({
    ...photo, src: `/assets/vehicle-gallery/${vehicle.slug}-${photo.angle}.webp?v=2`,
  }));
  return {
    ...vehicle, photos, image: photos[0].src, year: years.at(-1), years,
    range: `${ranges.join('–')} km CLTC`, battery: `${batteries.join('–')} kWh`,
    fuel: 'Electric', transmission: 'Automatic', price: null, status, availabilityTier: status,
    visibility: 'public', brands: ['neon'], collections: [vehicle.type, status, 'Everyday'],
  };
});

export const publicVehicles = vehicles.filter(
  (v) => v.visibility === 'public' && v.brands.includes(activeBrand.id),
);

export const collectionFilters = [
  { id: 'All', label: 'All Electric' },
  { id: 'SUV', label: 'Electric SUVs' },
  { id: 'Hatchback', label: 'Hatchbacks' },
  { id: 'Everyday', label: 'City & Commute' },
  { id: 'Sedan', label: 'Electric Sedans' },
];

export const matchesCollection = (vehicle, category) =>
  category === 'All' ||
  vehicle.type === category ||
  vehicle.status === category ||
  vehicle.availabilityTier === category ||
  vehicle.collections?.includes(category);
export const money = (n) => Number.isFinite(n) ? 'GH₵ ' + n.toLocaleString('en-GH') : 'Price on request';
export const vehicleImage = (v,w=900) => v.image.startsWith('/')?v.image:`https://images.unsplash.com/${v.image}?auto=format&fit=crop&w=${w}&q=80`;

if (typeof process !== 'undefined' && process.argv?.[1]?.includes('vehicles.js')) {
  if (!vehicles.every((v) => v.brands.includes('neon'))) throw new Error('catalog must be assigned to neon');
  if (publicVehicles.length !== vehicles.length) throw new Error('public filter dropped a neon vehicle');
  console.log('vehicles ok');
}
