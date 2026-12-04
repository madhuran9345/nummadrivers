/* ============================================================================
   NAMMADRIVERS — APPLICATION BOOTSTRAP & EVENT WIRING
   Connects every visible control cleanly with zero inline JS dependencies.
   ============================================================================ */

(function () {
  'use strict';

  let isCinemaHidden = false;

  function updateCinemaButtonText() {
    const lbl = document.getElementById('cinemaToggleText');
    if (!lbl || !window.ND_I18N) return;
    lbl.textContent = isCinemaHidden
      ? window.ND_I18N.t('btn_show_ui')
      : window.ND_I18N.t('btn_hide_ui');
  }

  function toggleCinemaUI() {
    isCinemaHidden = !isCinemaHidden;
    const card = document.getElementById('heroContentLayer');
    if (card) card.classList.toggle('is-hidden', isCinemaHidden);
    updateCinemaButtonText();
  }

  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  function bindGlobalControls() {
    // Language Dropdown
    const langBtn = document.getElementById('langToggleBtn');
    const langMenu = document.getElementById('langDropdown');

    if (langBtn && langMenu) {
      langBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = langMenu.hidden;
        langMenu.hidden = !willOpen;
        langBtn.setAttribute('aria-expanded', String(willOpen));
      });

      document.addEventListener('click', (e) => {
        if (!e.target.closest('.lang-wrap')) {
          langMenu.hidden = true;
          langBtn.setAttribute('aria-expanded', 'false');
        }
      });

      langMenu.querySelectorAll('[data-lang]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.ND_I18N.applyLanguage(btn.getAttribute('data-lang'));
          langMenu.hidden = true;
          langBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Mobile Navigation Drawer
    const mobileBtn = document.getElementById('mobileNavBtn');
    const mobileDrawer = document.getElementById('mobileNavDrawer');
    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener('click', () => {
        const willOpen = mobileDrawer.hidden;
        mobileDrawer.hidden = !willOpen;
        mobileBtn.setAttribute('aria-expanded', String(willOpen));
      });
      mobileDrawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          mobileDrawer.hidden = true;
          mobileBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Hero Controls (Cinema Mode, Reset Camera, Presets, Environments)
    const cinemaBtn = document.getElementById('cinemaToggleBtn');
    if (cinemaBtn) cinemaBtn.addEventListener('click', toggleCinemaUI);

    const resetCamBtn = document.getElementById('resetCamBtn');
    if (resetCamBtn) resetCamBtn.addEventListener('click', () => window.ND_HIGHWAY.resetCamera());

    document.querySelectorAll('[data-cam]').forEach((btn) => {
      btn.addEventListener('click', () => window.ND_HIGHWAY.setCameraPreset(btn.getAttribute('data-cam')));
    });

    document.querySelectorAll('[data-env]').forEach((btn) => {
      btn.addEventListener('click', () => window.ND_HIGHWAY.setEnvironment(btn.getAttribute('data-env')));
    });

    // South India Map Controls
    const tiltBtn = document.getElementById('tiltToggleBtn');
    if (tiltBtn) tiltBtn.addEventListener('click', () => window.ND_MAP.toggleTilt());

    const zoomInBtn = document.getElementById('mapZoomIn');
    if (zoomInBtn) zoomInBtn.addEventListener('click', () => window.ND_MAP.adjustZoom(0.22));

    const zoomOutBtn = document.getElementById('mapZoomOut');
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => window.ND_MAP.adjustZoom(-0.22));

    const mapResetBtn = document.getElementById('mapResetBtn');
    if (mapResetBtn) mapResetBtn.addEventListener('click', () => window.ND_MAP.resetView());

    document.querySelectorAll('[data-state-filter]').forEach((btn) => {
      btn.addEventListener('click', () => window.ND_MAP.selectStateFilter(btn.getAttribute('data-state-filter')));
    });

    document.querySelectorAll('[data-corridor-btn]').forEach((btn) => {
      btn.addEventListener('click', () => window.ND_MAP.highlightCorridor(btn.getAttribute('data-corridor-btn')));
    });

    document.querySelectorAll('[data-jump-corridor]').forEach((btn) => {
      btn.addEventListener('click', () => window.ND_MAP.jumpToCorridor(btn.getAttribute('data-jump-corridor')));
    });

    // Connection Flow Controls
    const playFlowBtn = document.getElementById('playFlowBtn');
    if (playFlowBtn) playFlowBtn.addEventListener('click', () => window.ND_INTERACTIONS.toggleFlowPlay());

    document.querySelectorAll('[data-flow-step]').forEach((btn) => {
      btn.addEventListener('click', () =>
        window.ND_INTERACTIONS.setFlowStep(parseInt(btn.getAttribute('data-flow-step'), 10))
      );
    });

    // Kanyakumari–Chennai Panorama Controls
    document.querySelectorAll('[data-journey-stop]').forEach((btn) => {
      btn.addEventListener('click', () =>
        window.ND_INTERACTIONS.setJourneyStop(parseInt(btn.getAttribute('data-journey-stop'), 10))
      );
    });

    const journeySlider = document.getElementById('journeySlider');
    if (journeySlider) {
      journeySlider.addEventListener('input', (e) => {
        window.ND_INTERACTIONS.setJourneyStop(parseInt(e.target.value, 10));
      });
    }

    // Highway SOS Controls
    const sosPlayBtn = document.getElementById('sosPlayBtn');
    if (sosPlayBtn) sosPlayBtn.addEventListener('click', () => window.ND_INTERACTIONS.toggleSosPlay());

    document.querySelectorAll('[data-sos-stage]').forEach((btn) => {
      btn.addEventListener('click', () =>
        window.ND_INTERACTIONS.setSosStage(parseInt(btn.getAttribute('data-sos-stage'), 10))
      );
    });

    // Role Tabs & App Preview Tabs
    document.querySelectorAll('[data-role-tab]').forEach((btn) => {
      btn.addEventListener('click', () => window.ND_INTERACTIONS.selectRole(btn.getAttribute('data-role-tab')));
    });

    document.querySelectorAll('[data-preview-tab]').forEach((btn) => {
      btn.addEventListener('click', () => window.ND_INTERACTIONS.setPreviewTab(btn.getAttribute('data-preview-tab')));
    });

    // Official Download Triggers + Confirmation Modal
    document.querySelectorAll('[data-download-platform]').forEach((link) => {
      link.addEventListener('click', () => {
        window.ND_INTERACTIONS.openDownloadModal(link.getAttribute('data-download-platform'));
      });
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => window.ND_INTERACTIONS.closeDownloadModal());
    });

    const modal = document.getElementById('downloadModal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) window.ND_INTERACTIONS.closeDownloadModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        window.ND_INTERACTIONS.closeDownloadModal();
        if (langMenu) langMenu.hidden = true;
      }
    });
  }

  function boot() {
    bindGlobalControls();
    window.ND_INTERACTIONS.init();
    window.ND_MAP.init();

    window.ND_I18N.onLanguageChange(updateCinemaButtonText);
    window.ND_I18N.applyLanguage(window.ND_I18N.getLang());

    initScrollReveal();

    // Non-blocking 3D hero initialization after initial paint
    const start3D = () => {
      if (window.ND_HIGHWAY) window.ND_HIGHWAY.init();
    };
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(start3D, { timeout: 600 });
    } else {
      window.setTimeout(start3D, 60);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
