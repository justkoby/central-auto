import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CHARGE_MODES,
  COST_DEFAULTS,
  PETROL_TYPES,
  calculateRunningCost,
  cedis,
  comparisonCategory,
  costSearch,
  electricVehicles,
  evEnergyUse,
  openWhatsApp,
  petrolType,
  quoteMessage,
  readCostSearch,
} from '../lib/runningCosts';
import '../styles/runningCostComparison.css';

const firstElectric = electricVehicles.find((vehicle) => vehicle.slug === 'dolphin') || electricVehicles[0];

function useAnimatedNumber(value) {
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);
  useEffect(() => {
    const from = shownRef.current;
    const to = value;
    if (from === to) return undefined;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shownRef.current = to;
      setShown(to);
      return undefined;
    }
    const started = performance.now();
    let frame = 0;
    const tick = (now) => {
      const progress = Math.min(1, (now - started) / 420);
      const eased = 1 - (1 - progress) ** 3;
      const next = from + (to - from) * eased;
      shownRef.current = next;
      setShown(next);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return shown;
}

function initialState(detail) {
  const vehicle = firstElectric;
  const suggested = petrolType(comparisonCategory(vehicle));
  const energy = evEnergyUse(vehicle);
  const base = {
    evSlug: vehicle?.slug || '',
    compareId: suggested.id,
    monthlyKm: COST_DEFAULTS.monthlyKm,
    charge: 'home',
    petrolPrice: COST_DEFAULTS.petrolPrice,
    tariff: CHARGE_MODES.home.tariff,
    efficiencyPct: COST_DEFAULTS.efficiencyPct,
    kwhPer100: energy.kwhPer100,
    litresPer100: suggested.litresPer100,
    compareLocked: false,
  };
  if (!detail) return base;
  const incoming = readCostSearch(new URLSearchParams(window.location.search));
  const chosen = electricVehicles.find((item) => item.slug === incoming.evSlug) || vehicle;
  const energyForChosen = evEnergyUse(chosen);
  const compare = petrolType(incoming.compareId || comparisonCategory(chosen));
  return {
    evSlug: chosen?.slug || base.evSlug,
    compareId: compare.id,
    monthlyKm: incoming.monthlyKm ?? base.monthlyKm,
    charge: incoming.charge,
    petrolPrice: incoming.petrolPrice ?? base.petrolPrice,
    tariff: incoming.tariff ?? CHARGE_MODES[incoming.charge].tariff,
    efficiencyPct: incoming.efficiencyPct ?? base.efficiencyPct,
    kwhPer100: incoming.kwhPer100 ?? energyForChosen.kwhPer100,
    litresPer100: incoming.litresPer100 ?? compare.litresPer100,
    compareLocked: Boolean(incoming.compareId),
  };
}

function RunningCostStudio({ detail = false }) {
  const [state, setState] = useState(() => initialState(detail));
  const vehicle = electricVehicles.find((item) => item.slug === state.evSlug) || firstElectric;
  const compare = petrolType(state.compareId);
  const energy = evEnergyUse(vehicle);
  const result = useMemo(() => calculateRunningCost(state), [state]);
  const monthlyShown = useAnimatedNumber(result.monthlySavings);
  const annualShown = useAnimatedNumber(result.annualSavings);
  const evShown = useAnimatedNumber(result.evCost);
  const petrolShown = useAnimatedNumber(result.petrolCost);
  const peak = Math.max(result.evCost, result.petrolCost, 1);
  const saving = result.monthlySavings >= 0;

  useEffect(() => {
    if (!detail) return;
    const url = costSearch(state);
    if (`?${window.location.search.replace(/^\?/, '')}` === url) return;
    window.history.replaceState(null, '', url);
  }, [detail, state]);

  const patch = (next) => setState((current) => ({ ...current, ...next }));

  const chooseVehicle = (slug) => {
    const next = electricVehicles.find((item) => item.slug === slug) || vehicle;
    const suggested = petrolType(comparisonCategory(next));
    const nextEnergy = evEnergyUse(next);
    setState((current) => ({
      ...current,
      evSlug: next.slug,
      kwhPer100: nextEnergy.kwhPer100,
      ...(current.compareLocked ? {} : {
        compareId: suggested.id,
        litresPer100: suggested.litresPer100,
      }),
    }));
  };

  const chooseCompare = (id) => {
    const next = petrolType(id);
    patch({ compareId: next.id, litresPer100: next.litresPer100, compareLocked: true });
  };

  const chooseCharge = (charge) => patch({ charge, tariff: CHARGE_MODES[charge].tariff });

  const requestQuote = () => {
    const message = quoteMessage(vehicle);
    if (!openWhatsApp(message)) window.location.assign(costSearch(state));
  };

  return (
    <div className="cost-studio">
      <form className="cost-controls" onSubmit={(event) => event.preventDefault()}>
        <label className="cost-field">
          <span>Electric vehicle</span>
          <select value={vehicle?.slug || ''} onChange={(event) => chooseVehicle(event.target.value)}>
            {electricVehicles.map((item) => (
              <option key={item.slug} value={item.slug}>{item.make} {item.model}</option>
            ))}
          </select>
        </label>
        <label className="cost-field">
          <span>Your current vehicle</span>
          <select value={compare.id} onChange={(event) => chooseCompare(event.target.value)}>
            {PETROL_TYPES.map((type) => (
              <option key={type.id} value={type.id}>{type.label}</option>
            ))}
          </select>
        </label>
        <label className="cost-field">
          <span className="cost-field-line">
            Monthly distance
            <strong>{Math.round(state.monthlyKm).toLocaleString('en-GH')} km</strong>
          </span>
          <input
            type="range"
            min="200"
            max="5000"
            step="50"
            value={state.monthlyKm}
            aria-valuetext={`${Math.round(state.monthlyKm)} kilometres a month`}
            onChange={(event) => patch({ monthlyKm: Number(event.target.value) })}
          />
        </label>
        <fieldset className="cost-field">
          <legend>Charging preference</legend>
          <div className="cost-charge" role="radiogroup">
            {Object.values(CHARGE_MODES).map((mode) => (
              <button
                key={mode.id}
                type="button"
                role="radio"
                aria-checked={state.charge === mode.id}
                className={state.charge === mode.id ? 'is-selected' : ''}
                onClick={() => chooseCharge(mode.id)}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </fieldset>
        <details className="cost-assumptions">
          <summary>Adjust assumptions</summary>
          <div className="cost-assumption-grid">
            <NumberField label="Petrol price per litre (GH₵)" value={state.petrolPrice} min="1" max="40" step="0.1" onChange={(petrolPrice) => patch({ petrolPrice })} />
            <NumberField label="Electricity tariff per kWh (GH₵)" value={state.tariff} min="0.1" max="20" step="0.05" onChange={(tariff) => patch({ tariff })} />
            <NumberField label="Charging efficiency (%)" value={state.efficiencyPct} min="50" max="100" step="1" onChange={(efficiencyPct) => patch({ efficiencyPct })} />
            <NumberField label="Fuel use (L/100 km)" value={state.litresPer100} min="2" max="25" step="0.1" onChange={(litresPer100) => patch({ litresPer100, compareLocked: true })} />
            <NumberField label="EV energy use (kWh/100 km)" value={state.kwhPer100} min="8" max="40" step="0.1" onChange={(kwhPer100) => patch({ kwhPer100 })} />
          </div>
          <p>
            {energy.source === 'published'
              ? 'The energy figure starts from the published consumption for this model.'
              : 'No published consumption figure is on file. The energy figure starts as a planning value for a battery-electric vehicle of this size.'}
            {' '}Fuel use starts as a planning figure for the selected vehicle type. The prices are planning figures, not a confirmed tariff or pump price. The numbers in these fields are the ones used in the estimate, and charging efficiency is applied once.
          </p>
        </details>
      </form>

      <div className="cost-results">
        <p className="cost-results-kicker">{saving ? 'Estimated monthly savings' : 'Estimated extra monthly cost'}</p>
        <p className="cost-results-hero">{cedis(monthlyShown)}</p>
        <p className="cost-results-annual">
          {saving ? 'Estimated annual savings' : 'Estimated extra annual cost'}
          <strong>{cedis(annualShown)}</strong>
        </p>
        <div className="cost-bars" aria-label="Monthly cost comparison">
          <CostBar
            name="Electric vehicle"
            detail="Estimated charging cost"
            amount={cedis(evShown)}
            width={`${Math.max(8, (result.evCost / peak) * 100)}%`}
            tone="ev"
          />
          <CostBar
            name={compare.label}
            detail="Estimated fuel cost"
            amount={cedis(petrolShown)}
            width={`${Math.max(8, (result.petrolCost / peak) * 100)}%`}
            tone="ice"
          />
        </div>
        <p className="cost-results-basis">
          {Math.round(result.energyKwh)} kWh at the vehicle, {result.chargedKwh.toFixed(0)} kWh drawn from the charger, and {result.litres.toFixed(0)} litres of fuel over {Math.round(state.monthlyKm).toLocaleString('en-GH')} km.
        </p>
        <div className="cost-results-actions">
          <button type="button" className="button button-on-brand" onClick={requestQuote}>Request a Quote</button>
          {detail ? null : (
            <a className="cost-detail-link" href={costSearch(state)}>View detailed breakdown →</a>
          )}
        </div>
        {detail ? <CostBreakdown result={result} state={state} compare={compare} energy={energy} /> : null}
      </div>
    </div>
  );
}

function NumberField({ label, value, min, max, step, onChange }) {
  return (
    <label>
      <span>{label}</span>
      <input
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function CostBar({ name, detail, amount, width, tone }) {
  return (
    <div className={`cost-bar cost-bar--${tone}`}>
      <div className="cost-bar-copy">
        <span>{name}</span>
        <strong>{amount}<small>/month</small></strong>
        <em>{detail}</em>
      </div>
      <div className="cost-bar-track" aria-hidden="true">
        <span style={{ width }} />
      </div>
    </div>
  );
}

function CostBreakdown({ result, state, compare, energy }) {
  const rows = [
    ['Each week', result.weeklyEv, result.weeklyPetrol, result.weeklySavings],
    ['Each month', result.evCost, result.petrolCost, result.monthlySavings],
    ['Each year', result.annualEv, result.annualPetrol, result.annualSavings],
    ['Five years', result.annualEv * 5, result.annualPetrol * 5, result.fiveYearSavings],
  ];
  return (
    <div className="cost-breakdown">
      <h3>Detailed breakdown</h3>
      <table>
        <caption className="sr-only">Charging cost, fuel cost and difference</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            <th scope="col">Charging</th>
            <th scope="col">Fuel</th>
            <th scope="col">Difference</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, ev, petrol, diff]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{cedis(ev)}</td>
              <td>{cedis(petrol)}</td>
              <td>{diff >= 0 ? cedis(diff) : `Extra ${cedis(diff)}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul>
        <li>Monthly energy at the vehicle = {Math.round(state.monthlyKm).toLocaleString('en-GH')} km × {state.kwhPer100} kWh/100 km ÷ 100 = {result.energyKwh.toFixed(1)} kWh.</li>
        <li>Monthly charging cost = {result.energyKwh.toFixed(1)} kWh ÷ {Math.round(state.efficiencyPct)}% × GH₵ {Number(state.tariff).toFixed(2)} = {cedis(result.evCost)}.</li>
        <li>Monthly fuel cost = {Math.round(state.monthlyKm).toLocaleString('en-GH')} km × {state.litresPer100} L/100 km ÷ 100 × GH₵ {Number(state.petrolPrice).toFixed(2)} = {cedis(result.petrolCost)}.</li>
        <li>Monthly difference = fuel cost − charging cost. Annual difference = that figure × 12. Weekly figures use 12 ÷ 52.</li>
        <li>{energy.source === 'published' ? 'Energy use is the published figure for this model.' : 'Energy use is a planning figure for this vehicle size, because no published consumption figure is on file.'} {compare.label} fuel use is a planning figure. Prices are planning figures, not a live tariff.</li>
      </ul>
    </div>
  );
}

export function RunningCostStudioExport(props) {
  return <RunningCostStudio {...props} />;
}

export default function RunningCostComparison() {
  return (
    <section className="cost-section" id="running-costs" aria-labelledby="running-costs-title">
      <div className="cost-container">
        <header className="cost-header">
          <h2 id="running-costs-title">How much could you save by switching to electric?</h2>
          <p>Discover how your everyday driving costs could change with an EV.</p>
        </header>
        <RunningCostStudio />
        <p className="cost-disclaimer">
          Estimates are based on selected driving distances, energy prices and vehicle consumption. Actual costs may vary with driving conditions, charging habits and tariff changes.
          Where a model has no published consumption figure, the estimate uses a planning figure for that vehicle size. The energy prices shown are planning figures, not a confirmed current tariff.
        </p>
      </div>
    </section>
  );
}
