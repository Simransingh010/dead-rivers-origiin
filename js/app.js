/**
 * Phantom Rivers — The World's Invisible Water Crisis Atlas
 * Dual-Provider: Leaflet (default, free) or Google Maps (paid API key)
 *
 * Set CONFIG.MAP_PROVIDER in js/config.js:
 *   'leaflet' — free, no API key needed (default)
 *   'google'  — requires CONFIG.GOOGLE_MAPS_API_KEY
 */

// ═══════════════════════════════════════════════
// SHARED DATA — used by both providers
// ═══════════════════════════════════════════════

const AQUIFERS = [
    { lat: 37, lng: -100, title: 'Ogallala Aquifer, USA', severity: 0.8, keyStat: '30% Depleted', description: 'The Ogallala underlies 8 US states and supports $20 billion in agriculture annually. Pumping outpaces natural recharge by 10x. At current rates, 69% of the aquifer could be gone within 50 years.', impact: 'Threatens the breadbasket of America — 30% of US irrigation water comes from here.', facts: ['Spans 174,000 sq miles across 8 states', 'Some areas have dropped 150+ feet', 'Would take 6,000 years to naturally refill', 'Supports 1/5 of US wheat, corn, and cattle'] },
    { lat: 37, lng: 115, title: 'North China Plain Aquifer', severity: 0.9, keyStat: 'Critical Depletion', description: 'Primary water source for 200 million people. The water table drops 1-3 meters per year.', impact: 'Ground subsidence threatens buildings and infrastructure across northern China.', facts: ['Feeds 200M people', 'Water table falling 1-3m/year', 'Beijing has 100 cubic meters per person (extreme scarcity)', 'South-North Water Transfer Project cost $80B+'] },
    { lat: 25, lng: 45, title: 'Arabian Aquifer System', severity: 1.0, keyStat: 'Non-Renewable', description: 'The most over-stressed aquifer on Earth according to NASA GRACE satellite data. Contains fossil water — once pumped, it is gone forever.', impact: "Saudi Arabia's wheat program collapsed when aquifer levels dropped.", facts: ['Most over-stressed aquifer on Earth (NASA)', 'Fossil water — zero natural recharge', 'Saudi wheat self-sufficiency ended in 2016', 'Supports 60M people in arid region'] },
    { lat: 28, lng: 68, title: 'Indus Basin, Pakistan/India', severity: 0.85, keyStat: '2nd Most Over-Stressed', description: 'Feeds over 300 million people. Heavily dependent on Himalayan glaciers retreating 30% faster than the global average.', impact: 'Potential agricultural collapse and heightened India-Pakistan tensions.', facts: ['Feeds 300M+ people', 'Himalayan glaciers retreating rapidly', 'Pakistan is 3rd most water-stressed country', 'Indus Water Treaty under growing strain'] },
    { lat: 25, lng: 15, title: 'Murzuk-Djado Basin, Libya/Niger', severity: 0.7, keyStat: '40,000-Year-Old Water', description: "Fossil water from the last Ice Age. Libya's Great Man-Made River pumps it through 2,820 km of pipes.", impact: "Irreversible depletion of a non-renewable resource.", facts: ['Water is 40,000 years old', 'Great Man-Made River: 2,820 km of pipes', 'Largest irrigation project ever built', 'Estimated 50-100 year supply remaining'] },
    { lat: -25, lng: 145, title: 'Great Artesian Basin, Australia', severity: 0.6, keyStat: 'Pressure Dropping', description: "World's largest and deepest artesian basin, containing 65-million-year-old water.", impact: 'Loss of natural springs that sustained Aboriginal communities for millennia.', facts: ['65 million year old water', 'Covers 1.7M km² (22% of Australia)', 'Pressure dropped 100m in some areas', 'Sustains outback communities and ecosystems'] },
    { lat: -22, lng: -52, title: 'Guaraní Aquifer, South America', severity: 0.5, keyStat: 'Contamination Risk', description: "One of the world's largest freshwater reserves, spanning 4 countries. Threatened by agrochemical contamination.", impact: 'Loss of a pristine reserve that could supply the world for 200 years.', facts: ['Spans 4 countries, 1.2M km²', 'Could supply the world for 200 years', 'Threatened by soy agriculture chemicals', 'Cross-border governance is fragmented'] },
    { lat: 36, lng: -120, title: 'California Central Valley', severity: 0.75, keyStat: '60% More Use in Droughts', description: "Intensive pumping has caused land to sink up to 28 feet — permanently destroying storage capacity.", impact: 'Infrastructure cracking, canal capacity reduced, and storage permanently lost.', facts: ['Land sinking up to 2 inches/month', 'Produces 25% of US food', '$17B annual agricultural output', 'Some wells now 1,000+ feet deep'] }
];

