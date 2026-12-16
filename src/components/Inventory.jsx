import { useEffect, useRef, useState } from 'react';
import { money, collectionFilters, publicVehicles } from '../data/vehicles';
import CarFinder from './CarFinder';
import '../styles/catalogue.css';

const layoutKey = 'neon-auto-catalogue-layout';
const wideQuery = '(min-width: 1024px)';
const hasPrices = publicVehicles.some((vehicle) => Number.isFinite(vehicle.price));

function useWideScreen() {
  const [wide, setWide] = useState(() => typeof matchMedia === 'function' && matchMedia(wideQuery).matches);
  useEffect(() => {
    const media = matchMedia(wideQuery);
    const sync = () => setWide(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  return wide;
}

function VehicleName({ vehicle }) {
  return (
    <span className="cat-name">
      <small>{vehicle.make}</small>
      <strong>{vehicle.model}</strong>
    </span>
  );
}

function Heart({ saved, label, onClick }) {
  return (
    <button
      type="button"
      className={`cat-heart${saved ? ' is-saved' : ''}`}
      aria-label={label}
      aria-pressed={saved}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9-9.4C2.1 8 4 5.5 6.8 5.5c1.9 0 3.3 1 5.2 3 1.9-2 3.3-3 5.2-3 2.8 0 4.7 2.5 3.8 5.6-1.5 4.8-9 9.4-9 9.4Z" /></svg>
    </button>
  );
}

function CatalogueImage({ src, fallback, alt, className, cutout, priority }) {
  const [current, setCurrent] = useState(src);
  useEffect(() => setCurrent(src), [src]);
  return (
    <img
      className={className}
      src={current}
      alt={alt}
      data-cutout={cutout && current === src ? 'true' : 'false'}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      onError={() => { if (fallback && current !== fallback) setCurrent(fallback); }}
    />
  );
}

function SortSelect({ sort, setSort, id }) {
  return (
    <label className="cat-sort" htmlFor={id}>
      <span className="sr-only">Sort</span>
      <select id={id} value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort">
        <option value="featured">Featured</option>
        {hasPrices && <><option value="low">Price: low to high</option><option value="high">Price: high to low</option></>}
        <option value="year">Newest year</option>
      </select>
    </label>
  );
}

export default function Inventory({
  filters, setFilters, onFilterSearch, searchSummary, catalogueQuery, setCatalogueQuery, onClearQuery, onRequest, onEnquire,
  list, bodyType, setBodyType, savedOnly, setSavedOnly, saved, toggleSaved, sort, setSort, onDetail, onReset,
}) {
  const [layout, setLayout] = useState(() => {
    try { return localStorage.getItem(layoutKey) === 'grid' ? 'grid' : 'split'; }
    catch { return 'split'; }
  });
  const wide = useWideScreen();
  const split = wide && layout === 'split';
  const [activeId, setActiveId] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const directoryRef = useRef(null);
  const active = list.find((vehicle) => vehicle.id === activeId) || list[0];
  const filtersDirty = Boolean(filters.make || filters.model || filters.budget || filters.availability);
  const dirty = filtersDirty || savedOnly || bodyType !== 'All' || sort !== 'featured' || Boolean(catalogueQuery.trim());

  useEffect(() => {
    try { localStorage.setItem(layoutKey, layout); } catch {}
  }, [layout]);

  useEffect(() => {
    if (!list.length) return;
    if (!list.some((vehicle) => vehicle.id === activeId)) setActiveId(list[0].id);
  }, [list, activeId]);

  useEffect(() => {
    const directory = directoryRef.current;
    if (!directory) return undefined;
    const sync = () => {
      const row = directory.querySelector(`[data-vehicle="${active?.id}"]`);
      if (row) {
        const top = row.offsetTop;
        const bottom = top + row.offsetHeight;
        if (top < directory.scrollTop) directory.scrollTop = Math.max(0, top - 8);
        else if (bottom > directory.scrollTop + directory.clientHeight) directory.scrollTop = bottom - directory.clientHeight + 8;
      }
      setAtEnd(directory.scrollHeight - directory.clientHeight <= directory.scrollTop + 8);
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(directory);
    return () => observer.disconnect();
  }, [active?.id, list, split]);

  useEffect(() => {
    if (!sheet) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') setSheet(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [sheet]);

  function onDirectoryScroll(event) {
    const el = event.currentTarget;
    setAtEnd(el.scrollTop + el.clientHeight >= el.scrollHeight - 8);
  }

  const picture = (vehicle, { priority = false, className = '' } = {}) => (
    <CatalogueImage
      src={vehicle.catalogueImage || vehicle.image}
      fallback={vehicle.image}
      alt=""
      className={className}
      cutout={vehicle.catalogueCutout}
      priority={priority}
    />
  );

  return (
    <section className={`section inventory catalogue ${split ? 'is-split' : 'is-grid'}`} id="inventory" aria-labelledby="inventory-title">
      <div className="section-head" data-reveal>
        <h2 id="inventory-title">Browse the collection.</h2>
        <p>Explore battery-electric models and ask us about sourcing them for Ghana.</p>
      </div>

      <div className="cat-toolbar">
        <div className="cat-toolbar-row">
          <label className="cat-search">
            <span className="sr-only">Search by manufacturer or model</span>
            <input
              type="search"
              value={catalogueQuery}
              placeholder="Search make or model"
              enterKeyHint="search"
              onChange={(event) => setCatalogueQuery(event.target.value)}
            />
          </label>
          <div className="cat-meta">
            <span className="inventory-count-badge" role="status">{list.length} {list.length === 1 ? 'vehicle' : 'vehicles'}</span>
            <button type="button" className={`cat-filter-btn${filtersOpen || filtersDirty ? ' is-on' : ''}`} aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}>
              Filters
            </button>
            <button type="button" className="cat-filter-btn cat-sheet-btn" onClick={() => setSheet(true)}>Filters</button>
            <SortSelect sort={sort} setSort={setSort} id="catalogue-sort" />
            <div className="cat-view-toggle" role="group" aria-label="Catalogue layout">
              <button type="button" aria-pressed={layout === 'split'} className={layout === 'split' ? 'is-on' : ''} onClick={() => setLayout('split')}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><line x1="8" x2="21" y1="6" y2="6" /><line x1="8" x2="21" y1="12" y2="12" /><line x1="8" x2="21" y1="18" y2="18" /><line x1="3" x2="3.01" y1="6" y2="6" /><line x1="3" x2="3.01" y1="12" y2="12" /><line x1="3" x2="3.01" y1="18" y2="18" /></svg>
                <span className="sr-only">List view</span>
              </button>
              <button type="button" aria-pressed={layout === 'grid'} className={layout === 'grid' ? 'is-on' : ''} onClick={() => setLayout('grid')}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" /></svg>
                <span className="sr-only">Grid view</span>
              </button>
            </div>
            <button type="button" className={`cat-reset${dirty ? ' is-active' : ''}`} onClick={onReset}>Reset</button>
          </div>
        </div>
        <div className="tabs" role="group" aria-label="Vehicle collections">
          {collectionFilters.map(({ id, label }) => (
            <button key={id} type="button" className={`tab ${!savedOnly && bodyType === id ? 'active' : ''}`} aria-pressed={!savedOnly && bodyType === id} onClick={() => { setBodyType(id); setSavedOnly(false); }}>{label}</button>
          ))}
          <button type="button" className={`tab ${savedOnly ? 'active' : ''}`} aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}>Saved</button>
        </div>
      </div>

      {filtersOpen && (
        <div className="cat-filter-panel">
          <CarFinder filters={filters} setFilters={setFilters} onSearch={onFilterSearch} />
        </div>
      )}

      {searchSummary?.raw && (
        <div className="search-results-summary" role="status">
          <div>
            <h3>“{searchSummary.raw}”</h3>
            {!searchSummary.meaningful && <p>We could not read a make, model, body style or budget in that. Try one, or send the description to the team.</p>}
            <div className="interpreted-filters">{searchSummary.labels.map((label) => <span key={label}>{label}</span>)}</div>
            {searchSummary.notes.map((note) => <p key={note}>{note}</p>)}
          </div>
          <div className="search-summary-actions">
            <button className="button button-outline" type="button" onClick={onClearQuery}>Clear search</button>
            <button className="button button-brand" type="button" onClick={onRequest}>Ask an advisor on WhatsApp</button>
          </div>
        </div>
      )}

      {list.length ? (
        <>
          {split && <div className="cat-split">
            {active && (
              <article className="cat-feature" aria-live="polite">
                <div className={`cat-feature-media${active.featuredImage === active.catalogueImage && active.catalogueCutout ? ' is-cutout' : ''}`}>
                  <CatalogueImage
                    key={active.id}
                    src={active.featuredImage || active.image}
                    fallback={active.image}
                    alt={`${active.make} ${active.model}`}
                    className="cat-feature-img"
                    cutout={active.featuredImage === active.catalogueImage && active.catalogueCutout}
                    priority
                  />
                </div>
                <div className="cat-feature-body">
                  <VehicleName vehicle={active} />
                  <div className="preview-specs-chips">
                    {Number.isFinite(active.year) && <span className="spec-chip">{active.years?.join(' / ') ?? active.year}</span>}
                    <span className="spec-chip">{active.type}</span>
                    {active.range && <span className="spec-chip spec-chip--highlight">{active.range}</span>}
                    {active.battery && <span className="spec-chip">{active.battery}</span>}
                  </div>
                  <p className="cat-feature-price">{money(active.price)}</p>
                  <div className="actions">
                    <button className="button button-solid" type="button" onClick={() => onDetail(active)}>View details</button>
                    <button className="button button-outline" type="button" onClick={() => onEnquire(active)}>Enquire</button>
                    <button className="button button-outline" type="button" aria-pressed={saved.includes(active.id)} onClick={() => toggleSaved(active.id)}>{saved.includes(active.id) ? 'Saved' : 'Save'}</button>
                  </div>
                </div>
              </article>
            )}
            <div className={`cat-directory${atEnd ? ' is-end' : ''}`}>
              <ul ref={directoryRef} className="cat-list" onScroll={onDirectoryScroll} aria-label="Vehicle directory">
                {list.map((vehicle, index) => (
                  <li key={vehicle.slug} data-vehicle={vehicle.id} className={vehicle.id === active?.id ? 'is-active' : ''} style={{ animationDelay: `${Math.min(index, 8) * 30}ms` }}>
                    <button type="button" className="cat-row" aria-current={vehicle.id === active?.id ? 'true' : undefined} onClick={() => setActiveId(vehicle.id)}>
                      <span className={`cat-thumb${vehicle.catalogueCutout ? ' is-cutout' : ''}`}>
                        {picture(vehicle, { priority: vehicle.id === active?.id })}
                      </span>
                      <span className="cat-row-copy">
                        <VehicleName vehicle={vehicle} />
                        <span className="cat-sub">{vehicle.type}{vehicle.range ? ` · ${vehicle.range}` : ''}</span>
                      </span>
                    </button>
                    <Heart
                      saved={saved.includes(vehicle.id)}
                      label={`${saved.includes(vehicle.id) ? 'Unsave' : 'Save'} ${vehicle.make} ${vehicle.model}`}
                      onClick={() => toggleSaved(vehicle.id)}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>}

          {!split && <ul className="cat-grid">
            {list.map((vehicle, index) => (
              <li key={vehicle.slug} className="cat-card" style={{ animationDelay: `${Math.min(index, 10) * 28}ms` }}>
                <button type="button" className="cat-card-open" onClick={() => onDetail(vehicle)}>
                  <span className={`cat-card-media${vehicle.catalogueCutout ? ' is-cutout' : ''}`}>
                    {picture(vehicle)}
                  </span>
                  <VehicleName vehicle={vehicle} />
                  <span className="cat-sub">{vehicle.type}</span>
                  {vehicle.range && <span className="cat-sub cat-sub-range">{vehicle.range}</span>}
                  <span className="cat-card-price">{money(vehicle.price)}</span>
                  <span className="cat-card-link">View details <span aria-hidden="true">↗</span></span>
                </button>
                <Heart
                  saved={saved.includes(vehicle.id)}
                  label={`${saved.includes(vehicle.id) ? 'Unsave' : 'Save'} ${vehicle.make} ${vehicle.model}`}
                  onClick={() => toggleSaved(vehicle.id)}
                />
              </li>
            ))}
          </ul>}
        </>
      ) : (
        <div className="empty">
          <h3>{catalogueQuery.trim() || searchSummary?.raw ? 'Nothing in the list matches that yet.' : 'No cars match just yet.'}</h3>
          <p>
            {catalogueQuery.trim() || searchSummary?.raw
              ? 'Try another name, or message an advisor with what you need.'
              : 'Try another filter or ask us to source your car.'}
          </p>
          <div className="actions">
            <button className="button button-brand" type="button" onClick={onRequest}>Chat with an advisor on WhatsApp</button>
            <button className="button button-outline" type="button" onClick={onReset}>Reset filters</button>
          </div>
        </div>
      )}

      <div className="inventory-foot">
        <span>Illustrative vehicle renders. Ask about Ghana pricing and availability.</span>
        <a className="text-link" href="#source">Can’t find your car? We’ll source it</a>
      </div>

      {sheet && (
        <div className="cat-sheet" role="presentation" onClick={() => setSheet(false)}>
          <div className="cat-sheet-panel" role="dialog" aria-modal="true" aria-label="Filter and sort" onClick={(event) => event.stopPropagation()}>
            <div className="cat-sheet-head">
              <h3>Filter</h3>
              <button type="button" className="cat-sheet-close" onClick={() => setSheet(false)} aria-label="Close filters">×</button>
            </div>
            <CarFinder filters={filters} setFilters={setFilters} onSearch={() => { onFilterSearch(); setSheet(false); }} />
            <SortSelect sort={sort} setSort={setSort} id="catalogue-sort-sheet" />
            <div className="cat-sheet-actions">
              <button type="button" className="button button-outline" onClick={() => { onReset(); setSheet(false); }}>Clear all</button>
              <button type="button" className="button button-solid" onClick={() => setSheet(false)}>Show {list.length} {list.length === 1 ? 'result' : 'results'}</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
