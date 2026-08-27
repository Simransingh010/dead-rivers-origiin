/**
 * Phantom Rivers — The World's Invisible Water Crisis Atlas
 * Main Application Script
 * 
 * Visualizes 5 layers of the invisible global water crisis:
 * 1. Ghost Aquifers — Underground water being silently drained
 * 2. Virtual Water Trade — Hidden water embedded in global commerce
 * 3. Dead Rivers — Rivers that no longer reach the sea
 * 4. Water Conflicts — Where water scarcity drives conflict
 * 5. Rain Shadow Shifts — Climate-altered rainfall patterns
 */

document.addEventListener('DOMContentLoaded', () => {

    // ─────────────────────────────────────────────
    // 1. MAP INITIALIZATION
    // ─────────────────────────────────────────────

    const map = L.map('map', {
        center: [20, 0],
        zoom: 3,
        minZoom: 2,
        maxZoom: 18,
        zoomControl: false,
        worldCopyJump: true
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    // CartoDB Dark Matter — free, no API key required
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);

    // ─────────────────────────────────────────────
    // 2. LAYER GROUPS
    // ─────────────────────────────────────────────

    const layerGroups = {
        aquifers: L.layerGroup().addTo(map),
        'virtual-water': L.layerGroup(),
        'dead-rivers': L.layerGroup(),
        conflicts: L.layerGroup(),
        'rain-shadow': L.layerGroup()
    };

    // ─────────────────────────────────────────────
    // 3. HELPER FUNCTIONS
    // ─────────────────────────────────────────────

    /**
     * Show the right-side info panel with feature data
     */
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

        // Badge
        if (data.severity) {
            const level = data.severity >= 0.8 ? 'CRITICAL' : data.severity >= 0.6 ? 'SEVERE' : 'MODERATE';
            const color = data.severity >= 0.8 ? '#e63946' : data.severity >= 0.6 ? '#f4a261' : '#48cae4';
            badge.textContent = level;
            badge.style.background = color;
            badge.style.color = '#fff';
            badge.style.padding = '4px 12px';
            badge.style.borderRadius = '20px';
            badge.style.fontSize = '11px';
            badge.style.fontWeight = '600';
            badge.style.letterSpacing = '1px';
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }

        // Key stat
        stat.innerHTML = `
            <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 16px; margin: 16px 0;">
                <div style="font-size: 28px; font-family: 'Space Grotesk', sans-serif; font-weight: 700; color: #00b4d8;">${data.keyStat || ''}</div>
                <div style="font-size: 11px; color: #778da9; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px;">Key Metric</div>
            </div>
        `;

        // Description
        desc.textContent = data.description || '';

        // Impact
        const impactContent = impact.querySelector('.info-panel__section-content');
        if (impactContent && data.impact) {
            impactContent.textContent = data.impact;
            impact.style.display = 'block';
        } else if (impact) {
            impact.style.display = data.impact ? 'block' : 'none';
        }

        // Facts
        const factsList = facts.querySelector('.info-panel__list');
        if (factsList && data.facts) {
            factsList.innerHTML = data.facts.map(f => `<li style="margin-bottom: 8px; font-size: 13px; color: rgba(224,225,221,0.7);">• ${f}</li>`).join('');
            facts.style.display = 'block';
        } else if (facts) {
            facts.style.display = data.facts ? 'block' : 'none';
        }

        panel.classList.add('active');
        panel.setAttribute('aria-hidden', 'false');
    }

    function hideInfoPanel() {
        const panel = document.getElementById('info-panel');
        if (panel) {
            panel.classList.remove('active');
            panel.setAttribute('aria-hidden', 'true');
        }
    }

    // Close button
    const closeBtn = document.querySelector('.info-panel__close');
    if (closeBtn) closeBtn.addEventListener('click', hideInfoPanel);

    /**
     * Create a curved polyline between two [lat, lng] points
     * Uses quadratic Bézier approximation for elegant arcs
     */
    function createCurvedLine(from, to, options = {}) {
        const latlngs = [];
        const offsetX = to[1] - from[1];
        const offsetY = to[0] - from[0];
        const r = Math.sqrt(offsetX ** 2 + offsetY ** 2);
        const theta = Math.atan2(offsetY, offsetX);

        // Curvature — larger offset = more curve
        const thetaOffset = (r > 100) ? 0.3 : 0.2;
        const r2 = (r / 2) / Math.cos(thetaOffset);
        const theta2 = theta + thetaOffset;

        const midpoint = [
            from[0] + r2 * Math.sin(theta2),
            from[1] + r2 * Math.cos(theta2)
        ];

        // Quadratic Bézier with 80 segments
        for (let i = 0; i <= 80; i++) {
            const t = i / 80;
            const lat = (1 - t) ** 2 * from[0] + 2 * (1 - t) * t * midpoint[0] + t ** 2 * to[0];
            const lng = (1 - t) ** 2 * from[1] + 2 * (1 - t) * t * midpoint[1] + t ** 2 * to[1];
            latlngs.push([lat, lng]);
        }

        return L.polyline(latlngs, options);
    }

    /**
     * Animate a number counting up (for stats bar)
     */
    function animateNumber(element, target, suffix = '', duration = 2000) {
        if (!element) return;
        const isFloat = target % 1 !== 0;
        let start = 0;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease-out cubic
            const eased = 1 - (1 - progress) ** 3;
            const current = eased * target;

            element.textContent = isFloat ? current.toFixed(1) : Math.floor(current);

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                element.textContent = isFloat ? target.toFixed(1) : target;
            }
        }
        requestAnimationFrame(update);
    }

    /**
     * Search location using Nominatim (free geocoding)
     */
    async function searchLocation(query) {
        if (!query || query.trim().length < 2) return;

        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
                { headers: { 'Accept-Language': 'en' } }
            );
            const data = await response.json();

            if (data && data.length > 0) {
                const lat = parseFloat(data[0].lat);
                const lon = parseFloat(data[0].lon);
                map.flyTo([lat, lon], 7, { duration: 1.5 });
            }
        } catch (error) {
            console.error('Search failed:', error);
        }
    }

    // ─────────────────────────────────────────────
    // 4. DATA LAYERS
    // ─────────────────────────────────────────────

    // ── Layer 1: Ghost Aquifers ──────────────────
    const aquifersData = [
        {
            coords: [37, -100], title: 'Ogallala Aquifer, USA',
            severity: 0.8, keyStat: '30% Depleted',
            description: 'The Ogallala underlies 8 US states and supports $20 billion in agriculture annually. Pumping outpaces natural recharge by 10x. At current rates, 69% of the aquifer could be gone within 50 years.',
            impact: 'Threatens the breadbasket of America — 30% of US irrigation water comes from here.',
            facts: ['Spans 174,000 sq miles across 8 states', 'Some areas have dropped 150+ feet', 'Would take 6,000 years to naturally refill', 'Supports 1/5 of US wheat, corn, and cattle']
        },
        {
            coords: [37, 115], title: 'North China Plain Aquifer',
            severity: 0.9, keyStat: 'Critical Depletion',
            description: 'Primary water source for 200 million people. The water table drops 1-3 meters per year. Beijing could face absolute water scarcity within a generation.',
            impact: 'Ground subsidence threatens buildings and infrastructure across northern China.',
            facts: ['Feeds 200M people', 'Water table falling 1-3m/year', 'Beijing has 100 cubic meters per person (extreme scarcity)', 'South-North Water Transfer Project cost $80B+']
        },
        {
            coords: [25, 45], title: 'Arabian Aquifer System',
            severity: 1.0, keyStat: 'Non-Renewable',
            description: 'The most over-stressed aquifer on Earth according to NASA GRACE satellite data. Contains fossil water deposited thousands of years ago — once pumped, it is gone forever.',
            impact: 'Saudi Arabia\'s wheat program already collapsed when aquifer levels dropped.',
            facts: ['Most over-stressed aquifer on Earth (NASA)', 'Fossil water — zero natural recharge', 'Saudi wheat self-sufficiency ended in 2016', 'Supports 60M people in arid region']
        },
        {
            coords: [28, 68], title: 'Indus Basin, Pakistan/India',
            severity: 0.85, keyStat: '2nd Most Over-Stressed',
            description: 'Feeds over 300 million people across Pakistan and India. Heavily dependent on Himalayan glaciers that are retreating 30% faster than the global average.',
            impact: 'Potential agricultural collapse and heightened India-Pakistan tensions.',
            facts: ['Feeds 300M+ people', 'Himalayan glaciers retreating rapidly', 'Pakistan is 3rd most water-stressed country', 'Indus Water Treaty under growing strain']
        },
        {
            coords: [25, 15], title: 'Murzuk-Djado Basin, Libya/Niger',
            severity: 0.7, keyStat: '40,000-Year-Old Water',
            description: 'Contains fossil water deposited during the last Ice Age. Libya\'s Great Man-Made River project pumps this ancient water through 2,820 km of pipes — the world\'s largest irrigation project.',
            impact: 'Irreversible depletion of a non-renewable resource in one of Earth\'s most arid regions.',
            facts: ['Water is 40,000 years old', 'Great Man-Made River: 2,820 km of pipes', 'Largest irrigation project ever built', 'Estimated 50-100 year supply remaining']
        },
        {
            coords: [-25, 145], title: 'Great Artesian Basin, Australia',
            severity: 0.6, keyStat: 'Pressure Dropping',
            description: 'The world\'s largest and deepest artesian basin, containing water up to 65 million years old. Pressure has dropped dramatically since pastoral bore drilling began in the 1880s.',
            impact: 'Loss of natural springs that sustained Aboriginal communities for millennia.',
            facts: ['65 million year old water', 'Covers 1.7M km² (22% of Australia)', 'Pressure dropped 100m in some areas', 'Sustains outback communities and ecosystems']
        },
        {
            coords: [-22, -52], title: 'Guaraní Aquifer, South America',
            severity: 0.5, keyStat: 'Contamination Risk',
            description: 'One of the world\'s largest freshwater reserves, spanning Brazil, Argentina, Uruguay, and Paraguay. Increasingly threatened by agrochemical contamination from intensive soybean farming.',
            impact: 'Loss of a pristine reserve that could supply the world for 200 years.',
            facts: ['Spans 4 countries, 1.2M km²', 'Could supply the world for 200 years', 'Threatened by soy agriculture chemicals', 'Cross-border governance is fragmented']
        },
        {
            coords: [36, -120], title: 'California Central Valley',
            severity: 0.75, keyStat: '60% More Use in Droughts',
            description: 'Intensive pumping during droughts has caused the land to sink (subsidence) by up to 28 feet in some areas — permanently destroying the aquifer\'s storage capacity.',
            impact: 'Infrastructure cracking, canal capacity reduced, and storage permanently lost.',
            facts: ['Land sinking up to 2 inches/month', 'Produces 25% of US food', '$17B annual agricultural output', 'Some wells now 1,000+ feet deep']
        }
    ];

    aquifersData.forEach(aq => {
        const radius = 80000 + (aq.severity * 180000);
        const color = aq.severity >= 0.8 ? '#e63946' : aq.severity >= 0.6 ? '#f4a261' : '#48cae4';

        // Outer pulse ring
        L.circle(aq.coords, {
            radius: radius * 1.3,
            color: color,
            fillColor: color,
            fillOpacity: 0.08,
            weight: 1,
            opacity: 0.3,
            className: 'pulsing-aquifer'
        }).addTo(layerGroups.aquifers);

        // Inner core
        const circle = L.circle(aq.coords, {
            radius: radius,
            color: color,
            fillColor: color,
            fillOpacity: 0.25,
            weight: 2,
            opacity: 0.7
        }).addTo(layerGroups.aquifers);

        circle.bindTooltip(`<strong>${aq.title}</strong><br>${aq.keyStat}`, {
            className: 'custom-tooltip',
            direction: 'top',
            offset: [0, -10]
        });

        circle.on('click', () => showInfoPanel(aq));
    });

    // ── Layer 2: Virtual Water Trade ─────────────
    const tradeRoutes = [
        {
            from: [-10, -55], to: [35, 105],
            title: 'Brazil → China', product: 'Soybeans',
            color: '#2dc653', keyStat: '1,800 L/kg',
            description: 'Brazil exports massive quantities of soybeans to China for animal feed, transferring billions of liters of virtual water across the Pacific.',
            impact: 'Drives Amazon deforestation and Cerrado water depletion.',
            severity: 0.7, facts: ['Brazil: world\'s largest soy exporter', 'China imports 60% of global soy trade', '1,800 liters of water per kg of soybeans', 'Linked to 80% of Amazon deforestation']
        },
        {
            from: [20, 78], to: [38, -97],
            title: 'India → USA', product: 'Cotton & Textiles',
            color: '#7209b7', keyStat: '10,000 L/kg',
            description: 'Cotton is one of the thirstiest crops on Earth. India grows cotton in arid regions, exporting water scarcity in every garment.',
            impact: 'Exacerbates local water crises in Rajasthan and Gujarat.',
            severity: 0.8, facts: ['10,000 liters per kg of cotton', 'A single t-shirt = 2,700 liters', 'India: 2nd largest cotton producer', 'Farmer suicides linked to water/debt crisis']
        },
        {
            from: [15, 100], to: [36, 138],
            title: 'Thailand → Japan', product: 'Rice',
            color: '#ffd60a', keyStat: '2,500 L/kg',
            description: 'Water-rich Southeast Asia exports paddy rice to wealthy import-dependent nations like Japan.',
            impact: 'Regional hydrologic shifts as paddies consume vast water.',
            severity: 0.5, facts: ['Rice paddies are flooded ecosystems', '2,500 liters per kg of rice', 'Thailand: world\'s 2nd largest rice exporter', 'Mekong River flow disrupted by upstream dams']
        },
        {
            from: [-25, 133], to: [25, 45],
            title: 'Australia → Middle East', product: 'Wheat',
            color: '#f4a261', keyStat: '1,300 L/kg',
            description: 'Water-stressed Australia exports grain to desert nations that cannot grow their own food.',
            impact: 'Strains the already-stressed Murray-Darling basin.',
            severity: 0.6, facts: ['1,300 liters per kg of wheat', 'Middle East imports 50%+ of its food', 'Murray-Darling provides 40% of AU agriculture', 'Australia\'s driest inhabited continent']
        },
        {
            from: [38, -97], to: [23, -102],
            title: 'USA → Mexico', product: 'Corn',
            color: '#00b4d8', keyStat: '900 L/kg',
            description: 'Corn irrigated with Ogallala fossil water is shipped south, effectively exporting ancient groundwater.',
            impact: 'Accelerates Ogallala depletion — exporting water that took millennia to accumulate.',
            severity: 0.6, facts: ['900 liters per kg of corn', 'Ogallala water is 3-10 million years old', 'US exports 55M tons of corn annually', 'NAFTA reshaped corn trade flows']
        },
        {
            from: [30, 70], to: [48, 15],
            title: 'Pakistan → EU', product: 'Rice & Textiles',
            color: '#ff69b4', keyStat: 'Massive Transfer',
            description: 'Indus basin water exported as cheap clothing and basmati rice to European markets.',
            impact: 'Deprives Pakistani communities of water for drinking and local agriculture.',
            severity: 0.7, facts: ['Pakistan: 4th largest cotton producer', 'Indus basin supplies 90% of Pakistan\'s agriculture', 'EU is top destination for Pakistani textiles', 'Water table in Punjab dropping 0.5m/year']
        },
        {
            from: [-34, -64], to: [48, 15],
            title: 'Argentina → EU', product: 'Beef',
            color: '#e63946', keyStat: '15,400 L/kg',
            description: 'Beef has the largest water footprint of any food product. Every kilogram requires 15,400 liters.',
            impact: 'Massive water and land footprint per calorie of food produced.',
            severity: 0.9, facts: ['15,400 liters per kg of beef', 'Highest water footprint of any food', 'A single hamburger = 2,400 liters', 'Also linked to Pampas grassland destruction']
        },
        {
            from: [14, 108], to: [38, -97],
            title: 'Vietnam → USA', product: 'Coffee',
            color: '#6f4e37', keyStat: '18,900 L/kg',
            description: 'Coffee has an enormous hidden water footprint. Every cup represents 140 liters of water.',
            impact: 'Highland deforestation and water quality degradation in Vietnam\'s Central Highlands.',
            severity: 0.6, facts: ['18,900 liters per kg of coffee', 'One cup of coffee = 140 liters', 'Vietnam: world\'s 2nd largest coffee producer', 'Central Highlands facing water stress']
        }
    ];

    tradeRoutes.forEach(route => {
        const line = createCurvedLine(route.from, route.to, {
            color: route.color,
            weight: 2.5,
            opacity: 0.6,
            dashArray: '8, 16',
            className: 'animated-trade-line'
        }).addTo(layerGroups['virtual-water']);

        // Glow effect underneath
        createCurvedLine(route.from, route.to, {
            color: route.color,
            weight: 6,
            opacity: 0.15
        }).addTo(layerGroups['virtual-water']);

        line.bindTooltip(
            `<strong>${route.title}</strong><br>${route.product}: <span style="color:${route.color}">${route.keyStat}</span>`,
            { sticky: true, className: 'custom-tooltip' }
        );

        line.on('click', () => showInfoPanel(route));
    });

    // ── Layer 3: Dead Rivers ─────────────────────
    const deadRivers = [
        {
            coords: [[40.5, -105.5], [39, -108], [37, -111.5], [35, -113], [33, -114.5], [32, -114.8], [31.5, -114.9]],
            title: 'Colorado River, USA/Mexico', keyStat: 'Dry Delta Since 1998',
            description: 'The Colorado once carved the Grand Canyon and fed a vast delta ecosystem. Today, it rarely reaches the Sea of Cortez — every drop is allocated before it arrives.',
            impact: 'Complete ecosystem collapse in the delta. 7 US states and Mexico fight over every drop.',
            severity: 0.9, facts: ['Serves 40 million people', 'Over-allocated by 20%+', 'Lake Mead hit historic lows in 2022', 'Delta wetlands reduced by 90%']
        },
        {
            coords: [[40, 62], [42, 60], [43.5, 58.5], [44, 57]],
            title: 'Amu Darya → Aral Sea', keyStat: '90% Sea Lost',
            description: 'Soviet cotton irrigation programs diverted the Amu Darya and Syr Darya rivers, causing the Aral Sea to shrink by 90% — one of Earth\'s worst environmental disasters.',
            impact: 'Toxic dust storms from exposed seabed. Fishing industry destroyed. Climate altered.',
            severity: 1.0, facts: ['Was world\'s 4th largest lake', 'Shrunk 90% since 1960', 'Exposed seabed contains pesticides', 'Ships now sit in desert, 100km from water']
        },
        {
            coords: [[35, 96], [36, 100], [37, 104], [38, 107], [37.5, 112], [38, 117], [37.8, 119]],
            title: 'Yellow River, China', keyStat: '226 Dry Days (1997)',
            description: 'China\'s "Mother River" ran completely dry for 226 days in 1997 — failing to reach the sea at all. Massive government intervention has since maintained minimum flows.',
            impact: 'Required massive engineering (south-north transfers) to keep flowing.',
            severity: 0.7, facts: ['Cradle of Chinese civilization', 'Ran dry 226 days in 1997', '$80B South-North Water Transfer', 'Serves 12% of China\'s population']
        },
        {
            coords: [[34, 74], [31, 71], [28, 69], [25, 68], [24, 67.5]],
            title: 'Indus River Delta, Pakistan', keyStat: '90% Reduced Flow',
            description: 'Massive upstream damming and canal networks extract water before it reaches the delta. Seawater now intrudes 80km inland.',
            impact: 'Delta communities displaced. Agricultural land destroyed by salt intrusion.',
            severity: 0.8, facts: ['Flow reduced by 90% at delta', 'Seawater intrudes 80km inland', 'Mangrove forests dying', '2M delta residents affected']
        },
        {
            coords: [[-29, 149], [-31, 146], [-33, 143], [-34.5, 141], [-35, 139]],
            title: 'Murray-Darling, Australia', keyStat: 'Severe Stress',
            description: 'Australia\'s food bowl river system suffers from drought, over-allocation, and climate change. Mass fish kills in 2019 shocked the nation.',
            impact: 'Mass fish deaths, agricultural devastation, and community collapse.',
            severity: 0.7, facts: ['Produces 40% of Australia\'s food', 'Million fish killed in 2019', 'Water buybacks cost $13B+', 'Aboriginal cultural water rights unmet']
        },
        {
            coords: [[37, -106], [34, -106.5], [32, -106], [30, -104], [28, -100], [26, -97.5]],
            title: 'Rio Grande, USA/Mexico', keyStat: 'Frequently Runs Dry',
            description: 'Once a mighty river forming the US-Mexico border, now heavily extracted on both sides. Sections regularly run completely dry.',
            impact: 'Loss of border communities\' water supply and riparian habitat destruction.',
            severity: 0.6, facts: ['Forms 2,000km of US-Mexico border', 'Sections run dry annually', 'Serves 6M people', 'Both countries over-extract']
        },
        {
            coords: [[33.3, 35.6], [32.7, 35.6], [32, 35.5], [31.8, 35.5]],
            title: 'Jordan River', keyStat: '2% Historic Flow Remains',
            description: 'One of the world\'s most sacred rivers is now a polluted trickle. Only 2% of its historic flow remains after extraction by Israel, Jordan, and Syria.',
            impact: 'Dead Sea shrinking by 1 meter per year. Sinkholes appearing along shores.',
            severity: 0.85, facts: ['Sacred to 3 major religions', 'Only 2% of original flow', 'Dead Sea dropping 1m/year', '3,000+ sinkholes around Dead Sea']
        },
        {
            coords: [[31.5, 30], [31, 30.5], [30.5, 31], [30.2, 31.3]],
            title: 'Nile Delta, Egypt', keyStat: 'Existential Threat',
            description: 'The Nile Delta — home to 40 million Egyptians — faces existential threats from the Grand Ethiopian Renaissance Dam upstream and rising sea levels.',
            impact: 'Could displace millions and devastate Egypt\'s food production.',
            severity: 0.8, facts: ['40M people live in the delta', 'GERD dam fills upstream', 'Sea levels threaten to flood delta', 'Egypt depends on Nile for 97% of water']
        }
    ];

    deadRivers.forEach(river => {
        // Ghost line (faded wide)
        L.polyline(river.coords, {
            color: '#8b6914',
            weight: 8,
            opacity: 0.15
        }).addTo(layerGroups['dead-rivers']);

        // Main dashed line
        const line = L.polyline(river.coords, {
            color: '#d4a017',
            weight: 3,
            opacity: 0.7,
            dashArray: '6, 12',
            lineCap: 'round'
        }).addTo(layerGroups['dead-rivers']);

        line.bindTooltip(`<strong>${river.title}</strong><br>${river.keyStat}`, {
            sticky: true, className: 'custom-tooltip'
        });

        line.on('click', () => showInfoPanel(river));
    });

    // ── Layer 4: Water Conflict Zones ────────────
    const conflictZones = [
        {
            coords: [36, 40], title: 'Tigris-Euphrates Basin',
            keyStat: 'Weaponized Water', severity: 0.95,
            description: 'Turkey\'s GAP dam project controls the headwaters, giving it power over downstream Syria and Iraq. ISIS weaponized dams during conflict, flooding and withholding water as a weapon of war.',
            impact: 'Regional destabilization. Water used as weapon of war.',
            facts: ['Turkey controls headwaters via 22 dams', 'ISIS seized Mosul Dam in 2014', 'Iraq lost 40% of farmland to drought', 'Marshes of southern Iraq mostly destroyed']
        },
        {
            coords: [12, 35], title: 'Nile Basin (GERD Dispute)',
            keyStat: 'Dam Standoff', severity: 0.85,
            description: 'Ethiopia\'s Grand Renaissance Dam — Africa\'s largest — threatens to reduce Nile flow to Egypt. Egypt has called it an "existential threat" and hinted at military action.',
            impact: 'Potential military confrontation between African nations over water.',
            facts: ['GERD: Africa\'s largest hydroelectric dam', 'Egypt: 97% dependent on Nile water', 'No binding water-sharing agreement', 'Could reduce Egypt\'s water by 25%']
        },
        {
            coords: [34, 75], title: 'Kashmir (Indus Waters)',
            keyStat: 'Nuclear Flashpoint', severity: 0.9,
            description: 'The 1960 Indus Waters Treaty between India and Pakistan is under growing strain. India\'s dam-building in Kashmir threatens downstream Pakistan\'s water supply.',
            impact: 'Water disputes between two nuclear-armed nations.',
            facts: ['Indus Waters Treaty (1960) under strain', 'India building dams on Kashmir rivers', 'Pakistan: "Water flows or blood flows"', 'Both nations have nuclear weapons']
        },
        {
            coords: [13, 14], title: 'Lake Chad Basin',
            keyStat: '90% Shrunk', severity: 0.8,
            description: 'Lake Chad has shrunk by 90% since the 1960s, destroying fishing livelihoods for 30 million people. The resulting desperation has been linked to Boko Haram recruitment.',
            impact: 'Terrorism recruitment fueled by water-driven poverty.',
            facts: ['Shrunk from 25,000 km² to 2,500 km²', 'Affects 30M people in 4 countries', 'Linked to Boko Haram insurgency', 'Climate change + irrigation = collapse']
        },
        {
            coords: [45, 34], title: 'Crimea Water Crisis',
            keyStat: 'Canal Blockade', severity: 0.7,
            description: 'After the 2014 annexation, Ukraine blocked the North Crimean Canal — cutting off 85% of Crimea\'s fresh water supply. Water scarcity became a key driver of subsequent conflict.',
            impact: 'Water weaponization in modern geopolitics.',
            facts: ['Canal supplied 85% of Crimea\'s water', 'Blocked in 2014 after annexation', 'Crimean agriculture collapsed', 'Water was factor in 2022 escalation']
        },
        {
            coords: [-34, 18.5], title: 'Cape Town, South Africa',
            keyStat: 'Day Zero (2018)', severity: 0.65,
            description: 'In 2018, Cape Town came within weeks of becoming the first major city to run out of piped water. "Day Zero" was averted through extreme rationing — 50 liters per person per day.',
            impact: 'First modern preview of a major city running dry.',
            facts: ['Came within weeks of taps running dry', 'Residents limited to 50L/day', 'Population: 4.7 million', 'Climate change made drought 3x more likely']
        },
        {
            coords: [13, 80], title: 'Chennai, India',
            keyStat: 'Day Zero (2019)', severity: 0.7,
            description: 'In 2019, all four reservoirs serving Chennai (pop. 10M) ran completely dry. Water was delivered by trains from 200km away. Schools closed. Hospitals rationed.',
            impact: 'Economic paralysis of India\'s 6th largest city.',
            facts: ['All 4 reservoirs reached zero', 'Water trains from 200km away', '10 million people affected', 'IT companies told employees to work from home']
        },
        {
            coords: [43, -83.7], title: 'Flint, Michigan, USA',
            keyStat: 'Lead Contamination', severity: 0.6,
            description: 'In 2014, a cost-cutting switch in water source exposed 100,000 residents — including 9,000 children — to lead-contaminated water. A failure of governance over the most basic resource.',
            impact: 'Generational health damage and collapse of public trust.',
            facts: ['100,000 residents exposed to lead', '9,000 children affected', 'Officials knew and covered it up', '12 people died from Legionnaires\' disease']
        }
    ];

    conflictZones.forEach(zone => {
        const icon = L.divIcon({
            className: 'conflict-marker-wrapper',
            html: `
                <div style="position:relative; width:40px; height:40px;">
                    <div style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:40px; height:40px; border-radius:50%; background:rgba(230,57,70,0.2); animation: conflictPulse 2s infinite;"></div>
                    <div style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:24px; height:24px; border-radius:50%; background:rgba(230,57,70,0.4); border:2px solid #e63946; display:flex; align-items:center; justify-content:center; font-size:12px;">⚠️</div>
                </div>
            `,
            iconSize: [40, 40],
            iconAnchor: [20, 20]
        });

        const marker = L.marker(zone.coords, { icon }).addTo(layerGroups.conflicts);

        marker.bindTooltip(`<strong>${zone.title}</strong><br><span style="color:#e63946">${zone.keyStat}</span>`, {
            className: 'custom-tooltip',
            direction: 'top',
            offset: [0, -20]
        });

        marker.on('click', () => showInfoPanel(zone));
    });

    // ── Layer 5: Rain Shadow Shifts ──────────────
    const rainShadows = [
        {
            coords: [[18, -17], [20, -8], [20, 0], [20, 10], [20, 20], [18, 30], [14, 30], [12, 20], [12, 10], [13, 0], [14, -10], [15, -17]],
            title: 'Sahel Desertification', keyStat: 'Sahara Expanding South',
            description: 'The Sahara Desert is expanding southward at roughly 48 km per year in some areas, swallowing the Sahel grasslands and displacing millions.',
            impact: 'Famine, mass migration, and conflict across West Africa.',
            severity: 0.8, facts: ['Sahara expanding ~48km/year in some areas', '135M people at risk of displacement', 'Lake Chad shrunk 90%', 'Conflict in Mali, Niger linked to desertification']
        },
        {
            coords: [[2, -72], [5, -62], [0, -52], [-5, -55], [-10, -62], [-5, -70]],
            title: 'Amazon Drying Corridor', keyStat: 'Approaching Tipping Point',
            description: 'Deforestation reduces the Amazon\'s ability to generate its own rainfall through transpiration. Scientists warn of a "tipping point" where the rainforest converts to savanna.',
            impact: 'Could release 200 billion tons of carbon and devastate global climate.',
            severity: 0.9, facts: ['Forest generates 50% of its own rain', '17% already deforested', 'Tipping point estimated at 20-25%', 'Would release 200Gt of carbon']
        },
        {
            coords: [[-28, 114], [-33, 115], [-35, 120], [-35, 138], [-32, 140], [-28, 135], [-26, 125]],
            title: 'Australian Wheat Belt Shift', keyStat: 'Moving South Into Ocean',
            description: 'Reliable winter rainfall in southern Australia is shifting further south — towards the ocean — leaving the wheat belt increasingly dry.',
            impact: 'Australia\'s grain production increasingly unreliable.',
            severity: 0.6, facts: ['Wheat belt rainfall down 15% since 1970', 'Growing season shortened by 2 weeks', 'Southern shift pushes rain over ocean', 'Farmers adapting with drought-resistant varieties']
        },
        {
            coords: [[37, -8], [42, -5], [43, 0], [43, 10], [40, 18], [37, 20], [35, 15], [35, 8], [34, 0], [35, -5]],
            title: 'Mediterranean Desertification', keyStat: 'Drying Trend',
            description: 'The Mediterranean basin is drying consistently, with rainfall declining 20% in some regions. Southern Spain, Morocco, and Tunisia face advancing desert conditions.',
            impact: 'Wildfires, crop failures, and climate migration into northern Europe.',
            severity: 0.7, facts: ['Rainfall down 20% in some areas', 'Wildfire seasons extending', 'Spain losing 100,000 hectares/year to desert', 'Climate migration increasing']
        },
        {
            coords: [[28, 72], [26, 78], [22, 82], [18, 80], [16, 76], [18, 72], [22, 70], [26, 70]],
            title: 'Indian Monsoon Disruption', keyStat: 'Erratic & Extreme',
            description: 'The Indian monsoon — which feeds 1.4 billion people — is becoming more erratic. When it rains, it floods catastrophically. When it doesn\'t, drought devastates crops.',
            impact: 'Threatens food security for 1/6 of humanity.',
            severity: 0.85, facts: ['Monsoon feeds 1.4 billion people', 'Extreme events up 3x since 1950', '70% of annual rain falls in 4 months', 'Both floods and droughts increasing']
        }
    ];

    rainShadows.forEach(shadow => {
        // Outer glow
        L.polygon(shadow.coords, {
            color: '#f4a261',
            fillColor: '#f4a261',
            fillOpacity: 0.08,
            weight: 1,
            opacity: 0.3,
            dashArray: '4, 8'
        }).addTo(layerGroups['rain-shadow']);

        // Inner fill
        const poly = L.polygon(shadow.coords, {
            color: '#f4a261',
            fillColor: '#e76f51',
            fillOpacity: 0.15,
            weight: 2,
            opacity: 0.5
        }).addTo(layerGroups['rain-shadow']);

        poly.bindTooltip(`<strong>${shadow.title}</strong><br>${shadow.keyStat}`, {
            sticky: true, className: 'custom-tooltip'
        });

        poly.on('click', () => showInfoPanel(shadow));
    });

    // ─────────────────────────────────────────────
    // 5. UI EVENT WIRING
    // ─────────────────────────────────────────────

    // Map checkbox IDs to layer group keys
    const layerMap = {
        'layer-aquifers': 'aquifers',
        'layer-virtual-water': 'virtual-water',
        'layer-dead-rivers': 'dead-rivers',
        'layer-conflicts': 'conflicts',
        'layer-rain-shadow': 'rain-shadow'
    };

    // Wire up layer toggle checkboxes
    Object.entries(layerMap).forEach(([checkboxId, layerKey]) => {
        const checkbox = document.getElementById(checkboxId);
        if (!checkbox) return;

        // Set initial state: if checked, add to map
        if (checkbox.checked && !map.hasLayer(layerGroups[layerKey])) {
            map.addLayer(layerGroups[layerKey]);
        }

        checkbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                map.addLayer(layerGroups[layerKey]);
            } else {
                map.removeLayer(layerGroups[layerKey]);
            }
        });
    });

    // Layer panel collapse/expand
    const panelToggle = document.querySelector('.layer-panel__toggle');
    const layerPanel = document.getElementById('layer-panel');
    if (panelToggle && layerPanel) {
        panelToggle.addEventListener('click', () => {
            layerPanel.classList.toggle('collapsed');
            const expanded = panelToggle.getAttribute('aria-expanded') === 'true';
            panelToggle.setAttribute('aria-expanded', !expanded);
        });
    }

    // Search bar
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.querySelector('.header__search-btn');

    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchLocation(searchInput.value);
                searchInput.blur();
            }
        });
    }
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            searchLocation(searchInput?.value);
        });
    }

    // About modal
    const aboutBtn = document.querySelector('.header__about-btn');
    const aboutModal = document.getElementById('about-modal');
    const modalClose = aboutModal?.querySelector('.modal__close');
    const modalOverlay = aboutModal?.querySelector('.modal__overlay');

    if (aboutBtn && aboutModal) {
        aboutBtn.addEventListener('click', () => {
            aboutModal.setAttribute('aria-hidden', 'false');
            aboutModal.classList.add('is-open');
            aboutBtn.setAttribute('aria-expanded', 'true');
        });

        const closeModal = () => {
            aboutModal.setAttribute('aria-hidden', 'true');
            aboutModal.classList.remove('is-open');
            aboutBtn.setAttribute('aria-expanded', 'false');
        };

        if (modalClose) modalClose.addEventListener('click', closeModal);
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) closeModal();
            });
        }
    }

    // ─────────────────────────────────────────────
    // 6. STATS BAR ANIMATION
    // ─────────────────────────────────────────────

    const statValues = document.querySelectorAll('.stats-bar__value');
    statValues.forEach(el => {
        const target = parseFloat(el.getAttribute('data-target'));
        if (!isNaN(target)) {
            el.textContent = '0';
            // Stagger the animations
            setTimeout(() => animateNumber(el, target), 500 + Math.random() * 1000);
        }
    });

    // ─────────────────────────────────────────────
    // 7. LOADING SCREEN
    // ─────────────────────────────────────────────

    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        // Animate progress bar
        const progressFill = loadingScreen.querySelector('.loading-screen__progress-fill');
        if (progressFill) {
            progressFill.style.transition = 'width 1.8s ease-in-out';
            setTimeout(() => { progressFill.style.width = '100%'; }, 100);
        }

        // Fade out after 2.5 seconds
        setTimeout(() => {
            loadingScreen.style.transition = 'opacity 0.8s ease-out';
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                loadingScreen.setAttribute('aria-busy', 'false');
            }, 800);
        }, 2500);
    }

    // ─────────────────────────────────────────────
    // 8. CSS ANIMATION INJECTION
    // ─────────────────────────────────────────────

    // Inject keyframes for conflict marker pulse and trade line flow
    const dynamicStyles = document.createElement('style');
    dynamicStyles.textContent = `
        @keyframes conflictPulse {
            0% { transform: translate(-50%, -50%) scale(1); opacity: 0.6; }
            50% { transform: translate(-50%, -50%) scale(1.8); opacity: 0; }
            100% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
        }

        .pulsing-aquifer {
            animation: aquiferPulse 3s ease-in-out infinite;
        }

        @keyframes aquiferPulse {
            0% { opacity: 0.3; }
            50% { opacity: 0.7; }
            100% { opacity: 0.3; }
        }

        .animated-trade-line {
            animation: dashFlow 1.5s linear infinite;
        }

        @keyframes dashFlow {
            to { stroke-dashoffset: -24; }
        }

        .conflict-marker-wrapper {
            background: none !important;
            border: none !important;
        }

        /* Modal styles */
        .modal {
            display: none;
            position: fixed;
            top: 0; left: 0;
            width: 100%; height: 100%;
            z-index: 10000;
        }

        .modal.is-open {
            display: flex;
            align-items: center;
            justify-content: center;
            animation: fadeIn 0.3s;
        }

        .modal__overlay {
            position: absolute;
            top: 0; left: 0;
            width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.7);
            backdrop-filter: blur(4px);
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .modal__container {
            position: relative;
            background: rgba(13, 27, 42, 0.95);
            border: 1px solid rgba(119, 141, 169, 0.3);
            border-radius: 12px;
            padding: 32px;
            max-width: 560px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
            backdrop-filter: blur(20px);
            box-shadow: 0 24px 48px rgba(0, 0, 0, 0.5);
        }

        .modal__header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
        }

        .modal__title {
            font-size: 20px;
            color: #00b4d8;
        }

        .modal__close {
            background: none;
            border: none;
            color: #778da9;
            cursor: pointer;
            transition: color 0.2s;
        }

        .modal__close:hover { color: #fff; }

        .modal__content p {
            font-size: 14px;
            line-height: 1.7;
            color: rgba(224, 225, 221, 0.8);
            margin-bottom: 16px;
        }

        .modal__subtitle {
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 2px;
            color: #778da9;
            margin: 24px 0 12px;
        }

        .modal__sources-list {
            list-style: none;
            padding: 0;
        }

        .modal__sources-list li {
            font-size: 13px;
            color: rgba(224, 225, 221, 0.6);
            margin-bottom: 8px;
            padding-left: 16px;
            position: relative;
        }

        .modal__sources-list li::before {
            content: '→';
            position: absolute;
            left: 0;
            color: #00b4d8;
        }

        .modal__sources-list a {
            color: #48cae4;
            text-decoration: none;
        }

        .modal__sources-list a:hover { text-decoration: underline; }

        .modal__footer {
            margin-top: 24px;
            padding-top: 16px;
            border-top: 1px solid rgba(119, 141, 169, 0.2);
        }

        .modal__attribution {
            font-size: 11px;
            color: rgba(119, 141, 169, 0.6);
        }

        /* Layer panel collapse */
        .layer-panel.collapsed .layer-panel__content {
            display: none;
        }

        /* Loading progress bar */
        .loading-screen__progress-bar {
            width: 200px;
            height: 2px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 2px;
            margin-top: 24px;
            overflow: hidden;
        }

        .loading-screen__progress-fill {
            width: 0%;
            height: 100%;
            background: linear-gradient(90deg, #00b4d8, #48cae4);
            border-radius: 2px;
        }

        /* SR only */
        .sr-only {
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            border: 0;
        }
    `;
    document.head.appendChild(dynamicStyles);

    console.log('🌊 Phantom Rivers initialized — mapping the invisible water crisis.');
});