const TRADE_ROUTES = [
    { fromLat: -10, fromLng: -55, toLat: 35, toLng: 105, title: 'Brazil → China', product: 'Soybeans', color: '#2dc653', keyStat: '1,800 L/kg', description: 'Massive virtual water transfer via soybean exports for animal feed.', impact: 'Drives Amazon deforestation and Cerrado water depletion.', severity: 0.7, facts: ["Brazil: world's largest soy exporter", 'China imports 60% of global soy trade', '1,800 liters of water per kg of soybeans', 'Linked to 80% of Amazon deforestation'] },
    { fromLat: 20, fromLng: 78, toLat: 38, toLng: -97, title: 'India → USA', product: 'Cotton & Textiles', color: '#7209b7', keyStat: '10,000 L/kg', description: 'Cotton is one of the thirstiest crops. India grows it in arid regions, exporting scarcity in every garment.', impact: 'Exacerbates local water crises in Rajasthan and Gujarat.', severity: 0.8, facts: ['10,000 liters per kg of cotton', 'A single t-shirt = 2,700 liters', 'India: 2nd largest cotton producer', 'Farmer suicides linked to water/debt crisis'] },
    { fromLat: 15, fromLng: 100, toLat: 36, toLng: 138, title: 'Thailand → Japan', product: 'Rice', color: '#ffd60a', keyStat: '2,500 L/kg', description: 'Water-rich Southeast Asia exports paddy rice to wealthy import-dependent nations.', impact: 'Regional hydrologic shifts as paddies consume vast water.', severity: 0.5, facts: ['Rice paddies are flooded ecosystems', '2,500 liters per kg of rice', "Thailand: world's 2nd largest rice exporter", 'Mekong River flow disrupted by upstream dams'] },
    { fromLat: -25, fromLng: 133, toLat: 25, toLng: 45, title: 'Australia → Middle East', product: 'Wheat', color: '#f4a261', keyStat: '1,300 L/kg', description: 'Water-stressed Australia exports grain to desert nations that cannot grow their own.', impact: 'Strains the already-stressed Murray-Darling basin.', severity: 0.6, facts: ['1,300 liters per kg of wheat', 'Middle East imports 50%+ of its food', 'Murray-Darling provides 40% of AU agriculture', "Australia's driest inhabited continent"] },
    { fromLat: 38, fromLng: -97, toLat: 23, toLng: -102, title: 'USA → Mexico', product: 'Corn', color: '#00b4d8', keyStat: '900 L/kg', description: 'Corn irrigated with Ogallala fossil water shipped south — exporting ancient groundwater.', impact: 'Accelerates Ogallala depletion.', severity: 0.6, facts: ['900 liters per kg of corn', 'Ogallala water is 3-10 million years old', 'US exports 55M tons of corn annually', 'NAFTA reshaped corn trade flows'] },
    { fromLat: 30, fromLng: 70, toLat: 48, toLng: 15, title: 'Pakistan → EU', product: 'Rice & Textiles', color: '#ff69b4', keyStat: 'Massive Transfer', description: 'Indus basin water exported as cheap clothing and basmati rice to Europe.', impact: 'Deprives Pakistani communities of drinking water.', severity: 0.7, facts: ['Pakistan: 4th largest cotton producer', "Indus basin supplies 90% of Pakistan's agriculture", 'EU is top destination for Pakistani textiles', 'Water table in Punjab dropping 0.5m/year'] },
    { fromLat: -34, fromLng: -64, toLat: 48, toLng: 15, title: 'Argentina → EU', product: 'Beef', color: '#e63946', keyStat: '15,400 L/kg', description: 'Beef has the largest water footprint of any food. Every kg requires 15,400 liters.', impact: 'Massive water and land footprint per calorie.', severity: 0.9, facts: ['15,400 liters per kg of beef', 'Highest water footprint of any food', 'A single hamburger = 2,400 liters', 'Also linked to Pampas grassland destruction'] },
    { fromLat: 14, fromLng: 108, toLat: 38, toLng: -97, title: 'Vietnam → USA', product: 'Coffee', color: '#6f4e37', keyStat: '18,900 L/kg', description: 'Coffee has an enormous hidden water footprint. Every cup = 140 liters.', impact: "Highland deforestation and water quality degradation in Vietnam.", severity: 0.6, facts: ['18,900 liters per kg of coffee', 'One cup of coffee = 140 liters', "Vietnam: world's 2nd largest coffee producer", 'Central Highlands facing water stress'] }
];

const DEAD_RIVERS = [
    { coords: [[40.5, -105.5], [39, -108], [37, -111.5], [35, -113], [33, -114.5], [32, -114.8], [31.5, -114.9]], title: 'Colorado River, USA/Mexico', keyStat: 'Dry Delta Since 1998', description: 'The Colorado once carved the Grand Canyon. Today, it rarely reaches the Sea of Cortez — every drop is allocated.', impact: 'Ecosystem collapse in the delta. 7 US states and Mexico fight over every drop.', severity: 0.9, facts: ['Serves 40 million people', 'Over-allocated by 20%+', 'Lake Mead hit historic lows in 2022', 'Delta wetlands reduced by 90%'] },
    { coords: [[40, 62], [42, 60], [43.5, 58.5], [44, 57]], title: 'Amu Darya → Aral Sea', keyStat: '90% Sea Lost', description: "Soviet cotton irrigation diverted the rivers, causing the Aral Sea to shrink 90% — one of Earth's worst environmental disasters.", impact: 'Toxic dust storms from exposed seabed. Fishing industry destroyed.', severity: 1.0, facts: ["Was world's 4th largest lake", 'Shrunk 90% since 1960', 'Exposed seabed contains pesticides', 'Ships now sit in desert, 100km from water'] },
    { coords: [[35, 96], [36, 100], [37, 104], [38, 107], [37.5, 112], [38, 117], [37.8, 119]], title: 'Yellow River, China', keyStat: '226 Dry Days (1997)', description: "China's 'Mother River' ran completely dry for 226 days in 1997.", impact: 'Required $80B south-north water transfer to keep flowing.', severity: 0.7, facts: ['Cradle of Chinese civilization', 'Ran dry 226 days in 1997', '$80B South-North Water Transfer', "Serves 12% of China's population"] },
    { coords: [[34, 74], [31, 71], [28, 69], [25, 68], [24, 67.5]], title: 'Indus River Delta, Pakistan', keyStat: '90% Reduced Flow', description: 'Massive upstream damming extracts water before it reaches the delta. Seawater intrudes 80km inland.', impact: 'Delta communities displaced. Agriculture destroyed by salt.', severity: 0.8, facts: ['Flow reduced by 90% at delta', 'Seawater intrudes 80km inland', 'Mangrove forests dying', '2M delta residents affected'] },
    { coords: [[-29, 149], [-31, 146], [-33, 143], [-34.5, 141], [-35, 139]], title: 'Murray-Darling, Australia', keyStat: 'Severe Stress', description: "Australia's food bowl suffers from drought, over-allocation, and climate change.", impact: 'Mass fish deaths (1M in 2019) and community collapse.', severity: 0.7, facts: ["Produces 40% of Australia's food", 'Million fish killed in 2019', 'Water buybacks cost $13B+', 'Aboriginal cultural water rights unmet'] },
    { coords: [[37, -106], [34, -106.5], [32, -106], [30, -104], [28, -100], [26, -97.5]], title: 'Rio Grande, USA/Mexico', keyStat: 'Frequently Runs Dry', description: 'Once mighty, now heavily extracted on both sides. Sections regularly run dry.', impact: 'Loss of border communities\' water supply.', severity: 0.6, facts: ['Forms 2,000km of US-Mexico border', 'Sections run dry annually', 'Serves 6M people', 'Both countries over-extract'] },
    { coords: [[33.3, 35.6], [32.7, 35.6], [32, 35.5], [31.8, 35.5]], title: 'Jordan River', keyStat: '2% Historic Flow Remains', description: "One of the world's most sacred rivers is now a polluted trickle.", impact: 'Dead Sea shrinking by 1 meter per year. 3,000+ sinkholes.', severity: 0.85, facts: ['Sacred to 3 major religions', 'Only 2% of original flow', 'Dead Sea dropping 1m/year', '3,000+ sinkholes around Dead Sea'] },
    { coords: [[31.5, 30], [31, 30.5], [30.5, 31], [30.2, 31.3]], title: 'Nile Delta, Egypt', keyStat: 'Existential Threat', description: 'Home to 40 million Egyptians — threatened by GERD dam upstream and rising seas.', impact: "Could displace millions and devastate Egypt's food production.", severity: 0.8, facts: ['40M people live in the delta', 'GERD dam fills upstream', 'Sea levels threaten to flood delta', 'Egypt depends on Nile for 97% of water'] }
];

