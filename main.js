/* ═══════════════════════════════════════════════════════════
   HUMAN AFTER ALL — Main JavaScript v2
   Particles · Parallax · Scroll Reveals · Lightbox · Stats
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ── UTILS ─────────────────────────────────────────────── */
const $ = id => document.getElementById(id);
const qs = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
function lerp(a, b, t) { return a + (b - a) * t; }

/* ══════════════════════════════════════════════════════════
   PARTICLE SYSTEM — White Orbs
══════════════════════════════════════════════════════════ */
(function initParticles() {
  const canvas = $('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function mkParticle() {
    return {
      x:    rand(0, W),
      y:    rand(0, H),
      size: rand(1.2, 4.2),
      vx:   rand(-0.12, 0.12),
      vy:   rand(-0.12, 0.12),
      opacity:       rand(0.05, 0.38),
      opacityTarget: rand(0.04, 0.42),
      opacityDelta:  rand(0.0015, 0.005),
      life:    0,
      maxLife: rand(250, 700),
    };
  }

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function init() {
    resize();
    particles = Array.from({ length: 90 }, mkParticle);
    particles.forEach(p => { p.y = rand(0, H); });
  }

  function drawParticle(p) {
    const ageRatio = p.life / p.maxLife;
    let alpha = p.opacity;
    if (ageRatio < 0.08) alpha *= ageRatio / 0.08;
    if (ageRatio > 0.82) alpha *= 1 - (ageRatio - 0.82) / 0.18;
    if (alpha <= 0) return;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

    // Glowing white halo for floating orbs
    ctx.shadowBlur  = p.size * 3.5;
    ctx.shadowColor = `rgba(255, 255, 255, ${alpha * 0.45})`;

    ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach((p, i) => {
      p.life++;
      p.x  += p.vx;
      p.y  += p.vy;
      p.vx += rand(-0.0012, 0.0012);
      p.vx  = Math.max(-0.25, Math.min(0.25, p.vx));
      p.vy += rand(-0.0012, 0.0012);
      p.vy  = Math.max(-0.25, Math.min(0.25, p.vy));

      if (Math.abs(p.opacity - p.opacityTarget) < 0.004)
        p.opacityTarget = rand(0.04, 0.42);
      p.opacity += (p.opacityTarget - p.opacity) * p.opacityDelta;

      drawParticle(p);

      if (p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20 || p.life >= p.maxLife) {
        particles[i] = mkParticle();
      }
    });
    requestAnimationFrame(tick);
  }

  init();
  tick();
  window.addEventListener('resize', init, { passive: true });
})();

/* ══════════════════════════════════════════════════════════
   NAVBAR — scroll state + mobile toggle + active sections
══════════════════════════════════════════════════════════ */
(function initNav() {
  const navbar    = $('navbar');
  const hamburger = $('hamburger');
  const navLinks  = $('navLinks');
  const navAnchors = qsa('.nav-link[data-section]');
  const sections   = qsa('section[id]');

  function onScroll() {
    const sy = window.scrollY;
    navbar.classList.toggle('scrolled', sy > 30);

    // Highlight active section
    let current = '';
    sections.forEach(sec => {
      if (sy >= sec.offsetTop - 120) current = sec.id;
    });
    navAnchors.forEach(a => {
      a.classList.toggle('active', a.dataset.section === current);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  hamburger?.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(open));
  });

  qsa('.nav-link').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', e => {
    if (navLinks.classList.contains('open') && !navbar.contains(e.target)) {
      navLinks.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
    }
  });
})();

