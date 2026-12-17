import { business } from '../data/business.js';
import { publicVehicles } from '../data/vehicles.js';

// Planning figures, not published vehicle specifications or live Ghana tariffs.
// A model can override energy use with consumptionKwhPer100km when a verified figure exists.
const EV_KWH = {
  hatchback: 14,
  sedan: 15.5,
  'compact-suv': 16,
  'mid-suv': 17.5,
  'large-suv': 20,
  pickup: 22,
};

export const PETROL_TYPES = [
  { id: 'hatchback', label: 'Petrol hatchback', litresPer100: 6.2 },
  { id: 'sedan', label: 'Petrol sedan', litresPer100: 7 },
  { id: 'compact-suv', label: 'Compact petrol SUV', litresPer100: 7.5 },
  { id: 'mid-suv', label: 'Mid-size petrol SUV', litresPer100: 8.5 },
  { id: 'large-suv', label: 'Large petrol SUV', litresPer100: 10.5 },
  { id: 'pickup', label: 'Petrol pickup', litresPer100: 11.5 },
];

export const CHARGE_MODES = {
  home: { id: 'home', label: 'Home (ECG)', tariff: 1.65 },
  public: { id: 'public', label: 'Public charging', tariff: 3.2 },
};

export const COST_DEFAULTS = {
  monthlyKm: 1500,
  petrolPrice: 14.8,
  efficiencyPct: 90,
};

const combustion = (fuel) => fuel === 'Petrol' || fuel === 'Plug-in hybrid';

export function isBatteryElectric(vehicle) {
  if (combustion(vehicle.fuel)) return false;
  const trims = vehicle.trims || [];
  if (!trims.length) return true;
  return trims.some((trim) => !combustion(trim.fuel));
}

export const electricVehicles = publicVehicles
  .filter(isBatteryElectric)
  .sort((a, b) => `${a.make} ${a.model}`.localeCompare(`${b.make} ${b.model}`));

export function comparisonCategory(vehicle) {
  const length = Number(vehicle.lengthMm) || 0;
  if (vehicle.type === 'Hatchback') return 'hatchback';
  if (vehicle.type === 'Pickup') return 'pickup';
  if (vehicle.type === 'Sedan') return 'sedan';
  if (length >= 4900 || Number(vehicle.seats) >= 7) return 'large-suv';
  if (length > 0 && length < 4600) return 'compact-suv';
  return 'mid-suv';
}

export function petrolType(id) {
  return PETROL_TYPES.find((type) => type.id === id) || PETROL_TYPES[2];
}

export function evEnergyUse(vehicle) {
  const published = Number(vehicle?.consumptionKwhPer100km);
  if (Number.isFinite(published) && published > 0) {
    return { kwhPer100: published, source: 'published' };
  }
  const category = comparisonCategory(vehicle || {});
  return { kwhPer100: EV_KWH[category] || EV_KWH['mid-suv'], source: 'planning' };
}

export function calculateRunningCost({
  monthlyKm,
  kwhPer100,
  efficiencyPct,
  tariff,
  litresPer100,
  petrolPrice,
}) {
  const distance = clamp(monthlyKm, 100, 8000);
  const efficiency = clamp(efficiencyPct, 50, 100) / 100;
  const energyKwh = distance * clamp(kwhPer100, 1, 80) / 100;
  const chargedKwh = energyKwh / efficiency;
  const evCost = chargedKwh * Math.max(0, Number(tariff) || 0);
  const litres = distance * clamp(litresPer100, 1, 40) / 100;
  const petrolCost = litres * Math.max(0, Number(petrolPrice) || 0);
  const monthlySavings = petrolCost - evCost;
  return {
    distance,
    efficiency,
    energyKwh,
    chargedKwh,
    evCost,
    litres,
    petrolCost,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    weeklySavings: monthlySavings * 12 / 52,
    weeklyEv: evCost * 12 / 52,
    weeklyPetrol: petrolCost * 12 / 52,
    annualEv: evCost * 12,
    annualPetrol: petrolCost * 12,
    fiveYearSavings: monthlySavings * 12 * 5,
  };
}

export function cedis(value) {
  const amount = Math.round(Number(value) || 0);
  return `GH₵ ${Math.abs(amount).toLocaleString('en-GH')}`;
}

export function costSearch(state) {
  const params = new URLSearchParams();
  params.set('page', 'running-costs');
  params.set('ev', state.evSlug);
  params.set('compare', state.compareId);
  params.set('km', String(state.monthlyKm));
  params.set('charge', state.charge);
  params.set('petrol', String(state.petrolPrice));
  params.set('tariff', String(state.tariff));
  params.set('efficiency', String(state.efficiencyPct));
  params.set('kwh', String(state.kwhPer100));
  params.set('fuel', String(state.litresPer100));
  return `?${params.toString()}`;
}

export function readCostSearch(params) {
  const num = (key) => {
    const value = Number(params.get(key));
    return Number.isFinite(value) ? value : null;
  };
  const charge = params.get('charge') === 'public' ? 'public' : 'home';
  return {
    evSlug: params.get('ev') || '',
    compareId: params.get('compare') || '',
    monthlyKm: num('km'),
    charge,
    petrolPrice: num('petrol'),
    tariff: num('tariff'),
    efficiencyPct: num('efficiency'),
    kwhPer100: num('kwh'),
    litresPer100: num('fuel'),
  };
}

export function quoteMessage(vehicle) {
  const name = `${vehicle.make} ${vehicle.model}`;
  return `Hello Neon Auto, I'm interested in the ${name}. I've explored the running cost calculator and would like to request a quotation and confirm availability.`;
}

export const PAYMENT_MESSAGE = "Hello Neon Auto, I'm interested in purchasing an electric vehicle and would like to enquire about pricing, availability and possible payment arrangements.";

export function openWhatsApp(text) {
  if (!business.whatsappNumber) return false;
  window.open(
    `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(text)}`,
    '_blank',
    'noopener,noreferrer',
  );
  return true;
}

function clamp(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(max, Math.max(min, number));
}