const CONFLICTS = [
    { lat: 36, lng: 40, title: 'Tigris-Euphrates Basin', keyStat: 'Weaponized Water', severity: 0.95, description: "Turkey's GAP dam project controls the headwaters. ISIS weaponized dams during conflict.", impact: 'Regional destabilization. Water used as weapon of war.', facts: ['Turkey controls headwaters via 22 dams', 'ISIS seized Mosul Dam in 2014', 'Iraq lost 40% of farmland to drought', 'Marshes of southern Iraq mostly destroyed'] },
    { lat: 12, lng: 35, title: 'Nile Basin (GERD Dispute)', keyStat: 'Dam Standoff', severity: 0.85, description: "Ethiopia's Grand Renaissance Dam — Africa's largest — threatens to reduce Nile flow to Egypt.", impact: 'Potential military confrontation between African nations.', facts: ["GERD: Africa's largest hydroelectric dam", 'Egypt: 97% dependent on Nile water', 'No binding water-sharing agreement', "Could reduce Egypt's water by 25%"] },
    { lat: 34, lng: 75, title: 'Kashmir (Indus Waters)', keyStat: 'Nuclear Flashpoint', severity: 0.9, description: "The 1960 Indus Waters Treaty is under growing strain. India's dam-building threatens downstream Pakistan.", impact: 'Water disputes between two nuclear-armed nations.', facts: ['Indus Waters Treaty (1960) under strain', 'India building dams on Kashmir rivers', 'Pakistan: "Water flows or blood flows"', 'Both nations have nuclear weapons'] },
    { lat: 13, lng: 14, title: 'Lake Chad Basin', keyStat: '90% Shrunk', severity: 0.8, description: 'Lake Chad shrunk 90% since the 1960s, destroying livelihoods for 30 million people.', impact: 'Terrorism recruitment fueled by water-driven poverty.', facts: ['Shrunk from 25,000 km² to 2,500 km²', 'Affects 30M people in 4 countries', 'Linked to Boko Haram insurgency', 'Climate change + irrigation = collapse'] },
    { lat: 45, lng: 34, title: 'Crimea Water Crisis', keyStat: 'Canal Blockade', severity: 0.7, description: "Ukraine blocked the North Crimean Canal — cutting off 85% of Crimea's fresh water.", impact: 'Water weaponization in modern geopolitics.', facts: ["Canal supplied 85% of Crimea's water", 'Blocked in 2014 after annexation', 'Crimean agriculture collapsed', 'Water was factor in 2022 escalation'] },
    { lat: -34, lng: 18.5, title: 'Cape Town, South Africa', keyStat: 'Day Zero (2018)', severity: 0.65, description: 'Came within weeks of becoming the first major city to run out of piped water.', impact: 'First modern preview of a major city running dry.', facts: ['Came within weeks of taps running dry', 'Residents limited to 50L/day', 'Population: 4.7 million', 'Climate change made drought 3x more likely'] },
    { lat: 13, lng: 80, title: 'Chennai, India', keyStat: 'Day Zero (2019)', severity: 0.7, description: 'All four reservoirs ran dry. Water delivered by trains from 200km away.', impact: "Economic paralysis of India's 6th largest city.", facts: ['All 4 reservoirs reached zero', 'Water trains from 200km away', '10 million people affected', 'IT companies told employees to work from home'] },
    { lat: 43, lng: -83.7, title: 'Flint, Michigan, USA', keyStat: 'Lead Contamination', severity: 0.6, description: 'Cost-cutting switch in water source exposed 100,000 residents to lead.', impact: 'Generational health damage and collapse of public trust.', facts: ['100,000 residents exposed to lead', '9,000 children affected', 'Officials knew and covered it up', "12 people died from Legionnaires' disease"] }
];

