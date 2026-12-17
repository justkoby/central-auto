import { RunningCostStudioExport as RunningCostStudio } from './RunningCostComparison';

export default function RunningCostsPage() {
  return (
    <section className="cost-section cost-section--page" aria-labelledby="running-costs-page-title">
      <div className="cost-container">
        <header className="cost-header">
          <a className="cost-back" href="./#running-costs">← Running costs</a>
          <h1 id="running-costs-page-title">Detailed running costs</h1>
          <p>Weekly, monthly and longer comparisons use the same distance, vehicle and prices.</p>
        </header>
        <RunningCostStudio detail />
        <p className="cost-disclaimer">
          Estimates are based on selected driving distances, energy prices and vehicle consumption. Actual costs may vary with driving conditions, charging habits and tariff changes.
          Maintenance, insurance and depreciation are not included. Charging losses are applied once, as the efficiency figure.
        </p>
      </div>
    </section>
  );
}
