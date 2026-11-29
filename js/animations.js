/* ==========================================================================
   NYUK'S AM GENERATOR PRO — GSAP + SCROLLTRIGGER + LENIS ENGINE (animations.js)
   Implements:
   1. Lenis Smooth Scroll synced with GSAP ScrollTrigger
   2. Word-by-word title reveal on scroll (.gsap-title)
   3. Staggered Liquid Glass card entrance (.gsap-card, .lg-surface)
   4. Real-time cursor-tracked 3D specular dome reflection (--mx, --my)
   ========================================================================== */

(function () {
  'use strict';

  let lenisInstance = null;

  /* ------------------------------------------------------------------------
     1. LENIS SMOOTH SCROLL + GSAP TICKER SYNC
     ------------------------------------------------------------------------ */
  function initLenis() {
    if (!window.Lenis) return;

    lenisInstance = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.8,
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
     2. GSAP + SCROLLTRIGGER: WORD-BY-WORD TITLE REVEAL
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
          y: 22,
          rotateX: -35,
          filter: 'blur(6px)',
        },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          filter: 'blur(0px)',
          duration: 0.65,
          stagger: 0.065,
          ease: 'back.out(1.5)',
          scrollTrigger: window.ScrollTrigger
            ? {
                trigger: titleEl,
                start: 'top 90%',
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
        y: 28,
        scale: 0.96,
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.6,
        stagger: 0.075,
        ease: 'power3.out',
        clearProps: 'transform',
      }
    );
  }

  /* ------------------------------------------------------------------------
     4. INTERACTIVE LIQUID GLASS CURSOR DOME GLARE (--mx, --my)
     ------------------------------------------------------------------------ */
  function initGlassCursorGlare() {
    document.addEventListener(
      'pointermove',
      (e) => {
        const surfaces = document.querySelectorAll('.lg-surface');
        surfaces.forEach((card) => {
          const rect = card.getBoundingClientRect();
          if (
            e.clientX >= rect.left - 120 &&
            e.clientX <= rect.right + 120 &&
            e.clientY >= rect.top - 120 &&
            e.clientY <= rect.bottom + 120
          ) {
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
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
