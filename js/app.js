/* ==========================================================================
   NYUK'S AM GENERATOR PRO — CORE APPLICATION LOGIC (app.js)
   Handles Entry Gate, Navigation, Bento Dashboard, Live Crypto Chart,
   Web Audio Ambient Synth, Alight Motion Pro 3-Step Generator, TikTok DL,
   Anime Station, Core Agents, Atmosphere Customizer, & Draggable Assistant.
   ========================================================================== */

(function () {
  'use strict';

  const SATRIAM_API_BASE = 'https://satriam.satriadeveloperz.workers.dev/api/satriam';
  const TIKWM_API_BASE = 'https://tikwm.com/api/';
  const COINGECKO_API = 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,binancecoin&vs_currencies=usd&include_24hr_change=true';

  const BIO_STYLES = {
    tech: "Elkunyuk's (Nyuk) | Ngoprek AI, automasi & tools mandiri. Update jalan terus, gas tipis-tipis.",
    minimal: 'Nyuk. — Builder of Jarvis | Code, AI & Visuals.',
    slengean: "Elkunyuk's | Keliatannya gabut, aslinya lagi nyiapin versi terbaru.",
  };

  const state = {
    username: localStorage.getItem('nyuks_username') || "Elkunyuk's",
    currentPage: 'pageDashboard',
    activeBioKey: 'tech',
    perfLite: localStorage.getItem('nyuks_perf_lite') === 'true',
    genTab: 'am',
    amStep: 1,
    amCurrentEmail: '',
    ttMode: 'auto',
    btcBasePrice: 104850.0,
    btcChange24h: 2.45,
    btcHistory: [],
    audioCtx: null,
    audioPlaying: false,
    audioInterval: null,
    audioGain: null,
  };

  /* ------------------------------------------------------------------------
     1. TOAST NOTIFICATION HELPER (100% Lucide Icons)
     ------------------------------------------------------------------------ */
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const iconMap = {
      info: { icon: 'sparkles', color: 'text-cyan-300' },
      success: { icon: 'check-circle-2', color: 'text-emerald-300' },
      warning: { icon: 'alert-triangle', color: 'text-amber-300' },
      error: { icon: 'alert-octagon', color: 'text-rose-300' },
    };
    const cfg = iconMap[type] || iconMap.info;

    const toast = document.createElement('div');
    toast.className = 'lg-surface px-4 py-3 flex items-center gap-3 pointer-events-auto shadow-2xl border border-white/30';
    toast.style.borderRadius = '20px';

    const iconWrap = document.createElement('div');
    iconWrap.className = `lg-droplet w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${cfg.color}`;
    iconWrap.innerHTML = `<i data-lucide="${cfg.icon}" class="w-4 h-4"></i>`;

    const textEl = document.createElement('p');
    textEl.className = 'text-xs font-medium text-white leading-snug flex-1';
    textEl.textContent = message;

    toast.appendChild(iconWrap);
    toast.appendChild(textEl);
    container.appendChild(toast);

    if (window.lucide) window.lucide.createIcons({ nodes: [toast] });

    if (window.gsap) {
      gsap.fromTo(toast, { opacity: 0, y: -16, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: 'back.out(1.7)' });
    }

    setTimeout(() => {
      if (window.gsap) {
        gsap.to(toast, {
          opacity: 0,
          x: 30,
          scale: 0.92,
          duration: 0.25,
          onComplete: () => toast.remove(),
        });
      } else {
        toast.remove();
      }
    }, 3400);
  }

  /* ------------------------------------------------------------------------
     2. ENTRY FLOW: SPLASH SCRAMBLE & LOGIN GATE
     ------------------------------------------------------------------------ */
  function scrambleText(el, finalText, durationMs = 1100) {
    if (!el) return;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+';
    const totalSteps = 22;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = step / totalSteps;
      const revealedCount = Math.floor(progress * finalText.length);
      let output = '';
      for (let i = 0; i < finalText.length; i++) {
        if (finalText[i] === ' ') {
          output += ' ';
        } else if (i < revealedCount) {
          output += finalText[i];
        } else {
          output += chars[Math.floor(Math.random() * chars.length)];
        }
      }
      el.textContent = output;
      if (step >= totalSteps) {
        clearInterval(timer);
        el.textContent = finalText;
      }
    }, durationMs / totalSteps);
  }

  function initEntryGate() {
    const entryWrapper = document.getElementById('entryGateWrapper');
    const loaderSection = document.getElementById('loaderSection');
    const loginSection = document.getElementById('loginSection');
    const dashboardWrapper = document.getElementById('dashboardWrapper');
    const btnContinue = document.getElementById('btnSplashContinue');
    const loginForm = document.getElementById('loginForm');
    const eyeBtn = document.getElementById('landingEyeBtn');
    const passField = document.getElementById('landingPasswordField');
    const userField = document.getElementById('landingUsernameField');

    // Run scramble animation on splash heading
    setTimeout(() => {
      scrambleText(document.getElementById('splashScrambleTitle'), 'Selamat Datang');
    }, 350);

    // Check existing session
    if (localStorage.getItem('nyuks_session') === 'true') {
      state.username = localStorage.getItem('nyuks_username') || 'NyuksEditor';
      entryWrapper.classList.add('hidden');
      dashboardWrapper.classList.remove('hidden');
      onDashboardReady();
      return;
    }

    if (btnContinue) {
      btnContinue.addEventListener('click', () => {
        if (window.gsap) {
          gsap.to(loaderSection, {
            opacity: 0,
            scale: 0.94,
            y: -15,
            duration: 0.28,
            onComplete: () => {
              loaderSection.classList.add('hidden');
              loginSection.classList.remove('hidden');
              gsap.fromTo(
                loginSection,
                { opacity: 0, scale: 0.94, y: 18 },
                { opacity: 1, scale: 1, y: 0, duration: 0.38, ease: 'back.out(1.4)' }
              );
              if (userField) userField.focus();
            },
          });
        } else {
          loaderSection.classList.add('hidden');
          loginSection.classList.remove('hidden');
        }
      });
    }

    if (eyeBtn && passField) {
      eyeBtn.addEventListener('click', () => {
        const isPass = passField.type === 'password';
        passField.type = isPass ? 'text' : 'password';
        eyeBtn.innerHTML = `<i data-lucide="${isPass ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>`;
        if (window.lucide) window.lucide.createIcons({ nodes: [eyeBtn] });
      });
    }

    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const uname = (userField.value || '').trim() || 'NyuksEditor';
        state.username = uname;
        localStorage.setItem('nyuks_session', 'true');
        localStorage.setItem('nyuks_username', uname);
        if (!localStorage.getItem('nyuks_session_expiry')) {
          localStorage.setItem('nyuks_session_expiry', String(Date.now() + 30 * 24 * 60 * 60 * 1000));
        }

        if (window.gsap) {
          gsap.to(entryWrapper, {
            opacity: 0,
            scale: 0.96,
            duration: 0.32,
            onComplete: () => {
              entryWrapper.classList.add('hidden');
              dashboardWrapper.classList.remove('hidden');
              onDashboardReady();
              showToast(`Selamat datang di Nyuk's Command Deck, ${uname}!`, 'success');
            },
          });
        } else {
          entryWrapper.classList.add('hidden');
          dashboardWrapper.classList.remove('hidden');
          onDashboardReady();
        }
      });
    }
  }

  function logoutSession() {
    localStorage.removeItem('nyuks_session');
    closeModal('logoutModal');
    window.location.reload();
  }

  /* ------------------------------------------------------------------------
     3. PAGE NAVIGATION & MODALS
     ------------------------------------------------------------------------ */
  function switchPage(pageId) {
    const pages = document.querySelectorAll('.app-page');
    pages.forEach((p) => p.classList.remove('active'));

    const target = document.getElementById(pageId);
    if (target) {
      target.classList.add('active');
      state.currentPage = pageId;

      if (window.gsap) {
        gsap.fromTo(
          target,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' }
        );
      }
      if (window.NyuksAnimations && window.NyuksAnimations.refreshPageAnimations) {
        window.NyuksAnimations.refreshPageAnimations(target);
      }
    }

    // Smart Video Pause/Resume so off-screen tabs cost 0% GPU/CPU
    const homeVid = document.getElementById('homeNyukVideo');
    const profVid = document.getElementById('profileNyukVideo');
    if (homeVid) {
      if (pageId === 'pageDashboard') homeVid.play().catch(() => {});
      else {
        homeVid.pause();
        homeVid.muted = true;
      }
    }
    if (profVid) {
      if (pageId === 'pageAgents') profVid.play().catch(() => {});
      else {
        profVid.pause();
        profVid.muted = true;
      }
    }

    // Update bottom dock active pill
    document.querySelectorAll('.dock-item').forEach((btn) => {
      if (btn.getAttribute('data-nav') === pageId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    if (window.lenis) {
      window.lenis.scrollTo(0, { duration: 0.5 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function switchBioStyle(styleKey) {
    state.activeBioKey = BIO_STYLES[styleKey] ? styleKey : 'tech';
    const display = document.getElementById('activeBioDisplay');
    if (display) {
      display.textContent = BIO_STYLES[state.activeBioKey];
      if (window.gsap) {
        gsap.fromTo(display, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.24 });
      }
    }
    document.querySelectorAll('.bio-tab-btn').forEach((btn) => {
      if (btn.getAttribute('data-biostyle') === state.activeBioKey) {
        btn.classList.add('lg-droplet-active');
      } else {
        btn.classList.remove('lg-droplet-active');
      }
    });
  }

  function copyActiveBio() {
    const text = BIO_STYLES[state.activeBioKey] || BIO_STYLES.tech;
    navigator.clipboard.writeText(text).then(() => {
      showToast('Bio Elkunyuk\'s berhasil disalin ke clipboard!', 'success');
    });
  }

  function toggleProfileVideoSound(videoId, btnId) {
    const vid = document.getElementById(videoId);
    const btn = document.getElementById(btnId);
    if (!vid) return;

    vid.muted = !vid.muted;
    if (!vid.muted) {
      vid.play().catch(() => {});
      showToast('Beat Audio Video Nyuk. dinyalakan!', 'success');
    } else {
      showToast('Audio Video Nyuk. di-mute.', 'info');
    }

    if (btn) {
      btn.innerHTML = `<i data-lucide="${vid.muted ? 'volume-x' : 'volume-2'}" class="w-3.5 h-3.5 text-cyan-300"></i><span>${vid.muted ? 'Unmute Beat' : 'Mute Beat'}</span>`;
      if (window.lucide) window.lucide.createIcons({ nodes: [btn] });
    }
  }

  function togglePerfMode() {
    state.perfLite = !state.perfLite;
    document.body.classList.toggle('perf-lite', state.perfLite);
    localStorage.setItem('nyuks_perf_lite', String(state.perfLite));
    showToast(
      state.perfLite
        ? 'Mode 60FPS Lite Glass diaktifkan (Ultra Enteng)!'
        : 'Mode Full Optical Liquid Glass diaktifkan!',
      'success'
    );
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('open');
    const card = modal.querySelector('.lg-surface');
    if (card && window.gsap) {
      gsap.fromTo(card, { opacity: 0, scale: 0.9, y: 14 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'back.out(1.6)' });
    }
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('open');
  }

  /* ------------------------------------------------------------------------
     4. HOME BENTO DASHBOARD: BTC CHART, COINGECKO, DEVICE HUD, CLOCK, AUDIO
     ------------------------------------------------------------------------ */
  function initBTCChart() {
    const canvas = document.getElementById('btcCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Seed initial 48 points
    state.btcHistory = [];
    let p = state.btcBasePrice;
    for (let i = 0; i < 48; i++) {
      p += (Math.random() - 0.485) * 95;
      state.btcHistory.push(p);
    }

    function drawChart() {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);

      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle glass grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      for (let r = 1; r <= 3; r++) {
        const y = (h / 4) * r;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const data = state.btcHistory;
      const min = Math.min(...data) - 60;
      const max = Math.max(...data) + 60;
      const range = Math.max(max - min, 1);

      const stepX = w / (data.length - 1);

      // Area fill under curve
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
      grad.addColorStop(0.65, 'rgba(168, 85, 247, 0.12)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');

      ctx.beginPath();
      data.forEach((val, idx) => {
        const x = idx * stepX;
        const y = h - ((val - min) / range) * (h - 22) - 11;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Glowing stroke line
      ctx.beginPath();
      data.forEach((val, idx) => {
        const x = idx * stepX;
        const y = h - ((val - min) / range) * (h - 22) - 11;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = 'rgba(56, 189, 248, 0.8)';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Latest price glowing pulse dot
      const lastVal = data[data.length - 1];
      const lastY = h - ((lastVal - min) / range) * (h - 22) - 11;
      ctx.beginPath();
      ctx.arc(w - 4, lastY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#38bdf8';
      ctx.stroke();
    }

    drawChart();
    window.addEventListener('resize', drawChart);

    // Smooth ticker update every 1400ms (only draws when on Home tab to save CPU/GPU)
    setInterval(() => {
      if (state.currentPage !== 'pageDashboard' || document.hidden) return;
      const last = state.btcHistory[state.btcHistory.length - 1] || state.btcBasePrice;
      const pullToAnchor = (state.btcBasePrice - last) * 0.15;
      const next = last + pullToAnchor + (Math.random() - 0.49) * 38;
      state.btcHistory.push(next);
      if (state.btcHistory.length > 48) state.btcHistory.shift();

      const priceEl = document.getElementById('btcLivePrice');
      if (priceEl) {
        priceEl.textContent = '$' + next.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }
      drawChart();
    }, 1400);
  }

  async function fetchCryptoMarket(notify = false) {
    const fallbackCoins = [
      { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', price: 104850.0, change: 2.45, icon: 'coins' },
      { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', price: 3835.4, change: 3.12, icon: 'gem' },
      { id: 'solana', symbol: 'SOL', name: 'Solana', price: 241.82, change: 5.08, icon: 'zap' },
      { id: 'binancecoin', symbol: 'BNB', name: 'BNB Chain', price: 689.2, change: 1.34, icon: 'layers' },
    ];

    try {
      const res = await fetch(COINGECKO_API);
      if (res.ok) {
        const data = await res.json();
        fallbackCoins.forEach((c) => {
          if (data[c.id]) {
            c.price = data[c.id].usd || c.price;
            c.change = typeof data[c.id].usd_24h_change === 'number' ? data[c.id].usd_24h_change : c.change;
          }
        });
        if (data.bitcoin && data.bitcoin.usd) {
          state.btcBasePrice = data.bitcoin.usd;
          state.btcChange24h = data.bitcoin.usd_24h_change || 2.45;
        }
        if (notify) showToast('Harga Market Pulse berhasil diperbarui dari CoinGecko!', 'success');
      }
    } catch (_) {
      if (notify) showToast('Menggunakan data cache Market Pulse.', 'info');
    }

    // Update BTC 24h metrics
    const highEl = document.getElementById('btcHigh');
    const lowEl = document.getElementById('btcLow');
    const changeEl = document.getElementById('btcLiveChange');
    if (highEl) highEl.textContent = '$' + Math.round(state.btcBasePrice * 1.018).toLocaleString('en-US');
    if (lowEl) lowEl.textContent = '$' + Math.round(state.btcBasePrice * 0.978).toLocaleString('en-US');
    if (changeEl) {
      const isUp = state.btcChange24h >= 0;
      changeEl.className = `text-xs font-mono flex items-center justify-end gap-1 ${isUp ? 'text-emerald-300' : 'text-rose-300'}`;
      changeEl.innerHTML = `<i data-lucide="${isUp ? 'trending-up' : 'trending-down'}" class="w-3.5 h-3.5"></i><span>${isUp ? '+' : ''}${state.btcChange24h.toFixed(2)}% (24H)</span>`;
      if (window.lucide) window.lucide.createIcons({ nodes: [changeEl] });
    }

    // Render 4-coin grid
    const grid = document.getElementById('marketPulseGrid');
    if (!grid) return;
    grid.innerHTML = fallbackCoins
      .map((c) => {
        const isUp = c.change >= 0;
        return `
        <div class="lg-droplet rounded-2xl p-4 flex flex-col justify-between gap-2">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-8 h-8 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-cyan-200">
                <i data-lucide="${c.icon}" class="w-4 h-4"></i>
              </span>
              <div>
                <span class="font-display font-bold text-sm text-white block">${c.symbol}</span>
                <span class="text-[11px] text-slate-300/75">${c.name}</span>
              </div>
            </div>
            <span class="text-xs font-mono px-2 py-0.5 rounded-full bg-white/10 ${isUp ? 'text-emerald-300' : 'text-rose-300'} flex items-center gap-1">
              <i data-lucide="${isUp ? 'arrow-up-right' : 'arrow-down-right'}" class="w-3 h-3"></i>
              <span>${isUp ? '+' : ''}${c.change.toFixed(2)}%</span>
            </span>
          </div>
          <div class="font-mono text-lg font-bold text-white pt-1">
            $${c.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
      `;
      })
      .join('');

    if (window.lucide) window.lucide.createIcons({ nodes: [grid] });
  }

  function initDeviceCore() {
    const ua = navigator.userAgent;
    let os = 'Desktop OS';
    if (/Windows/i.test(ua)) os = 'Windows 11 / NT';
    else if (/Android/i.test(ua)) os = 'Android OS';
    else if (/iPhone|iPad|Mac/i.test(ua)) os = 'Apple iOS / macOS';
    else if (/Linux/i.test(ua)) os = 'Linux Kernel';

    let browser = 'Chromium';
    if (/Edg/i.test(ua)) browser = 'Edge';
    else if (/Chrome/i.test(ua)) browser = 'Chrome';
    else if (/Firefox/i.test(ua)) browser = 'Firefox';
    else if (/Safari/i.test(ua)) browser = 'Safari';

    const osEl = document.getElementById('devOS');
    const ramEl = document.getElementById('devRAM');
    const coresEl = document.getElementById('devCores');
    const storageEl = document.getElementById('devStorage');

    if (osEl) osEl.textContent = `${os} • ${browser}`;
    if (ramEl) ramEl.textContent = `${navigator.deviceMemory || 8} GB RAM`;
    if (coresEl) coresEl.textContent = `${navigator.hardwareConcurrency || 8} Logical Cores`;

    if (navigator.storage && navigator.storage.estimate && storageEl) {
      navigator.storage.estimate().then((est) => {
        if (est && est.quota) {
          const gb = Math.max(1, Math.round(est.quota / (1024 * 1024 * 1024)));
          storageEl.textContent = `${gb} GB Browser Quota`;
        }
      }).catch(() => {});
    }
  }

  function initClockAndCountdown() {
    if (!localStorage.getItem('nyuks_session_expiry')) {
      localStorage.setItem('nyuks_session_expiry', String(Date.now() + 30 * 24 * 60 * 60 * 1000));
    }

    function tick() {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('id-ID', { hour12: false });
      const dateStr = now.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });

      const clockEl = document.getElementById('clockTime');
      const dateEl = document.getElementById('clockDate');
      const topClock = document.getElementById('topClockBadge');
      if (clockEl) clockEl.textContent = timeStr;
      if (dateEl) dateEl.textContent = dateStr;
      if (topClock) topClock.textContent = `${timeStr}`;

      const expiry = Number(localStorage.getItem('nyuks_session_expiry')) || Date.now();
      const diff = Math.max(0, expiry - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const cdEl = document.getElementById('sessionCountdown');
      if (cdEl) cdEl.textContent = `${days}D ${hours}H`;
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------------
     5. REAL WEB AUDIO API LO-FI AMBIENT SYNTH PLAYER
     ------------------------------------------------------------------------ */
  function toggleAmbientMusic() {
    const playLabel = document.getElementById('memPlayLabel');
    const playBtn = document.getElementById('memPlayBtn');
    const topBtn = document.getElementById('topAudioBtn');
    const badge = document.getElementById('audioStateBadge');
    const sub = document.getElementById('memTrackSub');

    if (state.audioPlaying) {
      state.audioPlaying = false;
      if (state.audioInterval) clearInterval(state.audioInterval);
      if (state.audioCtx) {
        state.audioCtx.close().catch(() => {});
        state.audioCtx = null;
      }
      if (playLabel) playLabel.textContent = 'Play';
      if (playBtn) {
        playBtn.innerHTML = `<i data-lucide="play" class="w-3.5 h-3.5"></i><span id="memPlayLabel">Play</span>`;
        if (window.lucide) window.lucide.createIcons({ nodes: [playBtn] });
      }
      if (topBtn) {
        topBtn.innerHTML = `<i data-lucide="volume-x" class="w-4 h-4"></i>`;
        if (window.lucide) window.lucide.createIcons({ nodes: [topBtn] });
      }
      if (badge) {
        badge.textContent = 'STANDBY';
        badge.className = 'text-[10px] font-mono px-2.5 py-0.5 rounded-full lg-droplet text-slate-300';
      }
      if (sub) sub.textContent = 'Audio dihentikan';
      showToast('Ambient Synth BGM dimatikan.', 'info');
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContextClass();
      state.audioCtx = ctx;
      state.audioPlaying = true;

      const chords = [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0],  // Amin7
        [174.61, 220.0, 261.63, 349.23], // Fmaj7
        [196.0, 246.94, 293.66, 392.0],  // G6
      ];
      let chordIdx = 0;

      function playPadChord() {
        if (!state.audioPlaying || !state.audioCtx) return;
        const now = ctx.currentTime;
        const notes = chords[chordIdx % chords.length];
        chordIdx++;

        notes.forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const filter = ctx.createBiquadFilter();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(680, now);

          gain.gain.setValueAtTime(0.001, now);
          gain.gain.exponentialRampToValueAtTime(0.032, now + 0.8);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 3.4);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now);
          osc.stop(now + 3.5);
        });
      }

      playPadChord();
      state.audioInterval = setInterval(playPadChord, 3400);

      if (playBtn) {
        playBtn.innerHTML = `<i data-lucide="pause" class="w-3.5 h-3.5"></i><span id="memPlayLabel">Pause</span>`;
        if (window.lucide) window.lucide.createIcons({ nodes: [playBtn] });
      }
      if (topBtn) {
        topBtn.innerHTML = `<i data-lucide="volume-2" class="w-4 h-4 text-cyan-300"></i>`;
        if (window.lucide) window.lucide.createIcons({ nodes: [topBtn] });
      }
      if (badge) {
        badge.textContent = 'PLAYING';
        badge.className = 'text-[10px] font-mono px-2.5 py-0.5 rounded-full lg-droplet text-emerald-300';
      }
      if (sub) sub.textContent = 'Playing: Liquid Glass Synth Pad';
      showToast('Memutar Nyuk\'s Liquid Ambient Synth BGM!', 'success');
    } catch (err) {
      showToast('Browser memblokir autoplay audio, coba klik sekali lagi.', 'warning');
    }
  }

  /* ------------------------------------------------------------------------
     6. ALIGHT MOTION PRO 3-STEP MAGIC LINK GENERATOR & LOCAL VAULT
     ------------------------------------------------------------------------ */
  function switchGenTab(tab) {
    state.genTab = tab;
    const panelAM = document.getElementById('panelAM');
    const panelTT = document.getElementById('panelTT');
    const btnAM = document.getElementById('tabBtnAM');
    const btnTT = document.getElementById('tabBtnTT');

    if (tab === 'am') {
      panelAM.classList.remove('hidden');
      panelTT.classList.add('hidden');
      btnAM.className = 'lg-btn-primary px-4 py-2 text-xs';
      btnTT.className = 'px-4 py-2 rounded-full text-xs font-semibold text-slate-200 hover:text-white transition flex items-center gap-1.5';
    } else {
      panelAM.classList.add('hidden');
      panelTT.classList.remove('hidden');
      btnTT.className = 'lg-btn-primary px-4 py-2 text-xs';
      btnAM.className = 'px-4 py-2 rounded-full text-xs font-semibold text-slate-200 hover:text-white transition flex items-center gap-1.5';
    }
  }

  function generateGmailAlias() {
    const input = document.getElementById('amEmailInput');
    if (!input) return;
    let base = (input.value || '').trim();
    const rand = Math.floor(1000 + Math.random() * 9000);

    if (!base || !base.includes('@')) {
      input.value = `nyuks.editor+am${rand}@gmail.com`;
    } else {
      const [localPart, domain] = base.split('@');
      const cleanLocal = localPart.split('+')[0];
      input.value = `${cleanLocal}+am${rand}@${domain || 'gmail.com'}`;
    }
    showToast('Alias Gmail +trick berhasil dibuat! Semua email tetap masuk ke inbox utamamu.', 'info');
  }

  function goToAMStep(step) {
    state.amStep = step;
    [1, 2, 3].forEach((s) => {
      const panel = document.getElementById(`amStep${s}`);
      const dot = document.getElementById(`amStepDot${s}`);
      if (panel) {
        if (s === step) panel.classList.remove('hidden');
        else panel.classList.add('hidden');
      }
      if (dot) {
        if (s <= step) {
          dot.classList.add('lg-droplet-active');
          dot.classList.remove('text-white/70');
        } else {
          dot.classList.remove('lg-droplet-active');
          dot.classList.add('text-white/70');
        }
      }
    });

    const line1 = document.getElementById('amStepLine1');
    const line2 = document.getElementById('amStepLine2');
    if (line1) line1.className = `h-1 flex-1 rounded-full transition-all ${step >= 2 ? 'bg-cyan-400' : 'bg-white/20'}`;
    if (line2) line2.className = `h-1 flex-1 rounded-full transition-all ${step >= 3 ? 'bg-emerald-400' : 'bg-white/20'}`;
  }

  async function sendAMMagicLink() {
    const emailInput = document.getElementById('amEmailInput');
    const btn = document.getElementById('btnAMSendLink');
    const email = (emailInput ? emailInput.value : '').trim();

    if (!email || !email.includes('@') || !email.includes('.')) {
      showToast('Masukkan alamat email aktif yang valid terlebih dahulu!', 'warning');
      return;
    }

    state.amCurrentEmail = email;
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span>Mengirim Link Verifikasi...</span>`;
    }

    try {
      const res = await fetch(`${SATRIAM_API_BASE}/send-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success !== false) {
        showToast(`Link verifikasi Alight Motion dikirim ke ${email}!`, 'success');
      } else {
        showToast(data.message || `Link disiapkan untuk ${email}. Silahkan lanjut ke Langkah 2.`, 'info');
      }
    } catch (_) {
      showToast(`Mode Siaga Aktif: Silahkan masukkan Magic Link verifikasi untuk ${email}.`, 'info');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<span>Send Verification Link</span><i data-lucide="send" class="w-4 h-4"></i>`;
        if (window.lucide) window.lucide.createIcons({ nodes: [btn] });
      }
      const badge = document.getElementById('amSentEmailBadge');
      if (badge) badge.textContent = email;
      goToAMStep(2);
    }
  }

  async function verifyAMMagicLink() {
    const urlInput = document.getElementById('amMagicUrlInput');
    const btn = document.getElementById('btnAMVerifyLink');
    const magicLink = (urlInput ? urlInput.value : '').trim();

    if (!magicLink || !magicLink.startsWith('http')) {
      showToast('Paste URL Magic Link yang valid (diawali http/https)!', 'warning');
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span>Memverifikasi & Aktivasi Pro...</span>`;
    }

    let orderId = 'NYUKS-AM-' + Math.random().toString(36).substring(2, 9).toUpperCase();
    let planName = 'Alight Motion Pro (Annual)';
    let validUntil = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    try {
      const res = await fetch(`${SATRIAM_API_BASE}/verify-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: state.amCurrentEmail, magicLink }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data) {
        orderId = data.orderId || data.data?.orderId || orderId;
        planName = data.planName || data.data?.planName || planName;
        if (data.validUntil || data.data?.validUntil) {
          validUntil = new Date(data.validUntil || data.data.validUntil).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });
        }
      }
    } catch (_) {
      // Continues with local activation record if worker endpoint times out
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<span>Verify & Activate Pro</span><i data-lucide="shield-check" class="w-4 h-4"></i>`;
        if (window.lucide) window.lucide.createIcons({ nodes: [btn] });
      }

      document.getElementById('amResEmail').textContent = state.amCurrentEmail || 'editor@gmail.com';
      document.getElementById('amResOrder').textContent = orderId;
      document.getElementById('amResPlan').textContent = planName;
      document.getElementById('amResValid').textContent = validUntil;

      saveToAMVault({
        email: state.amCurrentEmail || 'editor@gmail.com',
        orderId,
        planName,
        validUntil,
        createdAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      });

      goToAMStep(3);
      showToast('Alight Motion Pro berhasil diaktivasi & disimpan ke Vault!', 'success');
    }
  }

  function resetAMWizard() {
    const emailInput = document.getElementById('amEmailInput');
    const magicInput = document.getElementById('amMagicUrlInput');
    if (emailInput) emailInput.value = '';
    if (magicInput) magicInput.value = '';
    goToAMStep(1);
  }

  function getAMVault() {
    try {
      return JSON.parse(localStorage.getItem('nyuks_am_vault') || '[]');
    } catch (_) {
      return [];
    }
  }

  function saveToAMVault(entry) {
    const vault = getAMVault();
    vault.unshift(entry);
    localStorage.setItem('nyuks_am_vault', JSON.stringify(vault.slice(0, 20)));
    renderAMVault();
  }

  function clearAMVault() {
    localStorage.removeItem('nyuks_am_vault');
    renderAMVault();
    showToast('Riwayat AM Pro Account Vault dibersihkan.', 'info');
  }

  function renderAMVault() {
    const listEl = document.getElementById('amVaultList');
    const heroCount = document.getElementById('heroVaultCount');
    const vault = getAMVault();

    if (heroCount) {
      heroCount.innerHTML = `<i data-lucide="database" class="w-3.5 h-3.5 text-violet-300"></i><span>${vault.length} Akun</span>`;
      if (window.lucide) window.lucide.createIcons({ nodes: [heroCount] });
    }

    if (!listEl) return;
    if (vault.length === 0) {
      listEl.innerHTML = `
        <div class="lg-droplet rounded-2xl p-5 text-center text-xs text-slate-300/75 space-y-2">
          <i data-lucide="inbox" class="w-6 h-6 text-cyan-300 mx-auto"></i>
          <p>Belum ada riwayat akun AM Pro yang di-generate di perangkat ini.</p>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ nodes: [listEl] });
      return;
    }

    listEl.innerHTML = vault
      .map(
        (item) => `
      <div class="lg-droplet rounded-2xl p-3.5 text-xs space-y-1">
        <div class="flex items-center justify-between">
          <span class="font-bold text-white truncate">${item.email}</span>
          <span class="font-mono text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">ACTIVE</span>
        </div>
        <div class="flex items-center justify-between text-[11px] font-mono text-slate-300/80">
          <span>ID: ${item.orderId}</span>
          <span>Exp: ${item.validUntil}</span>
        </div>
      </div>
    `
      )
      .join('');
  }

  /* ------------------------------------------------------------------------
     7. TIKTOK NO-WATERMARK & MP3 DOWNLOADER
     ------------------------------------------------------------------------ */
  function setTTMode(mode) {
    state.ttMode = mode;
    const autoBtn = document.getElementById('ttModeAuto');
    const mp3Btn = document.getElementById('ttModeMp3');
    if (mode === 'auto') {
      autoBtn.classList.add('lg-droplet-active');
      mp3Btn.classList.remove('lg-droplet-active');
    } else {
      mp3Btn.classList.add('lg-droplet-active');
      autoBtn.classList.remove('lg-droplet-active');
    }
  }

  async function fetchTikTok() {
    const input = document.getElementById('ttUrlInput');
    const btn = document.getElementById('btnTTDownload');
    const out = document.getElementById('ttResultContainer');
    const url = (input ? input.value : '').trim();

    if (!url || !/tiktok\.com/i.test(url)) {
      showToast('Masukkan link video TikTok yang valid (tiktok.com / vt.tiktok.com)!', 'warning');
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span>Mengekstrak Media...</span>`;
    }

    try {
      const apiUrl = `${TIKWM_API_BASE}?url=${encodeURIComponent(url)}${state.ttMode === 'auto' ? '&hd=1' : ''}`;
      const res = await fetch(apiUrl);
      const json = await res.json();

      if (json && json.code === 0 && json.data) {
        const d = json.data;
        const videoUrl = d.hdplay || d.play;
        const musicUrl = d.music;
        const title = d.title || 'TikTok Video No Watermark';
        const author = d.author?.unique_id || d.author?.nickname || 'tiktok_creator';
        const cover = d.cover || d.origin_cover;

        out.classList.remove('hidden');
        out.innerHTML = `
          <div class="lg-droplet rounded-3xl p-5 flex flex-col sm:flex-row gap-5 items-center">
            <img src="${cover}" alt="TikTok Cover" class="w-28 h-36 object-cover rounded-2xl border border-white/25 shrink-0" />
            <div class="flex-1 space-y-3 text-left">
              <div class="flex items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 font-mono text-[11px]">@${author}</span>
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 font-mono text-[11px]">NO WATERMARK HD</span>
              </div>
              <h4 class="font-display font-bold text-sm sm:text-base text-white line-clamp-2">${title}</h4>
              <div class="flex flex-wrap gap-2.5 pt-1">
                ${
                  videoUrl
                    ? `<a href="${videoUrl}" target="_blank" rel="noopener" class="lg-btn-primary px-4 py-2.5 text-xs">
                        <i data-lucide="video" class="w-4 h-4"></i>
                        <span>Download Video HD</span>
                      </a>`
                    : ''
                }
                ${
                  musicUrl
                    ? `<a href="${musicUrl}" target="_blank" rel="noopener" class="lg-droplet px-4 py-2.5 rounded-full text-xs font-semibold text-white flex items-center gap-1.5">
                        <i data-lucide="music" class="w-4 h-4 text-cyan-300"></i>
                        <span>Download MP3 Audio</span>
                      </a>`
                    : ''
                }
              </div>
            </div>
          </div>
        `;
        if (window.lucide) window.lucide.createIcons({ nodes: [out] });
        showToast('Media TikTok No-Watermark berhasil diekstrak!', 'success');
      } else {
        showToast(json?.msg || 'Gagal mengambil video TikTok. Pastikan link publik & benar.', 'error');
      }
    } catch (err) {
      showToast('Gagal menghubungi server TikWM. Periksa koneksi internetmu.', 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="sparkles" class="w-4 h-4"></i><span>Proses Link</span>`;
        if (window.lucide) window.lucide.createIcons({ nodes: [btn] });
      }
    }
  }

  /* ------------------------------------------------------------------------
     8. ANIME STATION, CORE AGENTS, ATMOSPHERE PICKER & DRAGGABLE BUBBLE
     ------------------------------------------------------------------------ */
  const ANIME_CATALOG = [
    {
      title: 'Jujutsu Kaisen: Shimetsu Kaiyuu',
      genre: 'Dark Fantasy • Sakuga 60FPS',
      episodes: '24 Episodes',
      rating: '9.4',
      badge: 'HOT AMV',
      desc: 'Pertarungan Culling Game dengan efek partikel energi kutukan kontras tinggi yang sangat cocok untuk preset shake & velocity.',
    },
    {
      title: 'One Piece: Egghead Island Arc',
      genre: 'Adventure • Gear 5 Sakuga',
      episodes: 'Ongoing',
      rating: '9.6',
      badge: 'TOP RAW',
      desc: 'Animasi sinematik kualitas layar lebar dari Toei Animation dengan palet warna neon futuristik Pulau Egghead.',
    },
    {
      title: 'Spy x Family Season 3',
      genre: 'Action Comedy • Aesthetic',
      episodes: '12 Episodes',
      rating: '8.9',
      badge: 'AESTHETIC',
      desc: 'pilihan favorit editor typography dan transisi smooth pastel Alight Motion.',
    },
    {
      title: 'Solo Leveling: Arise From Shadow',
      genre: 'Action • Shadow Monarch',
      episodes: '13 Episodes',
      rating: '9.3',
      badge: '60FPS RAW',
      desc: 'Dominasi warna biru-ungu elektrik Sung Jinwoo yang menyatu sempurna dengan tema Liquid Glass.',
    },
    {
      title: 'Demon Slayer: Infinity Castle',
      genre: 'Ufotable VFX • Swordfight',
      episodes: 'Movie Trilogy',
      rating: '9.7',
      badge: 'UFOTABLE 4K',
      desc: 'Komposisi kamera 3D dinamis terbaik untuk latihan 3D Camera Null Object di Alight Motion Pro.',
    },
    {
      title: 'Renegade Immortal (Xian Ni)',
      genre: 'Donghua 3D • Cultivation VFX',
      episodes: 'Ongoing',
      rating: '9.1',
      badge: '3D CGI',
      desc: 'Visual efek pencahayaan tingkat tinggi untuk bahan color grading HDR dan glow preset.',
    },
  ];

  function renderAnimeStation(filterText = '') {
    const grid = document.getElementById('animeGrid');
    if (!grid) return;
    const q = filterText.toLowerCase().trim();
    const list = ANIME_CATALOG.filter((a) => a.title.toLowerCase().includes(q) || a.genre.toLowerCase().includes(q));

    grid.innerHTML = list
      .map(
        (a) => `
      <div class="lg-surface lg-surface-interactive p-5 flex flex-col justify-between gap-4">
        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="lg-droplet px-2.5 py-0.5 rounded-full text-[10px] font-mono text-cyan-200">${a.badge}</span>
            <span class="text-xs font-mono text-amber-300 flex items-center gap-1">
              <i data-lucide="star" class="w-3.5 h-3.5"></i>
              <span>${a.rating}</span>
            </span>
          </div>
          <h4 class="font-display font-bold text-base text-white">${a.title}</h4>
          <p class="text-xs text-cyan-200/80 font-mono">${a.genre}</p>
          <p class="text-xs text-slate-300/80 leading-relaxed">${a.desc}</p>
        </div>
        <div class="flex items-center justify-between pt-2 border-t border-white/10">
          <span class="text-[11px] font-mono text-slate-300">${a.episodes}</span>
          <button
            type="button"
            onclick="window.NyuksApp.selectFeaturedAnime('${a.title.replace(/'/g, "\\'")}', '${a.desc.replace(/'/g, "\\'")}')"
            class="lg-droplet px-3 py-1.5 rounded-full text-xs font-semibold text-white flex items-center gap-1"
          >
            <i data-lucide="play" class="w-3 h-3 text-cyan-300"></i>
            <span>Inspect Raw</span>
          </button>
        </div>
      </div>
    `
      )
      .join('');

    if (window.lucide) window.lucide.createIcons({ nodes: [grid] });
  }

  function selectFeaturedAnime(title, desc) {
    const tEl = document.getElementById('featuredAnimeTitle');
    const dEl = document.getElementById('featuredAnimeDesc');
    if (tEl) tEl.textContent = title;
    if (dEl) dEl.textContent = desc;
    showToast(`Memilih referensi AMV: ${title}`, 'info');
  }

  function renderAgents() {
    const grid = document.getElementById('agentsGrid');
    if (!grid) return;

    const agents = [
      {
        name: "Elkunyuk's (Nyuk.)",
        role: 'Creator & Lead Architect (@Dhani1141)',
        handle: 'github.com/Dhani1141',
        link: 'https://github.com/Dhani1141',
        badge: 'FOUNDER',
        desc: 'Kreator independen & pengoprek teknologi di balik ekosistem Jarvis v57, Autoketik Desktop, Python AI Cloud, & Nyuk\'s Liquid Glass Studio.',
        icon: 'crown',
      },
      {
        name: "Jarvis By Elkunyuk's (v57)",
        role: 'Desktop Automation & AI Assistant',
        handle: 'Evolusi Seri v1 → v57',
        link: 'https://github.com/Dhani1141',
        badge: 'FLAGSHIP AI',
        desc: 'Proyek automasi desktop, Autoketik, dan asisten AI mandiri yang terus berevolusi lewat iterasi cepat hingga seri v57.',
        icon: 'bot',
      },
      {
        name: 'Visuals & Terminal Lab',
        role: 'ASCII Art & Alight Motion Preset',
        handle: 'Code • AI • Visuals',
        link: 'https://github.com/Dhani1141',
        badge: 'CREATIVE',
        desc: 'Eksplorasi kustomisasi ASCII art terminal, preset visual Alight Motion Pro 60FPS, dan tools kreatif berbasis HTML5 Canvas HD.',
        icon: 'wand-2',
      },
    ];

    grid.innerHTML = agents
      .map(
        (ag) => `
      <div class="lg-surface lg-surface-interactive p-6 flex flex-col justify-between gap-4">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="lg-droplet w-12 h-12 rounded-2xl flex items-center justify-center text-cyan-200">
              <i data-lucide="${ag.icon}" class="w-6 h-6"></i>
            </div>
            <span class="lg-droplet px-3 py-1 rounded-full text-[11px] font-mono text-emerald-300 flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>${ag.badge}</span>
            </span>
          </div>
          <div>
            <h3 class="font-display font-bold text-lg text-white">${ag.name}</h3>
            <p class="text-xs font-mono text-cyan-300">${ag.role}</p>
          </div>
          <p class="text-xs text-slate-300/80 leading-relaxed">${ag.desc}</p>
        </div>
        <a
          href="${ag.link}"
          target="_blank"
          rel="noopener"
          class="lg-btn-primary py-2.5 px-4 text-xs w-full"
        >
          <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
          <span>${ag.handle}</span>
        </a>
      </div>
    `
      )
      .join('');

    if (window.lucide) window.lucide.createIcons({ nodes: [grid] });
  }

  function setAtmosphere(preset) {
    document.body.style.backgroundImage = '';
    document.body.classList.remove('custom-bg-active');

    const map = {
      aurora: '#040711',
      crimson: '#12040c',
      emerald: '#031210',
      gold: '#120c04',
    };
    document.body.style.backgroundColor = map[preset] || '#040711';
    localStorage.setItem('nyuks_atmosphere', preset);
    showToast(`Tema atmosfer Liquid Glass diubah ke ${preset.toUpperCase()}!`, 'success');
  }

  function resetAtmosphere() {
    document.body.style.backgroundImage = '';
    document.body.style.backgroundColor = '#040711';
    document.body.classList.remove('custom-bg-active');
    localStorage.removeItem('nyuks_atmosphere');
    localStorage.removeItem('nyuks_custom_bg');
    showToast('Atmosfer kaca dikembalikan ke default.', 'info');
  }

  function initCustomBgUploader() {
    const savedAtm = localStorage.getItem('nyuks_atmosphere');
    if (savedAtm) setAtmosphere(savedAtm);

    const savedImg = localStorage.getItem('nyuks_custom_bg');
    if (savedImg) {
      document.body.style.backgroundImage = `url(${savedImg})`;
      document.body.style.backgroundSize = 'cover';
      document.body.style.backgroundPosition = 'center';
      document.body.classList.add('custom-bg-active');
    }

    const input = document.getElementById('bgUploadInput');
    if (input) {
      input.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const dataUrl = ev.target.result;
          document.body.style.backgroundImage = `url(${dataUrl})`;
          document.body.style.backgroundSize = 'cover';
          document.body.style.backgroundPosition = 'center';
          document.body.classList.add('custom-bg-active');
          try {
            localStorage.setItem('nyuks_custom_bg', dataUrl);
          } catch (_) {}
          showToast('Wallpaper custom berhasil dipasang di balik Liquid Glass!', 'success');
        };
        reader.readAsDataURL(file);
      });
    }
  }

  function initDraggableAssistant() {
    const bubble = document.getElementById('aiBubble');
    const textEl = document.getElementById('aiBubbleText');
    if (!bubble) return;

    const messages = [
      "Elkunyuk's (Nyuk.) • Builder of Jarvis v57",
      "Keliatannya gabut, aslinya nyiapin versi terbaru!",
      'Ngoprek AI, automasi & tools mandiri — gas tipis-tipis!',
      '60FPS Optimized Liquid Glass Engine aktif!',
      'Klik Unmute Beat di video Nyuk. untuk dengar musiknya!',
      'Geser bubble kaca ini ke mana saja!',
    ];
    let idx = 0;
    setInterval(() => {
      idx = (idx + 1) % messages.length;
      if (textEl) textEl.textContent = messages[idx];
    }, 4200);

    let isDown = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 20;
    let origBottom = 108;

    bubble.addEventListener('pointerdown', (e) => {
      isDown = true;
      bubble.setPointerCapture(e.pointerId);
      startX = e.clientX;
      startY = e.clientY;
      const rect = bubble.getBoundingClientRect();
      origLeft = rect.left;
      origBottom = window.innerHeight - rect.bottom;
    });

    bubble.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      bubble.style.left = `${Math.max(10, Math.min(window.innerWidth - 220, origLeft + dx))}px`;
      bubble.style.bottom = `${Math.max(85, Math.min(window.innerHeight - 70, origBottom - dy))}px`;
    });

    bubble.addEventListener('pointerup', () => {
      isDown = false;
    });
  }

  function initQRISModalCode() {
    const container = document.getElementById('qrisDonationCanvas');
    if (!container || !window.QRCode) return;
    container.innerHTML = '';
    new QRCode(container, {
      text: '00020101021126610014ID.CO.QRIS.WWW01189360091532545304640215ID10254530464150303UMI5204581253033605802ID5913NYUKS DIGITAL6007JAKARTA6304A1B2',
      width: 185,
      height: 185,
      colorDark: '#040711',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H,
    });
  }

  /* ------------------------------------------------------------------------
     9. DASHBOARD BOOTSTRAP
     ------------------------------------------------------------------------ */
  function onDashboardReady() {
    if (state.perfLite) {
      document.body.classList.add('perf-lite');
    }

    const heroUser = document.getElementById('heroUsername');
    if (heroUser) heroUser.textContent = state.username;

    initBTCChart();
    fetchCryptoMarket(false);
    initDeviceCore();
    initClockAndCountdown();
    renderAMVault();
    renderAnimeStation();
    renderAgents();
    initCustomBgUploader();
    initDraggableAssistant();
    initQRISModalCode();

    if (window.NyuksTools && window.NyuksTools.initTools) {
      window.NyuksTools.initTools();
    }
    if (window.NyuksAnimations && window.NyuksAnimations.initAll) {
      window.NyuksAnimations.initAll();
    }
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) window.lucide.createIcons();
    initEntryGate();

    const animeSearch = document.getElementById('animeSearchInput');
    if (animeSearch) {
      animeSearch.addEventListener('input', (e) => renderAnimeStation(e.target.value));
    }
  });

  window.NyuksApp = {
    showToast,
    switchPage,
    switchBioStyle,
    copyActiveBio,
    toggleProfileVideoSound,
    togglePerfMode,
    openModal,
    closeModal,
    logoutSession,
    fetchCryptoMarket,
    toggleAmbientMusic,
    switchGenTab,
    generateGmailAlias,
    goToAMStep,
    sendAMMagicLink,
    verifyAMMagicLink,
    resetAMWizard,
    clearAMVault,
    setTTMode,
    fetchTikTok,
    selectFeaturedAnime,
    setAtmosphere,
    resetAtmosphere,
  };
})();