const RAIN_SHADOWS = [
    { coords: [[18, -17], [20, -8], [20, 0], [20, 10], [20, 20], [18, 30], [14, 30], [12, 20], [12, 10], [13, 0], [14, -10], [15, -17]], title: 'Sahel Desertification', keyStat: 'Sahara Expanding South', description: 'The Sahara is expanding southward at ~48 km/year in some areas.', impact: 'Famine, mass migration, and conflict across West Africa.', severity: 0.8, facts: ['Sahara expanding ~48km/year in some areas', '135M people at risk of displacement', 'Lake Chad shrunk 90%', 'Conflict in Mali, Niger linked to desertification'] },
    { coords: [[2, -72], [5, -62], [0, -52], [-5, -55], [-10, -62], [-5, -70]], title: 'Amazon Drying Corridor', keyStat: 'Approaching Tipping Point', description: "Deforestation reduces the Amazon's ability to generate its own rainfall.", impact: 'Could release 200 billion tons of carbon.', severity: 0.9, facts: ['Forest generates 50% of its own rain', '17% already deforested', 'Tipping point estimated at 20-25%', 'Would release 200Gt of carbon'] },
    { coords: [[-28, 114], [-33, 115], [-35, 120], [-35, 138], [-32, 140], [-28, 135], [-26, 125]], title: 'Australian Wheat Belt Shift', keyStat: 'Moving South Into Ocean', description: 'Reliable winter rainfall shifting south — towards the ocean.', impact: "Australia's grain production increasingly unreliable.", severity: 0.6, facts: ['Wheat belt rainfall down 15% since 1970', 'Growing season shortened by 2 weeks', 'Southern shift pushes rain over ocean', 'Farmers adapting with drought-resistant varieties'] },
    { coords: [[37, -8], [42, -5], [43, 0], [43, 10], [40, 18], [37, 20], [35, 15], [35, 8], [34, 0], [35, -5]], title: 'Mediterranean Desertification', keyStat: 'Drying Trend', description: 'Rainfall declining 20% in some regions.', impact: 'Wildfires, crop failures, and climate migration.', severity: 0.7, facts: ['Rainfall down 20% in some areas', 'Wildfire seasons extending', 'Spain losing 100,000 hectares/year to desert', 'Climate migration increasing'] },
    { coords: [[28, 72], [26, 78], [22, 82], [18, 80], [16, 76], [18, 72], [22, 70], [26, 70]], title: 'Indian Monsoon Disruption', keyStat: 'Erratic & Extreme', description: 'The monsoon — feeding 1.4 billion people — is becoming more erratic.', impact: 'Threatens food security for 1/6 of humanity.', severity: 0.85, facts: ['Monsoon feeds 1.4 billion people', 'Extreme events up 3x since 1950', '70% of annual rain falls in 4 months', 'Both floods and droughts increasing'] }
];

// ═══════════════════════════════════════════════
// SHARED UI HELPERS
// ═══════════════════════════════════════════════

function showInfoPanel(data) {
    const panel = document.getElementById('info-panel');
    const title = document.getElementById('info-title');
    const badge = document.getElementById('info-badge');
    const stat = document.getElementById('info-stat');
    const desc = document.getElementById('info-description');
    const impact = document.getElementById('info-impact');
    const facts = document.getElementById('info-facts');
    if (!panel) return;

    title.textContent = data.title || 'Unknown';

    if (data.severity) {
        const level = data.severity >= 0.8 ? 'CRITICAL' : data.severity >= 0.6 ? 'SEVERE' : 'MODERATE';
        const color = data.severity >= 0.8 ? '#e63946' : data.severity >= 0.6 ? '#f4a261' : '#48cae4';
        badge.textContent = level;
        badge.style.cssText = `background:${color};color:#fff;padding:4px 12px;border-radius:20px;font-size:11px;font-weight:600;letter-spacing:1px;display:inline-block;`;
    } else { badge.style.display = 'none'; }

    stat.innerHTML = `<div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:16px;margin:16px 0;">
        <div style="font-size:28px;font-family:'Space Grotesk',sans-serif;font-weight:700;color:#00b4d8;">${data.keyStat || ''}</div>
        <div style="font-size:11px;color:#778da9;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Key Metric</div></div>`;

    desc.textContent = data.description || '';

    const impactContent = impact.querySelector('.info-panel__section-content');
    if (impactContent && data.impact) { impactContent.textContent = data.impact; impact.style.display = 'block'; }
    else { impact.style.display = 'none'; }

    const factsList = facts.querySelector('.info-panel__list');
    if (factsList && data.facts && data.facts.length) {
        factsList.innerHTML = data.facts.map(f => `<li style="margin-bottom:8px;font-size:13px;color:rgba(224,225,221,0.7);">• ${f}</li>`).join('');
        facts.style.display = 'block';
    } else { facts.style.display = 'none'; }

    panel.classList.add('active');
    panel.setAttribute('aria-hidden', 'false');
}

function hideInfoPanel() {
    const panel = document.getElementById('info-panel');
    if (panel) { panel.classList.remove('active'); panel.setAttribute('aria-hidden', 'true'); }
}

function animateNumber(el, target, dur = 2000) {
    if (!el) return;
    const isFloat = target % 1 !== 0;
    const t0 = performance.now();
    (function tick(now) {
        const p = Math.min((now - t0) / dur, 1);
        const e = 1 - (1 - p) ** 3;
        el.textContent = isFloat ? (e * target).toFixed(1) : Math.floor(e * target);
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = isFloat ? target.toFixed(1) : target;
    })(t0);
}