/* ══════════════════════════════════════════════════════════
   HERO PARALLAX — world section only
   (Hero bg is handled purely by CSS scale — no JS conflict)
══════════════════════════════════════════════════════════ */
(function initHeroParallax() {
  const worldBg = $('worldBg');
  if (!worldBg) return;

  let scrollY = 0, ticking = false;

  function update() {
    // World section: subtle upward drift as user scrolls past it
    const worldSection = worldBg.closest('.world');
    if (worldSection) {
      const relY = scrollY - worldSection.offsetTop + window.innerHeight;
      worldBg.style.transform = `translateY(${relY * 0.08}px)`;
    }
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
})();

/* ══════════════════════════════════════════════════════════
   SCROLL REVEAL (IntersectionObserver)
══════════════════════════════════════════════════════════ */
(function initReveal() {
  const els = qsa('.reveal');
  if (!els.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in-view');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.10, rootMargin: '0px 0px -50px 0px' });

  els.forEach(el => io.observe(el));
})();

/* ══════════════════════════════════════════════════════════
   ANIMATED STAT COUNTERS
══════════════════════════════════════════════════════════ */
(function initCounters() {
  const counters = qsa('[data-target]');
  if (!counters.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el     = e.target;
      const target = parseInt(el.dataset.target, 10);
      const dur    = 1600;
      const start  = performance.now();

      (function step(now) {
        const t = Math.min((now - start) / dur, 1);
        const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        el.textContent = Math.round(eased * target);
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = target;
      })(start);

      io.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => io.observe(el));
})();

/* ══════════════════════════════════════════════════════════
   LIGHTBOX
══════════════════════════════════════════════════════════ */
(function initLightbox() {
  const lightbox  = $('lightbox');
  const lbImg     = $('lbImg');
  const lbCaption = $('lbCaption');
  const lbClose   = $('lbClose');
  const lbPrev    = $('lbPrev');
  const lbNext    = $('lbNext');
  const lbBackdrop = $('lbBackdrop');
  if (!lightbox || !lbImg) return;

  let items   = [];
  let current = 0;

  // Dynamically gather items so new ones added later are included
  function refreshItems() {
    items = qsa('.media-item');
  }

  function open(index) {
    refreshItems();
    if (!items.length) return;
    current = ((index % items.length) + items.length) % items.length;
    const item = items[current];
    const img  = qs('img', item);
    const cap  = qs('.mc-title', item);

    lbImg.src            = img?.src   ?? '';
    lbImg.alt            = img?.alt   ?? '';
    lbCaption.textContent = cap?.textContent ?? '';

    lightbox.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    lightbox.setAttribute('hidden', '');
    document.body.style.overflow = '';
    // Delay clearing src to avoid flash on re-open
    setTimeout(() => { if (lightbox.hasAttribute('hidden')) lbImg.src = ''; }, 300);
  }

  // Use event delegation so dynamically added media items work
  document.addEventListener('click', e => {
    const item = e.target.closest('.media-item');
    if (item && !lightbox.contains(e.target)) {
      refreshItems();
      open(items.indexOf(item));
    }
  });
  document.addEventListener('keydown', e => {
    if (e.target.closest?.('.media-item') && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
    }
  });

  // Keyboard for opened media
  document.querySelectorAll('.media-item').forEach((item, i) => {
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
    });
  });

  lbClose?.addEventListener('click', close);
  lbBackdrop?.addEventListener('click', close);
  lbPrev?.addEventListener('click', () => open(current - 1));
  lbNext?.addEventListener('click', () => open(current + 1));

  document.addEventListener('keydown', e => {
    if (lightbox.hasAttribute('hidden')) return;
    if (e.key === 'Escape')     close();
    if (e.key === 'ArrowLeft')  open(current - 1);
    if (e.key === 'ArrowRight') open(current + 1);
  });
})();

/* ══════════════════════════════════════════════════════════
   TRAILER MODAL
══════════════════════════════════════════════════════════ */
(function initTrailerModal() {
  const modal    = $('trailerModal');
  const backdrop = $('tmBackdrop');
  const closeBtn = $('tmClose');
  if (!modal) return;

  function open()  { modal.removeAttribute('hidden'); document.body.style.overflow = 'hidden'; }
  function close() { modal.setAttribute('hidden', ''); document.body.style.overflow = ''; }

  $('trailerBtn')?.addEventListener('click', e => { e.preventDefault(); open(); });
  backdrop?.addEventListener('click', close);
  closeBtn?.addEventListener('click', close);
  document.addEventListener('keydown', e => {
    if (!modal.hasAttribute('hidden') && e.key === 'Escape') close();
  });
})();

/* ══════════════════════════════════════════════════════════
   RANDOM RED FLICKER EFFECT (Disabled)
══════════════════════════════════════════════════════════ */
(function initFlicker() {
  // Flicker effect disabled for realistic, clean aesthetics
})();

