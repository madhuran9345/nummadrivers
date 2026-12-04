/* ============================================================================
   NAMMADRIVERS — INTERACTIVE EXPERIENCES & OFFICIAL DOWNLOAD MODAL
   - Official Download Config (exact GitHub Releases URLs, v1.0.0)
   - 5-Step Connection Flow + Auto-Play
   - 5-Stop Kanyakumari-to-Chennai Highway Panorama Scrubber
   - 5-Stage Illustrative Highway SOS Breakdown Scenario
   - Role-Based Switcher with Original Animated SVG Character Illustrations
   - Illustrative Android & Windows App Preview Device Mockups
   - Accessible 6-Language FAQ Accordion
   ============================================================================ */

(function (global) {
  'use strict';

  const DOWNLOAD_CONFIG = {
    windows: {
      url: 'https://github.com/madhuran9345/nummadrivers/releases/latest/download/NammaDrivers-Setup.exe',
      filename: 'NammaDrivers-Setup.exe',
      os: 'Windows 10 / 11 (64-bit)',
      version: 'v1.0.0'
    },
    android: {
      url: 'https://github.com/madhuran9345/nummadrivers/releases/latest/download/NammaDrivers.apk',
      filename: 'NammaDrivers.apk',
      os: 'Android 8.0+',
      version: 'v1.0.0'
    }
  };

  function tr(key) {
    return global.ND_I18N ? global.ND_I18N.t(key) : key;
  }

  /* --------------------------------------------------------------------------
     1. DOWNLOAD CONFIRMATION MODAL
     -------------------------------------------------------------------------- */
  let lastModalPlatform = 'windows';

  function openDownloadModal(platform) {
    lastModalPlatform = platform === 'android' ? 'android' : 'windows';
    const cfg = DOWNLOAD_CONFIG[lastModalPlatform];

    const heading = document.getElementById('modalHeading');
    const osEl = document.getElementById('modalOs');
    const fileEl = document.getElementById('modalFile');
    const retry = document.getElementById('modalRetryLink');
    const stepsEl = document.getElementById('modalStepsList');
    const modal = document.getElementById('downloadModal');

    if (heading) heading.textContent = lastModalPlatform === 'windows' ? tr('modal_win_h') : tr('modal_apk_h');
    if (osEl) osEl.textContent = cfg.os;
    if (fileEl) fileEl.textContent = cfg.filename;
    if (retry) {
      retry.href = cfg.url;
      retry.setAttribute('download', cfg.filename);
    }

    const steps =
      lastModalPlatform === 'windows'
        ? [tr('win_step_1'), tr('win_step_2')]
        : [tr('apk_step_1'), tr('apk_step_2')];

    if (stepsEl) {
      stepsEl.innerHTML = steps.map((s) => `<li>${s}</li>`).join('');
    }

    if (modal) modal.hidden = false;
  }

  function closeDownloadModal() {
    const modal = document.getElementById('downloadModal');
    if (modal) modal.hidden = true;
  }

  /* --------------------------------------------------------------------------
     2. 5-STEP CONNECTION FLOW
     -------------------------------------------------------------------------- */
  let activeFlowStep = 0;
  let flowTimer = null;
  const FLOW_TRUCK_X = [52, 232, 412, 592, 772];

  function setFlowStep(stepIndex) {
    activeFlowStep = Math.max(0, Math.min(4, stepIndex));
    const truck = document.getElementById('flowTruckSprite');
    if (truck) {
      truck.setAttribute('transform', `translate(${FLOW_TRUCK_X[activeFlowStep]}, 14)`);
    }

    document.querySelectorAll('[data-flow-step]').forEach((btn) => {
      const idx = parseInt(btn.getAttribute('data-flow-step'), 10);
      btn.classList.toggle('is-active', idx === activeFlowStep);
      btn.setAttribute('aria-selected', String(idx === activeFlowStep));
    });
  }

  function updateFlowPlayLabel() {
    const span = document.getElementById('playFlowLabel');
    if (span) span.textContent = flowTimer ? tr('flow_pause') : tr('flow_play');
  }

  function toggleFlowPlay() {
    if (flowTimer) {
      clearInterval(flowTimer);
      flowTimer = null;
      updateFlowPlayLabel();
      return;
    }
    setFlowStep((activeFlowStep + 1) % 5);
    flowTimer = setInterval(() => {
      setFlowStep((activeFlowStep + 1) % 5);
    }, 1800);
    updateFlowPlayLabel();
  }

  /* --------------------------------------------------------------------------
     3. 5-STOP KANYAKUMARI-TO-CHENNAI HIGHWAY PANORAMA
     -------------------------------------------------------------------------- */
  let activeJourneyStop = 0;
  const JOURNEY_STYLES = [
    { skyTop: '#1A3459', skyBot: '#F28B30', sunX: 160, sunY: 78, truckX: 90 },
    { skyTop: '#1E4E79', skyBot: '#F59E0B', sunX: 340, sunY: 62, truckX: 250 },
    { skyTop: '#0369A1', skyBot: '#7DD3FC', sunX: 520, sunY: 50, truckX: 430 },
    { skyTop: '#1D4E89', skyBot: '#FB923C', sunX: 680, sunY: 64, truckX: 600 },
    { skyTop: '#0E1F3D', skyBot: '#E85D1A', sunX: 810, sunY: 84, truckX: 745 }
  ];

  function setJourneyStop(idx) {
    activeJourneyStop = Math.max(0, Math.min(4, idx));
    const st = JOURNEY_STYLES[activeJourneyStop];

    const skyTop = document.getElementById('jSkyTop');
    const skyBot = document.getElementById('jSkyBot');
    const sunOrb = document.getElementById('jSunOrb');
    const truck = document.getElementById('jrnTruck');
    const slider = document.getElementById('journeySlider');

    if (skyTop) skyTop.setAttribute('stop-color', st.skyTop);
    if (skyBot) skyBot.setAttribute('stop-color', st.skyBot);
    if (sunOrb) {
      sunOrb.setAttribute('cx', st.sunX);
      sunOrb.setAttribute('cy', st.sunY);
    }
    if (truck) truck.setAttribute('transform', `translate(${st.truckX}, 152)`);
    if (slider) slider.value = String(activeJourneyStop);

    for (let i = 0; i < 5; i++) {
      const sc = document.getElementById(`jScene${i}`);
      if (sc) sc.style.display = i === activeJourneyStop ? 'block' : 'none';
    }

    document.querySelectorAll('[data-journey-stop]').forEach((btn) => {
      const bIdx = parseInt(btn.getAttribute('data-journey-stop'), 10);
      btn.classList.toggle('is-active', bIdx === activeJourneyStop);
    });

    const titleEl = document.getElementById('jrnStopTitle');
    const descEl = document.getElementById('jrnStopDesc');
    if (titleEl) titleEl.textContent = tr(`jrn_t${activeJourneyStop}`);
    if (descEl) descEl.textContent = tr(`jrn_d${activeJourneyStop}`);
  }

  /* --------------------------------------------------------------------------
     4. 5-STAGE HIGHWAY SOS DEMONSTRATION (ILLUSTRATIVE)
     -------------------------------------------------------------------------- */
  let activeSosStage = 0;
  let sosTimer = null;
  const SOS_VAN_X = [600, 560, 500, 395, 290];

  function setSosStage(stage) {
    activeSosStage = Math.max(0, Math.min(4, stage));

    const rings = document.getElementById('sosSignalRings');
    const bubble = document.getElementById('sosBubbleTxt');
    const van = document.getElementById('sosMechVan');

    if (rings) rings.style.opacity = activeSosStage >= 1 ? '1' : '0';
    if (bubble) bubble.textContent = tr(`sos_b${activeSosStage}`);
    if (van) van.setAttribute('transform', `translate(${SOS_VAN_X[activeSosStage]}, 178)`);

    document.querySelectorAll('[data-sos-stage]').forEach((btn) => {
      const idx = parseInt(btn.getAttribute('data-sos-stage'), 10);
      btn.classList.toggle('is-active', idx === activeSosStage);
    });
  }

  function updateSosPlayLabel() {
    const lbl = document.getElementById('sosPlayLabel');
    if (lbl) lbl.textContent = sosTimer ? tr('sos_stop') : tr('sos_play');
  }

  function toggleSosPlay() {
    if (sosTimer) {
      clearInterval(sosTimer);
      sosTimer = null;
      updateSosPlayLabel();
      return;
    }
    setSosStage((activeSosStage + 1) % 5);
    sosTimer = setInterval(() => {
      setSosStage((activeSosStage + 1) % 5);
    }, 2100);
    updateSosPlayLabel();
  }

  /* --------------------------------------------------------------------------
     5. ROLE-BASED EXPERIENCE WITH ORIGINAL ANIMATED SVG CHARACTERS
     -------------------------------------------------------------------------- */
  let activeRole = 'driver';

  function getRolePortraitSvg(role) {
    if (role === 'owner') {
      return `
        <svg viewBox="0 0 220 220" width="190" height="190" fill="none" aria-hidden="true">
          <circle cx="110" cy="110" r="96" fill="#0B7FAB" fill-opacity="0.18"/>
          <g class="anim-breathe">
            <rect x="64" y="128" width="92" height="66" rx="26" fill="#FAF6EE"/>
            <path d="M110 128 L100 166 L110 176 L120 166 Z" fill="#E85D1A"/>
            <circle cx="110" cy="86" r="34" fill="#D4956A"/>
            <path d="M76 80 Q110 42 144 80 Q142 56 110 52 Q78 56 76 80 Z" fill="#1E293B"/>
            <g class="anim-blink">
              <circle cx="98" cy="86" r="3.5" fill="#0A1324"/>
              <circle cx="122" cy="86" r="3.5" fill="#0A1324"/>
            </g>
            <path d="M98 102 Q110 110 122 102" stroke="#5C2D16" stroke-width="3" stroke-linecap="round"/>
            <rect x="136" y="138" width="42" height="30" rx="6" fill="#0A1324" stroke="#F2B705" stroke-width="2"/>
            <rect x="142" y="146" width="30" height="4" rx="2" fill="#38BDF8"/>
            <rect x="142" y="154" width="20" height="4" rx="2" fill="#10B981"/>
          </g>
        </svg>`;
    }
    if (role === 'mechanic') {
      return `
        <svg viewBox="0 0 220 220" width="190" height="190" fill="none" aria-hidden="true">
          <circle cx="110" cy="110" r="96" fill="#137A4D" fill-opacity="0.22"/>
          <g class="anim-breathe">
            <rect x="64" y="128" width="92" height="66" rx="26" fill="#137A4D"/>
            <rect x="86" y="144" width="48" height="26" rx="6" fill="#0E5A38"/>
            <circle cx="110" cy="86" r="34" fill="#C9875B"/>
            <path d="M74 74 Q110 44 146 74 Z" fill="#E85D1A"/>
            <rect x="74" y="70" width="76" height="9" rx="4" fill="#F2B705"/>
            <g class="anim-blink">
              <circle cx="98" cy="88" r="3.5" fill="#0A1324"/>
              <circle cx="122" cy="88" r="3.5" fill="#0A1324"/>
            </g>
            <path d="M98 103 Q110 111 122 103" stroke="#5C2D16" stroke-width="3" stroke-linecap="round"/>
            <g class="anim-wrench">
              <path d="M158 156 L180 124" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>
              <circle cx="182" cy="121" r="9" fill="#CBD5E1"/>
              <circle cx="185" cy="118" r="4" fill="#13223D"/>
            </g>
          </g>
        </svg>`;
    }
    return `
      <svg viewBox="0 0 220 220" width="190" height="190" fill="none" aria-hidden="true">
        <circle cx="110" cy="110" r="96" fill="#E85D1A" fill-opacity="0.2"/>
        <g class="anim-breathe">
          <rect x="64" y="128" width="92" height="66" rx="26" fill="#E85D1A"/>
          <path d="M94 128 L110 148 L126 128" fill="#FAF6EE"/>
          <circle cx="110" cy="86" r="34" fill="#CF8F63"/>
          <path d="M76 76 Q110 42 144 76 Q138 56 110 54 Q82 56 76 76 Z" fill="#1E293B"/>
          <g class="anim-blink">
            <circle cx="98" cy="86" r="3.5" fill="#0A1324"/>
            <circle cx="122" cy="86" r="3.5" fill="#0A1324"/>
          </g>
          <path d="M96 101 Q110 111 124 101" stroke="#5C2D16" stroke-width="3" stroke-linecap="round"/>
          <g class="anim-wave">
            <circle cx="166" cy="126" r="12" fill="#CF8F63"/>
            <rect x="160" y="136" width="12" height="22" rx="6" fill="#E85D1A"/>
          </g>
        </g>
      </svg>`;
  }

  function selectRole(role) {
    activeRole = role === 'owner' || role === 'mechanic' ? role : 'driver';

    document.querySelectorAll('[data-role-tab]').forEach((btn) => {
      const active = btn.getAttribute('data-role-tab') === activeRole;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const stage = document.getElementById('roleStage');
    if (!stage) return;

    const prefix = activeRole === 'driver' ? 'role_drv' : activeRole === 'owner' ? 'role_own' : 'role_mec';
    const roleName =
      activeRole === 'driver' ? tr('role_driver') : activeRole === 'owner' ? tr('role_owner') : tr('role_mechanic');

    stage.innerHTML = `
      <div class="role-stage-grid panel-enter">
        <div class="role-portrait-box">
          ${getRolePortraitSvg(activeRole)}
          <span class="eyebrow eyebrow-amber-dark" style="margin-top: 10px;">${roleName}</span>
        </div>
        <div>
          <h3 style="margin:0; font-family:var(--font-display); font-size:1.65rem; font-weight:900; color:var(--indigo-deep);">${tr(`${prefix}_h`)}</h3>
          <p style="margin:10px 0 0; font-size:0.94rem; color:var(--ink-muted);">${tr(`${prefix}_sub`)}</p>
          <ul class="role-feature-list">
            <li class="role-feature-item"><span class="trust-check check-saffron">&#10003;</span><span>${tr(`${prefix}_f1`)}</span></li>
            <li class="role-feature-item"><span class="trust-check check-saffron">&#10003;</span><span>${tr(`${prefix}_f2`)}</span></li>
            <li class="role-feature-item"><span class="trust-check check-saffron">&#10003;</span><span>${tr(`${prefix}_f3`)}</span></li>
            <li class="role-feature-item"><span class="trust-check check-saffron">&#10003;</span><span>${tr(`${prefix}_f4`)}</span></li>
          </ul>
        </div>
      </div>`;
  }

  /* --------------------------------------------------------------------------
     6. ILLUSTRATIVE APP PREVIEW MOCKUPS (ANDROID & WINDOWS)
     -------------------------------------------------------------------------- */
  let activePreview = 'login';

  function setPreviewTab(tab) {
    activePreview = ['login', 'driver', 'mechanic', 'owner'].includes(tab) ? tab : 'login';

    document.querySelectorAll('[data-preview-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-preview-tab') === activePreview);
    });

    const container = document.getElementById('appPreviewCanvas');
    if (!container) return;

    let deviceHtml = '';
    let headKey = 'pv_login_h';
    let descKey = 'pv_login_d';

    if (activePreview === 'owner') {
      headKey = 'pv_own_h';
      descKey = 'pv_own_d';
      deviceHtml = `
        <div class="desktop-frame panel-enter">
          <div class="desktop-titlebar">
            <div class="desktop-dots"><span></span><span></span><span></span></div>
            <strong>NammaDrivers Desktop v1.0.0 — Windows</strong>
            <span>NH-44</span>
          </div>
          <div class="desktop-body">
            <div class="mock-card">
              <div style="color:#FDE68A; font-weight:800; margin-bottom:6px;">Fleet Roster (Illustrative)</div>
              <div>• TN-69 Heavy Lorry — Container 20ft</div>
              <div>• TN-38 Multi-Axle — Coimbatore Route</div>
            </div>
            <div class="mock-card">
              <div style="color:#7DD3FC; font-weight:800; margin-bottom:6px;">Trip Posting Form (Concept)</div>
              <div>Route: Salem → Madurai (NH-44)</div>
              <div>Status: Ready for Driver Connection</div>
            </div>
          </div>
        </div>`;
    } else {
      let screenBody = '';
      if (activePreview === 'login') {
        headKey = 'pv_login_h';
        descKey = 'pv_login_d';
        screenBody = `
          <div style="text-align:center; padding:8px 0;">
            <strong style="font-family:var(--font-display); font-size:1.1rem; color:#FFFFFF;">Namma<span style="color:#F97316;">Drivers</span></strong>
            <div style="font-size:0.7rem; color:#94A3B8;">Android Mobile Concept</div>
          </div>
          <div class="mock-card">EN • தமிழ் • हिन्दी • తెలుగు • ಕನ್ನಡ • മലയാളം</div>
          <div class="mock-card" style="border-color:#E85D1A;">Role: ${tr('role_driver')}</div>
          <div class="mock-card">${tr('role_owner')} / ${tr('role_mechanic')}</div>
          <div style="margin-top:auto; padding:10px; border-radius:10px; background:#E85D1A; text-align:center; font-weight:800; font-size:0.8rem;">Continue</div>`;
      } else if (activePreview === 'driver') {
        headKey = 'pv_drv_h';
        descKey = 'pv_drv_d';
        screenBody = `
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:0.85rem;">${tr('role_driver')}</strong>
            <span class="nh-badge">NH-44</span>
          </div>
          <div class="mock-card">
            <div style="color:#FDE68A; font-weight:800;">Trip Details (Illustrative)</div>
            <div>Salem → Thoothukudi Port</div>
            <div style="color:#94A3B8;">Vehicle: Multi-Axle Goods Lorry</div>
          </div>
          <div class="mock-card" style="border-color:#10B981;">Direct Owner Contact Ready</div>
          <div style="margin-top:auto; padding:10px; border-radius:10px; background:#DC2626; text-align:center; font-weight:800; font-size:0.78rem;">Highway Mechanic SOS</div>`;
      } else {
        headKey = 'pv_mec_h';
        descKey = 'pv_mec_d';
        screenBody = `
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:0.85rem;">${tr('role_mechanic')}</strong>
            <span style="font-size:0.7rem; color:#6EE7B7; font-weight:800;">Workshop View</span>
          </div>
          <div class="mock-card" style="border-color:#F2B705;">
            <div style="color:#FDE68A; font-weight:800;">Breakdown Request (Illustrative)</div>
            <div>Location: NH-44 near Dindigul</div>
            <div>Issue: Air-Brake Hose / Tyre</div>
          </div>
          <div class="mock-card">Specialities: Diesel • Brakes • Tyres</div>
          <div style="margin-top:auto; padding:10px; border-radius:10px; background:#137A4D; text-align:center; font-weight:800; font-size:0.78rem;">Accept &amp; Coordinate</div>`;
      }

      deviceHtml = `
        <div class="phone-frame panel-enter">
          <div class="phone-notch"></div>
          <div class="phone-screen">${screenBody}</div>
        </div>`;
    }

    container.innerHTML = `
      <div>${deviceHtml}</div>
      <div class="panel-enter">
        <h4 style="margin:0; font-family:var(--font-display); font-size:1.55rem; font-weight:900; color:#FFFFFF;">${tr(headKey)}</h4>
        <p style="margin:12px 0 0; font-size:0.95rem; color:#CBD5E1; line-height:1.65;">${tr(descKey)}</p>
        <p style="margin:18px 0 0; padding:12px 14px; border-radius:12px; background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.12); font-size:0.78rem; color:#94A3B8;">
          ${tr('prev_note')}
        </p>
      </div>`;
  }

  /* --------------------------------------------------------------------------
     7. ACCESSIBLE 6-LANGUAGE FAQ ACCORDION
     -------------------------------------------------------------------------- */
  let openFaqIndex = 0;

  function renderFaqList() {
    const list = document.getElementById('faqList');
    if (!list) return;

    let html = '';
    for (let i = 1; i <= 7; i++) {
      const isOpen = openFaqIndex === i - 1;
      html += `
        <div class="faq-item ${isOpen ? 'is-open' : ''}">
          <button type="button" class="faq-trigger" aria-expanded="${isOpen}" aria-controls="faq-panel-${i}" data-faq-idx="${i - 1}">
            <span>${tr(`fq${i}_q`)}</span>
            <svg class="faq-chevron" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/>
            </svg>
          </button>
          <div id="faq-panel-${i}" class="faq-panel" ${isOpen ? '' : 'hidden'}>
            ${tr(`fq${i}_a`)}
          </div>
        </div>`;
    }

    list.innerHTML = html;

    list.querySelectorAll('[data-faq-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-faq-idx'), 10);
        openFaqIndex = openFaqIndex === idx ? -1 : idx;
        renderFaqList();
      });
    });
  }

  function initInteractions() {
    setFlowStep(0);
    setJourneyStop(0);
    setSosStage(0);
    selectRole('driver');
    setPreviewTab('login');
    renderFaqList();

    if (global.ND_I18N) {
      global.ND_I18N.onLanguageChange(() => {
        updateFlowPlayLabel();
        updateSosPlayLabel();
        setJourneyStop(activeJourneyStop);
        setSosStage(activeSosStage);
        selectRole(activeRole);
        setPreviewTab(activePreview);
        renderFaqList();
      });
    }
  }

  global.ND_INTERACTIONS = {
    DOWNLOAD_CONFIG,
    init: initInteractions,
    openDownloadModal,
    closeDownloadModal,
    setFlowStep,
    toggleFlowPlay,
    setJourneyStop,
    setSosStage,
    toggleSosPlay,
    selectRole,
    setPreviewTab,
    renderFaqList
  };
})(window);