function createCurvedPath(from, to) {
    const dx = to[1] - from[1], dy = to[0] - from[0];
    const r = Math.sqrt(dx * dx + dy * dy);
    const theta = Math.atan2(dy, dx);
    const off = r > 100 ? 0.3 : 0.2;
    const r2 = (r / 2) / Math.cos(off);
    const mid = [from[0] + r2 * Math.sin(theta + off), from[1] + r2 * Math.cos(theta + off)];
    const pts = [];
    for (let i = 0; i <= 80; i++) {
        const t = i / 80;
        pts.push([
            (1 - t) ** 2 * from[0] + 2 * (1 - t) * t * mid[0] + t ** 2 * to[0],
            (1 - t) ** 2 * from[1] + 2 * (1 - t) * t * mid[1] + t ** 2 * to[1]
        ]);
    }
    return pts;
}

function severityColor(s) {
    return s >= 0.8 ? '#e63946' : s >= 0.6 ? '#f4a261' : '#48cae4';
}

// ═══════════════════════════════════════════════
// LEAFLET PROVIDER
// ═══════════════════════════════════════════════

function initLeaflet() {
    const map = L.map('map', { center: [20, 0], zoom: 3, minZoom: 2, maxZoom: 18, zoomControl: false, worldCopyJump: true });
    L.control.zoom({ position: 'topright' }).addTo(map);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
        subdomains: 'abcd', maxZoom: 19
    }).addTo(map);

    const groups = {
        aquifers: L.layerGroup().addTo(map),
        'virtual-water': L.layerGroup(),
        'dead-rivers': L.layerGroup(),
        conflicts: L.layerGroup(),
        'rain-shadow': L.layerGroup()
    };

    // ── Aquifers ──
    AQUIFERS.forEach(aq => {
        const r = 80000 + aq.severity * 180000;
        const c = severityColor(aq.severity);
        L.circle([aq.lat, aq.lng], { radius: r * 1.3, color: c, fillColor: c, fillOpacity: 0.08, weight: 1, opacity: 0.3, className: 'pulsing-aquifer' }).addTo(groups.aquifers);
        const circle = L.circle([aq.lat, aq.lng], { radius: r, color: c, fillColor: c, fillOpacity: 0.25, weight: 2, opacity: 0.7 }).addTo(groups.aquifers);
        circle.bindTooltip(`<strong>${aq.title}</strong><br>${aq.keyStat}`, { className: 'custom-tooltip', direction: 'top', offset: [0, -10] });
        circle.on('click', () => showInfoPanel(aq));
    });

    // ── Trade Routes ──
    TRADE_ROUTES.forEach(r => {
        const path = createCurvedPath([r.fromLat, r.fromLng], [r.toLat, r.toLng]);
        L.polyline(path, { color: r.color, weight: 6, opacity: 0.15 }).addTo(groups['virtual-water']);
        const line = L.polyline(path, { color: r.color, weight: 2.5, opacity: 0.6, dashArray: '8, 16', className: 'animated-trade-line' }).addTo(groups['virtual-water']);
        line.bindTooltip(`<strong>${r.title}</strong><br>${r.product}: <span style="color:${r.color}">${r.keyStat}</span>`, { sticky: true, className: 'custom-tooltip' });
        line.on('click', () => showInfoPanel(r));
    });

    // ── Dead Rivers ──
    DEAD_RIVERS.forEach(river => {
        L.polyline(river.coords, { color: '#8b6914', weight: 8, opacity: 0.15 }).addTo(groups['dead-rivers']);
        const line = L.polyline(river.coords, { color: '#d4a017', weight: 3, opacity: 0.7, dashArray: '6, 12', lineCap: 'round' }).addTo(groups['dead-rivers']);
        line.bindTooltip(`<strong>${river.title}</strong><br>${river.keyStat}`, { sticky: true, className: 'custom-tooltip' });
        line.on('click', () => showInfoPanel(river));
    });

    // ── Conflict Zones ──
    CONFLICTS.forEach(z => {
        const icon = L.divIcon({
            className: 'conflict-marker-wrapper',
            html: `<div style="position:relative;width:40px;height:40px;">
                <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:40px;height:40px;border-radius:50%;background:rgba(230,57,70,0.2);animation:conflictPulse 2s infinite;"></div>
                <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:24px;height:24px;border-radius:50%;background:rgba(230,57,70,0.4);border:2px solid #e63946;display:flex;align-items:center;justify-content:center;font-size:12px;">⚠️</div></div>`,
            iconSize: [40, 40], iconAnchor: [20, 20]
        });
        const marker = L.marker([z.lat, z.lng], { icon }).addTo(groups.conflicts);
        marker.bindTooltip(`<strong>${z.title}</strong><br><span style="color:#e63946">${z.keyStat}</span>`, { className: 'custom-tooltip', direction: 'top', offset: [0, -20] });
        marker.on('click', () => showInfoPanel(z));
    });

    // ── Rain Shadows ──
    RAIN_SHADOWS.forEach(s => {
        L.polygon(s.coords, { color: '#f4a261', fillColor: '#f4a261', fillOpacity: 0.08, weight: 1, opacity: 0.3, dashArray: '4, 8' }).addTo(groups['rain-shadow']);
        const poly = L.polygon(s.coords, { color: '#f4a261', fillColor: '#e76f51', fillOpacity: 0.15, weight: 2, opacity: 0.5 }).addTo(groups['rain-shadow']);
        poly.bindTooltip(`<strong>${s.title}</strong><br>${s.keyStat}`, { sticky: true, className: 'custom-tooltip' });
        poly.on('click', () => showInfoPanel(s));
    });

    // ── Layer Toggles ──
    const layerMap = { 'layer-aquifers': 'aquifers', 'layer-virtual-water': 'virtual-water', 'layer-dead-rivers': 'dead-rivers', 'layer-conflicts': 'conflicts', 'layer-rain-shadow': 'rain-shadow' };
    Object.entries(layerMap).forEach(([id, key]) => {
        const cb = document.getElementById(id);
        if (!cb) return;
        if (cb.checked) map.addLayer(groups[key]);
        cb.addEventListener('change', e => { e.target.checked ? map.addLayer(groups[key]) : map.removeLayer(groups[key]); });
    });

    // ── Search (Nominatim — free) ──
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.querySelector('.header__search-btn');
    async function doSearch() {
        const q = searchInput?.value?.trim();
        if (!q || q.length < 2) return;
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`);
            const data = await res.json();
            if (data?.[0]) map.flyTo([parseFloat(data[0].lat), parseFloat(data[0].lon)], 7, { duration: 1.5 });
        } catch (e) { console.error('Search failed', e); }
    }
    if (searchInput) searchInput.addEventListener('keypress', e => { if (e.key === 'Enter') { doSearch(); searchInput.blur(); } });
    if (searchBtn) searchBtn.addEventListener('click', doSearch);

    console.log('🌊 Phantom Rivers initialized with Leaflet.');
}

// ═══════════════════════════════════════════════
// GOOGLE MAPS PROVIDER
// ═══════════════════════════════════════════════

const DARK_STYLE = [
    { elementType: 'geometry', stylers: [{ color: '#0d1b2a' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#0a0e1a' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#4a6274' }] },
    { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#1b2838' }] },
    { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#5a7a94' }] },
    { featureType: 'poi', stylers: [{ visibility: 'off' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#141e2e' }] },
    { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#1b2838' }] },
    { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#3a5268' }] },
    { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#1a2a3a' }] },
    { featureType: 'transit', stylers: [{ visibility: 'off' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#080c16' }] },
    { featureType: 'landscape.natural', elementType: 'geometry', stylers: [{ color: '#0d1b2a' }] }
];

function initGoogleMaps() {
    const map = new google.maps.Map(document.getElementById('map'), {
        center: { lat: 20, lng: 0 }, zoom: 3, minZoom: 2, maxZoom: 18,
        styles: DARK_STYLE, disableDefaultUI: true, zoomControl: true,
        zoomControlOptions: { position: google.maps.ControlPosition.RIGHT_TOP },
        backgroundColor: '#0a0e1a', gestureHandling: 'greedy'
    });
    const tip = new google.maps.InfoWindow();
    map.addListener('click', () => tip.close());

    function showTip(pos, html) { tip.setContent(`<div style="font-family:'Inter',sans-serif;font-size:12px;color:#e0e1dd;line-height:1.5;padding:2px;">${html}</div>`); tip.setPosition(pos); tip.open(map); }

    const layers = { aquifers: [], 'virtual-water': [], 'dead-rivers': [], conflicts: [], 'rain-shadow': [] };
    function setVis(key, vis) { layers[key].forEach(i => i.setMap(vis ? map : null)); }

    function gCurved(from, to) {
        const pts = createCurvedPath([from.lat, from.lng], [to.lat, to.lng]);
        return pts.map(p => ({ lat: p[0], lng: p[1] }));
    }

    // ── Aquifers ──
    AQUIFERS.forEach(aq => {
        const r = 80000 + aq.severity * 200000, c = severityColor(aq.severity), ctr = { lat: aq.lat, lng: aq.lng };
        const outer = new google.maps.Circle({ map, center: ctr, radius: r * 1.4, strokeColor: c, strokeOpacity: 0.15, strokeWeight: 1, fillColor: c, fillOpacity: 0.06, clickable: false });
        const inner = new google.maps.Circle({ map, center: ctr, radius: r, strokeColor: c, strokeOpacity: 0.7, strokeWeight: 2, fillColor: c, fillOpacity: 0.2, clickable: true, zIndex: 10 });
        layers.aquifers.push(outer, inner);
        inner.addListener('mouseover', () => showTip(ctr, `<strong>${aq.title}</strong><br>${aq.keyStat}`));
        inner.addListener('mouseout', () => tip.close());
        inner.addListener('click', () => showInfoPanel(aq));
    });

    // ── Trade Routes ──
    TRADE_ROUTES.forEach(r => {
        const path = gCurved({ lat: r.fromLat, lng: r.fromLng }, { lat: r.toLat, lng: r.toLng });
        const glow = new google.maps.Polyline({ map: null, path, strokeColor: r.color, strokeOpacity: 0.12, strokeWeight: 7, clickable: false });
        const dash = { path: 'M 0,-1 0,1', strokeColor: r.color, strokeOpacity: 0.8, scale: 3, strokeWeight: 2 };
        const arrow = { path: google.maps.SymbolPath.FORWARD_OPEN_ARROW, scale: 2.5, strokeColor: r.color, strokeOpacity: 0.9, strokeWeight: 1.5 };
        const line = new google.maps.Polyline({ map: null, path, strokeOpacity: 0, icons: [{ icon: dash, offset: '0', repeat: '24px' }, { icon: arrow, offset: '50%', repeat: '0' }], clickable: true, zIndex: 20 });
        layers['virtual-water'].push(glow, line);
        line.addListener('mouseover', e => showTip(e.latLng, `<strong>${r.title}</strong><br>${r.product}: <span style="color:${r.color}">${r.keyStat}</span>`));
        line.addListener('mouseout', () => tip.close());
        line.addListener('click', () => showInfoPanel(r));
    });

    // Animate trade dash flow
    let off = 0;
    setInterval(() => { off = (off + 1) % 200; layers['virtual-water'].forEach(i => { if (i instanceof google.maps.Polyline && i.get('icons') && i.getMap()) { const ic = i.get('icons'); if (ic[0]) { ic[0].offset = (off / 2) + '%'; i.set('icons', ic); } } }); }, 40);

    // ── Dead Rivers ──
    DEAD_RIVERS.forEach(river => {
        const path = river.coords.map(c => ({ lat: c[0], lng: c[1] }));
        const ghost = new google.maps.Polyline({ map: null, path, strokeColor: '#8b6914', strokeOpacity: 0.15, strokeWeight: 9, clickable: false });
        const dash = { path: 'M 0,-1 0,1', strokeColor: '#d4a017', strokeOpacity: 0.8, scale: 3, strokeWeight: 2 };
        const line = new google.maps.Polyline({ map: null, path, strokeOpacity: 0, icons: [{ icon: dash, offset: '0', repeat: '18px' }], clickable: true, zIndex: 15 });
        layers['dead-rivers'].push(ghost, line);
        line.addListener('mouseover', e => showTip(e.latLng, `<strong>${river.title}</strong><br>${river.keyStat}`));
        line.addListener('mouseout', () => tip.close());
        line.addListener('click', () => showInfoPanel(river));
    });

    // ── Conflicts ──
    CONFLICTS.forEach(z => {
        const pos = { lat: z.lat, lng: z.lng };
        const marker = new google.maps.Marker({ map: null, position: pos, icon: { path: google.maps.SymbolPath.CIRCLE, fillColor: '#e63946', fillOpacity: 0.6, strokeColor: '#e63946', strokeWeight: 2, scale: 10 }, title: z.title, zIndex: 30 });
        const pulse = new google.maps.Circle({ map: null, center: pos, radius: 120000, strokeColor: '#e63946', strokeOpacity: 0.3, strokeWeight: 1, fillColor: '#e63946', fillOpacity: 0.08, clickable: false });
        layers.conflicts.push(marker, pulse);
        marker.addListener('mouseover', () => showTip(pos, `<strong>${z.title}</strong><br><span style="color:#e63946">${z.keyStat}</span>`));
        marker.addListener('mouseout', () => tip.close());
        marker.addListener('click', () => showInfoPanel(z));
    });

    // Pulse conflict rings
    let ph = 0;
    setInterval(() => { ph = (ph + 0.04) % (Math.PI * 2); const rr = 120000 + Math.sin(ph) * 60000, op = 0.06 + Math.sin(ph) * 0.04; layers.conflicts.forEach(i => { if (i instanceof google.maps.Circle && i.getMap()) { i.setRadius(rr); i.setOptions({ fillOpacity: op }); } }); }, 50);

    // ── Rain Shadows ──
    RAIN_SHADOWS.forEach(s => {
        const paths = s.coords.map(c => ({ lat: c[0], lng: c[1] }));
        const outer = new google.maps.Polygon({ map: null, paths, strokeColor: '#f4a261', strokeOpacity: 0.2, strokeWeight: 1, fillColor: '#f4a261', fillOpacity: 0.06, clickable: false, geodesic: true });
        const inner = new google.maps.Polygon({ map: null, paths, strokeColor: '#f4a261', strokeOpacity: 0.5, strokeWeight: 2, fillColor: '#e76f51', fillOpacity: 0.12, clickable: true, geodesic: true, zIndex: 5 });
        layers['rain-shadow'].push(outer, inner);
        inner.addListener('mouseover', e => showTip(e.latLng, `<strong>${s.title}</strong><br>${s.keyStat}`));
        inner.addListener('mouseout', () => tip.close());
        inner.addListener('click', () => showInfoPanel(s));
    });

    // ── Layer Toggles ──
    const layerMap = { 'layer-aquifers': 'aquifers', 'layer-virtual-water': 'virtual-water', 'layer-dead-rivers': 'dead-rivers', 'layer-conflicts': 'conflicts', 'layer-rain-shadow': 'rain-shadow' };
    Object.entries(layerMap).forEach(([id, key]) => {
        const cb = document.getElementById(id);
        if (!cb) return;
        if (cb.checked) setVis(key, true);
        cb.addEventListener('change', e => setVis(key, e.target.checked));
    });

    // ── Search (Google Geocoder) ──
    const geocoder = new google.maps.Geocoder();
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.querySelector('.header__search-btn');
    function doSearch() {
        const q = searchInput?.value?.trim();
        if (!q || q.length < 2) return;
        geocoder.geocode({ address: q }, (res, status) => { if (status === 'OK' && res[0]) { map.panTo(res[0].geometry.location); map.setZoom(7); } });
    }
    if (searchInput) searchInput.addEventListener('keypress', e => { if (e.key === 'Enter') { doSearch(); searchInput.blur(); } });
    if (searchBtn) searchBtn.addEventListener('click', doSearch);

    console.log('🌊 Phantom Rivers initialized with Google Maps.');
}

// Make initGoogleMaps available as the Google Maps callback
window.initMap = initGoogleMaps;

// ═══════════════════════════════════════════════
// SHARED UI WIRING (runs for both providers)
// ═══════════════════════════════════════════════

function wireSharedUI() {
    // Info panel close
    document.querySelector('.info-panel__close')?.addEventListener('click', hideInfoPanel);

    // Layer panel collapse
    const toggle = document.querySelector('.layer-panel__toggle');
    const panel = document.getElementById('layer-panel');
    if (toggle && panel) toggle.addEventListener('click', () => {
        panel.classList.toggle('collapsed');
        toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
    });

    // About modal
    const aboutBtn = document.querySelector('.header__about-btn');
    const modal = document.getElementById('about-modal');
    if (aboutBtn && modal) {
        const close = modal.querySelector('.modal__close');
        const overlay = modal.querySelector('.modal__overlay');
        const open = () => { modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false'); };
        const shut = () => { modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); };
        aboutBtn.addEventListener('click', open);
        if (close) close.addEventListener('click', shut);
        if (overlay) overlay.addEventListener('click', e => { if (e.target === overlay) shut(); });
    }

    // Animate stats
    document.querySelectorAll('.stats-bar__value').forEach(el => {
        const t = parseFloat(el.dataset.target);
        if (!isNaN(t)) { el.textContent = '0'; setTimeout(() => animateNumber(el, t), 800 + Math.random() * 1200); }
    });

    // Loading screen
    const loader = document.getElementById('loading-screen');
    if (loader) {
        const fill = loader.querySelector('.loading-screen__progress-fill');
        if (fill) { fill.style.transition = 'width 2s ease-in-out'; setTimeout(() => fill.style.width = '100%', 100); }
        setTimeout(() => { loader.style.transition = 'opacity 0.8s ease-out'; loader.style.opacity = '0'; setTimeout(() => { loader.style.display = 'none'; }, 800); }, 2500);
    }
}

// ═══════════════════════════════════════════════
// DYNAMIC STYLES
// ═══════════════════════════════════════════════

(function injectStyles() {
    const s = document.createElement('style');
    s.textContent = `
        @keyframes conflictPulse { 0%{transform:translate(-50%,-50%) scale(1);opacity:.6} 50%{transform:translate(-50%,-50%) scale(1.8);opacity:0} 100%{transform:translate(-50%,-50%) scale(1);opacity:0} }
        .pulsing-aquifer { animation: aquiferPulse 3s ease-in-out infinite; }
        @keyframes aquiferPulse { 0%{opacity:.3} 50%{opacity:.7} 100%{opacity:.3} }
        .animated-trade-line { animation: dashFlow 1.5s linear infinite; }
        @keyframes dashFlow { to{stroke-dashoffset:-24;} }
        .conflict-marker-wrapper { background:none!important; border:none!important; }

        .gm-style-iw { background:rgba(13,27,42,.92)!important; border-radius:8px!important; padding:4px!important; }
        .gm-style-iw-d { overflow:hidden!important; }
        .gm-style-iw-tc::after { background:rgba(13,27,42,.92)!important; }
        .gm-ui-hover-effect { filter:invert(.7)!important; }

        .modal{display:none;position:fixed;top:0;left:0;width:100%;height:100%;z-index:10000}
        .modal.is-open{display:flex;align-items:center;justify-content:center;animation:fadeIn .3s}
        .modal__overlay{position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.7);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center}
        .modal__container{position:relative;background:rgba(13,27,42,.95);border:1px solid rgba(119,141,169,.3);border-radius:12px;padding:32px;max-width:560px;width:90%;max-height:80vh;overflow-y:auto;box-shadow:0 24px 48px rgba(0,0,0,.5)}
        .modal__header{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px}
        .modal__title{font-size:20px;color:#00b4d8}
        .modal__close{background:none;border:none;color:#778da9;cursor:pointer;transition:color .2s}
        .modal__close:hover{color:#fff}
        .modal__content p{font-size:14px;line-height:1.7;color:rgba(224,225,221,.8);margin-bottom:16px}
        .modal__subtitle{font-size:14px;text-transform:uppercase;letter-spacing:2px;color:#778da9;margin:24px 0 12px}
        .modal__sources-list{list-style:none;padding:0}
        .modal__sources-list li{font-size:13px;color:rgba(224,225,221,.6);margin-bottom:8px;padding-left:16px;position:relative}
        .modal__sources-list li::before{content:'→';position:absolute;left:0;color:#00b4d8}
        .modal__sources-list a{color:#48cae4;text-decoration:none}
        .modal__footer{margin-top:24px;padding-top:16px;border-top:1px solid rgba(119,141,169,.2)}
        .modal__attribution{font-size:11px;color:rgba(119,141,169,.6)}
        .layer-panel.collapsed .layer-panel__content{display:none}
        .loading-screen__progress-bar{width:200px;height:2px;background:rgba(255,255,255,.1);border-radius:2px;margin-top:24px;overflow:hidden}
        .loading-screen__progress-fill{width:0;height:100%;background:linear-gradient(90deg,#00b4d8,#48cae4);border-radius:2px}
        .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    `;
    document.head.appendChild(s);
})();

// ═══════════════════════════════════════════════
// BOOT — pick provider from CONFIG
// ═══════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
    wireSharedUI();

    const provider = (typeof CONFIG !== 'undefined' && CONFIG.MAP_PROVIDER) || 'leaflet';
    const badge = document.getElementById('engine-badge');

    if (provider === 'google') {
        if (!CONFIG.GOOGLE_MAPS_API_KEY || CONFIG.GOOGLE_MAPS_API_KEY === 'YOUR_API_KEY_HERE') {
            console.warn('⚠️ Google Maps selected but no valid API key in js/config.js. Falling back to Leaflet.');
            if (badge) badge.textContent = 'Engine: Leaflet (Fallback)';
            initLeaflet();
            return;
        }
        if (badge) badge.textContent = 'Engine: Google Maps';
        // Dynamically load Google Maps API
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${CONFIG.GOOGLE_MAPS_API_KEY}&callback=initMap&v=weekly&libraries=geometry`;
        script.async = true;
        script.defer = true;
        script.onerror = () => {
            console.error('❌ Google Maps failed to load. Falling back to Leaflet.');
            if (badge) badge.textContent = 'Engine: Leaflet (Fallback)';
            initLeaflet();
        };
        document.head.appendChild(script);
    } else {
        if (badge) badge.textContent = 'Engine: Leaflet';
        initLeaflet();
    }
});
