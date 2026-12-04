/* ============================================================================
   NAMMADRIVERS — CINEMATIC 3D SOUTH INDIAN HIGHWAY WORLD (Three.js r128)
   Coordinate Convention (Right-Handed, Indian Left-Hand Traffic):
   - +Z : Hero truck forward travel direction
   - -Z : Behind hero truck (stationary road & scenery scroll in -Z at -heroSpeed)
   - +Y : Up
   - +X : Left carriageway (forward traffic: fast lane x=+2.35, slow lane x=+5.45)
   - -X : Right carriageway (oncoming traffic: fast lane x=-2.35, slow lane x=-5.45)
   ============================================================================ */

(function (global) {
  'use strict';

  const THEMES = {
    sunrise: {
      sky: 0x2A3B66,
      fog: 0xDE8452,
      fogDensity: 0.0072,
      sunColor: 0xFFB35C,
      sunIntensity: 1.35,
      hemiSky: 0xFDE68A,
      hemiGround: 0x3D2E24,
      hemiIntensity: 0.78,
      sunPos: [-36, 20, 125],
      lampsOn: true,
      headlights: 0.75
    },
    day: {
      sky: 0x5FB2E8,
      fog: 0x9CD4F2,
      fogDensity: 0.0058,
      sunColor: 0xFFFDF5,
      sunIntensity: 1.45,
      hemiSky: 0xBAE6FD,
      hemiGround: 0x3E5E3A,
      hemiIntensity: 0.88,
      sunPos: [32, 62, 95],
      lampsOn: false,
      headlights: 0.08
    },
    sunset: {
      sky: 0x1D284C,
      fog: 0xCB5E2B,
      fogDensity: 0.0076,
      sunColor: 0xFF8B33,
      sunIntensity: 1.42,
      hemiSky: 0xFDBA74,
      hemiGround: 0x2A1C19,
      hemiIntensity: 0.72,
      sunPos: [38, 17, 130],
      lampsOn: true,
      headlights: 0.92
    },
    night: {
      sky: 0x060D1E,
      fog: 0x0B162E,
      fogDensity: 0.0085,
      sunColor: 0x93C5FD,
      sunIntensity: 0.48,
      hemiSky: 0x1E3A5F,
      hemiGround: 0x080D18,
      hemiIntensity: 0.45,
      sunPos: [-28, 44, 110],
      lampsOn: true,
      headlights: 1.75
    }
  };

  // Hero truck sits at x = +2.35, z = 0, facing +Z
  const HERO_LANE_X = 2.35;
  const CAM_PRESETS = {
    aerial:    { pos: [-14.5, 11.8, -16.5], look: [HERO_LANE_X, 2.2, 11.0], drift: [0.9, 0.35, 0.6] },
    front:     { pos: [6.4, 2.25, 13.8],    look: [HERO_LANE_X, 2.05, -1.2], drift: [0.35, 0.12, 0.25] },
    side:      { pos: [14.8, 3.35, 3.2],    look: [HERO_LANE_X, 2.05, 1.2],  drift: [0.25, 0.14, 0.45] },
    rear:      { pos: [2.35, 4.65, -14.2],  look: [HERO_LANE_X, 2.15, 16.0], drift: [0.45, 0.15, 0.2] },
    eagle:     { pos: [0.4, 29.0, -7.5],    look: [0.4, 0.0, 9.5],           drift: [0.6, 0.2, 0.4] },
    landscape: { pos: [-22.5, 8.8, -14.5],  look: [3.2, 2.5, 18.0],          drift: [1.1, 0.3, 0.5] }
  };

  const AUTO_CYCLE = ['aerial', 'front', 'side', 'rear', 'landscape', 'eagle'];
  const WORLD_SPAN = 260;
  const HALF_SPAN = WORLD_SPAN / 2;

  let renderer = null;
  let scene = null;
  let camera = null;
  let animId = null;
  let isVisible = true;
  let isTabHidden = false;
  let isInitialized = false;

  let currentPreset = 'auto';
  let currentEnv = 'sunset';
  let autoIndex = 0;
  let autoTimer = 0;

  let camPosCurrent = null;
  let camLookCurrent = null;
  let manualYaw = 0;
  let manualPitch = 0;
  let manualZoom = 1;
  let isDragging = false;
  let lastPtrX = 0;
  let lastPtrY = 0;

  let sunLight = null;
  let hemiLight = null;
  let sunMesh = null;
  let sunHalo = null;
  let roadTexture = null;
  let heroVehicle = null;
  let heroBaseSpeed = 18.5;

  const laneDashes = [];
  const medianStuds = [];
  const scrollingProps = [];
  const vehicles = [];
  const birds = [];
  const clouds = [];
  const nightGlows = [];
  const headlightBeams = [];
  const palmCrowns = [];
  const indicatorMats = [];
  const beaconLights = [];
  const cleanupFns = [];

  function showFallback() {
    const fb = document.getElementById('webglFallback');
    const canvas = document.getElementById('highway-canvas');
    if (fb) fb.hidden = false;
    if (canvas) canvas.style.display = 'none';
  }

  /* --------------------------------------------------------------------------
     PROCEDURAL CANVAS TEXTURES (Asphalt, Livery, Signs, Plates)
     -------------------------------------------------------------------------- */
  function createAsphaltTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#232A35';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle darker tyre-wear tracks along the 4 lanes
    ctx.fillStyle = 'rgba(10, 14, 22, 0.26)';
    [72, 118, 174, 220, 292, 338, 394, 440].forEach((x) => {
      ctx.fillRect(x, 0, 22, 512);
    });

    // Fine asphalt mineral grain
    for (let i = 0; i < 4200; i++) {
      const gx = (i * 73) % 512;
      const gy = (i * 197 + Math.floor(i / 512) * 31) % 512;
      const shade = i % 3 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.08)';
      ctx.fillStyle = shade;
      ctx.fillRect(gx, gy, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 22);
    tex.needsUpdate = true;
    return tex;
  }

  function createTruckLiveryTexture(mirrorSide) {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d');

    // Deep indigo metallic base
    const grad = ctx.createLinearGradient(0, 0, 1024, 512);
    grad.addColorStop(0, '#0B1830');
    grad.addColorStop(0.55, '#12264A');
    grad.addColorStop(1, '#091428');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle vertical cargo panel seams
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 4;
    for (let x = 64; x < 1024; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 60);
      ctx.lineTo(x, 452);
      ctx.stroke();
    }

    // Dynamic diagonal saffron & gold motion ribbon
    ctx.fillStyle = '#E85D1A';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1024, 0);
    ctx.lineTo(1024, 62);
    ctx.lineTo(0, 62);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#F2B705';
    ctx.fillRect(0, 62, 1024, 16);
    ctx.fillRect(0, 424, 1024, 16);

    ctx.fillStyle = '#137A4D';
    ctx.fillRect(0, 440, 1024, 72);

    // Reflective safety chevrons along bottom rail
    ctx.fillStyle = '#FEF08A';
    for (let x = 24; x < 1000; x += 96) {
      ctx.fillRect(x, 468, 48, 12);
    }

    // Stylized speed swooshes
    ctx.fillStyle = 'rgba(242, 183, 5, 0.16)';
    ctx.beginPath();
    ctx.moveTo(60, 390);
    ctx.lineTo(280, 110);
    ctx.lineTo(350, 110);
    ctx.lineTo(130, 390);
    ctx.closePath();
    ctx.fill();

    // Brand typography
    ctx.save();
    if (mirrorSide) {
      // BoxGeometry right/left faces map U differently; keep text readable forward
      ctx.translate(1024, 0);
      ctx.scale(-1, 1);
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 84px Outfit, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NAMMA DRIVERS', 512, 224);

    ctx.fillStyle = '#FDE68A';
    ctx.font = '700 32px Plus Jakarta Sans, Arial, sans-serif';
    ctx.fillText('TAMIL NADU  •  SOUTH INDIA TRANSPORT NETWORK', 512, 312);

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '600 22px Plus Jakarta Sans, Arial, sans-serif';
    ctx.fillText('DRIVERS  •  OWNERS  •  HIGHWAY MECHANICS', 512, 366);
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createRearDoorTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#0D1C38';
    ctx.fillRect(0, 0, 512, 512);

    // Traditional South Indian orange/gold border frame
    ctx.strokeStyle = '#F2B705';
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, 476, 476);

    ctx.fillStyle = '#E85D1A';
    ctx.fillRect(25, 25, 462, 68);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 34px Outfit, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NAMMADRIVERS', 256, 60);

    // Center door seam & locking rods
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(252, 96, 8, 390);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(198, 110, 10, 360);
    ctx.fillRect(304, 110, 10, 360);

    // Horn OK / Safe distance commercial truck badge
    ctx.fillStyle = '#FDE68A';
    ctx.font = '800 30px Outfit, Arial, sans-serif';
    ctx.fillText('SOUND HORN', 256, 215);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px Plus Jakarta Sans, Arial, sans-serif';
    ctx.fillText('KEEP SAFE DISTANCE', 256, 260);
    ctx.fillStyle = '#F2B705';
    ctx.font = '800 26px Outfit, Arial, sans-serif';
    ctx.fillText('ALL INDIA PERMIT', 256, 330);

    // Reflective red/white hazard strip along bottom
    for (let x = 26; x < 486; x += 46) {
      ctx.fillStyle = (x / 46) % 2 === 0 ? '#EF4444' : '#F8FAFC';
      ctx.fillRect(x, 434, 46, 28);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createPlateTexture(text) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 58);
    ctx.fillStyle = '#111827';
    ctx.font = '900 30px Outfit, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 34);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createSignTexture(line1, line2, bgHex, accentHex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px Outfit, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(line1, 256, 54);
    ctx.fillStyle = accentHex;
    ctx.font = '700 21px Plus Jakarta Sans, Arial, sans-serif';
    ctx.fillText(line2, 256, 94);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createCorrugatedTexture(baseHex, darkHex) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 128);
    for (let x = 0; x < 256; x += 16) {
      ctx.fillStyle = darkHex;
      ctx.fillRect(x, 0, 6, 128);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(x + 6, 0, 3, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    tex.needsUpdate = true;
    return tex;
  }

  /* --------------------------------------------------------------------------
     DETAILED MULTI-PART WHEEL ASSEMBLY (Visible Rotating Rims & Lug Bolts)
     -------------------------------------------------------------------------- */
  const sharedMats = {
    tyre: null,
    sidewall: null,
    rimSilver: null,
    rimDark: null,
    hubOrange: null,
    chrome: null,
    darkChassis: null,
    glassDark: null,
    headlight: null,
    taillight: null
  };

  function initSharedMaterials() {
    sharedMats.tyre = new THREE.MeshStandardMaterial({ color: 0x151921, roughness: 0.88, metalness: 0.06 });
    sharedMats.sidewall = new THREE.MeshStandardMaterial({ color: 0x1F2631, roughness: 0.78 });
    sharedMats.rimSilver = new THREE.MeshStandardMaterial({ color: 0xD8E0EA, metalness: 0.68, roughness: 0.32 });
    sharedMats.rimDark = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.45 });
    sharedMats.hubOrange = new THREE.MeshStandardMaterial({ color: 0xE85D1A, metalness: 0.3, roughness: 0.4 });
    sharedMats.chrome = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.82, roughness: 0.22 });
    sharedMats.darkChassis = new THREE.MeshStandardMaterial({ color: 0x18202C, roughness: 0.78, metalness: 0.25 });
    sharedMats.glassDark = new THREE.MeshStandardMaterial({ color: 0x1E3A5F, roughness: 0.12, metalness: 0.65 });
    sharedMats.headlight = new THREE.MeshBasicMaterial({ color: 0xFEF9C3 });
    sharedMats.taillight = new THREE.MeshBasicMaterial({ color: 0xEF4444 });
  }

  function createDetailedWheel(radius, width, dualRear, hubAccent) {
    const wheelGroup = new THREE.Group();

    const tyreGeo = new THREE.CylinderGeometry(radius, radius, width, 20);
    tyreGeo.rotateZ(Math.PI / 2);
    const tyre = new THREE.Mesh(tyreGeo, sharedMats.tyre);
    wheelGroup.add(tyre);

    // Sidewall ring
    const sideGeo = new THREE.CylinderGeometry(radius * 0.84, radius * 0.84, width + 0.02, 18);
    sideGeo.rotateZ(Math.PI / 2);
    wheelGroup.add(new THREE.Mesh(sideGeo, sharedMats.sidewall));

    // Recessed steel/alloy rim
    const rimGeo = new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.04, 16);
    rimGeo.rotateZ(Math.PI / 2);
    wheelGroup.add(new THREE.Mesh(rimGeo, sharedMats.rimSilver));

    // Central axle hub cap
    const hubGeo = new THREE.CylinderGeometry(radius * 0.22, radius * 0.24, width + 0.09, 12);
    hubGeo.rotateZ(Math.PI / 2);
    wheelGroup.add(new THREE.Mesh(hubGeo, hubAccent ? sharedMats.hubOrange : sharedMats.rimDark));

    // 6 visible lug bolts / spokes so forward rolling motion is unmistakable!
    const lugGeo = new THREE.BoxGeometry(width + 0.07, radius * 0.11, radius * 0.11);
    const boltRadius = radius * 0.38;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const lug = new THREE.Mesh(lugGeo, sharedMats.rimDark);
      lug.position.set(0, Math.sin(a) * boltRadius, Math.cos(a) * boltRadius);
      wheelGroup.add(lug);
    }

    // Dual-tyre inner companion for heavy truck rear axles
    if (dualRear) {
      const innerTyre = new THREE.Mesh(tyreGeo, sharedMats.tyre);
      innerTyre.position.x = 0; // offset handled by caller sign
      wheelGroup.userData.dual = innerTyre;
    }

    return wheelGroup;
  }

  function addAxle(parent, wheelList, zPos, halfWidth, radius, width, dualRear, hubAccent) {
    [-1, 1].forEach((side) => {
      const w = createDetailedWheel(radius, width, false, hubAccent);
      w.position.set(side * halfWidth, radius, zPos);
      parent.add(w);
      wheelList.push(w);

      if (dualRear) {
        const inner = createDetailedWheel(radius, width * 0.85, false, false);
        inner.position.set(side * (halfWidth - width * 0.96), radius, zPos);
        parent.add(inner);
        wheelList.push(inner);
      }
    });
  }

  function createExtrudedProfile(points, depth, bevelSize) {
    const shape = new THREE.Shape();
    shape.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
      shape.lineTo(points[i][0], points[i][1]);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevelSize > 0,
      bevelSegments: 2,
      steps: 1,
      bevelSize,
      bevelThickness: bevelSize
    });
    // Center along extrusion axis (Z before rotation) -> rotateY(-PI/2) so shape X maps to +Z!
    geo.translate(0, 0, -depth / 2);
    geo.rotateY(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }

  /* --------------------------------------------------------------------------
     1. HERO NAMMADRIVERS SOUTH INDIAN GOODS TRUCK (High-Detail Commercial Model)
     -------------------------------------------------------------------------- */
  function buildNammaHeroTruck(castShadow) {
    const root = new THREE.Group();
    const chassis = new THREE.Group(); // Suspended body & cabin
    root.add(chassis);
    const wheels = [];

    // Twin steel chassis frame rails
    [-0.58, 0.58].forEach((x) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 8.7), sharedMats.darkChassis);
      rail.position.set(x, 0.82, -0.15);
      rail.castShadow = castShadow;
      chassis.add(rail);
    });

    // Cylindrical diesel fuel tank (left side) + air tanks & battery box (right side)
    const tankGeo = new THREE.CylinderGeometry(0.32, 0.32, 1.55, 14);
    tankGeo.rotateX(Math.PI / 2);
    const fuelTank = new THREE.Mesh(tankGeo, new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.42 }));
    fuelTank.position.set(1.02, 0.82, 0.95);
    chassis.add(fuelTank);

    const battBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.95), sharedMats.darkChassis);
    battBox.position.set(-1.02, 0.82, 0.95);
    chassis.add(battBox);

    // Side underrun protection bars
    [-1.18, 1.18].forEach((x) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 2.3), sharedMats.chrome);
      bar.position.set(x, 0.62, 0.72);
      chassis.add(bar);
    });

    // Cargo Body with NammaDrivers Livery + Structural Ribs + Rear Doors
    const sideTexL = createTruckLiveryTexture(false);
    const sideTexR = createTruckLiveryTexture(true);
    const rearTex = createRearDoorTexture();
    const indigoMat = new THREE.MeshStandardMaterial({ color: 0x0C1A34, roughness: 0.48, metalness: 0.15 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.65 });
    const sideMatL = new THREE.MeshStandardMaterial({ map: sideTexL, roughness: 0.4, metalness: 0.1 });
    const sideMatR = new THREE.MeshStandardMaterial({ map: sideTexR, roughness: 0.4, metalness: 0.1 });
    const rearMat = new THREE.MeshStandardMaterial({ map: rearTex, roughness: 0.45 });

    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(2.48, 2.68, 5.85),
      [sideMatL, sideMatR, roofMat, indigoMat, indigoMat, rearMat]
    );
    cargo.position.set(0, 2.38, -1.35);
    cargo.castShadow = castShadow;
    cargo.receiveShadow = true;
    chassis.add(cargo);

    // External metallic corner trims & top roof rails on cargo box
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xF2B705, metalness: 0.45, roughness: 0.35 });
    [-1.25, 1.25].forEach((x) => {
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 5.9), trimMat);
      topRail.position.set(x, 3.74, -1.35);
      chassis.add(topRail);
    });

    // Sculpted South Indian Commercial Cabin (Bevelled ExtrudeGeometry, facing +Z)
    // Profile in (Z, Y) plane: back at z=1.72, nose sloping forward to z=4.15
    const cabProfile = [
      [1.72, 0.96],
      [4.12, 0.96],
      [4.18, 1.72],
      [3.92, 2.28],
      [3.62, 3.12],
      [3.42, 3.30],
      [1.72, 3.30]
    ];
    const cabMat = new THREE.MeshStandardMaterial({ color: 0xE85D1A, roughness: 0.34, metalness: 0.18 });
    const cabMesh = new THREE.Mesh(createExtrudedProfile(cabProfile, 2.16, 0.08), cabMat);
    cabMesh.castShadow = castShadow;
    cabMesh.receiveShadow = true;
    chassis.add(cabMesh);

    // Aerodynamic roof fairing / decorated South Indian golden cab crown
    const fairingProfile = [
      [1.75, 3.32],
      [3.38, 3.32],
      [2.85, 3.76],
      [1.75, 3.76]
    ];
    const crownMat = new THREE.MeshStandardMaterial({ color: 0xF2B705, roughness: 0.3, metalness: 0.32 });
    const fairing = new THREE.Mesh(createExtrudedProfile(fairingProfile, 2.08, 0.06), crownMat);
    fairing.castShadow = castShadow;
    chassis.add(fairing);

    // Sun visor above windshield + 3 amber roof marker lights
    const visor = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.14, 0.34), indigoMat);
    visor.position.set(0, 3.16, 3.72);
    visor.rotation.x = 0.24;
    chassis.add(visor);

    const markerMat = new THREE.MeshBasicMaterial({ color: 0xFBBF24 });
    [-0.65, 0, 0.65].forEach((x) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.08), markerMat);
      m.position.set(x, 3.36, 3.55);
      chassis.add(m);
    });

    // Twin chrome air horns on cab roof
    [-0.86, 0.86].forEach((x) => {
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.025, 0.55, 10), sharedMats.chrome);
      horn.rotation.x = Math.PI / 2;
      horn.position.set(x, 3.42, 3.15);
      chassis.add(horn);
    });

    // Sloped Panoramic Windshield + Twin Windscreen Wipers
    const ws = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.88, 0.07), sharedMats.glassDark);
    ws.position.set(0, 2.66, 3.83);
    ws.rotation.x = -0.34;
    chassis.add(ws);

    const wiperMat = sharedMats.darkChassis;
    [-0.48, 0.42].forEach((x) => {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.035, 0.04), wiperMat);
      blade.position.set(x, 2.34, 3.96);
      blade.rotation.z = 0.22;
      chassis.add(blade);
    });

    // Side Cab Windows, Door Handles, Side Steps & Heavy-Duty Mirrors
    [-1, 1].forEach((side) => {
      const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 1.15), sharedMats.glassDark);
      sideWin.position.set(side * 1.16, 2.62, 2.86);
      chassis.add(sideWin);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.22), sharedMats.chrome);
      handle.position.set(side * 1.18, 1.92, 2.36);
      chassis.add(handle);

      // Two recessed entry steps
      [0.72, 1.02].forEach((sy) => {
        const step = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.55), sharedMats.chrome);
        step.position.set(side * 1.14, sy, 2.75);
        chassis.add(step);
      });

      // Side mirror arm & housing
      const armTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.04), sharedMats.darkChassis);
      armTop.position.set(side * 1.28, 2.95, 3.55);
      chassis.add(armTop);
      const armBot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.04), sharedMats.darkChassis);
      armBot.position.set(side * 1.28, 2.36, 3.55);
      chassis.add(armBot);
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.56, 0.22), sharedMats.darkChassis);
      mirror.position.set(side * 1.42, 2.66, 3.55);
      chassis.add(mirror);

      // Front & rear wheel-arch mudguards
      const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 1.38), sharedMats.darkChassis);
      frontFender.position.set(side * 1.16, 1.28, 2.82);
      chassis.add(frontFender);

      const rearFender = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 2.95), sharedMats.darkChassis);
      rearFender.position.set(side * 1.12, 1.26, -2.35);
      chassis.add(rearFender);
    });

    // Sculpted Front Grille with Chrome Horizontal Slats
    const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.78, 0.12), sharedMats.darkChassis);
    grilleBg.position.set(0, 1.66, 4.18);
    chassis.add(grilleBg);

    for (let i = 0; i < 4; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.055, 0.15), sharedMats.chrome);
      slat.position.set(0, 1.38 + i * 0.18, 4.19);
      chassis.add(slat);
    }

    // Center Chrome Emblem
    const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.17), crownMat);
    emblem.position.set(0, 1.72, 4.2);
    chassis.add(emblem);

    // Heavy Front Bumper + Registration Plate + Headlights + Turn Indicators + Light Cones
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.36, 0.32), sharedMats.chrome);
    frontBumper.position.set(0, 0.92, 4.24);
    frontBumper.castShadow = castShadow;
    chassis.add(frontBumper);

    const plateTex = createPlateTexture('TN 01 ND 2025');
    const plateMat = new THREE.MeshBasicMaterial({ map: plateTex });
    const frontPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.17), plateMat);
    frontPlate.position.set(0, 0.92, 4.41);
    chassis.add(frontPlate);

    const rearPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.17), plateMat);
    rearPlate.rotation.y = Math.PI;
    rearPlate.position.set(0, 0.78, -4.43);
    chassis.add(rearPlate);

    const indMat = new THREE.MeshBasicMaterial({ color: 0xF59E0B });
    indicatorMats.push(indMat);

    [-0.86, 0.86].forEach((x) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.12), sharedMats.headlight);
      hl.position.set(x, 1.32, 4.2);
      chassis.add(hl);

      const ind = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.12), indMat);
      ind.position.set(x + (x > 0 ? 0.26 : -0.26), 1.32, 4.18);
      chassis.add(ind);

      // Forward-pointing volumetric headlight beam cone (+Z)
      const coneMat = new THREE.MeshBasicMaterial({
        color: 0xFEF08A,
        transparent: true,
        opacity: 0.14,
        depthWrite: false
      });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.55, 9.0, 12, 1, true), coneMat);
      cone.rotation.x = -Math.PI / 2;
      cone.position.set(x, 1.12, 8.7);
      chassis.add(cone);
      headlightBeams.push(coneMat);
    });

    // Rear Bumper & Tail Lamp Clusters (at -Z)
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.28, 0.22), sharedMats.chrome);
    rearBumper.position.set(0, 0.78, -4.31);
    chassis.add(rearBumper);

    [-0.92, 0.92].forEach((x) => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.1), sharedMats.taillight);
      tl.position.set(x, 0.96, -4.32);
      chassis.add(tl);

      const rtlInd = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.1), indMat);
      rtlInd.position.set(x + (x > 0 ? 0.25 : -0.25), 0.96, -4.32);
      chassis.add(rtlInd);
    });

    // 3 Axles (Front steer + Dual tandem rear axles) mounted directly to root (road level)
    const wheelR = 0.56;
    addAxle(root, wheels, 2.82, 1.14, wheelR, 0.34, false, true);
    addAxle(root, wheels, -1.65, 1.18, wheelR, 0.32, true, true);
    addAxle(root, wheels, -3.05, 1.18, wheelR, 0.32, true, true);

    return {
      id: 'hero',
      obj: root,
      chassis,
      wheels,
      wheelRadius: wheelR,
      dir: 1,
      laneX: HERO_LANE_X,
      baseSpeed: heroBaseSpeed,
      speed: heroBaseSpeed,
      length: 9.2,
      span: WORLD_SPAN,
      suspensionPhase: 0
    };
  }

  /* --------------------------------------------------------------------------
     2. STATE TRANSPORT BUS (TNSTC / SETC-Inspired Bevelled Coach)
     -------------------------------------------------------------------------- */
  function buildStateBus(castShadow) {
    const root = new THREE.Group();
    const chassis = new THREE.Group();
    root.add(chassis);
    const wheels = [];

    // Bevelled coach silhouette (facing +Z)
    const profile = [
      [-4.6, 0.72],
      [4.55, 0.72],
      [4.75, 1.35],
      [4.62, 2.55],
      [4.28, 3.25],
      [-4.45, 3.25],
      [-4.6, 2.95]
    ];
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0B7FAB, roughness: 0.38, metalness: 0.12 });
    const body = new THREE.Mesh(createExtrudedProfile(profile, 2.28, 0.08), bodyMat);
    body.castShadow = castShadow;
    chassis.add(body);

    // Cream horizontal livery band
    const creamBand = new THREE.Mesh(
      new THREE.BoxGeometry(2.46, 0.56, 9.05),
      new THREE.MeshStandardMaterial({ color: 0xFAF6EE, roughness: 0.45 })
    );
    creamBand.position.set(0, 1.48, 0);
    chassis.add(creamBand);

    // Continuous side & front windows with warm cabin glow
    const winMat = new THREE.MeshStandardMaterial({
      color: 0x1E3A5F,
      emissive: 0xFDE68A,
      emissiveIntensity: 0.32,
      roughness: 0.16,
      metalness: 0.4
    });
    nightGlows.push(winMat);
    const sideWins = new THREE.Mesh(new THREE.BoxGeometry(2.47, 0.86, 7.6), winMat);
    sideWins.position.set(0, 2.42, -0.1);
    chassis.add(sideWins);

    const frontWin = new THREE.Mesh(new THREE.BoxGeometry(2.14, 1.02, 0.1), sharedMats.glassDark);
    frontWin.position.set(0, 2.48, 4.63);
    frontWin.rotation.x = -0.16;
    chassis.add(frontWin);

    // LED Destination Board
    const destMat = new THREE.MeshBasicMaterial({ color: 0xFBBF24 });
    const dest = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.22, 0.08), destMat);
    dest.position.set(0, 3.06, 4.46);
    chassis.add(dest);

    // Roof AC Unit
    const acPod = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.26, 2.4),
      new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.5 })
    );
    acPod.position.set(0, 3.44, 0.2);
    chassis.add(acPod);

    // Front & rear bumpers, grille, headlights, taillights
    const fBump = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.28, 0.24), sharedMats.darkChassis);
    fBump.position.set(0, 0.78, 4.78);
    chassis.add(fBump);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.4, 0.1), sharedMats.darkChassis);
    grille.position.set(0, 1.25, 4.76);
    chassis.add(grille);

    [-0.92, 0.92].forEach((x) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.1), sharedMats.headlight);
      hl.position.set(x, 1.22, 4.76);
      chassis.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.1), sharedMats.taillight);
      tl.position.set(x, 1.28, -4.64);
      chassis.add(tl);
    });

    const wheelR = 0.52;
    addAxle(root, wheels, 2.75, 1.12, wheelR, 0.32, false, false);
    addAxle(root, wheels, -2.55, 1.12, wheelR, 0.32, true, false);

    return { obj: root, chassis, wheels, wheelRadius: wheelR, length: 9.8 };
  }

  /* --------------------------------------------------------------------------
     3. CONTAINER SEMI-TRAILER TRUCK (Corrugated Container + Tractor Cab)
     -------------------------------------------------------------------------- */
  function buildContainerTruck(castShadow) {
    const root = new THREE.Group();
    const chassis = new THREE.Group();
    root.add(chassis);
    const wheels = [];

    // Flatbed trailer chassis
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.28, 10.2), sharedMats.darkChassis);
    bed.position.set(0, 0.92, -0.45);
    chassis.add(bed);

    // Corrugated steel container
    const contMat = new THREE.MeshStandardMaterial({
      map: createCorrugatedTexture('#0369A1', '#075985'),
      roughness: 0.52,
      metalness: 0.25
    });
    const container = new THREE.Mesh(new THREE.BoxGeometry(2.42, 2.55, 7.2), contMat);
    container.position.set(0, 2.32, -1.65);
    container.castShadow = castShadow;
    chassis.add(container);

    // Bevelled tractor cab (facing +Z)
    const cabProfile = [
      [2.25, 0.95],
      [4.35, 0.95],
      [4.42, 1.85],
      [4.05, 3.05],
      [2.25, 3.05]
    ];
    const cab = new THREE.Mesh(
      createExtrudedProfile(cabProfile, 2.12, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xD97706, roughness: 0.38, metalness: 0.18 })
    );
    cab.castShadow = castShadow;
    chassis.add(cab);

    const ws = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.82, 0.08), sharedMats.glassDark);
    ws.position.set(0, 2.48, 4.24);
    ws.rotation.x = -0.25;
    chassis.add(ws);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.65, 0.1), sharedMats.darkChassis);
    grille.position.set(0, 1.52, 4.44);
    chassis.add(grille);

    const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.3, 0.24), sharedMats.chrome);
    bumper.position.set(0, 0.88, 4.48);
    chassis.add(bumper);

    [-0.86, 0.86].forEach((x) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.1), sharedMats.headlight);
      hl.position.set(x, 1.24, 4.45);
      chassis.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.1), sharedMats.taillight);
      tl.position.set(x, 0.96, -5.56);
      chassis.add(tl);
    });

    const wheelR = 0.54;
    addAxle(root, wheels, 3.35, 1.1, wheelR, 0.32, false, false);
    addAxle(root, wheels, 1.05, 1.12, wheelR, 0.3, true, false);
    addAxle(root, wheels, -3.2, 1.12, wheelR, 0.3, true, false);
    addAxle(root, wheels, -4.45, 1.12, wheelR, 0.3, true, false);

    return { obj: root, chassis, wheels, wheelRadius: wheelR, length: 10.6 };
  }

  /* --------------------------------------------------------------------------
     4. SOUTH INDIAN MINI TRUCK (Light Commercial Pickup / Cargo Deck)
     -------------------------------------------------------------------------- */
  function buildMiniTruck(castShadow) {
    const root = new THREE.Group();
    const chassis = new THREE.Group();
    root.add(chassis);
    const wheels = [];

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.22, 4.7), sharedMats.darkChassis);
    frame.position.set(0, 0.62, 0);
    chassis.add(frame);

    // Compact forward-control cab
    const cabProfile = [
      [0.65, 0.68],
      [2.28, 0.68],
      [2.32, 1.28],
      [1.92, 2.08],
      [0.65, 2.08]
    ];
    const cab = new THREE.Mesh(
      createExtrudedProfile(cabProfile, 1.58, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xF1F5F9, roughness: 0.38, metalness: 0.12 })
    );
    cab.castShadow = castShadow;
    chassis.add(cab);

    const ws = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.64, 0.07), sharedMats.glassDark);
    ws.position.set(0, 1.68, 2.13);
    ws.rotation.x = -0.38;
    chassis.add(ws);

    // Open steel cargo bed with tarpaulin-covered load
    const bedMat = new THREE.MeshStandardMaterial({ color: 0x1E40AF, roughness: 0.55 });
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.72, 2.9), bedMat);
    bed.position.set(0, 1.08, -0.92);
    bed.castShadow = castShadow;
    chassis.add(bed);

    const tarp = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 0.62, 2.65),
      new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.85 })
    );
    tarp.position.set(0, 1.64, -0.92);
    chassis.add(tarp);

    [-0.62, 0.62].forEach((x) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.08), sharedMats.headlight);
      hl.position.set(x, 0.98, 2.34);
      chassis.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), sharedMats.taillight);
      tl.position.set(x, 0.88, -2.38);
      chassis.add(tl);
    });

    const wheelR = 0.38;
    addAxle(root, wheels, 1.52, 0.84, wheelR, 0.24, false, false);
    addAxle(root, wheels, -1.25, 0.84, wheelR, 0.24, false, false);

    return { obj: root, chassis, wheels, wheelRadius: wheelR, length: 5.1 };
  }

  /* --------------------------------------------------------------------------
     5. EMERGENCY MECHANIC SERVICE VAN (Bevelled Van + Flashing Lightbar)
     -------------------------------------------------------------------------- */
  function buildMechanicVan(castShadow) {
    const root = new THREE.Group();
    const chassis = new THREE.Group();
    root.add(chassis);
    const wheels = [];

    const profile = [
      [-2.35, 0.58],
      [2.25, 0.58],
      [2.42, 1.12],
      [1.82, 2.02],
      [-2.25, 2.02],
      [-2.35, 1.78]
    ];
    const body = new THREE.Mesh(
      createExtrudedProfile(profile, 1.78, 0.07),
      new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.36, metalness: 0.1 })
    );
    body.castShadow = castShadow;
    chassis.add(body);

    // Emerald & saffron service livery stripe
    const greenBand = new THREE.Mesh(
      new THREE.BoxGeometry(1.94, 0.44, 4.42),
      new THREE.MeshStandardMaterial({ color: 0x137A4D, roughness: 0.42 })
    );
    greenBand.position.set(0, 1.04, -0.05);
    chassis.add(greenBand);

    const ws = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.72, 0.08), sharedMats.glassDark);
    ws.position.set(0, 1.62, 2.13);
    ws.rotation.x = -0.52;
    chassis.add(ws);

    // Roof utility rack + Dual amber/white beacon lightbar
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 2.1), sharedMats.darkChassis);
    rack.position.set(0, 2.14, -0.55);
    chassis.add(rack);

    const bLeftMat = new THREE.MeshBasicMaterial({ color: 0xF59E0B });
    const bRightMat = new THREE.MeshBasicMaterial({ color: 0xFEF08A });
    beaconLights.push(bLeftMat, bRightMat);

    const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.08, 0.28), sharedMats.darkChassis);
    barBase.position.set(0, 2.12, 0.95);
    chassis.add(barBase);
    const bL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.24), bLeftMat);
    bL.position.set(-0.28, 2.24, 0.95);
    chassis.add(bL);
    const bR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.24), bRightMat);
    bR.position.set(0.28, 2.24, 0.95);
    chassis.add(bR);

    [-0.72, 0.72].forEach((x) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.08), sharedMats.headlight);
      hl.position.set(x, 0.92, 2.44);
      chassis.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.08), sharedMats.taillight);
      tl.position.set(x, 1.02, -2.38);
      chassis.add(tl);
    });

    const wheelR = 0.42;
    addAxle(root, wheels, 1.38, 0.88, wheelR, 0.26, false, false);
    addAxle(root, wheels, -1.35, 0.88, wheelR, 0.26, false, false);

    return { obj: root, chassis, wheels, wheelRadius: wheelR, length: 5.2 };
  }

  /* --------------------------------------------------------------------------
     6. SCULPTED SEDAN CAR (Aerodynamic 3-Box Profile)
     -------------------------------------------------------------------------- */
  function buildCar(colorHex, castShadow) {
    const root = new THREE.Group();
    const chassis = new THREE.Group();
    root.add(chassis);
    const wheels = [];

    const profile = [
      [-2.05, 0.42],
      [2.05, 0.42],
      [2.12, 0.78],
      [1.18, 0.96],
      [0.62, 1.44],
      [-0.86, 1.44],
      [-1.48, 0.98],
      [-2.08, 0.92]
    ];
    const body = new THREE.Mesh(
      createExtrudedProfile(profile, 1.62, 0.07),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.28, metalness: 0.35 })
    );
    body.castShadow = castShadow;
    chassis.add(body);

    // Side & front/rear windows
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.42, 1.72), sharedMats.glassDark);
    sideGlass.position.set(0, 1.18, -0.14);
    chassis.add(sideGlass);

    const fGlass = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.56, 0.07), sharedMats.glassDark);
    fGlass.position.set(0, 1.18, 0.92);
    fGlass.rotation.x = -0.82;
    chassis.add(fGlass);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.08), sharedMats.darkChassis);
    grille.position.set(0, 0.65, 2.13);
    chassis.add(grille);

    [-0.64, 0.64].forEach((x) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), sharedMats.headlight);
      hl.position.set(x, 0.72, 2.13);
      chassis.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), sharedMats.taillight);
      tl.position.set(x, 0.78, -2.1);
      chassis.add(tl);
    });

    const wheelR = 0.35;
    addAxle(root, wheels, 1.28, 0.82, wheelR, 0.22, false, false);
    addAxle(root, wheels, -1.24, 0.82, wheelR, 0.22, false, false);

    return { obj: root, chassis, wheels, wheelRadius: wheelR, length: 4.5 };
  }

  /* --------------------------------------------------------------------------
     7. SOUTH INDIAN AUTO-RICKSHAW (Authentic 3-Wheeler Silhouette)
     -------------------------------------------------------------------------- */
  function buildAutoRickshaw(castShadow) {
    const root = new THREE.Group();
    const chassis = new THREE.Group();
    root.add(chassis);
    const wheels = [];

    // Lower yellow/black body shell
    const lowerProfile = [
      [-1.18, 0.34],
      [1.12, 0.34],
      [1.22, 0.86],
      [0.78, 1.05],
      [-1.18, 1.05]
    ];
    const lower = new THREE.Mesh(
      createExtrudedProfile(lowerProfile, 1.18, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.42, metalness: 0.1 })
    );
    lower.castShadow = castShadow;
    chassis.add(lower);

    // Curved black canvas canopy top
    const topProfile = [
      [-1.15, 1.04],
      [0.76, 1.04],
      [0.52, 1.78],
      [-0.96, 1.78]
    ];
    const canopy = new THREE.Mesh(
      createExtrudedProfile(topProfile, 1.14, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x18181B, roughness: 0.72 })
    );
    chassis.add(canopy);

    // Front windshield + single central round headlamp + mudguard
    const ws = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.56, 0.06), sharedMats.glassDark);
    ws.position.set(0, 1.38, 0.72);
    ws.rotation.x = -0.28;
    chassis.add(ws);

    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), sharedMats.headlight);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(0, 0.78, 1.24);
    chassis.add(hl);

    [-0.45, 0.45].forEach((x) => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.08), sharedMats.taillight);
      tl.position.set(x, 0.68, -1.2);
      chassis.add(tl);
    });

    // Authentic 3 wheels: 1 front center wheel + 2 rear wheels
    const wheelR = 0.28;
    const frontWheel = createDetailedWheel(wheelR, 0.18, false, false);
    frontWheel.position.set(0, wheelR, 0.92);
    root.add(frontWheel);
    wheels.push(frontWheel);
    addAxle(root, wheels, -0.74, 0.6, wheelR, 0.18, false, false);

    return { obj: root, chassis, wheels, wheelRadius: wheelR, length: 2.8 };
  }

  /* --------------------------------------------------------------------------
     UPGRADED SOUTH INDIAN ENVIRONMENT PROPS
     -------------------------------------------------------------------------- */
  function buildCoconutPalm(scale, leanSign) {
    const g = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6F4A2B, roughness: 0.92 });

    // Curved 3-segment coconut palm trunk
    const lean = leanSign * (0.14 + Math.random() * 0.12);
    let curX = 0;
    let curY = 0;
    const segHeights = [2.4, 2.3, 2.2];
    const segRadii = [[0.28, 0.22], [0.22, 0.17], [0.17, 0.13]];
    for (let i = 0; i < 3; i++) {
      const h = segHeights[i];
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(segRadii[i][1], segRadii[i][0], h, 7), trunkMat);
      const tilt = lean * (i + 1) * 0.55;
      seg.position.set(curX - Math.sin(tilt) * h * 0.5, curY + Math.cos(tilt) * h * 0.5, 0);
      seg.rotation.z = tilt;
      g.add(seg);
      curX -= Math.sin(tilt) * h;
      curY += Math.cos(tilt) * h;
    }

    // Arching 8-frond crown + coconuts
    const crown = new THREE.Group();
    crown.position.set(curX, curY, 0);

    const nutMat = new THREE.MeshStandardMaterial({ color: 0x3F6212, roughness: 0.7 });
    for (let c = 0; c < 3; c++) {
      const a = (c / 3) * Math.PI * 2;
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), nutMat);
      nut.position.set(Math.cos(a) * 0.22, -0.22, Math.sin(a) * 0.22);
      crown.add(nut);
    }

    const frondMat = new THREE.MeshStandardMaterial({ color: 0x16803C, roughness: 0.78, side: THREE.DoubleSide });
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + (i % 2) * 0.15;
      const frondGroup = new THREE.Group();
      frondGroup.rotation.y = angle;

      // Inner rising frond + outer drooping tip for organic palm arch
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.46, 2.1, 4), frondMat);
      inner.scale.set(0.9, 1, 0.2);
      inner.rotation.z = -1.15;
      inner.position.set(0.92, 0.34, 0);
      frondGroup.add(inner);

      const outer = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.9, 4), frondMat);
      outer.scale.set(0.85, 1, 0.18);
      outer.rotation.z = -1.85;
      outer.position.set(2.35, -0.15, 0);
      frondGroup.add(outer);

      crown.add(frondGroup);
    }

    g.add(crown);
    palmCrowns.push({ crown, phase: Math.random() * Math.PI * 2 });
    g.scale.setScalar(scale);
    return g;
  }

  function buildTeaStall() {
    const g = new THREE.Group();
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xF5E7CE, roughness: 0.85 });
    const hut = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.1, 3.8), wallMat);
    hut.position.y = 1.55;
    g.add(hut);

    // Terracotta pitched roof + striped front awning
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.3, 4.9),
      new THREE.MeshStandardMaterial({ color: 0xB45309, roughness: 0.75 })
    );
    roof.position.set(0, 3.25, 0.4);
    roof.rotation.x = 0.12;
    g.add(roof);

    // Serving counter & brass tea boiler
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.05, 0.75),
      new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.8 })
    );
    counter.position.set(0, 0.55, 2.25);
    g.add(counter);

    const boiler = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.62, 10),
      new THREE.MeshStandardMaterial({ color: 0xD97706, metalness: 0.7, roughness: 0.3 })
    );
    boiler.position.set(-1.1, 1.38, 2.25);
    g.add(boiler);

    // Wooden highway bench
    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.45, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.85 })
    );
    bench.position.set(0.8, 0.24, 3.45);
    g.add(bench);

    // Glowing Tea Stall Sign
    const signMat = new THREE.MeshStandardMaterial({
      map: createSignTexture('HIGHWAY TEA STALL', 'FILTER COFFEE  •  HOT CHAI', '#C2410C', '#FEF08A'),
      emissive: 0xF59E0B,
      emissiveIntensity: 0.42
    });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.82, 0.16), signMat);
    sign.position.set(0, 3.72, 2.0);
    g.add(sign);
    nightGlows.push(signMat);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xFEF08A }));
    bulb.position.set(0, 2.65, 2.3);
    g.add(bulb);

    return g;
  }

  function buildPetrolBunk() {
    const g = new THREE.Group();
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 0.65, 6.8),
      new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.42 })
    );
    canopy.position.y = 4.75;
    g.add(canopy);

    const fascia = new THREE.Mesh(
      new THREE.BoxGeometry(9.32, 0.22, 6.92),
      new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.4 })
    );
    fascia.position.y = 4.55;
    g.add(fascia);

    const glowMat = new THREE.MeshStandardMaterial({
      color: 0xFEF3C7,
      emissive: 0xFDE047,
      emissiveIntensity: 0.55
    });
    const under = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.14, 6.0), glowMat);
    under.position.y = 4.38;
    g.add(under);
    nightGlows.push(glowMat);

    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.45 });
    [-3.4, 3.4].forEach((x) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.48, 4.45, 0.48), pillarMat);
      p.position.set(x, 2.22, 0);
      g.add(p);

      const pump = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 1.65, 0.58),
        new THREE.MeshStandardMaterial({ color: 0x0B7FAB, roughness: 0.38 })
      );
      pump.position.set(x * 0.46, 0.85, 0);
      g.add(pump);
    });

    // Price pylon
    const pylon = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 4.6, 0.35),
      new THREE.MeshStandardMaterial({ color: 0x1E3A8A, roughness: 0.4 })
    );
    pylon.position.set(-5.6, 2.3, 2.2);
    g.add(pylon);

    return g;
  }

  function buildMechanicWorkshop() {
    const g = new THREE.Group();
    const shed = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 4.0, 5.2),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 })
    );
    shed.position.y = 2.0;
    g.add(shed);

    const bay = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 2.85, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.9 })
    );
    bay.position.set(0, 1.42, 2.56);
    g.add(bay);

    // Stacked spare truck tyres outside workshop
    const tyreGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.28, 12);
    for (let i = 0; i < 3; i++) {
      const t = new THREE.Mesh(tyreGeo, sharedMats.tyre);
      t.position.set(-2.9, 0.14 + i * 0.29, 3.25);
      g.add(t);
    }

    const boardMat = new THREE.MeshStandardMaterial({
      map: createSignTexture('HIGHWAY MECHANIC', '24×7 TYRE  •  ENGINE  •  SOS', '#137A4D', '#FEF08A'),
      emissive: 0x10B981,
      emissiveIntensity: 0.42
    });
    const board = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.88, 0.18), boardMat);
    board.position.set(0, 3.72, 2.66);
    g.add(board);
    nightGlows.push(boardMat);

    return g;
  }

  function buildElectricPole() {
    const g = new THREE.Group();
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x64748B, roughness: 0.8 });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 7.6, 6), poleMat);
    post.position.y = 3.8;
    g.add(post);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.12), poleMat);
    arm.position.set(-0.45, 7.25, 0);
    g.add(arm);

    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xFEF08A,
      emissive: 0xFDE047,
      emissiveIntensity: 0.5
    });
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.24), lampMat);
    lamp.position.set(-1.3, 7.18, 0);
    g.add(lamp);
    nightGlows.push(lampMat);

    return g;
  }

  function buildHighwayDistanceSign() {
    const g = new THREE.Group();
    const postMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, metalness: 0.4, roughness: 0.5 });
    [-1.4, 1.4].forEach((x) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 6), postMat);
      p.position.set(x, 1.7, 0);
      g.add(p);
    });
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.4, 0.12),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('MADURAI   48 km ↑', 'THOOTHUKUDI  182 km', '#126F43', '#FFFFFF'),
        roughness: 0.42
      })
    );
    // Face -Z so the forward-travelling hero truck (+Z) reads it clearly!
    board.rotation.y = Math.PI;
    board.position.set(0, 3.15, 0);
    g.add(board);
    return g;
  }

  function buildBird() {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.7 });
    const wingMat = new THREE.MeshStandardMaterial({ color: 0x334155, side: THREE.DoubleSide });

    const body = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 6), bodyMat);
    body.rotation.x = Math.PI / 2;
    g.add(body);

    const leftWing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.34), wingMat);
    leftWing.position.x = -0.58;
    const rightWing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.34), wingMat);
    rightWing.position.x = 0.58;

    const leftPivot = new THREE.Group();
    leftPivot.add(leftWing);
    const rightPivot = new THREE.Group();
    rightPivot.add(rightWing);

    g.add(leftPivot);
    g.add(rightPivot);

    return {
      group: g,
      leftPivot,
      rightPivot,
      orbitRadius: 12 + Math.random() * 14,
      centerX: (Math.random() - 0.5) * 32,
      centerZ: 10 + Math.random() * 48,
      altitude: 14 + Math.random() * 8,
      angularSpeed: 0.22 + Math.random() * 0.14,
      phase: Math.random() * Math.PI * 2
    };
  }

  /* --------------------------------------------------------------------------
     LIGHTING & THEME CONTROL
     -------------------------------------------------------------------------- */
  function applyTheme(envKey) {
    currentEnv = THEMES[envKey] ? envKey : 'sunset';
    const cfg = THEMES[currentEnv];

    document.querySelectorAll('[data-env]').forEach((btn) => {
      btn.classList.toggle('is-active-env', btn.getAttribute('data-env') === currentEnv);
    });

    if (!scene || !sunLight || !hemiLight) return;

    scene.background = new THREE.Color(cfg.sky);
    scene.fog = new THREE.FogExp2(cfg.fog, cfg.fogDensity);

    sunLight.color.setHex(cfg.sunColor);
    sunLight.intensity = cfg.sunIntensity;
    sunLight.position.set(cfg.sunPos[0], cfg.sunPos[1], cfg.sunPos[2]);

    if (sunMesh) {
      sunMesh.position.set(cfg.sunPos[0] * 1.15, cfg.sunPos[1] * 1.05, cfg.sunPos[2] * 1.15);
      sunMesh.material.color.setHex(currentEnv === 'night' ? 0xE2E8F0 : 0xFEF08A);
    }
    if (sunHalo) {
      sunHalo.position.copy(sunMesh.position);
      sunHalo.material.color.setHex(currentEnv === 'night' ? 0x60A5FA : cfg.sunColor);
      sunHalo.material.opacity = currentEnv === 'day' ? 0.18 : 0.34;
    }

    hemiLight.color.setHex(cfg.hemiSky);
    hemiLight.groundColor.setHex(cfg.hemiGround);
    hemiLight.intensity = cfg.hemiIntensity;

    nightGlows.forEach((mat) => {
      mat.emissiveIntensity = cfg.lampsOn ? 0.72 : 0.08;
    });
    headlightBeams.forEach((mat) => {
      mat.opacity = cfg.lampsOn ? 0.14 * cfg.headlights : 0.015;
    });
  }

  function setCameraPreset(preset) {
    currentPreset = preset === 'auto' || CAM_PRESETS[preset] ? preset : 'auto';
    manualYaw = 0;
    manualPitch = 0;
    manualZoom = 1;
    autoTimer = 0;

    document.querySelectorAll('[data-cam]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-cam') === currentPreset);
    });
  }

  function resetCamera() {
    manualYaw = 0;
    manualPitch = 0;
    manualZoom = 1;
    setCameraPreset('auto');
  }

  /* --------------------------------------------------------------------------
     TRAFFIC SPAWN & NON-OVERLAPPING LANE PHYSICS
     -------------------------------------------------------------------------- */
  function registerTrafficVehicle(spec) {
    spec.obj.position.set(spec.laneX, 0, spec.z);
    // dir = +1 faces +Z (forward with hero); dir = -1 faces -Z (oncoming)
    spec.obj.rotation.y = spec.dir === 1 ? 0 : Math.PI;
    scene.add(spec.obj);
    vehicles.push(spec);
  }

  function findSafeWrapZ(v, desiredZ) {
    let z = desiredZ;
    const minGap = v.length + 22;
    for (let attempt = 0; attempt < 6; attempt++) {
      let conflict = false;
      for (let i = 0; i < vehicles.length; i++) {
        const other = vehicles[i];
        if (other === v || Math.abs(other.laneX - v.laneX) > 1.2) continue;
        if (Math.abs(other.obj.position.z - z) < minGap) {
          conflict = true;
          z += v.dir === 1 ? (v.speed >= heroBaseSpeed ? -minGap : minGap) : minGap;
          break;
        }
      }
      if (!conflict) break;
    }
    return z;
  }

  function stepTrafficPhysics(dt, elapsed, reducedMotion) {
    const heroSpeed = heroVehicle ? heroVehicle.speed : heroBaseSpeed;

    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];

      // 1. Maintain safe headway behind any slower vehicle in the same lane
      let targetSpeed = v.baseSpeed;
      if (v.id !== 'hero') {
        for (let j = 0; j < vehicles.length; j++) {
          const other = vehicles[j];
          if (other === v || Math.abs(other.laneX - v.laneX) > 1.2) continue;
          const dzAhead = (other.obj.position.z - v.obj.position.z) * v.dir;
          const safeDist = (v.length + other.length) * 0.5 + 16;
          if (dzAhead > 0 && dzAhead < safeDist) {
            targetSpeed = Math.min(targetSpeed, other.speed * 0.94);
          }
        }
      }

      // Smooth acceleration / deceleration
      const accelRate = 1 - Math.exp(-2.2 * dt);
      v.speed += (targetSpeed - v.speed) * accelRate;

      // 2. Relative Z displacement in hero truck's reference frame (+Z = hero forward)
      if (v.id !== 'hero') {
        const worldVelZ = v.speed * v.dir;
        const relVelZ = worldVelZ - heroSpeed;
        v.obj.position.z += relVelZ * dt;

        // Wrap smoothly well outside camera frustum & atmospheric fog
        if (v.obj.position.z < -HALF_SPAN - 12) {
          v.obj.position.z = findSafeWrapZ(v, HALF_SPAN + 12);
        } else if (v.obj.position.z > HALF_SPAN + 12) {
          v.obj.position.z = findSafeWrapZ(v, -HALF_SPAN - 12);
        }
      }

      // 3. Physically accurate per-vehicle wheel rotation (omega = v / r around local +X)
      const wheelDelta = (v.speed / v.wheelRadius) * dt;
      for (let w = 0; w < v.wheels.length; w++) {
        v.wheels[w].rotation.x += wheelDelta;
      }

      // 4. Subtle chassis suspension heave & pitch (wheels stay planted on asphalt)
      if (!reducedMotion && v.chassis) {
        const roadFreq = Math.max(3.5, v.speed * 0.42);
        const heave = Math.sin(elapsed * roadFreq + v.suspensionPhase) * 0.022;
        const pitch = Math.cos(elapsed * roadFreq * 0.5 + v.suspensionPhase) * 0.0045;
        v.chassis.position.y = heave;
        v.chassis.rotation.x = pitch;
      }
    }
  }

  /* --------------------------------------------------------------------------
     MAIN SCENE INITIALIZATION
     -------------------------------------------------------------------------- */
  function initHighwayScene() {
    if (isInitialized) return;
    const canvas = document.getElementById('highway-canvas');
    if (!canvas || typeof THREE === 'undefined') {
      showFallback();
      return;
    }

    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    heroBaseSpeed = reducedMotion ? 4.5 : 18.5;

    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance' });
    } catch (err) {
      showFallback();
      return;
    }

    initSharedMaterials();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight, false);
    renderer.shadowMap.enabled = !isMobile;
    if (!isMobile) renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(45, (canvas.clientWidth || window.innerWidth) / (canvas.clientHeight || window.innerHeight), 0.5, 320);

    camPosCurrent = new THREE.Vector3(...CAM_PRESETS.aerial.pos);
    camLookCurrent = new THREE.Vector3(...CAM_PRESETS.aerial.look);
    camera.position.copy(camPosCurrent);
    camera.lookAt(camLookCurrent);

    // Lighting
    hemiLight = new THREE.HemisphereLight(0xFDBA74, 0x2A1C19, 0.72);
    scene.add(hemiLight);

    sunLight = new THREE.DirectionalLight(0xFF8B33, 1.42);
    sunLight.castShadow = !isMobile;
    if (!isMobile) {
      sunLight.shadow.mapSize.width = 1024;
      sunLight.shadow.mapSize.height = 1024;
      sunLight.shadow.camera.near = 10;
      sunLight.shadow.camera.far = 210;
      const d = 42;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      sunLight.shadow.bias = -0.0005;
    }
    scene.add(sunLight);

    // Sun / Moon Disk + Soft Atmospheric Halo
    sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(5.8, 18, 18),
      new THREE.MeshBasicMaterial({ color: 0xFEF08A, fog: false })
    );
    scene.add(sunMesh);

    sunHalo = new THREE.Mesh(
      new THREE.SphereGeometry(10.5, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xFF8B33, transparent: true, opacity: 0.3, fog: false, depthWrite: false })
    );
    scene.add(sunHalo);

    // Terrain & Agricultural Fields
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(340, 340),
      new THREE.MeshStandardMaterial({ color: 0x356432, roughness: 0.96 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Scrolling South Indian Paddy & Sugarcane Field Patches
    const farmColors = [0x4D8B3A, 0x65A30D, 0x3F6D2A, 0x7A5424];
    for (let i = 0; i < (isMobile ? 10 : 18); i++) {
      const patch = new THREE.Mesh(
        new THREE.PlaneGeometry(22 + (i % 3) * 8, 22 + (i % 4) * 6),
        new THREE.MeshStandardMaterial({ color: farmColors[i % farmColors.length], roughness: 0.95 })
      );
      patch.rotation.x = -Math.PI / 2;
      const side = i % 2 === 0 ? -1 : 1;
      patch.position.set(side * (26 + (i % 3) * 14), 0.02, -HALF_SPAN + (i / 18) * WORLD_SPAN);
      scene.add(patch);
      scrollingProps.push({ obj: patch, span: WORLD_SPAN });
    }

    // Layered Distant Western Ghats Mountain Ridges (Both Forward +Z and Behind -Z)
    const hillFarMat = new THREE.MeshStandardMaterial({ color: 0x1E3A44, roughness: 0.96 });
    const hillMidMat = new THREE.MeshStandardMaterial({ color: 0x264B3E, roughness: 0.95 });
    [1, -1].forEach((zDir) => {
      for (let i = 0; i < 11; i++) {
        const h = 16 + ((i * 7) % 22);
        const r = 22 + ((i * 11) % 20);
        const hill = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), i % 2 === 0 ? hillFarMat : hillMidMat);
        hill.position.set(-130 + i * 26, h / 2 - 1.5, zDir * (145 + (i % 3) * 18));
        scene.add(hill);
      }
    });

    // Paved Shoulders + 4-Lane Asphalt NH-44 Deck
    const shoulderEarth = new THREE.Mesh(
      new THREE.PlaneGeometry(20.6, WORLD_SPAN + 40),
      new THREE.MeshStandardMaterial({ color: 0x7C6650, roughness: 0.95 })
    );
    shoulderEarth.rotation.x = -Math.PI / 2;
    shoulderEarth.position.y = 0.025;
    scene.add(shoulderEarth);

    roadTexture = createAsphaltTexture();
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(16.2, WORLD_SPAN + 40),
      new THREE.MeshStandardMaterial({ map: roadTexture, roughness: 0.84, metalness: 0.05 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.04;
    road.receiveShadow = true;
    scene.add(road);

    // Continuous Yellow Shoulder Lines
    const shoulderLineMat = new THREE.MeshBasicMaterial({ color: 0xF59E0B });
    [-7.4, 7.4].forEach((x) => {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.22, WORLD_SPAN + 40), shoulderLineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(x, 0.055, 0);
      scene.add(line);
    });

    // Raised Bevelled Concrete Median Barrier
    const median = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.56, WORLD_SPAN + 40),
      new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.82 })
    );
    median.position.set(0, 0.28, 0);
    median.receiveShadow = true;
    scene.add(median);

    // Scrolling White Lane Dashes (between fast & slow lanes on both carriageways)
    const dashGeo = new THREE.PlaneGeometry(0.22, 3.6);
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xF8FAFC });
    for (let z = -HALF_SPAN; z < HALF_SPAN; z += 10) {
      [-3.9, 3.9].forEach((x) => {
        const dash = new THREE.Mesh(dashGeo, dashMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(x, 0.058, z);
        scene.add(dash);
        laneDashes.push(dash);
      });
    }

    // Scrolling Median Cat's-Eye Reflectors & Shrubs
    const studMat = new THREE.MeshBasicMaterial({ color: 0xFDE047 });
    const shrubMat = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.9 });
    for (let z = -HALF_SPAN; z < HALF_SPAN; z += 16) {
      const stud = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.26), studMat);
      stud.position.set(0, 0.58, z);
      scene.add(stud);
      medianStuds.push(stud);

      if (z % 32 === 0) {
        const shrub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), shrubMat);
        shrub.position.set(0, 0.72, z + 8);
        scene.add(shrub);
        medianStuds.push(shrub);
      }
    }

    // Overhead NH-44 Highway Gantry (faces -Z so approaching +Z hero truck reads it!)
    const gantry = new THREE.Group();
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, metalness: 0.45, roughness: 0.48 });
    [-9.2, 9.2].forEach((x) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 8.0, 8), pillarMat);
      p.position.set(x, 4.0, 0);
      gantry.add(p);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(18.8, 0.4, 0.4), pillarMat);
    beam.position.set(0, 7.8, 0);
    gantry.add(beam);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 2.35, 0.22),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('NH-44   CHENNAI  ↑   MADURAI', 'COIMBATORE  •  BENGALURU  •  KOCHI', '#126F43', '#FDE68A'),
        roughness: 0.38
      })
    );
    board.rotation.y = Math.PI; // Text faces -Z toward approaching hero truck
    board.position.set(0, 7.0, -0.2);
    gantry.add(board);
    gantry.position.set(0, 0, 56);
    scene.add(gantry);
    scrollingProps.push({ obj: gantry, span: WORLD_SPAN });

    // Roadside NH-44 Distance Sign
    const distSign = buildHighwayDistanceSign();
    distSign.position.set(10.6, 0, -28);
    scene.add(distSign);
    scrollingProps.push({ obj: distSign, span: WORLD_SPAN });

    // Roadside South Indian Landmarks (Tea Stall, Petrol Bunk, Mechanic Workshop)
    const teaStall = buildTeaStall();
    teaStall.position.set(14.6, 0, 26);
    teaStall.rotation.y = -Math.PI / 2;
    scene.add(teaStall);
    scrollingProps.push({ obj: teaStall, span: WORLD_SPAN });

    const petrol = buildPetrolBunk();
    petrol.position.set(-15.8, 0, 82);
    petrol.rotation.y = Math.PI / 2;
    scene.add(petrol);
    scrollingProps.push({ obj: petrol, span: WORLD_SPAN });

    const workshop = buildMechanicWorkshop();
    workshop.position.set(15.2, 0, -68);
    workshop.rotation.y = -Math.PI / 2;
    scene.add(workshop);
    scrollingProps.push({ obj: workshop, span: WORLD_SPAN });

    // Coconut Palms & Electric Poles along both sides
    const treeCount = isMobile ? 18 : 34;
    for (let i = 0; i < treeCount; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const palm = buildCoconutPalm(0.88 + (i % 4) * 0.12, side);
      palm.position.set(side * (12.4 + (i % 5) * 3.2), 0, -HALF_SPAN + (i / treeCount) * WORLD_SPAN);
      scene.add(palm);
      scrollingProps.push({ obj: palm, span: WORLD_SPAN });
    }

    for (let i = 0; i < 10; i++) {
      const pole = buildElectricPole();
      pole.position.set(9.8, 0, -HALF_SPAN + i * (WORLD_SPAN / 10));
      scene.add(pole);
      scrollingProps.push({ obj: pole, span: WORLD_SPAN });
    }

    // ------------------------------------------------------------------------
    // VEHICLES (Indian Left-Hand Traffic)
    // Forward (+Z): fast lane x=+2.35 (Hero Truck), slow lane x=+5.45
    // Oncoming (-Z): fast lane x=-2.35, slow lane x=-5.45
    // ------------------------------------------------------------------------
    heroVehicle = buildNammaHeroTruck(!isMobile);
    heroVehicle.obj.position.set(HERO_LANE_X, 0, 0);
    scene.add(heroVehicle.obj);
    vehicles.push(heroVehicle);

    const bus = buildStateBus(!isMobile);
    registerTrafficVehicle({
      id: 'state-bus', ...bus,
      dir: 1, laneX: 5.45, z: 36,
      baseSpeed: reducedMotion ? 3.5 : 14.5, speed: reducedMotion ? 3.5 : 14.5,
      span: WORLD_SPAN, suspensionPhase: 1.1
    });

    const miniTruck = buildMiniTruck(!isMobile);
    registerTrafficVehicle({
      id: 'mini-truck', ...miniTruck,
      dir: 1, laneX: 5.45, z: -48,
      baseSpeed: reducedMotion ? 3.2 : 13.6, speed: reducedMotion ? 3.2 : 13.6,
      span: WORLD_SPAN, suspensionPhase: 2.3
    });

    const mechVan = buildMechanicVan(!isMobile);
    registerTrafficVehicle({
      id: 'mechanic-van', ...mechVan,
      dir: 1, laneX: 5.45, z: -18,
      baseSpeed: reducedMotion ? 5.6 : 22.0, speed: reducedMotion ? 5.6 : 22.0,
      span: WORLD_SPAN, suspensionPhase: 3.7
    });

    const container = buildContainerTruck(!isMobile);
    registerTrafficVehicle({
      id: 'container-truck', ...container,
      dir: -1, laneX: -2.35, z: 68,
      baseSpeed: reducedMotion ? 4.0 : 16.0, speed: reducedMotion ? 4.0 : 16.0,
      span: WORLD_SPAN, suspensionPhase: 4.4
    });

    const car = buildCar(0xE2E8F0, !isMobile);
    registerTrafficVehicle({
      id: 'sedan-car', ...car,
      dir: -1, laneX: -2.35, z: -26,
      baseSpeed: reducedMotion ? 5.5 : 22.5, speed: reducedMotion ? 5.5 : 22.5,
      span: WORLD_SPAN, suspensionPhase: 5.2
    });

    const auto = buildAutoRickshaw(!isMobile);
    registerTrafficVehicle({
      id: 'auto-rickshaw', ...auto,
      dir: -1, laneX: -5.45, z: 34,
      baseSpeed: reducedMotion ? 2.8 : 11.0, speed: reducedMotion ? 2.8 : 11.0,
      span: WORLD_SPAN, suspensionPhase: 0.6
    });

    // Volumetric Layered Clouds
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.95, transparent: true, opacity: 0.8 });
    for (let i = 0; i < (isMobile ? 5 : 9); i++) {
      const cGroup = new THREE.Group();
      for (let j = 0; j < 4; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.4 + (j % 2) * 1.1, 8, 8), cloudMat);
        puff.position.set((j - 1.5) * 2.1, (j % 2) * 0.65, (j % 2) * 0.5);
        puff.scale.set(1.2, 0.72, 1.0);
        cGroup.add(puff);
      }
      cGroup.position.set(-70 + i * 18, 26 + (i % 3) * 5, 45 + (i % 4) * 24);
      scene.add(cGroup);
      clouds.push({ obj: cGroup, speed: 0.55 + (i % 3) * 0.25 });
    }

    // Soaring Birds with Realistic Circular Glide & Flap Cycles
    for (let i = 0; i < (isMobile ? 3 : 6); i++) {
      const b = buildBird();
      scene.add(b.group);
      birds.push(b);
    }

    applyTheme(currentEnv);

    // Pointer Drag Orbit & Wheel Zoom
    const onPtrDown = (e) => { isDragging = true; lastPtrX = e.clientX; lastPtrY = e.clientY; };
    const onPtrMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPtrX;
      const dy = e.clientY - lastPtrY;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      manualYaw = Math.max(-1.35, Math.min(1.35, manualYaw - dx * 0.005));
      manualPitch = Math.max(-0.32, Math.min(0.45, manualPitch + dy * 0.004));
    };
    const onPtrUp = () => { isDragging = false; };
    const onWheel = (e) => {
      if (!e.ctrlKey && Math.abs(e.deltaY) < 40) return;
      manualZoom = Math.max(0.68, Math.min(1.45, manualZoom + e.deltaY * 0.0008));
    };
    const onResize = () => {
      if (!renderer || !camera) return;
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const onVisChange = () => { isTabHidden = document.hidden; };

    canvas.addEventListener('pointerdown', onPtrDown);
    window.addEventListener('pointermove', onPtrMove);
    window.addEventListener('pointerup', onPtrUp);
    canvas.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisChange);

    cleanupFns.push(() => {
      canvas.removeEventListener('pointerdown', onPtrDown);
      window.removeEventListener('pointermove', onPtrMove);
      window.removeEventListener('pointerup', onPtrUp);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisChange);
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
      }, { threshold: 0.05 });
      observer.observe(canvas);
      cleanupFns.push(() => observer.disconnect());
    }

    // Main Render Loop (Delta-Time Driven)
    let lastTime = performance.now();

    function animate(now) {
      animId = requestAnimationFrame(animate);
      if (!isVisible || isTabHidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = now * 0.001;
      const heroSpeed = heroVehicle.speed;

      // 1. Scroll asphalt texture, lane dashes, median studs & roadside scenery in -Z (hero drives +Z!)
      if (roadTexture) {
        roadTexture.offset.y -= (heroSpeed * dt) / 13.6;
      }

      for (let i = 0; i < laneDashes.length; i++) {
        laneDashes[i].position.z -= heroSpeed * dt;
        if (laneDashes[i].position.z < -HALF_SPAN) laneDashes[i].position.z += WORLD_SPAN;
      }

      for (let i = 0; i < medianStuds.length; i++) {
        medianStuds[i].position.z -= heroSpeed * dt;
        if (medianStuds[i].position.z < -HALF_SPAN) medianStuds[i].position.z += WORLD_SPAN;
      }

      for (let i = 0; i < scrollingProps.length; i++) {
        const p = scrollingProps[i];
        p.obj.position.z -= heroSpeed * dt;
        if (p.obj.position.z < -p.span / 2) p.obj.position.z += p.span;
      }

      // 2. Per-vehicle physics, spacing, suspension & exact wheel rotation
      stepTrafficPhysics(dt, elapsed, reducedMotion);

      // 3. Alternating emergency mechanic beacon & subtle hazard indicator pulse
      if (beaconLights.length >= 2) {
        const phase = Math.floor(elapsed * 5.5) % 2 === 0;
        beaconLights[0].color.setHex(phase ? 0xF59E0B : 0xFEF08A);
        beaconLights[1].color.setHex(phase ? 0xFEF08A : 0xF59E0B);
      }

      // 4. Organic palm crown sway in highway breeze
      if (!reducedMotion) {
        for (let i = 0; i < palmCrowns.length; i++) {
          const p = palmCrowns[i];
          p.crown.rotation.z = Math.sin(elapsed * 1.45 + p.phase) * 0.055;
          p.crown.rotation.x = Math.cos(elapsed * 1.1 + p.phase) * 0.035;
        }
      }

      // 5. Clouds & Soaring Birds
      for (let i = 0; i < clouds.length; i++) {
        clouds[i].obj.position.x += dt * clouds[i].speed;
        if (clouds[i].obj.position.x > 90) clouds[i].obj.position.x = -90;
      }
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        const a = elapsed * b.angularSpeed + b.phase;
        const nx = b.centerX + Math.cos(a) * b.orbitRadius;
        const nz = b.centerZ + Math.sin(a) * b.orbitRadius;
        b.group.position.set(nx, b.altitude + Math.sin(elapsed * 0.9 + b.phase) * 0.8, nz);
        // Orient bird tangent to its circular soaring path
        b.group.rotation.y = -a;
        const glideCycle = Math.sin(elapsed * 0.7 + b.phase) > -0.25 ? Math.sin(elapsed * 6.0 + b.phase) * 0.42 : 0.08;
        b.leftPivot.rotation.z = glideCycle;
        b.rightPivot.rotation.z = -glideCycle;
      }

      // 6. Cinematic Camera Director with Frame-Rate-Independent Smooth Damping
      let activeKey = currentPreset;
      if (currentPreset === 'auto') {
        autoTimer += dt;
        if (autoTimer > 8.0) {
          autoTimer = 0;
          autoIndex = (autoIndex + 1) % AUTO_CYCLE.length;
        }
        activeKey = AUTO_CYCLE[autoIndex];
      }

      const preset = CAM_PRESETS[activeKey] || CAM_PRESETS.aerial;
      const driftScale = reducedMotion || isDragging ? 0 : 1;
      const dx = Math.sin(elapsed * 0.35) * preset.drift[0] * driftScale;
      const dy = Math.cos(elapsed * 0.48) * preset.drift[1] * driftScale;
      const dz = Math.sin(elapsed * 0.28) * preset.drift[2] * driftScale;

      const targetPos = new THREE.Vector3(preset.pos[0] + dx, preset.pos[1] + dy, preset.pos[2] + dz);
      const targetLook = new THREE.Vector3(preset.look[0], preset.look[1], preset.look[2]);

      if (manualYaw !== 0 || manualPitch !== 0 || manualZoom !== 1) {
        const offset = targetPos.clone().sub(targetLook).multiplyScalar(manualZoom);
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), manualYaw);
        offset.y = Math.max(1.4, offset.y + manualPitch * 14);
        targetPos.copy(targetLook).add(offset);
      }

      const smoothPos = 1 - Math.exp(-2.6 * dt);
      const smoothLook = 1 - Math.exp(-3.2 * dt);
      camPosCurrent.lerp(targetPos, smoothPos);
      camLookCurrent.lerp(targetLook, smoothLook);
      camera.position.copy(camPosCurrent);
      camera.lookAt(camLookCurrent);

      renderer.render(scene, camera);
    }

    isInitialized = true;
    animId = requestAnimationFrame(animate);
  }

  function destroy() {
    if (animId) cancelAnimationFrame(animId);
    cleanupFns.forEach((fn) => fn());
    cleanupFns.length = 0;
    if (renderer) renderer.dispose();
    isInitialized = false;
  }

  // Diagnostic state getter for automated coordinate & physics verification
  function getDiagnostics() {
    return {
      convention: { heroForwardAxis: '+Z', staticWorldScrollAxis: '-Z', forwardLanesX: [2.35, 5.45], oncomingLanesX: [-2.35, -5.45] },
      cameras: CAM_PRESETS,
      vehicles: vehicles.map((v) => ({
        id: v.id,
        dir: v.dir,
        laneX: v.laneX,
        z: v.obj ? v.obj.position.z : 0,
        speed: v.speed,
        wheelRadius: v.wheelRadius,
        wheelCount: v.wheels.length
      }))
    };
  }

  global.ND_HIGHWAY = {
    init: initHighwayScene,
    destroy,
    setCameraPreset,
    setEnvironment: applyTheme,
    resetCamera,
    getDiagnostics
  };
})(window);
