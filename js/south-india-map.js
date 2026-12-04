/* ============================================================================
   NAMMADRIVERS — INTERACTIVE 3D MINIATURE SOUTH INDIA ATLAS (UPGRADED RELIEF)
   - Geographically grounded equirectangular projection (7.7°N–19.9°N, 73.7°E–84.8°E)
   - 5 sunlit 3D-extruded states (TN, KL, KA, AP, TS) with multi-step cliff depth
   - All 36 cities with terrain, highways, ports/hubs, and landmark details
   - 11 grounded original stylised vector landmarks + shaded Ghats, rivers, lakes
   - 6 selectable freight corridors with road casing & animated truck motion
   - 3D tilt/flat toggle, zoom in/out, drag-to-pan, smooth state framing, reset
   ============================================================================ */

(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  // Equirectangular projection into 820 x 900 SVG coordinate space
  function project(lat, lon) {
    const x = Math.round((80 + ((lon - 73.7) / (84.8 - 73.7)) * 660) * 10) / 10;
    const y = Math.round((60 + ((19.9 - lat) / (19.9 - 7.7)) * 780) * 10) / 10;
    return [x, y];
  }

  function polyToPath(coords) {
    return coords
      .map((pt, idx) => {
        const [x, y] = project(pt[0], pt[1]);
        return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ') + ' Z';
  }

  function lineToPath(coords) {
    return coords
      .map((pt, idx) => {
        const [x, y] = project(pt[0], pt[1]);
        return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  }

  // Geographically grounded simplified state outlines (illustrative, non-GIS)
  const STATES = [
    {
      id: 'ts',
      i18nKey: 'st_ts',
      fill: '#6366A8',
      fillLight: '#8185CC',
      fillDark: '#484B8A',
      bevel: '#4A4E8C',
      depth: '#272954',
      stroke: '#E0E7FF',
      focusPan: [-10, 120],
      labelPos: [18.0, 78.9],
      poly: [
        [19.7, 78.3], [19.4, 79.8], [18.6, 80.5], [17.5, 81.0],
        [16.7, 80.2], [16.0, 79.2], [15.9, 77.7], [16.8, 77.4],
        [17.9, 77.6], [19.0, 77.7]
      ]
    },
    {
      id: 'ap',
      i18nKey: 'st_ap',
      fill: '#1EA0A6',
      fillLight: '#38C3C9',
      fillDark: '#147A80',
      bevel: '#157D82',
      depth: '#0A464B',
      stroke: '#CCFBF1',
      focusPan: [-55, 65],
      labelPos: [15.6, 79.5],
      poly: [
        [19.1, 84.7], [18.2, 83.9], [17.7, 83.3], [17.0, 82.3],
        [16.0, 81.1], [15.1, 80.1], [13.5, 80.3], [13.2, 79.2],
        [12.8, 78.5], [13.8, 77.6], [14.7, 76.9], [15.8, 77.2],
        [15.9, 77.7], [16.0, 79.2], [16.7, 80.2], [17.5, 81.0],
        [18.3, 82.6]
      ]
    },
    {
      id: 'ka',
      i18nKey: 'st_ka',
      fill: '#E5B24C',
      fillLight: '#F4CB72',
      fillDark: '#C48D28',
      bevel: '#B88424',
      depth: '#734F10',
      stroke: '#FEF3C7',
      focusPan: [70, 35],
      labelPos: [14.7, 75.8],
      poly: [
        [18.4, 77.3], [17.9, 77.6], [16.8, 77.4], [15.8, 77.2],
        [14.7, 76.9], [13.8, 77.6], [12.8, 78.5], [12.6, 77.8],
        [11.7, 76.8], [12.1, 75.7], [12.8, 74.8], [14.8, 74.1],
        [15.9, 74.3], [16.9, 74.9], [17.8, 76.3]
      ]
    },
    {
      id: 'kl',
      i18nKey: 'st_kl',
      fill: '#2E9E5B',
      fillLight: '#49C178',
      fillDark: '#1F7A42',
      bevel: '#1E733E',
      depth: '#0F4022',
      stroke: '#DCFCE7',
      focusPan: [55, -110],
      labelPos: [10.4, 76.4],
      poly: [
        [12.8, 74.8], [12.1, 75.7], [11.7, 76.4], [10.9, 76.8],
        [10.1, 77.2], [9.1, 77.3], [8.3, 77.1], [8.5, 76.9],
        [9.5, 76.3], [10.4, 76.1], [11.3, 75.7], [12.1, 75.2]
      ]
    },
    {
      id: 'tn',
      i18nKey: 'st_tn',
      fill: '#E87F3E',
      fillLight: '#F79D61',
      fillDark: '#C85E20',
      bevel: '#BA541A',
      depth: '#75270B',
      stroke: '#FFEDD5',
      focusPan: [-15, -100],
      labelPos: [10.9, 78.6],
      poly: [
        [13.5, 80.3], [13.1, 80.3], [12.0, 79.9], [10.8, 79.8],
        [10.2, 79.3], [9.2, 79.2], [8.8, 78.2], [8.1, 77.5],
        [8.3, 77.1], [9.1, 77.3], [10.1, 77.2], [10.9, 76.8],
        [11.7, 76.4], [11.7, 76.8], [12.6, 77.8], [12.8, 78.5],
        [13.2, 79.2]
      ]
    }
  ];

  // All 36 required cities across the 5 states (geographically grounded lat/lon)
  const CITIES = [
    // Tamil Nadu (14)
    { id: 'chennai', name: 'Chennai', state: 'tn', lat: 13.08, lon: 80.27, primary: true, anchor: 'start', dx: 11, hw: 'NH-48 / NH-16', landmark: 'Chennai Coastline & Container Port', idText: 'Coastline & Major Container Port', terrain: 'Coromandel Coast & Adyar Estuary', hubs: 'Chennai Port, Ennore Port, Sriperumbudur Industrial Belt', desc: 'Major South Indian maritime and automobile logistics gateway linking NH-48 and NH-16.' },
    { id: 'coimbatore', name: 'Coimbatore', state: 'tn', lat: 11.02, lon: 76.96, primary: true, anchor: 'end', dx: -11, hw: 'NH-544', landmark: 'Coimbatore Industrial Gear', idText: 'Industrial & Textile Corridor', terrain: 'Western Ghats Foothills & Palakkad Gap', hubs: 'Foundry Estates, Textile Belts, Kerala Interstate Link', desc: 'Key western Tamil Nadu engineering and textile freight center connecting seamlessly into Kerala.' },
    { id: 'madurai', name: 'Madurai', state: 'tn', lat: 9.93, lon: 78.12, primary: true, anchor: 'end', dx: -11, hw: 'NH-44 / NH-38', landmark: 'Meenakshi-Inspired Twin Gopuram', idText: 'Heritage City & Southern Junction', terrain: 'Vaigai River Plains', hubs: 'Southern TN Distribution Hub, Mattuthavani Logistics Zone', desc: 'Historic southern Tamil Nadu hub linking NH-44 directly toward Thoothukudi Port and Kanyakumari.' },
    { id: 'salem', name: 'Salem', state: 'tn', lat: 11.66, lon: 78.15, primary: true, anchor: 'start', dx: 11, hw: 'NH-44 / NH-544', landmark: 'Shevaroy Hills & Four-Way Junction', idText: 'Steel City & Highway Crossroads', terrain: 'Shevaroy Hills & Mettur Basin', hubs: 'Salem Steel Belt, Major Interstate Truck Junction', desc: 'Major central-west Tamil Nadu freight crossroads connecting Bengaluru, Coimbatore, and Madurai.' },
    { id: 'trichy', name: 'Trichy', state: 'tn', lat: 10.79, lon: 78.70, primary: true, anchor: 'start', dx: 11, hw: 'NH-38 / NH-83', landmark: 'Kaveri River & Rockfort Crossing', idText: 'Geographic Heart of Tamil Nadu', terrain: 'Kaveri River Basin', hubs: 'Central Tamil Nadu Transit & Heavy Engineering Hub', desc: 'Central Tamil Nadu junction along the Kaveri river connecting delta districts to Chennai and Madurai.' },
    { id: 'thanjavur', name: 'Thanjavur', state: 'tn', lat: 10.79, lon: 79.14, primary: false, anchor: 'start', dx: 10, hw: 'NH-83', landmark: 'Brihadeeswarar-Inspired Stepped Vimana', idText: 'Heritage Temple & Kaveri Delta', terrain: 'Fertile Kaveri Delta', hubs: 'Agricultural Grain & Agro-Logistics Belt', desc: 'Heart of Tamil Nadu’s rice bowl with heavy seasonal agricultural freight transport.' },
    { id: 'tirunelveli', name: 'Tirunelveli', state: 'tn', lat: 8.71, lon: 77.76, primary: false, anchor: 'end', dx: -10, hw: 'NH-44 / NH-138', landmark: 'Thamirabarani River & Wind Corridor', idText: 'Southern Plains & Wind Corridor', terrain: 'Southern Plains & Western Ghats Edge', hubs: 'Wind Energy Logistics, Cement & Port Feeder Hub', desc: 'Strategic southern NH-44 city feeding directly toward Thoothukudi Port via NH-138.' },
    { id: 'thoothukudi', name: 'Thoothukudi', state: 'tn', lat: 8.76, lon: 78.13, primary: true, anchor: 'start', dx: 11, hw: 'NH-38 / NH-138', landmark: 'V.O.C. Container Harbour', idText: 'Deepwater Port & Industrial Coast', terrain: 'Gulf of Mannar Coastline', hubs: 'V.O. Chidambaranar International Port, SIPCOT Belt', desc: 'Deepwater maritime gateway handling container cargo, salt, and southern Tamil Nadu exports.' },
    { id: 'erode', name: 'Erode', state: 'tn', lat: 11.34, lon: 77.72, primary: false, anchor: 'end', dx: -10, hw: 'NH-544', landmark: 'Kaveri–Bhavani Confluence', idText: 'Turmeric & Textile Trade City', terrain: 'Kaveri & Bhavani River Basin', hubs: 'Turmeric Market, Handloom & Powerloom Logistics', desc: 'Active western Tamil Nadu commercial center between Salem and Coimbatore.' },
    { id: 'vellore', name: 'Vellore', state: 'tn', lat: 12.92, lon: 79.13, primary: false, anchor: 'end', dx: -10, hw: 'NH-48 / NH-38', landmark: 'Palar Valley Highway Gateway', idText: 'Fort City & Interstate Gateway', terrain: 'Palar River Valley & Eastern Ghats', hubs: 'Ranipet Industrial Corridor, Chennai–Bengaluru Transit', desc: 'Key northern Tamil Nadu industrial and transit junction on NH-48.' },
    { id: 'dindigul', name: 'Dindigul', state: 'tn', lat: 10.37, lon: 77.98, primary: false, anchor: 'start', dx: 10, hw: 'NH-44 / NH-83', landmark: 'Sirumalai Foothills Crossing', idText: 'Lock City & Hill-Route Gateway', terrain: 'Sirumalai & Palani Hill Foothills', hubs: 'Leather, Agro-Trade & Hill-Route Gateway', desc: 'Important NH-44 stop linking Madurai, Trichy, and the Kodaikanal ghat road.' },
    { id: 'kanyakumari', name: 'Kanyakumari', state: 'tn', lat: 8.08, lon: 77.54, primary: true, anchor: 'start', dx: 11, hw: 'NH-44 / NH-66', landmark: 'Vivekananda Rock-Inspired Monument', idText: 'Three Seas Confluence & Terminus', terrain: 'Indian Ocean Southernmost Tip', hubs: 'NH-44 Terminus, Coastal Fisheries & Rubber Freight', desc: 'Southernmost terminus of NH-44 where the Arabian Sea, Bay of Bengal, and Indian Ocean meet.' },
    { id: 'ooty', name: 'Ooty', state: 'tn', lat: 11.41, lon: 76.70, primary: false, anchor: 'end', dx: -10, hw: 'NH-181', landmark: 'Nilgiri Mountain Railway', idText: 'Nilgiri Hills & Ghat Routes', terrain: 'Nilgiri Biosphere High-Altitude Ghat', hubs: 'Tea Estates & Hill-Produce Freight Routes', desc: 'Iconic Nilgiri hill station demanding experienced ghat-road drivers and reliable braking.' },
    { id: 'kodaikanal', name: 'Kodaikanal', state: 'tn', lat: 10.24, lon: 77.49, primary: false, anchor: 'end', dx: -10, hw: 'Ghat Link to NH-44', landmark: 'Palani Hills Misty Highland', idText: 'Palani Hills Supply Corridor', terrain: 'Palani Mountain Range & Highland Forests', hubs: 'Highland Produce & Hill-Road Supply Routes', desc: 'Steep Western Ghats hill station reliant on regional mini trucks and careful mountain driving.' },

    // Kerala (7)
    { id: 'kochi', name: 'Kochi', state: 'kl', lat: 9.93, lon: 76.27, primary: true, anchor: 'end', dx: -11, hw: 'NH-66 / NH-544', landmark: 'Cochin Port & Backwater Channel', idText: 'Arabian Sea Port & Logistics Hub', terrain: 'Malabar Coast & Vembanad Backwaters', hubs: 'Vallarpadam Container Terminal, Cochin Port, Industrial Belt', desc: 'Premier west-coast maritime port linking Kerala directly to Coimbatore and Tamil Nadu via NH-544.' },
    { id: 'thiruvananthapuram', name: 'Thiruvananthapuram', state: 'kl', lat: 8.52, lon: 76.94, primary: true, anchor: 'end', dx: -11, hw: 'NH-66', landmark: 'Vizhinjam Coastal Gateway', idText: 'Southern Kerala Capital & Port Link', terrain: 'Southern Malabar Coast & Western Ghats', hubs: 'Vizhinjam Deepwater Port Corridor, Southern Supply Hub', desc: 'Capital city of Kerala anchoring southern NH-66 freight movement toward Kanyakumari.' },
    { id: 'kozhikode', name: 'Kozhikode', state: 'kl', lat: 11.26, lon: 75.78, primary: true, anchor: 'end', dx: -11, hw: 'NH-66 / NH-766', landmark: 'Malabar Spice Coast', idText: 'Northern Kerala Coastal Trade Hub', terrain: 'Malabar Coastline & Chaliyar River', hubs: 'Spice Trade, Timber & Wayanad Ghat Link', desc: 'Historic Malabar trading port connecting coastal NH-66 to Mysuru via Wayanad.' },
    { id: 'thrissur', name: 'Thrissur', state: 'kl', lat: 10.53, lon: 76.21, primary: false, anchor: 'end', dx: -10, hw: 'NH-544 / NH-66', landmark: 'Central Kerala Highway Hub', idText: 'Central Kerala Transit Junction', terrain: 'Central Kerala Plains & Backwater Fringe', hubs: 'Wholesale Distribution & Palakkad–Kochi Transit', desc: 'Strategic central Kerala city on the busy Coimbatore–Kochi freight corridor.' },
    { id: 'munnar', name: 'Munnar', state: 'kl', lat: 10.09, lon: 77.06, primary: false, anchor: 'start', dx: 10, hw: 'NH-85', landmark: 'High-Range Tea Terraces', idText: 'Western Ghats Tea Highlands', terrain: 'Anamalai & Kannan Devan Hills', hubs: 'Tea Plantation Logistics & Interstate Ghat Link', desc: 'High-altitude Western Ghats tea hub connecting central Kerala to Theni and Madurai.' },
    { id: 'alleppey', name: 'Alleppey', state: 'kl', lat: 9.49, lon: 76.33, primary: false, anchor: 'end', dx: -10, hw: 'NH-66', landmark: 'Kerala Backwaters Houseboat', idText: 'Backwaters & Coir Trade Coast', terrain: 'Vembanad Lake & Coastal Canals', hubs: 'Coir, Marine Exports & NH-66 Coastal Transit', desc: 'Iconic backwater coast along NH-66 moving coir, rice, and seafood cargo.' },
    { id: 'wayanad', name: 'Wayanad', state: 'kl', lat: 11.69, lon: 76.13, primary: false, anchor: 'end', dx: -10, hw: 'NH-766', landmark: 'Thamarassery Ghat Forest Pass', idText: 'Highland Spice & Forest Pass', terrain: 'Western Ghats Plateau & Kabini Basin', hubs: 'Coffee, Pepper & Karnataka–Kerala Mountain Link', desc: 'Scenic ghat plateau connecting Kozhikode to Mysuru and Bengaluru.' },

    // Karnataka (6)
    { id: 'bengaluru', name: 'Bengaluru', state: 'ka', lat: 12.97, lon: 77.59, primary: true, anchor: 'end', dx: -11, hw: 'NH-44 / NH-48 / NH-75', landmark: 'Bengaluru Tech Skyline', idText: 'Deccan Megacity & Freight Crossroads', terrain: 'Deccan Plateau (900m Elevation)', hubs: 'Peenya Industrial Area, Hosur Border, Electronic City Belt', desc: 'Central South Indian logistics nexus linking Hyderabad, Chennai, Mangaluru, and Tamil Nadu.' },
    { id: 'mysuru', name: 'Mysuru', state: 'ka', lat: 12.30, lon: 76.64, primary: true, anchor: 'end', dx: -11, hw: 'NH-275 / NH-766', landmark: 'Mysuru Palace-Inspired Dome', idText: 'Heritage City & Southern Karnataka Hub', terrain: 'Kaveri & Kabini River Plains', hubs: 'Manufacturing Estates, Kerala & Nilgiri Route Gateway', desc: 'Major cultural and industrial hub connecting Bengaluru with Coorg, Ooty, and Wayanad.' },
    { id: 'mangaluru', name: 'Mangaluru', state: 'ka', lat: 12.91, lon: 74.86, primary: true, anchor: 'end', dx: -11, hw: 'NH-66 / NH-75', landmark: 'New Mangalore Arabian Sea Port', idText: 'Major West-Coast Port & Refinery Hub', terrain: 'Karavali Coast & Netravati Estuary', hubs: 'New Mangalore Port, Petrochemical & Coffee Export Hub', desc: 'Vital west-coast port connecting Shiradi Ghat cargo routes to Bengaluru and Kerala.' },
    { id: 'hubballi', name: 'Hubballi', state: 'ka', lat: 15.36, lon: 75.12, primary: true, anchor: 'start', dx: 11, hw: 'NH-48 / NH-218', landmark: 'North Karnataka Commercial Hub', idText: 'Twin-City Logistics & Cotton Hub', terrain: 'Malnad Edge & North Deccan Plains', hubs: 'APMC Agro-Market, NH-48 Golden Quadrilateral Stop', desc: 'Key northern Karnataka commercial junction on the Bengaluru–Mumbai NH-48 spine.' },
    { id: 'belagavi', name: 'Belagavi', state: 'ka', lat: 15.85, lon: 74.50, primary: false, anchor: 'end', dx: -10, hw: 'NH-48 / NH-748', landmark: 'Western Ghats Foundry Belt', idText: 'Border Logistics & Foundry Hub', terrain: 'Western Ghats Foothills', hubs: 'Foundries, Hydraulics, Goa & Maharashtra Border Link', desc: 'Strategic northwestern Karnataka industrial hub serving NH-48 and coastal Goa routes.' },
    { id: 'coorg', name: 'Coorg', state: 'ka', lat: 12.42, lon: 75.74, primary: false, anchor: 'end', dx: -10, hw: 'NH-275', landmark: 'Kaveri Origin Coffee Highlands', idText: 'Coffee Estates & Ghat Corridor', terrain: 'Western Ghats Highland Forests', hubs: 'Coffee & Timber Supply Routes to Mangaluru and Mysuru', desc: 'Misty coffee-growing highland along the Mysuru–Mangaluru ghat transport route.' },

    // Andhra Pradesh (5)
    { id: 'visakhapatnam', name: 'Visakhapatnam', state: 'ap', lat: 17.69, lon: 83.22, primary: true, anchor: 'end', dx: -11, hw: 'NH-16', landmark: 'Visakhapatnam Natural Harbour Crane', idText: 'East Coast Deepwater Port & Steel City', terrain: 'Eastern Ghats & Bay of Bengal Coast', hubs: 'Visakhapatnam Port, Gangavaram Port, Pharma & Steel Belts', desc: 'Major Bay of Bengal maritime hub anchoring northern NH-16 coastal freight traffic.' },
    { id: 'vijayawada', name: 'Vijayawada', state: 'ap', lat: 16.51, lon: 80.65, primary: true, anchor: 'start', dx: 11, hw: 'NH-16 / NH-65', landmark: 'Krishna River & Prakasam Barrage', idText: 'Coastal Andhra Logistics Crossroads', terrain: 'Krishna River Delta & Indrakeeladri Hills', hubs: 'Auto Nagar Truck Hub, NH-16 & Hyderabad NH-65 Junction', desc: 'One of South India’s busiest trucking and spare-parts hubs at the meeting of NH-16 and NH-65.' },
    { id: 'guntur', name: 'Guntur', state: 'ap', lat: 16.31, lon: 80.44, primary: false, anchor: 'end', dx: -10, hw: 'NH-16', landmark: 'Chilli & Cotton Agro-Belt', idText: 'Agricultural & Spice Export Hub', terrain: 'Krishna–Guntur Coastal Plains', hubs: 'Asia’s Major Chilli Yard, Cotton & Cold-Storage Logistics', desc: 'Major agricultural freight origin feeding national highways across South India.' },
    { id: 'tirupati', name: 'Tirupati', state: 'ap', lat: 13.63, lon: 79.42, primary: true, anchor: 'end', dx: -11, hw: 'NH-71 / NH-40', landmark: 'Seshachalam Eastern Ghats', idText: 'Southern Andhra Electronics & Transit Hub', terrain: 'Seshachalam Hills (Eastern Ghats)', hubs: 'Sri City Corridor Link, Electronics & Chennai-Border Transit', desc: 'Key southern Andhra hub connecting Chennai, Vellore, and Rayalaseema freight routes.' },
    { id: 'kurnool', name: 'Kurnool', state: 'ap', lat: 15.83, lon: 78.04, primary: false, anchor: 'end', dx: -10, hw: 'NH-44 / NH-40', landmark: 'Tungabhadra River Crossing', idText: 'Rayalaseema NH-44 Highway Hub', terrain: 'Tungabhadra & Handri River Basin', hubs: 'Cement, Solar Park & Hyderabad–Bengaluru Midway Stop', desc: 'Essential NH-44 transit and highway service stop midway between Hyderabad and Bengaluru.' },

    // Telangana (4)
    { id: 'hyderabad', name: 'Hyderabad', state: 'ts', lat: 17.39, lon: 78.49, primary: true, anchor: 'end', dx: -11, hw: 'NH-44 / NH-65 / NH-163', landmark: 'Charminar-Inspired Four Arches', idText: 'Deccan Logistics & Pharma Capital', terrain: 'Deccan Plateau & Musi River Basin', hubs: 'Outer Ring Road Logistics Parks, Pharma & Cold-Chain Hubs', desc: 'Major northern South India logistics powerhouse linking NH-44 north-south and NH-65 east-west.' },
    { id: 'warangal', name: 'Warangal', state: 'ts', lat: 17.97, lon: 79.59, primary: true, anchor: 'start', dx: 11, hw: 'NH-163', landmark: 'Kakatiya Deccan Heartland', idText: 'Eastern Telangana Textile & Agro Hub', terrain: 'Deccan Granite Plains & Lakes', hubs: 'Textile Park, Grain & Cotton Freight Corridor', desc: 'Key eastern Telangana regional center on the Hyderabad–Bhupalpally highway.' },
    { id: 'karimnagar', name: 'Karimnagar', state: 'ts', lat: 18.44, lon: 79.13, primary: false, anchor: 'start', dx: 10, hw: 'NH-563', landmark: 'Manair Reservoir & Granite Belt', idText: 'Granite & Rice Mill Freight Center', terrain: 'Lower Manair Basin', hubs: 'Granite Quarries, Rice Mills & Northern Telangana Transit', desc: 'Heavy-haul freight hub known for stone, granite, and agricultural transport.' },
    { id: 'nizamabad', name: 'Nizamabad', state: 'ts', lat: 18.67, lon: 78.09, primary: false, anchor: 'end', dx: -10, hw: 'NH-44 / NH-63', landmark: 'Northern Telangana NH-44 Gateway', idText: 'Turmeric & Northern NH-44 Entry', terrain: 'Godavari River Basin', hubs: 'Turmeric Market, Agro-Processing & Interstate Entry', desc: 'Northern Telangana gateway on NH-44 receiving long-haul trucks from central India.' }
  ];

  // 6 Major Freight Corridors built directly from real city lat/lon points
  const CORRIDORS = {
    nh44: { id: 'nh44', color: '#F2B705', cities: ['nizamabad', 'hyderabad', 'kurnool', 'bengaluru', 'salem', 'dindigul', 'madurai', 'tirunelveli', 'kanyakumari'] },
    nh48: { id: 'nh48', color: '#FDE047', cities: ['belagavi', 'hubballi', 'bengaluru', 'vellore', 'chennai'] },
    nh16: { id: 'nh16', color: '#7DD3FC', cities: ['visakhapatnam', 'vijayawada', 'guntur', 'chennai'] },
    nh66: { id: 'nh66', color: '#6EE7B7', cities: ['mangaluru', 'kozhikode', 'kochi', 'alleppey', 'thiruvananthapuram', 'kanyakumari'] },
    nh544: { id: 'nh544', color: '#FDBA74', cities: ['salem', 'erode', 'coimbatore', 'thrissur', 'kochi'] },
    nh38: { id: 'nh38', color: '#FB923C', cities: ['vellore', 'trichy', 'madurai', 'thoothukudi'] }
  };

  // Major Rivers (illustrative paths grounded in real basins)
  const RIVERS = [
    [[19.0, 77.6], [18.7, 79.4], [17.7, 81.1], [16.8, 82.2]], // Godavari
    [[16.6, 75.5], [16.2, 77.4], [16.5, 79.3], [16.5, 80.7], [15.9, 81.0]], // Krishna
    [[14.2, 75.6], [15.3, 76.5], [15.8, 78.1]], // Tungabhadra
    [[12.4, 75.7], [12.3, 76.7], [11.8, 77.8], [10.8, 78.7], [10.8, 79.8]], // Kaveri
    [[10.0, 77.5], [9.9, 78.1], [9.4, 79.0]], // Vaigai
    [[9.6, 77.1], [10.0, 76.6], [10.0, 76.2]] // Periyar
  ];

  // State variables
  let activeState = 'all';
  let activeCityId = 'thoothukudi';
  let activeCorridor = 'nh44';
  let isTilted = true;
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;

  function cityById(id) {
    return CITIES.find((c) => c.id === id) || CITIES[0];
  }

  function el(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => node.setAttribute(k, attrs[k]));
    }
    return node;
  }

  function ensureStateGradients() {
    const svg = document.getElementById('southIndiaSvg');
    if (!svg) return;
    let defs = svg.querySelector('defs');
    if (!defs) {
      defs = el('defs');
      svg.insertBefore(defs, svg.firstChild);
    }

    STATES.forEach((st) => {
      const gradId = `stateGrad-${st.id}`;
      if (document.getElementById(gradId)) return;
      const grad = el('linearGradient', { id: gradId, x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
      grad.appendChild(el('stop', { offset: '0%', 'stop-color': st.fillLight }));
      grad.appendChild(el('stop', { offset: '55%', 'stop-color': st.fill }));
      grad.appendChild(el('stop', { offset: '100%', 'stop-color': st.fillDark }));
      defs.appendChild(grad);
    });
  }

  function applyViewportTransform() {
    const vp = document.getElementById('mapViewport');
    const readout = document.getElementById('zoomReadout');
    const svg = document.getElementById('southIndiaSvg');
    if (!vp) return;

    const tiltPart = isTilted ? 'rotateX(24deg) rotateZ(-3.5deg)' : 'rotateX(0deg) rotateZ(0deg)';
    vp.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${zoom}) ${tiltPart}`;

    if (readout) readout.textContent = `${Math.round(zoom * 100)}%`;
    if (svg) svg.classList.toggle('show-secondary-labels', zoom >= 1.18 || activeState !== 'all');
  }

  function updateTiltLabel() {
    const lbl = document.getElementById('tiltToggleLabel');
    if (!lbl || !global.ND_I18N) return;
    lbl.textContent = isTilted ? global.ND_I18N.t('map_flat_btn') : global.ND_I18N.t('map_3d_btn');
  }

  function toggleTilt() {
    isTilted = !isTilted;
    updateTiltLabel();
    applyViewportTransform();
  }

  function adjustZoom(delta) {
    zoom = Math.max(0.85, Math.min(2.2, Math.round((zoom + delta) * 100) / 100));
    applyViewportTransform();
  }

  function resetView() {
    zoom = 1;
    panX = 0;
    panY = 0;
    isTilted = true;
    selectStateFilter('all');
    highlightCorridor('nh44');
    updateTiltLabel();
    applyViewportTransform();
  }

  function renderQuickCityChips() {
    const wrap = document.getElementById('cityQuickChips');
    if (!wrap) return;

    const filtered = activeState === 'all' ? CITIES : CITIES.filter((c) => c.state === activeState);
    wrap.innerHTML = filtered
      .map(
        (c) =>
          `<button type="button" class="city-chip ${c.id === activeCityId ? 'is-selected' : ''}" data-city-chip="${c.id}">${c.name}</button>`
      )
      .join('');

    wrap.querySelectorAll('[data-city-chip]').forEach((btn) => {
      btn.addEventListener('click', () => selectCity(btn.getAttribute('data-city-chip')));
    });
  }

  function selectCity(cityId) {
    const c = cityById(cityId);
    activeCityId = c.id;

    const stateObj = STATES.find((s) => s.id === c.state);
    const stateLabel = stateObj && global.ND_I18N ? global.ND_I18N.t(stateObj.i18nKey) : c.state.toUpperCase();

    const setTxt = (id, txt) => {
      const node = document.getElementById(id);
      if (node) node.textContent = txt;
    };

    setTxt('locStatePill', stateLabel);
    setTxt('locHighways', c.hw);
    setTxt('locName', c.name);
    setTxt('locIdentity', c.idText);
    setTxt('locSummary', c.desc);
    setTxt('locTerrain', c.terrain);
    setTxt('locHubs', c.hubs);
    setTxt('locLandmark', c.landmark);

    const card = document.getElementById('locationInfoCard');
    if (card) {
      card.classList.remove('panel-enter');
      void card.offsetWidth;
      card.classList.add('panel-enter');
    }

    document.querySelectorAll('.city-node').forEach((g) => {
      g.classList.toggle('is-selected', g.getAttribute('data-city-id') === c.id);
    });

    renderQuickCityChips();
  }

  function selectStateFilter(stateId) {
    activeState = stateId || 'all';

    document.querySelectorAll('[data-state-filter]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-state-filter') === activeState);
    });

    STATES.forEach((st) => {
      const g = document.getElementById(`state-${st.id}`);
      if (g) {
        g.classList.toggle('is-dimmed', activeState !== 'all' && activeState !== st.id);
        g.classList.toggle('is-focused', activeState === st.id);
      }
    });

    document.querySelectorAll('.city-node').forEach((node) => {
      const st = node.getAttribute('data-state-id');
      node.style.opacity = activeState === 'all' || activeState === st ? '1' : '0.2';
    });

    if (activeState !== 'all') {
      const stObj = STATES.find((s) => s.id === activeState);
      if (stObj && stObj.focusPan) {
        zoom = 1.24;
        panX = stObj.focusPan[0];
        panY = stObj.focusPan[1];
      }
      const firstCity = CITIES.find((c) => c.state === activeState);
      if (firstCity) selectCity(firstCity.id);
    } else {
      zoom = 1;
      panX = 0;
      panY = 0;
      renderQuickCityChips();
    }

    applyViewportTransform();
  }

  function highlightCorridor(corId) {
    const cor = CORRIDORS[corId] || CORRIDORS.nh44;
    activeCorridor = cor.id;

    document.querySelectorAll('[data-corridor-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-corridor-btn') === activeCorridor);
    });

    const d = lineToPath(cor.cities.map((cid) => {
      const c = cityById(cid);
      return [c.lat, c.lon];
    }));

    const glow = document.getElementById('activeCorridorGlow');
    if (glow) {
      glow.setAttribute('d', d);
      glow.setAttribute('stroke', cor.color);
    }

    const mpath = document.getElementById('truckMpath');
    if (mpath) {
      mpath.setAttribute('href', `#path-${cor.id}`);
    }
  }

  function jumpToCorridor(corId) {
    const mapSec = document.getElementById('map-section');
    if (mapSec) mapSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    selectStateFilter('all');
    highlightCorridor(corId);
  }

  function buildMapSvg() {
    const statesLayer = document.getElementById('statesLayer');
    const geoLayer = document.getElementById('geoLayer');
    const corridorsLayer = document.getElementById('corridorsLayer');
    const landmarksLayer = document.getElementById('landmarksLayer');
    const citiesLayer = document.getElementById('citiesLayer');
    if (!statesLayer || !citiesLayer) return;

    ensureStateGradients();

    // 1. Render 5 sunlit 3D-extruded states with coastal halo + two-step cliff bevel
    statesLayer.innerHTML = '';
    STATES.forEach((st) => {
      const g = el('g', { id: `state-${st.id}`, class: 'state-group', filter: 'url(#land3dShadow)' });
      const d = polyToPath(st.poly);

      // Subtle shallow-water coastal bathymetry glow
      const coastGlow = el('path', {
        d,
        fill: 'none',
        stroke: '#38BDF8',
        'stroke-width': '10',
        'stroke-linejoin': 'round',
        opacity: '0.16',
        transform: 'translate(0, 14)'
      });

      // Lower cliff extrusion + mid bevel skirt
      const depthPath = el('path', { d, transform: 'translate(0, 15)', fill: st.depth });
      const bevelPath = el('path', { d, transform: 'translate(0, 8)', fill: st.bevel });

      // Sunlit top plateau with directional gradient
      const topPath = el('path', {
        d,
        fill: `url(#stateGrad-${st.id})`,
        stroke: st.stroke,
        'stroke-width': '2.1',
        'stroke-linejoin': 'round'
      });

      // Inner sunlight rim highlight
      const innerRim = el('path', {
        d,
        fill: 'none',
        stroke: '#FFFFFF',
        'stroke-width': '1',
        opacity: '0.28',
        transform: 'translate(-1, -1)'
      });

      const [lx, ly] = project(st.labelPos[0], st.labelPos[1]);
      const lbl = el('text', {
        x: lx,
        y: ly,
        'text-anchor': 'middle',
        fill: '#0A1324',
        opacity: '0.38',
        'font-family': 'Outfit, sans-serif',
        'font-size': st.id === 'kl' ? '12' : '14',
        'font-weight': '900',
        'letter-spacing': '2.6',
        'pointer-events': 'none'
      });
      if (st.id === 'kl') lbl.setAttribute('transform', `rotate(65 ${lx} ${ly})`);
      lbl.textContent = st.id === 'tn' ? 'TAMIL NADU' : st.id === 'kl' ? 'KERALA' : st.id === 'ka' ? 'KARNATAKA' : st.id === 'ap' ? 'ANDHRA PRADESH' : 'TELANGANA';

      g.appendChild(coastGlow);
      g.appendChild(depthPath);
      g.appendChild(bevelPath);
      g.appendChild(topPath);
      g.appendChild(innerRim);
      g.appendChild(lbl);
      g.addEventListener('click', () => selectStateFilter(activeState === st.id ? 'all' : st.id));
      statesLayer.appendChild(g);
    });

    // 2. Render Shaded Western & Eastern Ghats Ridges, Rivers, and Shimmering Reservoirs
    geoLayer.innerHTML = '';
    const westernGhatsPts = [
      [15.4, 74.5, 1.0], [14.4, 74.8, 1.05], [13.2, 75.3, 1.15], [12.3, 75.8, 1.2],
      [11.4, 76.6, 1.35], [10.3, 77.2, 1.25], [9.4, 77.2, 1.1], [8.6, 77.3, 0.95]
    ];
    westernGhatsPts.forEach(([lat, lon, sc]) => {
      const [x, y] = project(lat, lon);
      const w = 11 * sc;
      const h = 13 * sc;
      // Ground shadow + sunlit west slope + shadowed east slope
      geoLayer.appendChild(el('ellipse', { cx: x + 2, cy: y + 6, rx: w * 0.95, ry: 3.5, fill: '#052E16', opacity: '0.32' }));
      geoLayer.appendChild(el('path', {
        d: `M ${x - w} ${y + 6} L ${x} ${y - h} L ${x} ${y + 6} Z`,
        fill: '#22C55E', opacity: '0.86'
      }));
      geoLayer.appendChild(el('path', {
        d: `M ${x} ${y - h} L ${x + w} ${y + 6} L ${x} ${y + 6} Z`,
        fill: '#14532D', opacity: '0.88'
      }));
      geoLayer.appendChild(el('path', {
        d: `M ${x - w} ${y + 6} L ${x} ${y - h} L ${x + w} ${y + 6} Z`,
        fill: 'none', stroke: '#A7F3D0', 'stroke-width': '0.75', opacity: '0.75'
      }));
    });

    const easternGhatsPts = [[18.0, 82.4], [16.9, 81.2], [15.0, 79.1], [13.7, 79.3], [12.2, 78.6]];
    easternGhatsPts.forEach(([lat, lon]) => {
      const [x, y] = project(lat, lon);
      geoLayer.appendChild(el('ellipse', { cx: x + 2, cy: y + 5, rx: 9, ry: 2.8, fill: '#0F172A', opacity: '0.26' }));
      geoLayer.appendChild(el('path', {
        d: `M ${x - 9} ${y + 5} L ${x} ${y - 9} L ${x} ${y + 5} Z`,
        fill: '#64748B', opacity: '0.8'
      }));
      geoLayer.appendChild(el('path', {
        d: `M ${x} ${y - 9} L ${x + 9} ${y + 5} L ${x} ${y + 5} Z`,
        fill: '#334155', opacity: '0.84'
      }));
    });

    // Dual-stroke rivers (soft valley halo + crisp water ribbon)
    RIVERS.forEach((rv) => {
      const d = lineToPath(rv);
      geoLayer.appendChild(el('path', {
        d, fill: 'none', stroke: '#0284C7', 'stroke-width': '4.6', 'stroke-linecap': 'round', opacity: '0.32'
      }));
      geoLayer.appendChild(el('path', {
        d, fill: 'none', stroke: '#7DD3FC', 'stroke-width': '2.1', 'stroke-linecap': 'round', opacity: '0.92'
      }));
    });

    // Key Lakes & Reservoirs with sunlit rim
    const lakes = [
      [16.57, 79.31, 9.5, 4.8], // Nagarjuna Sagar
      [13.55, 80.17, 5.2, 8.2], // Pulicat
      [11.80, 77.80, 6.2, 4.6], // Mettur
      [9.65, 76.40, 4.8, 11.5]  // Vembanad
    ];
    lakes.forEach(([lat, lon, rx, ry]) => {
      const [x, y] = project(lat, lon);
      geoLayer.appendChild(el('ellipse', { cx: x, cy: y, rx, ry, fill: '#0284C7', stroke: '#E0F2FE', 'stroke-width': '1' }));
      geoLayer.appendChild(el('ellipse', { cx: x - rx * 0.25, cy: y - ry * 0.2, rx: rx * 0.45, ry: ry * 0.35, fill: '#BAE6FD', opacity: '0.55' }));
    });

    // 3. Render 6 National Highway Corridor Paths with Dark Road Casing
    corridorsLayer.innerHTML = '';
    Object.values(CORRIDORS).forEach((cor) => {
      const d = lineToPath(cor.cities.map((cid) => {
        const c = cityById(cid);
        return [c.lat, c.lon];
      }));
      // Asphalt road casing
      corridorsLayer.appendChild(el('path', {
        d,
        fill: 'none',
        stroke: '#0F172A',
        'stroke-width': '5.2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        opacity: '0.42'
      }));
      // Crisp centerline path referenced by animated truck motionPath
      corridorsLayer.appendChild(el('path', {
        id: `path-${cor.id}`,
        d,
        fill: 'none',
        stroke: '#FFFFFF',
        'stroke-width': '2.2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-dasharray': '5 4',
        opacity: '0.68'
      }));
    });

    // 4. Render 11 Grounded Original Stylised Miniature Landmarks
    landmarksLayer.innerHTML = '';
    function addLandmark(lat, lon, offsetX, offsetY, innerSvg) {
      const [x, y] = project(lat, lon);
      const g = el('g', { transform: `translate(${x + offsetX}, ${y + offsetY})`, opacity: '0.96', 'pointer-events': 'none' });
      g.innerHTML = `<ellipse cx="0" cy="11" rx="11" ry="3.2" fill="#060D1E" opacity="0.34"/>${innerSvg}`;
      landmarksLayer.appendChild(g);
    }

    addLandmark(17.39, 78.49, 10, -18, '<rect x="-8" y="0" width="16" height="11" fill="#F8FAFC" stroke="#1E1B4B" stroke-width="1"/><path d="M-8 0v-6h2v6M8 0v-6h-2v6M-3 0v-4h1.5v4M3 0v-4h-1.5v4" fill="#FDE68A" stroke="#1E1B4B" stroke-width="0.7"/><path d="M-3 11v-5a3 3 0 0 1 6 0v5" fill="#312E81"/>');
    addLandmark(17.69, 83.22, 16, -10, '<path d="M-5 8V-6L10-10M2 8V-8" stroke="#FEF08A" stroke-width="2" fill="none"/><rect x="-9" y="6" width="15" height="5" rx="1" fill="#0A1324"/>');
    addLandmark(12.97, 77.59, 12, -20, '<rect x="-9" y="-2" width="5" height="13" fill="#1E293B" stroke="#E0F2FE" stroke-width="0.7"/><rect x="-3" y="-8" width="6" height="19" fill="#0B7FAB" stroke="#E0F2FE" stroke-width="0.7"/><rect x="4" y="1" width="5" height="10" fill="#334155" stroke="#E0F2FE" stroke-width="0.7"/>');
    addLandmark(12.30, 76.64, -14, -14, '<rect x="-9" y="2" width="18" height="7" fill="#FEF3C7" stroke="#78350F" stroke-width="0.8"/><path d="M-4 2Q0-6 4 2Z" fill="#D97706" stroke="#78350F" stroke-width="0.7"/>');
    addLandmark(13.08, 80.27, 18, -12, '<path d="M-4 8V-7L11-11M3 8V-8" stroke="#FFFFFF" stroke-width="2" fill="none"/><rect x="-8" y="5" width="13" height="5" fill="#E85D1A"/>');
    addLandmark(11.41, 76.70, -14, -12, '<rect x="-8" y="0" width="15" height="6" rx="1.5" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="0.8"/><circle cx="-4" cy="7" r="2" fill="#0A1324"/><circle cx="3" cy="7" r="2" fill="#0A1324"/>');
    addLandmark(11.02, 76.96, 12, -14, '<circle r="5.5" fill="#0A1324" stroke="#FEF08A" stroke-width="2" stroke-dasharray="2.4 1.8"/><circle r="2" fill="#FEF08A"/>');
    addLandmark(10.79, 79.14, 14, -14, '<path d="M-8 10L-5 2L-2.5-6L0-11L2.5-6L5 2L8 10Z" fill="#FDE68A" stroke="#7C2D12" stroke-width="0.9"/>');
    addLandmark(9.93, 78.12, 14, -14, '<path d="M-10 9L-7-4H-4L-1 9ZM1 9L4-4H7L10 9Z" fill="#FEF08A" stroke="#7C2D12" stroke-width="0.9"/>');
    addLandmark(9.49, 76.33, -18, 2, '<path d="M-9 4Q0 8 9 4L7 0H-7Z" fill="#78350F"/><path d="M-5 0Q0-5 5 0Z" fill="#FEF3C7" stroke="#78350F" stroke-width="0.8"/>');
    addLandmark(8.08, 77.54, 0, 18, '<ellipse cx="0" cy="5" rx="10" ry="3" fill="#78350F"/><rect x="-5" y="-2" width="10" height="6" fill="#FEF3C7" stroke="#9A3412" stroke-width="0.8"/><path d="M-3.5-2Q0-7 3.5-2Z" fill="#E85D1A"/>');

    // 5. Render All 36 Elevated Clickable City Nodes
    citiesLayer.innerHTML = '';
    CITIES.forEach((c) => {
      const [x, y] = project(c.lat, c.lon);
      const g = el('g', {
        class: `city-node ${c.id === activeCityId ? 'is-selected' : ''}`,
        transform: `translate(${x}, ${y})`,
        tabindex: '0',
        role: 'button',
        'aria-label': `${c.name}`,
        'data-city-id': c.id,
        'data-state-id': c.state
      });

      // Subtle pin ground shadow
      g.appendChild(el('ellipse', { cx: '0', cy: '4', rx: c.primary ? '5.5' : '4', ry: '2', fill: '#060D1E', opacity: '0.45' }));

      if (c.primary) {
        g.appendChild(el('circle', { r: '8.2', fill: 'none', stroke: '#FEF08A', 'stroke-width': '1.5', class: 'pin-ripple' }));
      }
      g.appendChild(
        el('circle', {
          r: c.primary ? '5.5' : '3.9',
          fill: c.primary ? '#FFFFFF' : '#FEF3C7',
          stroke: '#0A1324',
          'stroke-width': c.primary ? '2.2' : '1.6'
        })
      );
      if (c.primary) {
        g.appendChild(el('circle', { r: '2.1', fill: '#E85D1A' }));
      }

      const label = el('text', {
        x: c.dx,
        y: '4',
        'text-anchor': c.anchor,
        fill: '#FFFFFF',
        'font-family': 'Plus Jakarta Sans, sans-serif',
        'font-size': c.primary ? '11.5' : '10',
        'font-weight': c.primary ? '800' : '700',
        stroke: '#0A1324',
        'stroke-width': '3.2',
        'paint-order': 'stroke',
        class: c.primary ? '' : 'city-label-secondary'
      });
      label.textContent = c.name;
      g.appendChild(label);

      g.addEventListener('click', (e) => {
        e.stopPropagation();
        selectCity(c.id);
      });
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectCity(c.id);
        }
      });

      citiesLayer.appendChild(g);
    });
  }

  function bindPanInteractions() {
    const stage = document.getElementById('mapStageBox');
    const vp = document.getElementById('mapViewport');
    if (!stage || !vp) return;

    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.city-node')) return;
      isDragging = true;
      dragStartX = e.clientX - panX;
      dragStartY = e.clientY - panY;
      vp.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      panX = Math.max(-240, Math.min(240, e.clientX - dragStartX));
      panY = Math.max(-240, Math.min(240, e.clientY - dragStartY));
      applyViewportTransform();
    });

    window.addEventListener('pointerup', () => {
      if (!isDragging) return;
      isDragging = false;
      vp.classList.remove('is-dragging');
    });
  }

  function initMap() {
    buildMapSvg();
    bindPanInteractions();
    highlightCorridor('nh44');
    selectCity('thoothukudi');
    updateTiltLabel();
    applyViewportTransform();

    if (global.ND_I18N) {
      global.ND_I18N.onLanguageChange(() => {
        updateTiltLabel();
        selectCity(activeCityId);
      });
    }
  }

  global.ND_MAP = {
    init: initMap,
    CITIES,
    STATES,
    CORRIDORS,
    toggleTilt,
    adjustZoom,
    resetView,
    selectStateFilter,
    selectCity,
    highlightCorridor,
    jumpToCorridor
  };
})(window);
