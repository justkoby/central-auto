// Local, deterministic query interpretation. No API calls or external model dependency.
const aliases = {
    make: { Geely: ['geely', 'geometry', 'geome'], Avatr: ['avatr'], Changan: ['changan', 'chagan', 'qiyuan', 'deepal'], Dongfeng: ['dongfeng'], BYD: ['byd'], XPeng: ['xpeng'], Zeekr: ['zeekr'], Xiaomi: ['xiaomi'], Rox: ['rox', 'rox 01', 'rox01'], Jetour: ['jetour', 'zongheng'], Volkswagen: ['volkswagen', 'vw'], 'Mercedes-Benz': ['mercedes benz', 'mercedes', 'benz'], BMW: ['bmw'], Toyota: ['toyota'] },
    model: { '12': ['avatr 12', '12'], 'P7+': ['p7+', 'p7 plus', 'p7plus', 'p7'], 'Radar 6': ['radar 6', 'radar', 'rd6', 'riddara', 'riddara rd6', 'radar rd6', 'pickup'], Firefly: ['firefly', 'geometry e', 'geome e', 'gx3'], 'Nammi 007': ['nammi 007', 'nammi007', 'dongfeng 007', 'epi 007', '007'], 'Nammi 06': ['nammi 06', 'nammi06', 'vigo', 'nammi vigo'], 'Nammi': ['nammi', 'nammi 01', 'nammi box', 'dongfeng box'], 'Yuan Up': ['yuan up', 'yuanup', 'atto 2', 'atto2'], 'Yuan Plus/Atto 3': ['yuan plus', 'yuanplus', 'atto 3', 'atto3', 'atto 3 evo'], 'Sealion 05': ['sealion 05'], 'Sealion 06': ['sealion 06'], 'Sealion 7': ['sealion 7'], 'Sealion': ['sealion'], 'Qin L': ['qin l'], 'Deepal S07': ['deepal s07', 's07'], 'Deepal S05': ['deepal s05', 's05', 'so5'], 'Nevo Q05': ['nevo q05', 'q05', 'nevo'], 'Nevo A07': ['nevo a07', 'a07'], 'UNI-K': ['uni-k', 'uni k', 'unik'], 'Dolphin': ['dolphin'], 'ID.6': ['id.6', 'id6', 'id 6'], 'G9': ['g9', 'xpeng g9'], 'L03': ['l03', 'mona l03', 'mona', 'xpeng l03'], 'GX': ['gx', 'xpeng gx'], '001': ['zeekr 001', '001', 'zeekr001'], 'SU7': ['su7', 'xiaomi su7'], 'YU7': ['yu7', 'xiaomi yu7'], 'Tai 7': ['tai 7', 'tai7', 'ti 7', 'ti7', 'byd tai', 'byd ti'], 'Shark 6': ['shark 6', 'shark6', 'shark', 'byd shark'], 'F700': ['f700', 'jetour f700'], 'G700': ['g700', 'jetour g700'] },
    type: { Sedan: ['sedan', 'saloon'], SUV: ['suv', 'sport utility', 'family suv', 'crossover'], Hatchback: ['hatchback', 'hatch back', 'city car'] },
    fuel: { Electric: ['electric', 'ev'] },
    transmission: { Automatic: ['automatic', 'auto'], Manual: ['manual'] }
};
const normalize = s => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9.,₵\s-]/g, ' ').replace(/\s+/g, ' ').trim();
const has = (text, term) => new RegExp('(^|[^a-z0-9])' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=$|[^a-z0-9])', 'i').test(text);
const amount = (number, suffix = '') => Number(number.replace(/,/g, '')) * (suffix.toLowerCase().startsWith('m') ? 1e6 : suffix.toLowerCase().startsWith('k') || suffix.toLowerCase() === 'thousand' ? 1000 : 1);
export function interpretVehicleQuery(raw) {
    const text = normalize(raw); const filters = {}, labels = [], notes = [];
    for (const [field, values] of Object.entries(aliases)) {
        const found = Object.entries(values).filter(([, terms]) => terms.some(t => has(text, t))).sort((a, b) => Math.max(...b[1].map(t => t.length)) - Math.max(...a[1].map(t => t.length)))[0];
        if (found) { filters[field] = found[0]; labels.push(found[0]); }
    }
    const range = text.match(/(?:between\s+|from\s+)?(?:gh[₵s]?\s*|ghs\s*|₵\s*)?(\d[\d,.]*)\s*(k|m|million|thousand)?\s*(?:to|and|-)\s*(?:gh[₵s]?\s*|ghs\s*|₵\s*)?(\d[\d,.]*)\s*(k|m|million|thousand)?/);
    // Do not interpret plain year ranges as money.
    if (range && !(Number(range[1]) >= 1990 && Number(range[1]) <= 2035 && Number(range[3]) >= 1990 && Number(range[3]) <= 2035 && !range[2] && !range[4])) {
        filters.minPrice = amount(range[1], range[2] || range[4] || ''); filters.maxPrice = amount(range[3], range[4] || range[2] || '');
    } else {
        const money = text.match(/(?:under|below|less than|up to|maximum|max|budget(?:\s+of)?|around|about)\s*(?:gh[₵s]?\s*|ghs\s*|₵\s*)?(\d[\d,.]*)\s*(million|thousand|k|m)?/)
            || text.match(/(?:ghs|gh₵|₵)\s*(\d[\d,.]*)\s*(million|thousand|k|m)?/)
            || text.match(/(\d[\d,.]*)\s*(million|thousand|k|m)(?=$|\s)/);
        if (money) filters.maxPrice = amount(money[1], money[2] || '');
    }
    if (filters.maxPrice !== undefined) { if (!Number.isFinite(filters.maxPrice) || filters.maxPrice <= 0) { delete filters.maxPrice; notes.push('Please check the budget amount.') } else labels.push('Up to GH₵' + filters.maxPrice.toLocaleString()); }
    if (filters.minPrice !== undefined) labels.push('From GH₵' + filters.minPrice.toLocaleString());
    const yearRange = text.match(/\b(19\d{2}|20[0-3]\d)\s*(?:to|and|-)\s*(19\d{2}|20[0-3]\d)\b/); if (yearRange) { filters.minYear = Number(yearRange[1]); filters.maxYear = Number(yearRange[2]); labels.push(filters.minYear + '–' + filters.maxYear); }
    const year = !yearRange && text.match(/\b(19\d{2}|20[0-3]\d)\b/); if (year) { filters.year = Number(year[1]); filters.yearMode = /(?:newer|onwards|onward|or later|at least)/.test(text) ? 'min' : /(?:older|or earlier)/.test(text) ? 'max' : 'exact'; labels.push(filters.year + (filters.yearMode === 'min' ? ' or newer' : filters.yearMode === 'max' ? ' or older' : '')); }
    if (/\b(uber|bolt|ride hailing|ride-hailing|taxi)\b/.test(text)) { filters.collection = 'Ride-hailing'; labels.push('Ride-hailing options'); notes.push('Platform eligibility needs checking for the actual vehicle.'); }
    else if (/\b(everyday|commut\w*|work|small car|city car|affordable|budget car|cheap|maintenance|spare parts)\b/.test(text)) { filters.collection = 'Everyday'; labels.push('Everyday & work'); }
    if (/\b(premium|luxury)\b/.test(text)) { filters.collection = 'Premium'; labels.push('Premium'); }
    if (/\bfamily\b/.test(text) && !filters.type) { filters.type = 'SUV'; labels.push('SUV'); }
    if (/\b(pickup|pick[- ]?up)\b/.test(text)) { filters.type = 'Pickup'; labels.push('Pickup'); }
    else if (/\b(business|commercial)\b/.test(text) && /\b(truck|lorry)\b/.test(text)) { filters.type = 'Truck'; labels.push('Truck'); notes.push('No trucks are listed yet — ask an advisor to source one.'); }
    if (/\b(in ghana|locally available|available now|local stock)\b/.test(text)) { filters.status = 'In Ghana'; labels.push('In Ghana'); }
    if (/\b(import|imported|to import)\b/.test(text)) { filters.status = 'To import'; labels.push('To import'); }
    if (/\b(red|black|white|blue|silver|grey|gray|green|gold)\b/.test(text)) notes.push('Colour is not listed yet; the team can confirm it.');
    if (/\b(fuel efficient|fuel economy|economical|reliable|maintenance|spare parts|cheap to run)\b/.test(text)) notes.push('Running costs, condition and parts access need confirmation from the team.');
    if (/\b(seats?|seater|mileage|km|kilometres?|kilometers?|condition|accident)\b/.test(text)) notes.push('Seat count, mileage limits and condition preferences need confirmation from the team.');
    if (/\b(not|except|excluding|avoid|without)\b/.test(text)) notes.push('Exclusions are not interpreted yet; please use the filters or ask the team.');
    if (has(text, 'small car') && !filters.type) { filters.type = 'Hatchback'; labels.push('Hatchback'); }
    const meaningful = Object.keys(filters).length > 0 && !/\b(not|except|excluding|avoid|without)\b/.test(text); return { raw: raw.trim(), filters, labels: [...new Set(labels)], notes: [...new Set(notes)], meaningful };
}
export function matchesCatalogueText(text, needle) {
    if (!needle) return true;
    if (has(text, needle)) return true;
    return needle.length >= 4 && text.includes(needle);
}
export function vehicleSearchText(vehicle) {
    const model = normalize(vehicle.model);
    const terms = Object.entries(aliases.model).filter(([key]) => model.includes(normalize(key))).flatMap(([, list]) => list);
    return `${vehicle.make} ${vehicle.model} ${terms.join(' ')}`.toLowerCase();
}
export function matchesVehicleQuery(v, query) {
    if (!query?.raw) return true; if (!query.meaningful) return false; const f = query.filters;
    return (!f.make || v.make === f.make) && (!f.model || normalize(v.model).includes(normalize(f.model))) && (!f.type || v.type === f.type) && (!f.fuel || v.fuel === f.fuel) && (!f.transmission || (v.transmission || 'Automatic') === f.transmission) && (!f.status || v.status === f.status) && (!f.collection || v.collections.includes(f.collection)) && (f.maxPrice === undefined || (Number.isFinite(v.price) && v.price <= f.maxPrice)) && (f.minPrice === undefined || (Number.isFinite(v.price) && v.price >= f.minPrice)) && (v.years ?? [v.year]).some((year) => (!f.minYear || year >= f.minYear) && (!f.maxYear || year <= f.maxYear) && (!f.year || (f.yearMode === 'min' ? year >= f.year : f.yearMode === 'max' ? year <= f.year : year === f.year)));
}