/* ══════════════════════════════════════════════════════════
   SMOOTH ANCHOR SCROLLING
══════════════════════════════════════════════════════════ */
document.addEventListener('click', e => {
  const anchor = e.target.closest('a[href^="#"]');
  if (!anchor) return;
  const href   = anchor.getAttribute('href');
  if (href === '#') return; // don't intercept plain # links
  const target = document.querySelector(href);
  if (!target) return;
  e.preventDefault();
  const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 68;
  window.scrollTo({ top: target.offsetTop - navH + 1, behavior: 'smooth' });
});

/* ══════════════════════════════════════════════════════════
   WISHLIST BUTTON — subtle pulse glow
══════════════════════════════════════════════════════════ */
(function initWishlistPulse() {
  const btn = $('wishlistBtn');
  if (!btn) return;
  const s = document.createElement('style');
  s.textContent = `
    @keyframes wishlistPulse {
      0%,100% { box-shadow: 0 0 0 rgba(192,57,43,0); }
      50%      { box-shadow: 0 0 28px rgba(192,57,43,0.5), 0 0 56px rgba(192,57,43,0.18); }
    }
  `;
  document.head.appendChild(s);
  setTimeout(() => { btn.style.animation = 'wishlistPulse 3.5s ease-in-out infinite'; }, 2500);
})();

/* ══════════════════════════════════════════════════════════
   LOGO PARALLAX — subtle vertical drift on mouse
══════════════════════════════════════════════════════════ */
(function initLogoDrift() {
  const logo = qs('.hero-logo-img');
  if (!logo) return;
  if (window.matchMedia('(hover: none)').matches) return;

  let mx = 0, my = 0, lx = 0, ly = 0, raf;

  document.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth  - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  (function drift() {
    lx = lerp(lx, mx, 0.04);
    ly = lerp(ly, my, 0.04);
    logo.style.transform = `translate(${lx * 6}px, ${ly * 4}px)`;
    requestAnimationFrame(drift);
  })();
})();

/* ══════════════════════════════════════════════════════════
   CURSOR TRAIL (desktop only, subtle red)
══════════════════════════════════════════════════════════ */
(function initCursorTrail() {
  if (window.matchMedia('(hover: none)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const dot = document.createElement('div');
  Object.assign(dot.style, {
    position:       'fixed',
    width:          '5px',
    height:         '5px',
    borderRadius:   '50%',
    background:     'rgba(192,57,43,0.7)',
    pointerEvents:  'none',
    zIndex:         '9998',
    transform:      'translate(-50%,-50%)',
    filter:         'blur(1.5px)',
    boxShadow:      '0 0 10px rgba(192,57,43,0.8)',
    opacity:        '0',
    transition:     'opacity 0.3s',
  });
  document.body.appendChild(dot);

  let mx = 0, my = 0, tx = 0, ty = 0, vis = false;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if (!vis) { dot.style.opacity = '1'; vis = true; }
  }, { passive: true });
  document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; vis = false; });

  (function animate() {
    tx = lerp(tx, mx, 0.18);
    ty = lerp(ty, my, 0.18);
    dot.style.left = tx + 'px';
    dot.style.top  = ty + 'px';
    requestAnimationFrame(animate);
  })();
})();

/* ══════════════════════════════════════════════════════════
   DYNAMIC IMAGE LOADER
   Call window.HAA.addWorldImages([{src, title, tag}]) 
   to inject new images into the media grid after page load
══════════════════════════════════════════════════════════ */
window.HAA = window.HAA || {};
window.HAA.addWorldImages = function(imageList) {
  const grid = $('mediaGrid');
  if (!grid || !imageList || !imageList.length) return;

  // Clear placeholder images if replacing
  imageList.forEach((item, i) => {
    const fig = document.createElement('figure');
    fig.className = 'media-item reveal';
    fig.id        = `mitem-dynamic-${i}`;
    fig.tabIndex  = 0;
    fig.setAttribute('role', 'button');
    fig.setAttribute('aria-label', `View ${item.title || 'screenshot'}`);
    fig.style.setProperty('--cd', `${i * 0.1}s`);

    fig.innerHTML = `
      <img src="${item.src}" alt="${item.alt || item.title || 'World screenshot'}" loading="lazy"/>
      <figcaption class="media-cap">
        <span class="mc-tag">${item.tag || 'World'}</span>
        <span class="mc-title">${item.title || ''}</span>
      </figcaption>
      <div class="media-zoom-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/>
          <path d="m21 21-4.35-4.35M11 8v6M8 11h6"/>
        </svg>
      </div>
    `;

    grid.appendChild(fig);
  });

  // Re-observe new elements for reveal
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in-view');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  grid.querySelectorAll('.reveal:not(.in-view)').forEach(el => io.observe(el));
};

