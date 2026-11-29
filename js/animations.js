/* ==========================================================================
   NYUK'S AM GENERATOR PRO — GSAP + SCROLLTRIGGER + LENIS ENGINE (60FPS OPTIMIZED)
   Implements:
   1. Lenis Smooth Scroll synced with GSAP ScrollTrigger
   2. Word-by-word title reveal on scroll (.gsap-title) without heavy CSS blur
   3. Staggered Liquid Glass card entrance (.gsap-card, .lg-surface)
   4. Zero-reflow rAF cursor dome reflection on hovered card only (--mx, --my)
   ========================================================================== */

(function () {
  'use strict';

  let lenisInstance = null;

  /* ------------------------------------------------------------------------
     1. LENIS SMOOTH SCROLL + GSAP TICKER SYNC
     ------------------------------------------------------------------------ */
  function initLenis() {
    if (!window.Lenis || lenisInstance) return;

    lenisInstance = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.6,
    });

    window.lenis = lenisInstance;

    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      lenisInstance.on('scroll', ScrollTrigger.update);

      gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenisInstance.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  /* ------------------------------------------------------------------------
     2. GSAP + SCROLLTRIGGER: WORD-BY-WORD TITLE REVEAL (60FPS GPU COMPOSITED)
     ------------------------------------------------------------------------ */
  function splitAndAnimateTitles(scope = document) {
    if (!window.gsap) return;

    const titles = scope.querySelectorAll('.gsap-title');
    titles.forEach((titleEl) => {
      if (!titleEl.dataset.splitDone) {
        const rawText = titleEl.textContent.trim();
        const words = rawText.split(/\s+/);
        titleEl.innerHTML = words
          .map((w) => `<span class="word-span mr-[0.26em]">${w}</span>`)
          .join('');
        titleEl.dataset.splitDone = 'true';
      }

      const wordSpans = titleEl.querySelectorAll('.word-span');
      if (wordSpans.length === 0) return;

      gsap.fromTo(
        wordSpans,
        {
          opacity: 0,
          y: 18,
          scale: 0.94,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.52,
          stagger: 0.055,
          ease: 'back.out(1.5)',
          scrollTrigger: window.ScrollTrigger
            ? {
                trigger: titleEl,
                start: 'top 92%',
                toggleActions: 'play none none none',
              }
            : undefined,
        }
      );
    });
  }

  /* ------------------------------------------------------------------------
     3. GSAP + SCROLLTRIGGER: LIQUID GLASS CARD ENTRANCE
     ------------------------------------------------------------------------ */
  function animateGlassCards(scope = document) {
    if (!window.gsap) return;

    const cards = scope.querySelectorAll('.gsap-card, #toolsCatalogGrid > .lg-surface, #animeGrid > .lg-surface, #agentsGrid > .lg-surface');
    if (cards.length === 0) return;

    gsap.fromTo(
      cards,
      {
        opacity: 0,
        y: 22,
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.48,
        stagger: 0.055,
        ease: 'power2.out',
        clearProps: 'transform',
      }
    );
  }

  /* ------------------------------------------------------------------------
     4. ZERO-THRASHING CURSOR DOME GLARE (Single hovered card via rAF)
     ------------------------------------------------------------------------ */
  function initGlassCursorGlare() {
    let rafPending = false;
    let lastEvent = null;

    document.addEventListener(
      'pointermove',
      (e) => {
        lastEvent = e;
        if (rafPending) return;
        rafPending = true;

        requestAnimationFrame(() => {
          rafPending = false;
          if (!lastEvent || !lastEvent.target || typeof lastEvent.target.closest !== 'function') return;
          const card = lastEvent.target.closest('.lg-surface');
          if (!card) return;

          const rect = card.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const x = ((lastEvent.clientX - rect.left) / rect.width) * 100;
            const y = ((lastEvent.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty('--mx', `${x.toFixed(1)}%`);
            card.style.setProperty('--my', `${y.toFixed(1)}%`);
          }
        });
      },
      { passive: true }
    );
  }

  function refreshPageAnimations(pageEl) {
    splitAndAnimateTitles(pageEl);
    animateGlassCards(pageEl);
    if (window.ScrollTrigger) {
      ScrollTrigger.refresh();
    }
  }

  function initAll() {
    initLenis();
    initGlassCursorGlare();
    const activePage = document.querySelector('.app-page.active') || document;
    splitAndAnimateTitles(activePage);
    animateGlassCards(activePage);
  }

  window.NyuksAnimations = {
    initAll,
    refreshPageAnimations,
  };
})();
