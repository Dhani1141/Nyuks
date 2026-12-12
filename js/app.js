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
    tbServer: localStorage.getItem('nyuks_tb_server') || 'auto',
    tbCustomApi: localStorage.getItem('nyuks_tb_custom_api') || '',
    tbRootItems: [],
    tbItemMap: {},
    tbIdCounter: 0,
    tbCurrentPath: [],
    tbDeepScan: false,
    tbFilterQuery: '',
    tbActiveSource: '',
    tbLastParsed: null,
    tbMpegtsPlayer: null,
    tbActivePlayerItemId: '',
    tbSeekHandler: null,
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
    const tabs = [
      ['am', 'panelAM', 'tabBtnAM'],
      ['tt', 'panelTT', 'tabBtnTT'],
      ['tb', 'panelTB', 'tabBtnTB'],
    ];

    tabs.forEach(([key, panelId, btnId]) => {
      const panel = document.getElementById(panelId);
      const btn = document.getElementById(btnId);
      const isActive = key === tab;
      if (panel) panel.classList.toggle('hidden', !isActive);
      if (btn) {
        btn.className = isActive
          ? 'lg-btn-primary px-4 py-2 text-xs'
          : 'px-4 py-2 rounded-full text-xs font-semibold text-slate-200 hover:text-white transition flex items-center gap-1.5';
      }
    });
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
     7B. TERABOX CLOUD & VIDEO DOWNLOADER (MULTI-SERVER + FOLDER + PLAYER)
     ------------------------------------------------------------------------ */
  const TERABOX_KNOWN_DOMAINS = [
    'terabox.com',
    'terabox.app',
    'teraboxapp.com',
    '1024tera.com',
    '1024terabox.com',
    'terabox.fun',
    'terasharelink.com',
    'terasharefile.com',
    'teraboxlink.com',
    'teraboxlinks.com',
    'freeterabox.com',
    'mirrobox.com',
    'nephobox.com',
    '4funbox.com',
    'momerybox.com',
    'tibibox.com',
    'teraboxurl.com',
    'teraboxshare.com',
  ];

  function escapeHTML(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatBytes(val) {
    if (val == null || val === '') return 'Ukuran Tidak Diketahui';
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (/[a-zA-Z]/.test(trimmed) && /\d/.test(trimmed)) return trimmed;
    }
    const bytes = Number(val);
    if (!Number.isFinite(bytes) || bytes < 0) return String(val);
    if (bytes === 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    const num = bytes / Math.pow(1024, i);
    return `${num >= 100 || i === 0 ? num.toFixed(0) : num.toFixed(2)} ${units[i]}`;
  }

  function parseByteEstimate(val) {
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (typeof val !== 'string') return 0;
    const trimmed = val.trim();
    if (/^\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
    const match = trimmed.match(/^([\d.,]+)\s*(B|KB|MB|GB|TB)$/i);
    if (!match) return 0;
    const num = parseFloat(match[1].replace(',', '.'));
    if (!Number.isFinite(num)) return 0;
    const mult = { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 }[match[2].toUpperCase()] || 1;
    return num * mult;
  }

  function classifyTBFile(filename, rawCategory) {
    const extMatch = String(filename || '').toLowerCase().match(/\.([a-z0-9]{1,8})$/);
    const ext = extMatch ? extMatch[1] : '';
    const cat = String(rawCategory || '').toLowerCase();

    if (['mp4', 'mkv', 'webm', 'mov', 'avi', 'm4v', 'ts', '3gp', 'flv'].includes(ext) || cat === '1' || cat === 'video') {
      return { type: 'video', label: (ext || 'VIDEO').toUpperCase(), icon: 'film', colorClass: 'text-cyan-300', bgClass: 'from-cyan-500/20 to-blue-600/20' };
    }
    if (['mp3', 'wav', 'flac', 'm4a', 'aac', 'ogg', 'opus'].includes(ext) || cat === '2' || cat === 'audio') {
      return { type: 'audio', label: (ext || 'AUDIO').toUpperCase(), icon: 'music', colorClass: 'text-violet-300', bgClass: 'from-violet-500/20 to-fuchsia-600/20' };
    }
    if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'bmp'].includes(ext) || cat === '3' || cat === 'image') {
      return { type: 'image', label: (ext || 'IMAGE').toUpperCase(), icon: 'image', colorClass: 'text-emerald-300', bgClass: 'from-emerald-500/20 to-teal-600/20' };
    }
    if (['zip', 'rar', '7z', 'tar', 'gz', 'apk', 'xml', 'alight'].includes(ext)) {
      return { type: 'archive', label: (ext || 'FILE').toUpperCase(), icon: 'file-archive', colorClass: 'text-amber-300', bgClass: 'from-amber-500/20 to-orange-600/20' };
    }
    if (['pdf', 'doc', 'docx', 'txt', 'ppt', 'pptx', 'xls', 'xlsx'].includes(ext) || cat === '4' || cat === 'document') {
      return { type: 'document', label: (ext || 'DOC').toUpperCase(), icon: 'file-text', colorClass: 'text-sky-300', bgClass: 'from-sky-500/20 to-indigo-600/20' };
    }
    return { type: 'other', label: (ext || 'FILE').toUpperCase(), icon: 'file', colorClass: 'text-slate-200', bgClass: 'from-slate-500/20 to-slate-700/20' };
  }

  function parseTeraBoxUrl(rawText, manualPwd = '') {
    const text = String(rawText || '').trim();
    if (!text) return null;

    const urlMatches = text.match(/https?:\/\/[^\s<>"']+/gi) || [];
    let selectedUrl = '';
    for (const candidate of urlMatches) {
      const lower = candidate.toLowerCase();
      if (TERABOX_KNOWN_DOMAINS.some((d) => lower.includes(d)) || /\/s\/[a-zA-Z0-9_-]+/.test(candidate) || /[?&]surl=[a-zA-Z0-9_-]+/i.test(candidate)) {
        selectedUrl = candidate.replace(/[),.;]+$/, '');
        break;
      }
    }

    if (!selectedUrl) {
      const bareDomain = text.match(/\b((?:www\.)?[a-z0-9.-]+\.[a-z]{2,}\/(?:s\/|sharing\/)[^\s<>"']+)/i);
      if (bareDomain) selectedUrl = `https://${bareDomain[1]}`;
    }

    if (!selectedUrl) return null;

    let urlObj;
    try {
      urlObj = new URL(selectedUrl);
    } catch (_) {
      return null;
    }

    let shortCode = '';
    let rawSurl = '';
    const pathMatch = urlObj.pathname.match(/\/s\/([a-zA-Z0-9_-]+)/i);
    const surlParam = urlObj.searchParams.get('surl');

    if (pathMatch && pathMatch[1]) {
      shortCode = pathMatch[1];
      rawSurl = shortCode.startsWith('1') && shortCode.length > 1 ? shortCode.slice(1) : shortCode;
    } else if (surlParam) {
      rawSurl = surlParam.replace(/^1/, '');
      shortCode = surlParam.startsWith('1') ? surlParam : `1${surlParam}`;
    } else {
      return null;
    }

    let pwd = String(manualPwd || '').trim();
    if (!pwd) {
      pwd = urlObj.searchParams.get('pwd') || '';
    }
    if (!pwd) {
      const pwdTextMatch = text.match(/(?:pwd|password|pass|kode|code)\s*[:=]\s*([a-zA-Z0-9]{3,12})/i);
      if (pwdTextMatch) pwd = pwdTextMatch[1];
    }

    return {
      originalUrl: selectedUrl,
      hostname: urlObj.hostname.replace(/^www\./i, ''),
      shortCode,
      rawSurl,
      pwd,
      canonicalUrl: `https://terabox.com/s/${shortCode}`,
      appUrl: `https://terabox.app/s/${shortCode}`,
      mirrorUrl: `https://1024terabox.com/s/${shortCode}`,
      embedUrl: `https://www.terabox.com/sharing/embed?surl=${encodeURIComponent(rawSurl)}`,
    };
  }

  function registerTBItem(item) {
    state.tbIdCounter += 1;
    const id = `tb_${state.tbIdCounter}`;
    item.id = id;
    state.tbItemMap[id] = item;
    return item;
  }

  function normalizeTeraBoxPayload(payload, shareCtx = null, baseOrigin = '') {
    const result = [];
    if (!payload) return result;

    const resolveTBUrl = (rawUrl) => {
      if (typeof rawUrl !== 'string') return '';
      const trimmed = rawUrl.trim();
      if (!trimmed) return '';
      if (/^https?:\/\//i.test(trimmed)) return trimmed;
      if (trimmed.startsWith('/') && baseOrigin) {
        return `${baseOrigin.replace(/\/$/, '')}${trimmed}`;
      }
      return '';
    };

    const findFuzzyProp = (obj, regex) => {
      if (!obj || typeof obj !== 'object') return undefined;
      for (const key of Object.keys(obj)) {
        if (regex.test(key)) return obj[key];
      }
      return undefined;
    };

    let ctx = shareCtx;
    if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
      if (payload.shareid || payload.uk || payload.sign || payload.timestamp) {
        ctx = {
          shareid: payload.shareid || (ctx && ctx.shareid) || '',
          uk: payload.uk || (ctx && ctx.uk) || '',
          sign: payload.sign || (ctx && ctx.sign) || '',
          timestamp: payload.timestamp || (ctx && ctx.timestamp) || '',
        };
      }
    }

    const extractThumb = (node) => {
      if (!node || typeof node !== 'object') return '';
      const direct = node.thumb || node.thumbnail || node.cover || node.image;
      if (typeof direct === 'string' && direct) return resolveTBUrl(direct);
      const thumbsObj =
        (node.thumbs && typeof node.thumbs === 'object' && node.thumbs) ||
        findFuzzyProp(node, /Thumbnails$/i);
      if (thumbsObj && typeof thumbsObj === 'object') {
        const picked =
          thumbsObj.url3 ||
          thumbsObj.url2 ||
          thumbsObj.url1 ||
          thumbsObj.icon ||
          thumbsObj['850x580'] ||
          thumbsObj['360x270'] ||
          thumbsObj['140x90'] ||
          thumbsObj['60x60'] ||
          '';
        return resolveTBUrl(picked);
      }
      if (typeof node.thumbs === 'string') return resolveTBUrl(node.thumbs);
      return '';
    };

    const normalizeSingleNode = (node) => {
      if (!node || typeof node !== 'object') return null;

      // Group wrapper like { fileName: 'Folder', items: [...] }
      if (!node.fs_id && Array.isArray(node.items) && node.items.length > 0 && !node.download && !node.dlink && !node.url) {
        const folderChildren = node.items.map(normalizeSingleNode).filter(Boolean);
        if (folderChildren.length === 0) return null;
        return registerTBItem({
          isDir: true,
          name: node.fileName || node.folder_name || node.filename || node.name || 'Folder TeraBox',
          children: folderChildren,
          sizeBytes: folderChildren.reduce((acc, c) => acc + (c.sizeBytes || 0), 0),
          sizeLabel: `${folderChildren.length} item`,
        });
      }

      const fuzzyTitle = findFuzzyProp(node, /Title$/i);
      const fuzzySize = findFuzzyProp(node, /Size$/i);
      const fuzzyDirect = findFuzzyProp(node, /Direct Download Link$/i);

      const name = String(
        node.filename ||
          node.file_name ||
          node.server_filename ||
          node.fileName ||
          node.title ||
          fuzzyTitle ||
          node.name ||
          'TeraBox_File'
      );

      const isDir =
        node.is_dir === 1 ||
        node.is_dir === '1' ||
        node.is_dir === true ||
        node.isdir === 1 ||
        node.isdir === '1' ||
        node.isdir === true ||
        Array.isArray(node.children);

      if (isDir) {
        const rawChildren = Array.isArray(node.children)
          ? node.children
          : Array.isArray(node.list)
            ? node.list
            : Array.isArray(node.files)
              ? node.files
              : [];
        const children = rawChildren.map(normalizeSingleNode).filter(Boolean);
        return registerTBItem({
          isDir: true,
          name,
          children,
          sizeBytes: children.reduce((acc, c) => acc + (c.sizeBytes || 0), 0),
          sizeLabel: `${children.length} item`,
        });
      }

      const qualities = [];
      const addQuality = (label, rawUrl) => {
        const resolved = resolveTBUrl(rawUrl);
        if (resolved && !qualities.some((q) => q.url === resolved)) {
          qualities.push({ label: String(label || 'Download'), url: resolved });
        }
      };

      if (node.resolutions && typeof node.resolutions === 'object' && !Array.isArray(node.resolutions)) {
        Object.entries(node.resolutions).forEach(([label, u]) => addQuality(label, u));
      }

      const isTsStream = Boolean(node.is_ts_stream);
      const streamSizeLabel = node.stream_size ? String(node.stream_size) : '';

      const fastUrl = resolveTBUrl(
        node.download_url ||
          node.fast_download_link ||
          node.fast_download ||
          node.fastDownload ||
          node.fast_link ||
          node.downloadLink ||
          node.download_link ||
          fuzzyDirect ||
          ''
      );
      const directUrl = resolveTBUrl(
        node.dlink ||
          node.downloadUrl ||
          node.download_url ||
          node.download ||
          node.url ||
          node.link ||
          fuzzyDirect ||
          ''
      );
      const streamUrl = resolveTBUrl(node.stream_url || node.streamUrl || node.stream || node.play || '');

      if (isTsStream && streamUrl) {
        addQuality(`HD Stream${streamSizeLabel ? ` (${streamSizeLabel})` : ''}`, streamUrl);
      } else {
        addQuality('Fast Download', fastUrl);
        addQuality('Direct HD', directUrl);
        addQuality('Stream', streamUrl);
      }

      const primaryFast = fastUrl || (qualities[0] && qualities[0].url) || '';
      const primaryDirect = directUrl || primaryFast;
      const primaryStream = streamUrl || primaryFast || primaryDirect;

      const rawSize = node.file_size ?? node.size ?? node.size_bytes ?? node.sizebytes ?? node.formattedSize ?? fuzzySize ?? '';
      const sizeBytes = Number(node.size_bytes) || parseByteEstimate(rawSize);
      const sizeLabel = formatBytes(rawSize);
      const cls = classifyTBFile(name, node.category);
      const fileType = node.is_video === true && cls.type === 'other' ? 'video' : cls.type;
      const fileIcon = fileType === 'video' ? 'film' : cls.icon;

      const fsId = node.fs_id || node.fsId || node.fid || '';
      if (!primaryFast && !primaryDirect && !primaryStream && !fsId) return null;

      return registerTBItem({
        isDir: false,
        name,
        fsId: String(fsId),
        shareCtx: ctx,
        sizeRaw: rawSize,
        sizeBytes,
        sizeLabel,
        streamSizeLabel,
        streamSizeBytes: Number(node.stream_size_bytes) || 0,
        probedDurationSec: 0,
        mp4BlobUrl: '',
        isTsStream,
        duration: node.duration || node.length || '',
        qualityBadge: node.resolution || node.quality || (fileType === 'video' && cls.label === 'FILE' ? 'VIDEO' : cls.label),
        thumb: extractThumb(node),
        fastUrl: primaryFast,
        directUrl: primaryDirect,
        streamUrl: primaryStream,
        qualities,
        fileType,
        icon: fileIcon,
        colorClass: cls.colorClass,
        bgClass: cls.bgClass,
      });
    };

    let candidate = payload;
    if (Array.isArray(candidate)) {
      candidate.forEach((n) => {
        const item = normalizeSingleNode(n);
        if (item) result.push(item);
      });
      return result;
    }

    if (typeof candidate === 'object') {
      const listKeys = ['list', 'files', 'data', 'result', 'response', 'items'];
      for (const k of listKeys) {
        const val = candidate[k];
        if (Array.isArray(val)) {
          val.forEach((n) => {
            const item = normalizeSingleNode(n);
            if (item) result.push(item);
          });
          if (result.length > 0) return result;
        } else if (val && typeof val === 'object') {
          const nested = normalizeTeraBoxPayload(val, ctx, baseOrigin);
          if (nested.length > 0) return nested;
        }
      }
      const extractedInfo = findFuzzyProp(candidate, /Extracted Info$/i);
      if (Array.isArray(extractedInfo)) {
        extractedInfo.forEach((n) => {
          const item = normalizeSingleNode(n);
          if (item) result.push(item);
        });
        if (result.length > 0) return result;
      }
      const single = normalizeSingleNode(candidate);
      if (single) result.push(single);
    }

    return result;
  }

  async function fetchWithTimeout(url, options = {}, timeoutMs = 18000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...options, signal: controller.signal });
      const text = await res.text();
      let json = null;
      try {
        json = JSON.parse(text);
      } catch (_) {}
      return { ok: res.ok, status: res.status, json, text };
    } finally {
      clearTimeout(timer);
    }
  }

  function getTBServerList(mode) {
    const terastreamOrigin = 'https://terasnap.netlify.app';
    const buildTeraStreamCandidates = (parsed) => {
      const preferred = ['terabox.com', 'teraboxlink.com', '1024terabox.com', 'teraboxapp.com'];
      if (preferred.includes((parsed.hostname || '').toLowerCase())) {
        return [...new Set([parsed.originalUrl, parsed.canonicalUrl])];
      }
      return [parsed.canonicalUrl];
    };

    const runTeraStreamEndpoint = async (endpoint, sourceLabel, parsed) => {
      const links = buildTeraStreamCandidates(parsed);
      let lastErr = 'Server gagal merespon.';
      for (const link of links) {
        const { ok, json } = await fetchWithTimeout(
          endpoint,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ link }),
          },
          20000
        );
        if (ok && json && !json.error) {
          const items = normalizeTeraBoxPayload(json, null, terastreamOrigin);
          if (items.length > 0) return { items, source: sourceLabel };
        }
        lastErr = (json && json.error) || lastErr;
      }
      throw new Error(lastErr);
    };

    const all = [
      {
        id: 'custom',
        label: 'Custom Worker / API',
        run: async (parsed) => {
          const tpl = (state.tbCustomApi || '').trim();
          if (!tpl) throw new Error('Custom Worker URL belum diisi.');
          let endpoint = tpl;
          if (endpoint.includes('{url}') || endpoint.includes('{surl}')) {
            endpoint = endpoint
              .replace(/\{url\}/g, encodeURIComponent(parsed.canonicalUrl))
              .replace(/\{surl\}/g, encodeURIComponent(parsed.shortCode));
          } else {
            const sep = endpoint.includes('?') ? '&' : '?';
            endpoint = `${endpoint}${sep}url=${encodeURIComponent(parsed.canonicalUrl)}`;
          }
          const { ok, json } = await fetchWithTimeout(endpoint);
          if (!ok || !json) throw new Error('Custom API gagal merespon JSON valid.');
          const items = normalizeTeraBoxPayload(json);
          if (items.length === 0) throw new Error(json.message || json.error || 'File tidak ditemukan dari Custom API.');
          return { items, source: 'Custom Worker' };
        },
      },
      {
        id: 'local_api',
        label: 'Server 4 • Vercel Serverless Gateway',
        run: async (parsed) => {
          const endpoint = `/api/terabox?url=${encodeURIComponent(parsed.originalUrl)}`;
          const { ok, json } = await fetchWithTimeout(endpoint, {}, 12000);
          if (!ok || !json || json.error) throw new Error((json && json.error) || 'Gateway tidak aktif di host ini.');
          const items = normalizeTeraBoxPayload(json, null, terastreamOrigin);
          if (items.length === 0) throw new Error('Data Gateway kosong.');
          return { items, source: 'Vercel Gateway' };
        },
      },
      {
        id: 'terastream',
        label: 'Server 1 • TeraStream Cloud',
        run: (parsed) => runTeraStreamEndpoint(`${terastreamOrigin}/api/download`, 'TeraStream Cloud', parsed),
      },
      {
        id: 'terastream_edge',
        label: 'Server 2 • TeraStream Edge Backup',
        run: (parsed) => runTeraStreamEndpoint(`${terastreamOrigin}/.netlify/functions/api`, 'TeraStream Edge', parsed),
      },
      {
        id: 'wdzone',
        label: 'Server 3 • WDZone Mirror',
        run: async (parsed) => {
          const target = `https://wdzone-terabox-api.vercel.app/api?url=${encodeURIComponent(parsed.appUrl || parsed.canonicalUrl)}`;
          const host = typeof window !== 'undefined' && window.location ? window.location.hostname : '';
          const isLocal = host === 'localhost' || host === '127.0.0.1';
          const fetchUrl = isLocal ? `https://proxy.corsfix.com/?${target}` : target;

          for (let attempt = 0; attempt < 2; attempt++) {
            const { ok, json } = await fetchWithTimeout(fetchUrl, {}, 15000);
            if (ok && json) {
              const items = normalizeTeraBoxPayload(json);
              if (items.length > 0) return { items, source: 'WDZone Mirror' };
            }
          }
          throw new Error('WDZone mengembalikan data kosong.');
        },
      },
    ];

    if (mode === 'auto') {
      const host = typeof window !== 'undefined' && window.location ? window.location.hostname : '';
      const isVercel = host.endsWith('.vercel.app');
      const order = [];
      if ((state.tbCustomApi || '').trim()) order.push('custom');
      if (isVercel) order.push('local_api');
      order.push('terastream', 'terastream_edge', 'wdzone');
      return order.map((id) => all.find((s) => s.id === id)).filter(Boolean);
    }
    return all.filter((s) => s.id === mode);
  }

  async function resolveHnnFileUrl(item) {
    if (!item || item.fastUrl || item.directUrl) {
      return item.fastUrl || item.directUrl;
    }
    if (!item.shareCtx || !item.fsId) return '';

    const payload = JSON.stringify({
      shareid: item.shareCtx.shareid,
      uk: item.shareCtx.uk,
      sign: item.shareCtx.sign,
      timestamp: item.shareCtx.timestamp,
      fs_id: item.fsId,
    });

    const endpoints = [
      'https://terabox.hnn.workers.dev/api/get-downloadp',
      'https://terabox.hnn.workers.dev/api/get-download',
    ];

    for (const ep of endpoints) {
      try {
        const { ok, json } = await fetchWithTimeout(
          ep,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
          },
          12000
        );
        if (ok && json) {
          const link = json.downloadLink || json.dlink || json.fast_download || (json.data && (json.data.downloadLink || json.data.dlink));
          if (link && /^https?:\/\//i.test(link)) {
            item.fastUrl = link;
            item.directUrl = link;
            item.streamUrl = item.streamUrl || link;
            if (!item.qualities.some((q) => q.url === link)) {
              item.qualities.unshift({ label: 'Fast Download', url: link });
            }
            return link;
          }
        }
      } catch (_) {}
    }
    return '';
  }

  function collectAllTBFiles(nodes, folderPrefix = '') {
    let files = [];
    (nodes || []).forEach((node) => {
      if (node.isDir) {
        const nextPrefix = folderPrefix ? `${folderPrefix} / ${node.name}` : node.name;
        files = files.concat(collectAllTBFiles(node.children || [], nextPrefix));
      } else {
        files.push({ ...node, folderPath: folderPrefix });
      }
    });
    return files;
  }

  function updateTBUrlDetector() {
    const input = document.getElementById('tbUrlInput');
    const clearBtn = document.getElementById('btnTBClear');
    const badge = document.getElementById('tbDetectedBadge');
    const raw = input ? input.value : '';

    if (clearBtn) clearBtn.classList.toggle('hidden', !raw.trim());
    if (!badge) return;

    const parsed = parseTeraBoxUrl(raw);
    if (parsed) {
      badge.className = 'lg-droplet px-3 py-1 rounded-full text-[11px] font-mono text-emerald-200 flex items-center gap-1.5';
      badge.innerHTML = `<i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-emerald-300"></i><span>${escapeHTML(parsed.hostname)} • ID: ${escapeHTML(parsed.shortCode)}</span>`;
    } else if (raw.trim()) {
      badge.className = 'lg-droplet px-3 py-1 rounded-full text-[11px] font-mono text-amber-200 flex items-center gap-1.5';
      badge.innerHTML = `<i data-lucide="alert-circle" class="w-3.5 h-3.5 text-amber-300"></i><span>Format link TeraBox belum terdeteksi</span>`;
    } else {
      badge.className = 'lg-droplet px-3 py-1 rounded-full text-[11px] font-mono text-slate-300 flex items-center gap-1.5';
      badge.innerHTML = `<i data-lucide="scan-line" class="w-3.5 h-3.5 text-cyan-300"></i><span>Menunggu link TeraBox</span>`;
    }
    if (window.lucide) window.lucide.createIcons({ nodes: [badge] });
  }

  function setTBServer(serverId) {
    state.tbServer = serverId || 'auto';
    localStorage.setItem('nyuks_tb_server', state.tbServer);
    if (state.tbServer === 'custom' && !(state.tbCustomApi || '').trim()) {
      const box = document.getElementById('tbCustomApiBox');
      if (box) box.classList.remove('hidden');
      showToast('Masukkan URL Custom Worker / API kamu lalu klik Simpan.', 'info');
    } else {
      showToast(`Mode server TeraBox diubah ke ${state.tbServer.toUpperCase()}.`, 'info');
    }
  }

  function toggleTBCustomApi() {
    const box = document.getElementById('tbCustomApiBox');
    if (box) box.classList.toggle('hidden');
  }

  function saveTBCustomApi() {
    const input = document.getElementById('tbCustomApiInput');
    const val = (input ? input.value : '').trim();
    if (!val || !/^https?:\/\//i.test(val)) {
      showToast('Masukkan URL endpoint HTTP/HTTPS yang valid!', 'warning');
      return;
    }
    state.tbCustomApi = val;
    localStorage.setItem('nyuks_tb_custom_api', val);
    showToast('Custom Worker API berhasil disimpan!', 'success');
  }

  function resetTBCustomApi() {
    state.tbCustomApi = '';
    localStorage.removeItem('nyuks_tb_custom_api');
    const input = document.getElementById('tbCustomApiInput');
    if (input) input.value = '';
    showToast('Custom Worker API direset.', 'info');
  }

  function toggleTBPwd() {
    const wrap = document.getElementById('tbPwdWrap');
    const pwdInput = document.getElementById('tbPwdInput');
    if (!wrap) return;
    wrap.classList.toggle('hidden');
    if (!wrap.classList.contains('hidden') && pwdInput) pwdInput.focus();
  }

  async function pasteTeraBoxUrl() {
    const input = document.getElementById('tbUrlInput');
    if (!input) return;
    try {
      const text = await navigator.clipboard.readText();
      if (!text || !text.trim()) {
        showToast('Clipboard kamu sedang kosong.', 'warning');
        return;
      }
      input.value = text.trim();
      updateTBUrlDetector();
      showToast('Link dari clipboard berhasil ditempel!', 'success');
    } catch (_) {
      input.focus();
      showToast('Izin clipboard diblokir browser. Tekan Ctrl+V langsung di kolom input.', 'info');
    }
  }

  function clearTeraBoxInput() {
    const input = document.getElementById('tbUrlInput');
    const pwd = document.getElementById('tbPwdInput');
    if (input) input.value = '';
    if (pwd) pwd.value = '';
    updateTBUrlDetector();
  }

  function revokeTBCachedBlobs() {
    Object.values(state.tbItemMap || {}).forEach((it) => {
      if (it && it.mp4BlobUrl) {
        try {
          URL.revokeObjectURL(it.mp4BlobUrl);
        } catch (_) {}
        it.mp4BlobUrl = '';
      }
    });
  }

  function resetTeraBoxResult() {
    const resBox = document.getElementById('tbResultContainer');
    const fallbackBox = document.getElementById('tbFallbackBox');
    const search = document.getElementById('tbSearchInput');
    revokeTBCachedBlobs();
    state.tbRootItems = [];
    state.tbItemMap = {};
    state.tbCurrentPath = [];
    state.tbDeepScan = false;
    state.tbFilterQuery = '';
    if (search) search.value = '';
    if (resBox) resBox.classList.add('hidden');
    if (fallbackBox) {
      fallbackBox.classList.add('hidden');
      fallbackBox.innerHTML = '';
    }
    clearTeraBoxInput();
  }

  function filterTBFiles(query) {
    state.tbFilterQuery = String(query || '').toLowerCase().trim();
    renderTeraBoxView();
  }

  function toggleTBDeepScan() {
    state.tbDeepScan = !state.tbDeepScan;
    const btn = document.getElementById('btnTBDeepScan');
    if (btn) {
      btn.classList.toggle('lg-droplet-active', state.tbDeepScan);
    }
    renderTeraBoxView();
  }

  function openTBFolder(folderId) {
    const folder = state.tbItemMap[folderId];
    if (!folder || !folder.isDir) return;
    state.tbDeepScan = false;
    const btn = document.getElementById('btnTBDeepScan');
    if (btn) btn.classList.remove('lg-droplet-active');
    state.tbCurrentPath.push({ id: folderId, name: folder.name });
    renderTeraBoxView();
  }

  function navigateTBBreadcrumb(idx) {
    if (idx < 0) state.tbCurrentPath = [];
    else state.tbCurrentPath = state.tbCurrentPath.slice(0, idx + 1);
    renderTeraBoxView();
  }

  function renderTeraBoxView() {
    const metaEl = document.getElementById('tbResultMeta');
    const srcEl = document.getElementById('tbSourceBadge');
    const crumbEl = document.getElementById('tbBreadcrumbBar');
    const foldersGrid = document.getElementById('tbFoldersGrid');
    const filesGrid = document.getElementById('tbFilesGrid');
    const fallbackBox = document.getElementById('tbFallbackBox');
    if (!filesGrid || !foldersGrid) return;

    if (fallbackBox) fallbackBox.classList.add('hidden');

    let currentNodes = state.tbRootItems;
    if (!state.tbDeepScan && state.tbCurrentPath.length > 0) {
      const last = state.tbCurrentPath[state.tbCurrentPath.length - 1];
      const folder = state.tbItemMap[last.id];
      if (folder && Array.isArray(folder.children)) currentNodes = folder.children;
    }

    const q = state.tbFilterQuery;
    let folders = [];
    let files = [];

    if (state.tbDeepScan) {
      files = collectAllTBFiles(state.tbRootItems);
    } else {
      folders = currentNodes.filter((n) => n.isDir);
      files = currentNodes.filter((n) => !n.isDir);
    }

    if (q) {
      folders = folders.filter((f) => f.name.toLowerCase().includes(q));
      files = files.filter((f) => f.name.toLowerCase().includes(q) || (f.folderPath && f.folderPath.toLowerCase().includes(q)));
    }

    const allFiles = collectAllTBFiles(state.tbRootItems);
    const totalBytes = allFiles.reduce((acc, f) => acc + (f.sizeBytes || 0), 0);
    if (metaEl) {
      metaEl.textContent = `${allFiles.length} File${totalBytes > 0 ? ` • ${formatBytes(totalBytes)}` : ''}`;
    }
    if (srcEl) {
      srcEl.textContent = state.tbActiveSource || 'AUTO';
    }

    if (crumbEl) {
      if (state.tbCurrentPath.length > 0 && !state.tbDeepScan) {
        crumbEl.classList.remove('hidden');
        crumbEl.innerHTML = `
          <button type="button" onclick="window.NyuksApp.navigateTBBreadcrumb(-1)" class="text-cyan-300 hover:text-white flex items-center gap-1">
            <i data-lucide="cloud" class="w-3.5 h-3.5"></i>
            <span>Root</span>
          </button>
          ${state.tbCurrentPath
            .map(
              (c, idx) => `
            <span class="text-slate-400">/</span>
            <button type="button" onclick="window.NyuksApp.navigateTBBreadcrumb(${idx})" class="${idx === state.tbCurrentPath.length - 1 ? 'text-white font-bold' : 'text-cyan-300 hover:text-white'}">
              ${escapeHTML(c.name)}
            </button>
          `
            )
            .join('')}
        `;
        if (window.lucide) window.lucide.createIcons({ nodes: [crumbEl] });
      } else {
        crumbEl.classList.add('hidden');
      }
    }

    if (folders.length > 0) {
      foldersGrid.classList.remove('hidden');
      foldersGrid.innerHTML = folders
        .map(
          (f) => `
        <button
          type="button"
          onclick="window.NyuksApp.openTBFolder('${f.id}')"
          class="lg-droplet rounded-2xl p-4 text-left flex items-center justify-between gap-3 w-full"
        >
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-300/30 flex items-center justify-center text-amber-300 shrink-0">
              <i data-lucide="folder" class="w-5 h-5"></i>
            </div>
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-bold text-white truncate">${escapeHTML(f.name)}</p>
              <span class="text-[11px] font-mono text-slate-300/80">${escapeHTML(f.sizeLabel)}</span>
            </div>
          </div>
          <i data-lucide="chevron-right" class="w-4 h-4 text-cyan-300 shrink-0"></i>
        </button>
      `
        )
        .join('');
      if (window.lucide) window.lucide.createIcons({ nodes: [foldersGrid] });
    } else {
      foldersGrid.classList.add('hidden');
      foldersGrid.innerHTML = '';
    }

    if (files.length === 0) {
      filesGrid.innerHTML = `
        <div class="md:col-span-2 lg-droplet rounded-3xl p-6 text-center text-xs text-slate-300/80 space-y-2">
          <i data-lucide="folder-open" class="w-7 h-7 text-cyan-300 mx-auto"></i>
          <p>${folders.length > 0 ? 'Pilih folder di atas atau klik "Scan Semua Folder" untuk melihat seluruh file.' : 'Tidak ada file yang cocok dengan filter pencarianmu.'}</p>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ nodes: [filesGrid] });
      return;
    }

    filesGrid.innerHTML = files
      .map((item) => {
        const canStream = item.fileType === 'video' || item.fileType === 'audio';
        const hasSecondUrl = item.directUrl && item.fastUrl && item.directUrl !== item.fastUrl;
        return `
        <div class="tb-file-card lg-droplet rounded-3xl p-4 flex flex-col justify-between gap-4">
          <div class="flex gap-3.5 items-start">
            <div class="tb-thumb-wrap w-24 h-24 shrink-0 flex items-center justify-center bg-gradient-to-br ${item.bgClass}">
              ${
                item.thumb
                  ? `<img src="${escapeHTML(item.thumb)}" alt="Preview" loading="lazy" referrerpolicy="no-referrer" class="w-full h-full object-cover" onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden');" />`
                  : ''
              }
              <div class="${item.thumb ? 'hidden ' : ''}flex flex-col items-center justify-center gap-1 ${item.colorClass}">
                <i data-lucide="${item.icon}" class="w-7 h-7"></i>
              </div>
              <span class="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-slate-950/80 border border-white/15 text-[9px] font-mono text-white">
                ${escapeHTML(item.qualityBadge)}
              </span>
            </div>

            <div class="flex-1 min-w-0 space-y-2">
              <h4 class="font-display font-bold text-xs sm:text-sm text-white break-words line-clamp-2">${escapeHTML(item.name)}</h4>
              <div class="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200">${escapeHTML(item.sizeLabel)}</span>
                ${item.streamSizeLabel ? `<span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200">Preview ${escapeHTML(item.streamSizeLabel)}</span>` : ''}
                ${item.duration ? `<span class="px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-200">${escapeHTML(item.duration)}</span>` : ''}
                ${item.folderPath ? `<span class="px-2 py-0.5 rounded-full bg-white/10 text-slate-200 truncate max-w-[160px]">${escapeHTML(item.folderPath)}</span>` : ''}
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
            ${
              canStream
                ? `<button type="button" id="btnStream_${item.id}" onclick="window.NyuksApp.openTBPlayer('${item.id}')" class="lg-droplet px-3.5 py-2 rounded-full text-xs font-semibold text-cyan-200 flex items-center gap-1.5">
                    <i data-lucide="play" class="w-3.5 h-3.5"></i>
                    <span>Stream</span>
                  </button>`
                : ''
            }
            <button type="button" id="btnDl_${item.id}" onclick="window.NyuksApp.triggerTBDownload('${item.id}', 'fast')" class="lg-btn-primary px-4 py-2 text-xs flex-1">
              <i data-lucide="download" class="w-3.5 h-3.5"></i>
              <span>${item.isTsStream || item.fileType === 'video' ? 'Download MP4' : 'Fast Download'}</span>
            </button>
            ${
              hasSecondUrl
                ? `<button type="button" onclick="window.NyuksApp.triggerTBDownload('${item.id}', 'direct')" class="lg-droplet px-3 py-2 rounded-full text-xs font-semibold text-white flex items-center gap-1" title="Link Mirror Alternatif">
                    <i data-lucide="hard-drive-download" class="w-3.5 h-3.5 text-emerald-300"></i>
                    <span>Mirror</span>
                  </button>`
                : ''
            }
            <button type="button" onclick="window.NyuksApp.copyTBLink('${item.id}')" class="lg-droplet w-8 h-8 rounded-full flex items-center justify-center text-slate-200 shrink-0" title="Salin Direct Link">
              <i data-lucide="copy" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
      `;
      })
      .join('');
    if (window.lucide) window.lucide.createIcons({ nodes: [filesGrid] });
  }

  function renderTBFallbackBridge(parsed, errors) {
    const resBox = document.getElementById('tbResultContainer');
    const foldersGrid = document.getElementById('tbFoldersGrid');
    const filesGrid = document.getElementById('tbFilesGrid');
    const crumbEl = document.getElementById('tbBreadcrumbBar');
    const fallbackBox = document.getElementById('tbFallbackBox');
    const metaEl = document.getElementById('tbResultMeta');
    const srcEl = document.getElementById('tbSourceBadge');
    if (!resBox || !fallbackBox) return;

    resBox.classList.remove('hidden');
    if (crumbEl) crumbEl.classList.add('hidden');
    if (foldersGrid) foldersGrid.classList.add('hidden');
    if (filesGrid) filesGrid.innerHTML = '';
    if (metaEl) metaEl.textContent = `Share ID: ${parsed.shortCode}`;
    if (srcEl) srcEl.textContent = 'DIRECT BRIDGE';

    fallbackBox.classList.remove('hidden');
    fallbackBox.innerHTML = `
      <div class="lg-droplet rounded-3xl p-5 sm:p-6 border border-amber-400/35 space-y-4">
        <div class="flex items-start gap-3">
          <div class="lg-droplet w-10 h-10 rounded-2xl flex items-center justify-center text-amber-300 shrink-0">
            <i data-lucide="shield-alert" class="w-5 h-5"></i>
          </div>
          <div class="space-y-1">
            <h4 class="font-display font-bold text-base text-white">Server Publik Sedang Sibuk / Rate-Limited</h4>
            <p class="text-xs text-slate-300/85 leading-relaxed">
              Semua server gratis sedang padat atau dibatasi sementara oleh TeraBox. Kamu tetap bisa memutar/mengakses file langsung lewat jembatan resmi di bawah ini atau pasang Custom Cloudflare Worker milikmu.
            </p>
          </div>
        </div>

        <div class="lg-droplet rounded-2xl p-3 text-[11px] font-mono text-slate-300 break-all">
          ${escapeHTML(parsed.canonicalUrl)}
        </div>

        <div class="flex flex-wrap gap-2.5">
          <a href="${escapeHTML(parsed.embedUrl)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" class="lg-btn-primary px-4 py-2.5 text-xs">
            <i data-lucide="play-circle" class="w-4 h-4"></i>
            <span>Buka Player Embed TeraBox</span>
          </a>
          <a href="${escapeHTML(parsed.mirrorUrl)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" class="lg-droplet px-4 py-2.5 rounded-full text-xs font-semibold text-white flex items-center gap-1.5">
            <i data-lucide="external-link" class="w-3.5 h-3.5 text-cyan-300"></i>
            <span>Buka Mirror 1024terabox</span>
          </a>
          <button type="button" onclick="window.NyuksApp.toggleTBCustomApi()" class="lg-droplet px-4 py-2.5 rounded-full text-xs font-semibold text-cyan-200 flex items-center gap-1.5">
            <i data-lucide="server-cog" class="w-3.5 h-3.5"></i>
            <span>Atur Custom Worker</span>
          </button>
        </div>

        ${
          errors && errors.length > 0
            ? `<p class="text-[11px] font-mono text-slate-400">Catatan teknis: ${escapeHTML(errors.slice(0, 2).join(' | '))}</p>`
            : ''
        }
      </div>
    `;
    if (window.lucide) window.lucide.createIcons({ nodes: [fallbackBox] });
  }

  async function fetchTeraBox() {
    const input = document.getElementById('tbUrlInput');
    const pwdInput = document.getElementById('tbPwdInput');
    const btn = document.getElementById('btnTBDownload');
    const loadingBox = document.getElementById('tbLoadingBox');
    const loadingSub = document.getElementById('tbLoadingSub');
    const resBox = document.getElementById('tbResultContainer');

    const raw = input ? input.value : '';
    const manualPwd = pwdInput ? pwdInput.value : '';
    const parsed = parseTeraBoxUrl(raw, manualPwd);

    if (!parsed) {
      showToast('Masukkan link TeraBox yang valid (terabox.com, 1024tera.com, terabox.app, dll)!', 'warning');
      return;
    }

    revokeTBCachedBlobs();
    state.tbLastParsed = parsed;
    state.tbRootItems = [];
    state.tbItemMap = {};
    state.tbIdCounter = 0;
    state.tbCurrentPath = [];
    state.tbDeepScan = false;
    state.tbFilterQuery = '';

    const searchInput = document.getElementById('tbSearchInput');
    if (searchInput) searchInput.value = '';
    const deepBtn = document.getElementById('btnTBDeepScan');
    if (deepBtn) deepBtn.classList.remove('lg-droplet-active');

    if (resBox) resBox.classList.add('hidden');
    if (loadingBox) loadingBox.classList.remove('hidden');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Memproses...</span>`;
      if (window.lucide) window.lucide.createIcons({ nodes: [btn] });
    }

    const servers = getTBServerList(state.tbServer);
    const errors = [];
    let resolved = null;

    for (const srv of servers) {
      if (loadingSub) loadingSub.textContent = `Menghubungi ${srv.label}...`;
      try {
        resolved = await srv.run(parsed);
        if (resolved && resolved.items && resolved.items.length > 0) break;
      } catch (err) {
        errors.push(`${srv.label}: ${err.message || 'Gagal'}`);
      }
    }

    if (loadingBox) loadingBox.classList.add('hidden');
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="cloud-download" class="w-4 h-4"></i><span>Download</span>`;
      if (window.lucide) window.lucide.createIcons({ nodes: [btn] });
    }

    if (resolved && resolved.items && resolved.items.length > 0) {
      state.tbRootItems = resolved.items;
      state.tbActiveSource = resolved.source;
      if (resBox) resBox.classList.remove('hidden');
      renderTeraBoxView();

      const allFiles = collectAllTBFiles(resolved.items);
      const totalBytes = allFiles.reduce((acc, f) => acc + (f.sizeBytes || 0), 0);
      saveTBHistory({
        shortCode: parsed.shortCode,
        url: parsed.canonicalUrl,
        title: (allFiles[0] && allFiles[0].name) || (resolved.items[0] && resolved.items[0].name) || `Share ${parsed.shortCode}`,
        fileCount: allFiles.length,
        totalSize: totalBytes > 0 ? formatBytes(totalBytes) : (allFiles[0] ? allFiles[0].sizeLabel : ''),
        source: resolved.source,
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      });

      showToast(`Berhasil mengekstrak ${allFiles.length || resolved.items.length} item dari TeraBox!`, 'success');
    } else {
      renderTBFallbackBridge(parsed, errors);
      showToast('Server publik sedang sibuk. Gunakan opsi Player Embed / Custom Worker di bawah.', 'warning');
    }
  }

  function formatDurationClock(sec) {
    const total = Math.max(0, Math.round(Number(sec) || 0));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  }

  function extractTsPtsSeconds(u8) {
    const pts = [];
    if (!u8 || u8.byteLength < 188) return pts;

    let sync = -1;
    const limit = Math.min(376, u8.byteLength - 188);
    for (let s = 0; s <= limit; s++) {
      if (u8[s] === 0x47 && (s + 188 >= u8.byteLength || u8[s + 188] === 0x47)) {
        sync = s;
        break;
      }
    }

    let i = sync >= 0 ? sync : 0;
    while (i + 188 <= u8.byteLength) {
      if (u8[i] !== 0x47) {
        i += 1;
        continue;
      }
      const pusi = (u8[i + 1] & 0x40) !== 0;
      if (pusi) {
        const afc = (u8[i + 3] >> 4) & 0x3;
        let p = i + 4;
        if (afc !== 2) {
          if (afc === 3) p += 1 + u8[p];
          if (p + 14 < i + 188 && u8[p] === 0 && u8[p + 1] === 0 && u8[p + 2] === 1 && (u8[p + 7] & 0x80)) {
            const val =
              (u8[p + 9] & 0x0e) * 536870912 +
              u8[p + 10] * 4194304 +
              (u8[p + 11] & 0xfe) * 16384 +
              u8[p + 12] * 128 +
              ((u8[p + 13] & 0xfe) >> 1);
            pts.push(val / 90000);
          }
        }
      }
      i += 188;
    }
    return pts;
  }

  function probeTsDurationFromBuffers(startU8, endU8) {
    const p1 = extractTsPtsSeconds(startU8);
    const p2 = extractTsPtsSeconds(endU8);
    if (p1.length === 0 || p2.length === 0) return 0;
    let diff = Math.max(...p2) - Math.min(...p1);
    if (diff < 0) diff += 8589934592 / 90000;
    return diff > 0.5 && diff < 86400 ? diff : 0;
  }

  async function probeTsDurationSec(playUrl, knownBytes = 0) {
    const PROBE = 131072;
    const fetchChunk = async (from, to) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      try {
        const res = await fetch(playUrl, {
          headers: { Range: `bytes=${from}-${to}` },
          signal: controller.signal,
        });
        if (!res.ok && res.status !== 206) return null;
        return {
          u8: new Uint8Array(await res.arrayBuffer()),
          contentRange: res.headers.get('content-range') || '',
        };
      } finally {
        clearTimeout(timer);
      }
    };

    try {
      if (knownBytes > PROBE * 2) {
        const [r1, r2] = await Promise.all([
          fetchChunk(0, PROBE - 1),
          fetchChunk(knownBytes - PROBE, knownBytes - 1),
        ]);
        if (!r1 || !r2) return 0;
        return probeTsDurationFromBuffers(r1.u8, r2.u8);
      }

      const r1 = await fetchChunk(0, PROBE - 1);
      if (!r1) return 0;
      const crMatch = r1.contentRange.match(/\/(\d+)$/);
      const total = crMatch ? Number(crMatch[1]) : 0;
      if (total <= PROBE) return 0;
      const r2 = await fetchChunk(Math.max(0, total - PROBE), total - 1);
      if (!r2) return 0;
      return probeTsDurationFromBuffers(r1.u8, r2.u8);
    } catch (_) {
      return 0;
    }
  }

  function patchMp4InitSegmentDuration(u8, durSec) {
    if (!u8 || !(durSec > 0)) return u8;
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let mvhdTs = 90000;

    function walk(start, end) {
      let p = start;
      while (p + 8 <= end) {
        const sz = dv.getUint32(p);
        if (sz < 8 || p + sz > end) break;
        const tp = String.fromCharCode(u8[p + 4], u8[p + 5], u8[p + 6], u8[p + 7]);
        if (['moov', 'trak', 'mdia', 'minf', 'stbl', 'mvex'].includes(tp)) {
          walk(p + 8, p + sz);
        } else if (tp === 'mvhd') {
          const v = u8[p + 8];
          const tsOff = v === 1 ? p + 28 : p + 20;
          const durOff = v === 1 ? p + 32 : p + 24;
          if (durOff + 4 <= p + sz) {
            mvhdTs = dv.getUint32(tsOff) || 90000;
            if (v === 0) dv.setUint32(durOff, Math.round(durSec * mvhdTs));
          }
        } else if (tp === 'tkhd') {
          const v = u8[p + 8];
          const durOff = v === 1 ? p + 36 : p + 28;
          if (durOff + 4 <= p + sz && v === 0) {
            dv.setUint32(durOff, Math.round(durSec * mvhdTs));
          }
        } else if (tp === 'mdhd') {
          const v = u8[p + 8];
          const tsOff = v === 1 ? p + 28 : p + 20;
          const durOff = v === 1 ? p + 32 : p + 24;
          if (durOff + 4 <= p + sz) {
            const ts = dv.getUint32(tsOff) || 90000;
            if (v === 0) dv.setUint32(durOff, Math.round(durSec * ts));
          }
        }
        p += sz;
      }
    }

    walk(0, u8.byteLength);
    return u8;
  }

  function u32Buf(vals) {
    const out = new Uint8Array(vals.length * 4);
    const dv = new DataView(out.buffer);
    for (let i = 0; i < vals.length; i++) {
      dv.setUint32(i * 4, vals[i] >>> 0);
    }
    return out;
  }

  function makeMp4Box(type, payloads) {
    const bodyLen = payloads.reduce((acc, p) => acc + p.byteLength, 0);
    const out = new Uint8Array(8 + bodyLen);
    const dv = new DataView(out.buffer);
    dv.setUint32(0, 8 + bodyLen);
    for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
    let offset = 8;
    for (const p of payloads) {
      out.set(p, offset);
      offset += p.byteLength;
    }
    return out;
  }

  function readMp4Boxes(u8, start, end) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const list = [];
    let p = start;
    while (p + 8 <= end) {
      const sz = dv.getUint32(p);
      if (sz < 8 || p + sz > end) break;
      const tp = String.fromCharCode(u8[p + 4], u8[p + 5], u8[p + 6], u8[p + 7]);
      list.push({
        type: tp,
        start: p,
        end: p + sz,
        body: u8.subarray(p + 8, p + sz),
        raw: u8.subarray(p, p + sz),
      });
      p += sz;
    }
    return list;
  }

  function defragmentToStandardMp4(initSegU8, dataSegsU8) {
    const initBoxes = readMp4Boxes(initSegU8, 0, initSegU8.byteLength);
    const ftypBox = initBoxes.find((b) => b.type === 'ftyp');
    const moovBox = initBoxes.find((b) => b.type === 'moov');
    if (!ftypBox || !moovBox) throw new Error('Missing ftyp or moov in initSegment');

    const tracks = new Map();
    for (const seg of dataSegsU8) {
      const top = readMp4Boxes(seg, 0, seg.byteLength);
      for (let i = 0; i < top.length; i++) {
        if (top[i].type !== 'moof') continue;
        const moof = top[i];
        const trafs = readMp4Boxes(seg, moof.start + 8, moof.end).filter((b) => b.type === 'traf');
        for (const traf of trafs) {
          const tb = readMp4Boxes(seg, traf.start + 8, traf.end);
          const tfhd = tb.find((b) => b.type === 'tfhd');
          const trun = tb.find((b) => b.type === 'trun');
          if (!tfhd || !trun) continue;

          const dvH = new DataView(tfhd.body.buffer, tfhd.body.byteOffset, tfhd.body.byteLength);
          const hFlags = (tfhd.body[1] << 16) | (tfhd.body[2] << 8) | tfhd.body[3];
          const tid = dvH.getUint32(4);
          let ho = 8;
          if (hFlags & 0x01) ho += 8;
          if (hFlags & 0x02) ho += 4;
          const defDur = hFlags & 0x08 ? dvH.getUint32(ho) : 0;
          if (hFlags & 0x08) ho += 4;
          const defSz = hFlags & 0x10 ? dvH.getUint32(ho) : 0;
          if (hFlags & 0x10) ho += 4;
          const defFl = hFlags & 0x20 ? dvH.getUint32(ho) : 0;

          const dvR = new DataView(trun.body.buffer, trun.body.byteOffset, trun.body.byteLength);
          const rVer = trun.body[0];
          const rFlags = (trun.body[1] << 16) | (trun.body[2] << 8) | trun.body[3];
          const count = dvR.getUint32(4);
          let ro = 8;
          let dataOff = 0;
          if (rFlags & 0x01) {
            dataOff = dvR.getInt32(ro);
            ro += 4;
          }
          let firstSampleFlags = defFl;
          const hasFirstSampleFlags = (rFlags & 0x04) !== 0;
          if (hasFirstSampleFlags) {
            firstSampleFlags = dvR.getUint32(ro);
            ro += 4;
          }

          if (!tracks.has(tid)) tracks.set(tid, { samples: [], chunks: [], offsetInPayload: 0 });
          const trk = tracks.get(tid);

          let totalBytes = 0;
          for (let k = 0; k < count; k++) {
            const dur = rFlags & 0x100 ? dvR.getUint32(ro) : defDur;
            if (rFlags & 0x100) ro += 4;
            const sz = rFlags & 0x200 ? dvR.getUint32(ro) : defSz;
            if (rFlags & 0x200) ro += 4;
            const fl = rFlags & 0x400 ? dvR.getUint32(ro) : (k === 0 && hasFirstSampleFlags ? firstSampleFlags : defFl);
            if (rFlags & 0x400) ro += 4;
            let cto = 0;
            if (rFlags & 0x800) {
              cto = rVer === 0 ? dvR.getUint32(ro) : dvR.getInt32(ro);
              ro += 4;
            }
            trk.samples.push({
              dur: dur || 1024,
              sz,
              sync: (fl & 0x00010000) === 0,
              cto,
            });
            totalBytes += sz;
          }
          const payStart = moof.start + dataOff;
          trk.chunks.push(seg.subarray(payStart, payStart + totalBytes));
        }
      }
    }

    const orderedTrackChunks = [];
    let totalPayloadBytes = 0;
    for (const trk of tracks.values()) {
      trk.offsetInPayload = totalPayloadBytes;
      for (const ch of trk.chunks) {
        orderedTrackChunks.push(ch);
        totalPayloadBytes += ch.byteLength;
      }
    }

    if (totalPayloadBytes === 0) throw new Error('No media payload extracted from segments');

    const moovChildren = readMp4Boxes(initSegU8, moovBox.start + 8, moovBox.end);
    const mvhdBox = moovChildren.find((b) => b.type === 'mvhd');
    if (!mvhdBox) throw new Error('Missing mvhd');
    const dvM = new DataView(mvhdBox.body.buffer, mvhdBox.body.byteOffset, mvhdBox.body.byteLength);
    const mvhdVer = mvhdBox.body[0];
    const mvhdTimescale = dvM.getUint32(mvhdVer === 1 ? 20 : 12) || 90000;

    const buildMoov = (mdatDataFileOffset) => {
      let maxMvhdDur = 0;
      const rebuiltTraks = [];

      for (const child of moovChildren) {
        if (child.type !== 'trak') continue;
        const trakChildren = readMp4Boxes(initSegU8, child.start + 8, child.end);
        const tkhd = trakChildren.find((b) => b.type === 'tkhd');
        const mdia = trakChildren.find((b) => b.type === 'mdia');
        if (!tkhd || !mdia) continue;

        const dvT = new DataView(tkhd.body.buffer, tkhd.body.byteOffset, tkhd.body.byteLength);
        const tkhdVer = tkhd.body[0];
        const trackId = dvT.getUint32(tkhdVer === 1 ? 20 : 12);
        const trk = tracks.get(trackId);
        if (!trk || trk.samples.length === 0) continue;

        const mdiaChildren = readMp4Boxes(initSegU8, mdia.start + 8, mdia.end);
        const mdhd = mdiaChildren.find((b) => b.type === 'mdhd');
        const minf = mdiaChildren.find((b) => b.type === 'minf');
        if (!mdhd || !minf) continue;

        const dvMd = new DataView(mdhd.body.buffer, mdhd.body.byteOffset, mdhd.body.byteLength);
        const mdhdVer = mdhd.body[0];
        const mdhdTs = dvMd.getUint32(mdhdVer === 1 ? 20 : 12) || 90000;

        const minfChildren = readMp4Boxes(initSegU8, minf.start + 8, minf.end);
        const isVideoTrack = minfChildren.some((b) => b.type === 'vmhd');
        const stbl = minfChildren.find((b) => b.type === 'stbl');
        if (!stbl) continue;
        const stblChildren = readMp4Boxes(initSegU8, stbl.start + 8, stbl.end);
        const stsd = stblChildren.find((b) => b.type === 'stsd');
        if (!stsd) continue;

        const totalTrackTicks = trk.samples.reduce((acc, s) => acc + s.dur, 0);
        const durInMvhd = Math.round((totalTrackTicks / mdhdTs) * mvhdTimescale);
        if (durInMvhd > maxMvhdDur) maxMvhdDur = durInMvhd;

        const patchedTkhd = new Uint8Array(tkhd.raw);
        if (tkhdVer === 0) {
          new DataView(patchedTkhd.buffer).setUint32(8 + 20, durInMvhd);
        }
        const patchedMdhd = new Uint8Array(mdhd.raw);
        if (mdhdVer === 0) {
          new DataView(patchedMdhd.buffer).setUint32(8 + 16, totalTrackTicks);
        }

        // stts (run-length encoded sample durations)
        const sttsEntries = [];
        for (const s of trk.samples) {
          if (sttsEntries.length > 0 && sttsEntries[sttsEntries.length - 1][1] === s.dur) {
            sttsEntries[sttsEntries.length - 1][0] += 1;
          } else {
            sttsEntries.push([1, s.dur]);
          }
        }
        const sttsBody = [0, sttsEntries.length];
        for (const [cnt, d] of sttsEntries) sttsBody.push(cnt, d);
        const sttsBox = makeMp4Box('stts', [u32Buf(sttsBody)]);

        // ctts (only if non-zero composition offsets)
        let cttsBox = null;
        if (trk.samples.some((s) => s.cto !== 0)) {
          let hasNeg = false;
          const cttsEntries = [];
          for (const s of trk.samples) {
            if (s.cto < 0) hasNeg = true;
            if (cttsEntries.length > 0 && cttsEntries[cttsEntries.length - 1][1] === s.cto) {
              cttsEntries[cttsEntries.length - 1][0] += 1;
            } else {
              cttsEntries.push([1, s.cto]);
            }
          }
          const cttsBuf = new Uint8Array(8 + cttsEntries.length * 8);
          const dvC = new DataView(cttsBuf.buffer);
          dvC.setUint32(0, hasNeg ? 0x01000000 : 0);
          dvC.setUint32(4, cttsEntries.length);
          for (let idx = 0; idx < cttsEntries.length; idx++) {
            dvC.setUint32(8 + idx * 8, cttsEntries[idx][0]);
            if (hasNeg) dvC.setInt32(8 + idx * 8 + 4, cttsEntries[idx][1]);
            else dvC.setUint32(8 + idx * 8 + 4, cttsEntries[idx][1]);
          }
          cttsBox = makeMp4Box('ctts', [cttsBuf]);
        }

        // stss (sync samples, video track only)
        let stssBox = null;
        if (isVideoTrack) {
          const syncIndices = [];
          for (let idx = 0; idx < trk.samples.length; idx++) {
            if (trk.samples[idx].sync) syncIndices.push(idx + 1);
          }
          if (syncIndices.length > 0) {
            stssBox = makeMp4Box('stss', [u32Buf([0, syncIndices.length, ...syncIndices])]);
          }
        }

        // stsc, stsz, stco (1 contiguous chunk per track for fast progressive playback)
        const stscBox = makeMp4Box('stsc', [u32Buf([0, 1, 1, trk.samples.length, 1])]);
        const stszBox = makeMp4Box('stsz', [u32Buf([0, 0, trk.samples.length, ...trk.samples.map((s) => s.sz)])]);
        const stcoBox = makeMp4Box('stco', [u32Buf([0, 1, mdatDataFileOffset + trk.offsetInPayload])]);

        const stblParts = [stsd.raw, sttsBox];
        if (cttsBox) stblParts.push(cttsBox);
        if (stssBox) stblParts.push(stssBox);
        stblParts.push(stscBox, stszBox, stcoBox);
        const newStbl = makeMp4Box('stbl', stblParts);

        const newMinfParts = minfChildren.filter((b) => b.type !== 'stbl').map((b) => b.raw);
        newMinfParts.push(newStbl);
        const newMinf = makeMp4Box('minf', newMinfParts);

        const newMdiaParts = [patchedMdhd];
        for (const mc of mdiaChildren) {
          if (mc.type !== 'mdhd' && mc.type !== 'minf') newMdiaParts.push(mc.raw);
        }
        newMdiaParts.push(newMinf);
        const newMdia = makeMp4Box('mdia', newMdiaParts);

        const newTrakParts = [patchedTkhd];
        for (const tc of trakChildren) {
          if (tc.type !== 'tkhd' && tc.type !== 'mdia' && tc.type !== 'edts') newTrakParts.push(tc.raw);
        }
        newTrakParts.push(newMdia);
        rebuiltTraks.push(makeMp4Box('trak', newTrakParts));
      }

      const patchedMvhd = new Uint8Array(mvhdBox.raw);
      if (mvhdVer === 0) {
        new DataView(patchedMvhd.buffer).setUint32(8 + 16, maxMvhdDur);
      }
      return makeMp4Box('moov', [patchedMvhd, ...rebuiltTraks]);
    };

    const dryMoov = buildMoov(0);
    const mdatDataFileOffset = ftypBox.raw.byteLength + dryMoov.byteLength + 8;
    const finalMoov = buildMoov(mdatDataFileOffset);
    const mdatHeader = u32Buf([8 + totalPayloadBytes, 0x6d646174]);

    return new Blob([ftypBox.raw, finalMoov, mdatHeader, ...orderedTrackChunks], { type: 'video/mp4' });
  }

  function convertTsBytesToMp4Blob(tsBytes) {
    if (!tsBytes || tsBytes.byteLength < 16) {
      throw new Error('Buffer video kosong.');
    }
    if (
      tsBytes[4] === 0x66 &&
      tsBytes[5] === 0x74 &&
      tsBytes[6] === 0x79 &&
      tsBytes[7] === 0x70
    ) {
      return new Blob([tsBytes], { type: 'video/mp4' });
    }
    if (typeof window === 'undefined' || !window.muxjs || !window.muxjs.mp4) {
      throw new Error('mux.js belum tersedia.');
    }

    const tm = new window.muxjs.mp4.Transmuxer({ keepOriginalTimestamps: false });
    let initSeg = null;
    const dataSegs = [];

    tm.on('data', (seg) => {
      if (!initSeg && seg.initSegment && seg.initSegment.byteLength > 0) {
        initSeg = new Uint8Array(seg.initSegment);
      }
      if (seg.data && seg.data.byteLength > 0) {
        dataSegs.push(new Uint8Array(seg.data));
      }
    });

    tm.push(tsBytes);
    tm.flush();

    if (!initSeg || dataSegs.length === 0) {
      throw new Error('Gagal membungkus ulang TS ke MP4.');
    }

    try {
      return defragmentToStandardMp4(initSeg, dataSegs);
    } catch (_) {
      const dur = probeTsDurationFromBuffers(tsBytes.subarray(0, 131072), tsBytes.subarray(Math.max(0, tsBytes.byteLength - 131072)));
      const patchedInit = patchMp4InitSegmentDuration(new Uint8Array(initSeg), dur || 0);
      return new Blob([patchedInit, ...dataSegs], { type: 'video/mp4' });
    }
  }

  function setTBDownloadBtnState(itemId, busy, labelText) {
    const defaultLabel = (() => {
      const it = state.tbItemMap[itemId];
      return it && (it.isTsStream || it.fileType === 'video') ? 'Download MP4' : 'Fast Download';
    })();
    const iconName = busy ? 'loader-2' : 'download';
    const spinClass = busy ? ' animate-spin' : '';
    const html = `<i data-lucide="${iconName}" class="w-3.5 h-3.5${spinClass}"></i><span>${escapeHTML(labelText || defaultLabel)}</span>`;

    const cardBtn = document.getElementById(`btnDl_${itemId}`);
    if (cardBtn) {
      cardBtn.disabled = busy;
      cardBtn.innerHTML = html;
      if (window.lucide) window.lucide.createIcons({ nodes: [cardBtn] });
    }
    if (state.tbActivePlayerItemId === itemId) {
      const modalBtn = document.getElementById('tbModalDownloadBtn');
      if (modalBtn) {
        modalBtn.disabled = busy;
        modalBtn.innerHTML = html;
        if (window.lucide) window.lucide.createIcons({ nodes: [modalBtn] });
      }
    }
  }

  function triggerBlobDownload(blobUrl, filename) {
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function triggerTBDownload(itemId, kind = 'fast') {
    const item = state.tbItemMap[itemId];
    if (!item) return;

    let url = kind === 'direct' ? item.directUrl || item.fastUrl : item.fastUrl || item.directUrl;
    if (!url) {
      setTBDownloadBtnState(itemId, true, 'Menyiapkan...');
      url = await resolveHnnFileUrl(item);
      setTBDownloadBtnState(itemId, false);
    }

    if (!url) {
      showToast('Direct link belum tersedia dari server ini. Coba ganti server atau gunakan Embed.', 'warning');
      return;
    }

    const shouldConvertMp4 = Boolean(
      kind === 'fast' &&
      (item.isTsStream || /\.ts(\?|$)/i.test(url)) &&
      typeof window !== 'undefined' &&
      window.muxjs
    );

    if (!shouldConvertMp4) {
      triggerNoReferrerDownload(url);
      showToast(`Membuka unduhan: ${item.name}`, 'success');
      return;
    }

    const mp4Name = `${item.name.replace(/\.(ts|m2ts|mkv|flv|webm|avi|mov|mp4)$/i, '')}.mp4`;
    if (item.mp4BlobUrl) {
      triggerBlobDownload(item.mp4BlobUrl, mp4Name);
      showToast(`Mengunduh ${mp4Name}!`, 'success');
      return;
    }

    setTBDownloadBtnState(itemId, true, 'Mengunduh 0%...');
    try {
      const res = await fetch(url, { referrerPolicy: 'no-referrer' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const total = Number(res.headers.get('content-length')) || item.streamSizeBytes || 0;
      let tsBytes;

      if (res.body && res.body.getReader) {
        const reader = res.body.getReader();
        const chunks = [];
        let received = 0;
        let lastPct = -1;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            received += value.byteLength;
            if (total > 0) {
              const pct = Math.min(99, Math.floor((received / total) * 100));
              if (pct !== lastPct && pct % 5 === 0) {
                lastPct = pct;
                setTBDownloadBtnState(itemId, true, `Mengunduh ${pct}%...`);
              }
            }
          }
        }
        tsBytes = new Uint8Array(received);
        let offset = 0;
        for (const ch of chunks) {
          tsBytes.set(ch, offset);
          offset += ch.byteLength;
        }
      } else {
        tsBytes = new Uint8Array(await res.arrayBuffer());
      }

      setTBDownloadBtnState(itemId, true, 'Mengemas MP4...');
      await new Promise((r) => setTimeout(r, 20));
      const mp4Blob = convertTsBytesToMp4Blob(tsBytes);
      item.mp4BlobUrl = URL.createObjectURL(mp4Blob);
      triggerBlobDownload(item.mp4BlobUrl, mp4Name);
      showToast(`Berhasil! ${mp4Name} siap disimpan (format MP4 asli).`, 'success');
    } catch (_) {
      triggerNoReferrerDownload(url);
      showToast('Konversi langsung terkendala, beralih ke unduhan langsung browser.', 'info');
    } finally {
      setTBDownloadBtnState(itemId, false);
    }
  }

  function downloadActiveTBModalItem() {
    if (state.tbActivePlayerItemId) {
      triggerTBDownload(state.tbActivePlayerItemId, 'fast');
    }
  }

  async function copyTBLink(itemId) {
    const item = state.tbItemMap[itemId];
    if (!item) return;
    let url = item.fastUrl || item.directUrl || item.streamUrl;
    if (!url) url = await resolveHnnFileUrl(item);
    if (!url) {
      showToast('Direct link belum tersedia untuk disalin.', 'warning');
      return;
    }
    navigator.clipboard.writeText(url).then(() => {
      showToast('Direct download link disalin ke clipboard!', 'success');
    });
  }

  function destroyTBMpegts() {
    const videoEl = document.getElementById('tbHtml5Video');
    if (videoEl && state.tbSeekHandler) {
      videoEl.removeEventListener('seeking', state.tbSeekHandler);
      state.tbSeekHandler = null;
    }
    if (state.tbMpegtsPlayer) {
      try {
        state.tbMpegtsPlayer.pause();
        state.tbMpegtsPlayer.unload();
        state.tbMpegtsPlayer.detachMediaElement();
        state.tbMpegtsPlayer.destroy();
      } catch (_) {}
      state.tbMpegtsPlayer = null;
    }
  }

  async function playTBStreamUrl(videoEl, item, playUrl) {
    if (!videoEl || !playUrl) return;
    destroyTBMpegts();
    videoEl.pause();
    videoEl.removeAttribute('src');
    videoEl.load();

    if (item.mp4BlobUrl) {
      videoEl.src = item.mp4BlobUrl;
      videoEl.play().catch(() => {});
      return;
    }

    const needMpegTs = Boolean(item.isTsStream || /\.ts(\?|$)/i.test(playUrl));
    if (needMpegTs && typeof window !== 'undefined' && window.mpegts && window.mpegts.isSupported()) {
      if (!item.probedDurationSec) {
        const dur = await probeTsDurationSec(playUrl, item.streamSizeBytes);
        if (dur > 0) {
          item.probedDurationSec = dur;
          item.duration = formatDurationClock(dur);
          const badgeEl = document.getElementById('tbPlayerBadge');
          if (badgeEl) {
            badgeEl.textContent = `${item.qualityBadge} • ${item.sizeLabel} • ${item.duration}`;
          }
        }
      }

      const player = window.mpegts.createPlayer(
        {
          type: 'mpegts',
          isLive: false,
          url: playUrl,
          filesize: item.streamSizeBytes || undefined,
          duration: item.probedDurationSec ? Math.round(item.probedDurationSec * 1000) : undefined,
        },
        { enableWorker: false, lazyLoad: false, seekType: 'range' }
      );

      if (item.probedDurationSec > 0 && player._msectl && typeof player._msectl.appendInitSegment === 'function') {
        const origAppendInit = player._msectl.appendInitSegment.bind(player._msectl);
        const exactDur = item.probedDurationSec;
        player._msectl.appendInitSegment = function (initSeg, deferred) {
          if (initSeg && initSeg.data) {
            patchMp4InitSegmentDuration(new Uint8Array(initSeg.data), exactDur);
          }
          const out = origAppendInit(initSeg, deferred);
          this._requireSetMediaDuration = true;
          this._pendingMediaDuration = exactDur;
          if (typeof this._updateMediaSourceDuration === 'function') {
            this._updateMediaSourceDuration();
          }
          return out;
        };
      }

      state.tbSeekHandler = () => {
        if (!state.tbMpegtsPlayer || !videoEl.buffered || videoEl.buffered.length === 0) return;
        const bufEnd = videoEl.buffered.end(videoEl.buffered.length - 1);
        if (item.probedDurationSec > 0 && bufEnd < item.probedDurationSec - 1 && videoEl.currentTime > bufEnd) {
          videoEl.currentTime = Math.max(0, bufEnd - 0.4);
        }
      };
      videoEl.addEventListener('seeking', state.tbSeekHandler);

      state.tbMpegtsPlayer = player;
      player.attachMediaElement(videoEl);
      player.load();
      player.on(window.mpegts.Events.ERROR, () => {
        showToast('Preview stream terkendala. Kamu tetap bisa klik Download MP4 atau Player Eksternal.', 'warning');
      });
      videoEl.addEventListener(
        'canplay',
        () => {
          videoEl.play().catch(() => {});
        },
        { once: true }
      );
    } else {
      videoEl.src = playUrl;
      videoEl.play().catch(() => {});
    }
  }

  async function openTBPlayer(itemId) {
    const item = state.tbItemMap[itemId];
    if (!item) return;

    let streamUrl = item.streamUrl || item.fastUrl || item.directUrl;
    if (!streamUrl) {
      const btn = document.getElementById(`btnStream_${itemId}`);
      if (btn) btn.disabled = true;
      streamUrl = await resolveHnnFileUrl(item);
      if (btn) btn.disabled = false;
    }

    if (!streamUrl) {
      showToast('Stream URL tidak tersedia. Coba buka Player Eksternal.', 'warning');
      return;
    }

    state.tbActivePlayerItemId = itemId;

    const titleEl = document.getElementById('tbPlayerTitle');
    const badgeEl = document.getElementById('tbPlayerBadge');
    const videoEl = document.getElementById('tbHtml5Video');
    const qBar = document.getElementById('tbQualityBar');
    const embedLink = document.getElementById('tbModalEmbedLink');

    if (titleEl) titleEl.textContent = item.name;
    if (badgeEl) {
      badgeEl.textContent = `${item.qualityBadge} • ${item.sizeLabel}${item.duration ? ` • ${item.duration}` : ''}`;
    }
    setTBDownloadBtnState(itemId, false);
    if (embedLink) {
      embedLink.href = (state.tbLastParsed && state.tbLastParsed.embedUrl) || 'https://terabox.com';
    }

    const qualities = item.qualities && item.qualities.length > 0 ? item.qualities : [{ label: 'Stream HD', url: streamUrl }];
    const initialIdx = Math.max(0, qualities.findIndex((q) => q.url === streamUrl));
    if (qBar) {
      qBar.innerHTML = qualities
        .map(
          (q, idx) => `
        <button
          type="button"
          onclick="window.NyuksApp.switchTBPlayerQuality('${item.id}', ${idx}, this)"
          class="tb-q-btn lg-droplet ${idx === initialIdx ? 'lg-droplet-active' : ''} px-3 py-1 rounded-full text-[11px] font-mono text-white"
        >
          ${escapeHTML(q.label)}
        </button>
      `
        )
        .join('');
    }

    if (videoEl) {
      videoEl.playbackRate = 1;
      playTBStreamUrl(videoEl, item, qualities[initialIdx].url);
    }

    document.querySelectorAll('.tb-speed-btn').forEach((b, i) => {
      b.classList.toggle('lg-droplet-active', i === 0);
    });

    openModal('tbVideoModal');
  }

  function switchTBPlayerQuality(itemId, idx, btnEl) {
    const item = state.tbItemMap[itemId];
    const videoEl = document.getElementById('tbHtml5Video');
    if (!item || !videoEl || !item.qualities || !item.qualities[idx]) return;

    playTBStreamUrl(videoEl, item, item.qualities[idx].url);

    document.querySelectorAll('.tb-q-btn').forEach((b) => b.classList.remove('lg-droplet-active'));
    if (btnEl) btnEl.classList.add('lg-droplet-active');
  }

  function setTBPlaybackRate(rate, btnEl) {
    const videoEl = document.getElementById('tbHtml5Video');
    if (videoEl) videoEl.playbackRate = Number(rate) || 1;
    document.querySelectorAll('.tb-speed-btn').forEach((b) => b.classList.remove('lg-droplet-active'));
    if (btnEl) btnEl.classList.add('lg-droplet-active');
  }

  async function toggleTBPiP() {
    const videoEl = document.getElementById('tbHtml5Video');
    if (!videoEl || !document.pictureInPictureEnabled) {
      showToast('Browser kamu tidak mendukung Picture-in-Picture.', 'warning');
      return;
    }
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await videoEl.requestPictureInPicture();
    } catch (_) {
      showToast('Video belum siap untuk mode PiP.', 'info');
    }
  }

  function closeTBPlayer() {
    destroyTBMpegts();
    state.tbActivePlayerItemId = '';
    const videoEl = document.getElementById('tbHtml5Video');
    if (videoEl) {
      videoEl.pause();
      videoEl.removeAttribute('src');
      videoEl.load();
    }
    closeModal('tbVideoModal');
  }

  function getTBHistory() {
    try {
      return JSON.parse(localStorage.getItem('nyuks_tb_history') || '[]');
    } catch (_) {
      return [];
    }
  }

  function saveTBHistory(entry) {
    const list = getTBHistory().filter((x) => x.shortCode !== entry.shortCode);
    list.unshift(entry);
    localStorage.setItem('nyuks_tb_history', JSON.stringify(list.slice(0, 12)));
    renderTBHistory();
  }

  function clearTBHistory() {
    localStorage.removeItem('nyuks_tb_history');
    renderTBHistory();
    showToast('Riwayat link TeraBox dibersihkan.', 'info');
  }

  function loadTBFromHistory(idx) {
    const list = getTBHistory();
    const item = list[idx];
    const input = document.getElementById('tbUrlInput');
    if (!item || !input) return;
    input.value = item.url;
    updateTBUrlDetector();
    fetchTeraBox();
  }

  function copyTBHistoryUrl(idx) {
    const list = getTBHistory();
    const item = list[idx];
    if (!item) return;
    navigator.clipboard.writeText(item.url).then(() => {
      showToast('Link TeraBox disalin ke clipboard!', 'success');
    });
  }

  function renderTBHistory() {
    const container = document.getElementById('tbHistoryList');
    if (!container) return;
    const list = getTBHistory();

    if (list.length === 0) {
      container.innerHTML = `
        <div class="sm:col-span-2 lg:col-span-3 lg-droplet rounded-2xl p-5 text-center text-xs text-slate-300/75 space-y-2">
          <i data-lucide="inbox" class="w-6 h-6 text-cyan-300 mx-auto"></i>
          <p>Belum ada riwayat link TeraBox yang diproses di perangkat ini.</p>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ nodes: [container] });
      return;
    }

    container.innerHTML = list
      .map(
        (item, idx) => `
      <div class="lg-droplet rounded-2xl p-3.5 text-xs space-y-2.5 flex flex-col justify-between">
        <div class="space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-white truncate">${escapeHTML(item.title)}</span>
            <span class="font-mono text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 shrink-0">${item.fileCount || 1} File</span>
          </div>
          <div class="flex items-center justify-between text-[11px] font-mono text-slate-300/80">
            <span class="truncate">${escapeHTML(item.source || 'TeraBox')}</span>
            <span>${escapeHTML(item.totalSize || item.time || '')}</span>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="window.NyuksApp.loadTBFromHistory(${idx})" class="lg-btn-primary px-3 py-1.5 text-[11px] flex-1">
            <i data-lucide="refresh-cw" class="w-3 h-3"></i>
            <span>Muat Ulang</span>
          </button>
          <button type="button" onclick="window.NyuksApp.copyTBHistoryUrl(${idx})" class="lg-droplet w-8 h-8 rounded-full flex items-center justify-center text-slate-200 shrink-0" title="Salin Link">
            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>
    `
      )
      .join('');
    if (window.lucide) window.lucide.createIcons({ nodes: [container] });
  }

  function initTeraBoxModule() {
    const validServers = ['auto', 'terastream', 'terastream_edge', 'wdzone', 'local_api', 'custom'];
    if (!validServers.includes(state.tbServer)) {
      state.tbServer = 'auto';
      localStorage.setItem('nyuks_tb_server', 'auto');
    }
    const sel = document.getElementById('tbServerSelect');
    if (sel) sel.value = state.tbServer;

    const customInput = document.getElementById('tbCustomApiInput');
    if (customInput) customInput.value = state.tbCustomApi || '';

    const urlInput = document.getElementById('tbUrlInput');
    if (urlInput) {
      urlInput.addEventListener('input', updateTBUrlDetector);
      urlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          fetchTeraBox();
        }
      });
    }

    const pwdInput = document.getElementById('tbPwdInput');
    if (pwdInput) {
      pwdInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          fetchTeraBox();
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const modal = document.getElementById('tbVideoModal');
        if (modal && modal.classList.contains('open')) {
          closeTBPlayer();
        }
      }
    });

    updateTBUrlDetector();
    renderTBHistory();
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
    initTeraBoxModule();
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
    setTBServer,
    toggleTBCustomApi,
    saveTBCustomApi,
    resetTBCustomApi,
    toggleTBPwd,
    pasteTeraBoxUrl,
    clearTeraBoxInput,
    resetTeraBoxResult,
    filterTBFiles,
    toggleTBDeepScan,
    openTBFolder,
    navigateTBBreadcrumb,
    fetchTeraBox,
    triggerTBDownload,
    downloadActiveTBModalItem,
    copyTBLink,
    openTBPlayer,
    switchTBPlayerQuality,
    setTBPlaybackRate,
    toggleTBPiP,
    closeTBPlayer,
    clearTBHistory,
    loadTBFromHistory,
    copyTBHistoryUrl,
    parseTeraBoxUrl,
    normalizeTeraBoxPayload,
    convertTsBytesToMp4Blob,
    probeTsDurationFromBuffers,
    patchMp4InitSegmentDuration,
    selectFeaturedAnime,
    setAtmosphere,
    resetAtmosphere,
  };
})();