/* ══════════════════════════════════════════════════════════
   DEV LOG
══════════════════════════════════════════════════════════ */
console.log('%c HUMAN AFTER ALL 💀 ', 'background:#8b1111;color:#fff;font-family:monospace;font-size:14px;padding:6px 12px;border-radius:4px;');
console.log('%c Survive. Discover. Endure. ', 'color:#c0392b;font-family:monospace;font-size:11px;letter-spacing:2px;');
console.log('%c To add world images call: window.HAA.addWorldImages([{src, title, tag}]) ', 'color:#888;font-family:monospace;font-size:10px;');

/* ══════════════════════════════════════════════════════════
   COOKIE CONSENT & LANGUAGE MANAGER
   ══════════════════════════════════════════════════════════ */
(function initConsentManager() {
  const modal = $('consentModal');
  const btnLangEN = $('btnLangEN');
  const btnLangDE = $('btnLangDE');
  const btnAcceptAll = $('btnAcceptAll');
  const btnAcceptSelected = $('btnAcceptSelected');
  const btnDeclineAll = $('btnDeclineAll');
  const cookieSettingsBtn = $('cookieSettingsBtn');
  const cmClose = $('cmClose');
  const cmBackdrop = $('cmBackdrop');
  
  const cookieEssential = $('cookieEssential');
  const cookieAnalytics = $('cookieAnalytics');
  const cookieMarketing = $('cookieMarketing');

  let currentLang = localStorage.getItem('haa_language');
  
  // Auto-detect browser language if not set
  if (!currentLang) {
    let browserLang = navigator.language || navigator.userLanguage;
    currentLang = 'en';
    if (browserLang) {
      browserLang = browserLang.substring(0, 2).toLowerCase();
      if (browserLang === 'de') {
        currentLang = 'de';
      }
    }
  }

  // Set initial language
  setLanguage(currentLang);

  // Check if consent is saved
  const consentSaved = localStorage.getItem('haa_consent_saved');
  if (!consentSaved) {
    showModal(false);
  } else {
    // Load saved settings
    const analyticsConsent = localStorage.getItem('haa_consent_analytics') === 'true';
    const marketingConsent = localStorage.getItem('haa_consent_marketing') === 'true';
    
    if (cookieAnalytics) cookieAnalytics.checked = analyticsConsent;
    if (cookieMarketing) cookieMarketing.checked = marketingConsent;
  }

  // Language Button listeners
  btnLangEN?.addEventListener('click', () => setLanguage('en'));
  btnLangDE?.addEventListener('click', () => setLanguage('de'));

  // Reopen via footer
  cookieSettingsBtn?.addEventListener('click', e => {
    e.preventDefault();
    showModal(true);
  });

  // Action listeners
  btnAcceptAll?.addEventListener('click', () => {
    saveConsent(true, true);
    hideModal();
  });

  btnAcceptSelected?.addEventListener('click', () => {
    const analytics = cookieAnalytics ? cookieAnalytics.checked : false;
    const marketing = cookieMarketing ? cookieMarketing.checked : false;
    saveConsent(analytics, marketing);
    hideModal();
  });

  btnDeclineAll?.addEventListener('click', () => {
    saveConsent(false, false);
    hideModal();
  });

  // Modal dismiss buttons if user triggered reopening or settings already exist
  cmClose?.addEventListener('click', hideModal);
  
  cmBackdrop?.addEventListener('click', () => {
    if (localStorage.getItem('haa_consent_saved') === 'true') {
      hideModal();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modal.hasAttribute('hidden') && localStorage.getItem('haa_consent_saved') === 'true') {
      hideModal();
    }
  });

  // Helper functions
  function showModal(isUserTriggered = false) {
    modal?.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';

    // Allow closing only if preferences have been saved previously or if user manually opened it
    const alreadySaved = localStorage.getItem('haa_consent_saved') === 'true';
    if (isUserTriggered || alreadySaved) {
      cmClose?.removeAttribute('hidden');
      if (cmBackdrop) cmBackdrop.style.cursor = 'pointer';
    } else {
      cmClose?.setAttribute('hidden', '');
      if (cmBackdrop) cmBackdrop.style.cursor = 'default';
    }
  }

  function hideModal() {
    modal?.setAttribute('hidden', '');
    document.body.style.overflow = '';
  }

  function saveConsent(analytics, marketing) {
    localStorage.setItem('haa_consent_saved', 'true');
    localStorage.setItem('haa_consent_analytics', String(analytics));
    localStorage.setItem('haa_consent_marketing', String(marketing));
    localStorage.setItem('haa_language', currentLang);

    if (cookieAnalytics) cookieAnalytics.checked = analytics;
    if (cookieMarketing) cookieMarketing.checked = marketing;

    console.log(`[Consent Manager] Saved: Lang=${currentLang}, Analytics=${analytics}, Marketing=${marketing}`);
  }

  function setLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    
    // Update active button state
    if (lang === 'de') {
      btnLangDE?.classList.add('active');
      btnLangEN?.classList.remove('active');
    } else {
      btnLangEN?.classList.add('active');
      btnLangDE?.classList.remove('active');
    }

    const dict = window.HAA_TRANSLATIONS ? window.HAA_TRANSLATIONS[lang] : null;
    if (!dict) {
      console.warn(`[Localization] Dictionary not found for language: ${lang}`);
      return;
    }

    // Update title
    if (dict["doc.title"]) {
      document.title = dict["doc.title"];
    }

    // Translate marked elements
    qsa('[data-t]').forEach(el => {
      const key = el.getAttribute('data-t');
      const translation = dict[key];
      if (translation !== undefined) {
        // Fix: If translation itself contains HTML formatting tags, update innerHTML directly
        // to prevent parsing it as plain text and escaping, which ruins layout hierarchy.
        if (translation.includes('<')) {
          el.innerHTML = translation;
        } else {
          // Safe translation that preserves SVG icons and other children
          let textNodeFound = false;
          
          // Try to find a direct text node child
          for (let i = 0; i < el.childNodes.length; i++) {
            let child = el.childNodes[i];
            if (child.nodeType === Node.TEXT_NODE && child.textContent.trim().length > 0) {
              // Found a text node containing content, replace it while keeping spacing
              const originalVal = child.nodeValue;
              const trimmed = originalVal.trim();
              child.nodeValue = originalVal.replace(trimmed, translation);
              textNodeFound = true;
              break;
            }
          }

          // If no direct text node containing text was found
          if (!textNodeFound) {
            if (el.children.length === 0) {
              // No children, safe to update textContent
              el.textContent = translation;
            } else {
              // If it has children but no text node, append a text node
              const newText = document.createTextNode(translation);
              el.appendChild(newText);
            }
          }
        }
      }
    });

    // Translate aria labels
    qsa('[data-t-aria]').forEach(el => {
      const key = el.getAttribute('data-t-aria');
      const translation = dict[key];
      if (translation !== undefined) {
        el.setAttribute('aria-label', translation);
      }
    });

    // Save language to local storage instantly so page preview holds
    localStorage.setItem('haa_language', lang);
  }
})();

/* ════════════════════════════════════════════════════════
   FAQ ACCORDION
════════════════════════════════════════════════════════ */
(function initFAQ() {
  const items = qsa('.faq-item');
  if (!items.length) return;

  items.forEach(item => {
    const btn  = qs('.faq-question', item);
    const body = qs('.faq-body', item);
    if (!btn || !body) return;

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all other open items
      items.forEach(other => {
        if (other !== item && other.classList.contains('open')) {
          other.classList.remove('open');
          const otherBtn  = qs('.faq-question', other);
          const otherBody = qs('.faq-body', other);
          otherBtn?.setAttribute('aria-expanded', 'false');
          otherBody?.setAttribute('hidden', '');
        }
      });

      if (isOpen) {
        item.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        body.setAttribute('hidden', '');
      } else {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        body.removeAttribute('hidden');
      }
    });

    // Keyboard support
    btn.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        btn.click();
      }
    });
  });
})();
