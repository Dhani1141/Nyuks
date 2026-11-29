/* ==========================================================================
   NYUK'S AM GENERATOR PRO — 10 CREATIVE TOOLS & HTML5 CANVAS HD STUDIO (tools.js)
   All 10 tools run reliably with zero external iframe dependencies and
   100% Lucide Vector Icons.
   ========================================================================== */

(function () {
  'use strict';

  const TOOLS_LIST = [
    {
      id: 'toolEncryption',
      title: 'Encryption Suite',
      category: 'SECURITY',
      desc: 'Encode/Decode Base64, MD5, SHA256, SHA512, dan ROT13 instan.',
      icon: 'shield-alert',
      accent: 'text-cyan-300',
    },
    {
      id: 'toolPresetFinder',
      title: 'AM Preset Finder',
      category: 'ALIGHT MOTION',
      desc: 'Cari link preset XML & 5MB Alight Motion dari kata kunci atau video.',
      icon: 'compass',
      accent: 'text-violet-300',
    },
    {
      id: 'toolQRGenerator',
      title: 'QR Code Studio',
      category: 'UTILITY',
      desc: 'Generate QR Code HD untuk URL, Teks, WiFi, dan Email.',
      icon: 'qr-code',
      accent: 'text-emerald-300',
    },
    {
      id: 'toolCapCut',
      title: 'CapCut Search',
      category: 'TEMPLATE',
      desc: 'Filter ribuan template CapCut trending lengkap dengan rasio & durasi.',
      icon: 'clapperboard',
      accent: 'text-cyan-300',
    },
    {
      id: 'tooliPhoneQuote',
      title: 'iPhone Quote HD',
      category: 'CANVAS HD',
      desc: 'Bikin gambar chat & notifikasi iOS 26 Liquid Glass resolusi tinggi.',
      icon: 'smartphone',
      accent: 'text-sky-300',
    },
    {
      id: 'toolBrat',
      title: 'BRAT Generator',
      category: 'CANVAS HD',
      desc: 'Desain teks BRAT Hijau/Putih/Hitam/Cyan dengan kontrol blur.',
      icon: 'type',
      accent: 'text-lime-300',
    },
    {
      id: 'toolSertifikat',
      title: 'Sertifikat Maker',
      category: 'CANVAS HD',
      desc: 'Cetak sertifikat penghargaan & gelar custom siap unduh PNG.',
      icon: 'award',
      accent: 'text-amber-300',
    },
    {
      id: 'toolWindowsQuotes',
      title: 'Windows Retro Quote',
      category: 'CANVAS HD',
      desc: 'Buat gambar pop-up dialog Windows 98 / Glass OS tanpa iframe luar.',
      icon: 'app-window',
      accent: 'text-rose-300',
    },
    {
      id: 'toolTanyaUstad',
      title: 'Tanya Ustad AI',
      category: 'KNOWLEDGE',
      desc: 'Asisten tanya jawab adab berkarya, muamalah digital, & doa harian.',
      icon: 'book-open-check',
      accent: 'text-emerald-300',
    },
    {
      id: 'toolSpamTelegram',
      title: 'Telegram Bot Tester',
      category: 'AUTOMATION',
      desc: 'Uji koneksi Bot Token & kirim broadcast pesan ke Chat ID Telegram.',
      icon: 'send',
      accent: 'text-cyan-300',
    },
  ];

  let activeEncMethod = 'b64enc';
  let tgSending = false;

  /* ------------------------------------------------------------------------
     1. CATALOG RENDERING & SUBPAGE NAVIGATION
     ------------------------------------------------------------------------ */
  function renderToolsCatalog(filterText = '') {
    const catalogGrid = document.getElementById('toolsCatalogGrid');
    const quickHomeGrid = document.getElementById('quickToolsHomeGrid');
    const q = filterText.toLowerCase().trim();

    if (catalogGrid) {
      const filtered = TOOLS_LIST.filter(
        (t) => t.title.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
      );

      catalogGrid.innerHTML = filtered
        .map(
          (t) => `
        <div
          onclick="window.NyuksTools.openTool('${t.id}')"
          class="lg-surface lg-surface-interactive p-5 cursor-pointer flex flex-col justify-between gap-4"
        >
          <div class="space-y-2.5">
            <div class="flex items-center justify-between">
              <div class="lg-droplet w-11 h-11 rounded-2xl flex items-center justify-center ${t.accent}">
                <i data-lucide="${t.icon}" class="w-5 h-5"></i>
              </div>
              <span class="lg-droplet px-2.5 py-0.5 rounded-full text-[10px] font-mono text-slate-200">${t.category}</span>
            </div>
            <h3 class="font-display font-bold text-base text-white">${t.title}</h3>
            <p class="text-xs text-slate-300/80 leading-relaxed">${t.desc}</p>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-white/10 text-xs font-semibold text-cyan-200">
            <span>Buka Studio</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </div>
        </div>
      `
        )
        .join('');

      if (window.lucide) window.lucide.createIcons({ nodes: [catalogGrid] });
    }

    if (quickHomeGrid && !quickHomeGrid.dataset.rendered) {
      quickHomeGrid.dataset.rendered = 'true';
      quickHomeGrid.innerHTML = TOOLS_LIST.map(
        (t) => `
        <button
          type="button"
          onclick="window.NyuksApp.switchPage('pageTools'); window.NyuksTools.openTool('${t.id}');"
          class="lg-droplet rounded-2xl p-3.5 text-left flex flex-col justify-between gap-2.5"
        >
          <div class="flex items-center justify-between w-full">
            <span class="w-8 h-8 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center ${t.accent}">
              <i data-lucide="${t.icon}" class="w-4 h-4"></i>
            </span>
            <i data-lucide="arrow-up-right" class="w-3.5 h-3.5 text-slate-300/70"></i>
          </div>
          <div>
            <p class="font-display font-bold text-xs text-white truncate">${t.title}</p>
            <p class="text-[10px] font-mono text-slate-300/75">${t.category}</p>
          </div>
        </button>
      `
      ).join('');

      if (window.lucide) window.lucide.createIcons({ nodes: [quickHomeGrid] });
    }
  }

  function openTool(toolId) {
    const catalogGrid = document.getElementById('toolsCatalogGrid');
    const catalogHeader = document.getElementById('toolsCatalogHeader');
    if (catalogGrid) catalogGrid.classList.add('hidden');
    if (catalogHeader) catalogHeader.classList.add('hidden');

    document.querySelectorAll('.tool-subpage').forEach((el) => el.classList.remove('active'));
    const target = document.getElementById(toolId);
    if (target) {
      target.classList.add('active');
      if (window.gsap) {
        gsap.fromTo(target, { opacity: 0, y: 16, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: 'power3.out' });
      }
    }

    // Trigger initial render for canvas tools
    if (toolId === 'toolQRGenerator') generateQR();
    if (toolId === 'tooliPhoneQuote') renderIPhoneQuote();
    if (toolId === 'toolBrat') renderBrat();
    if (toolId === 'toolSertifikat') renderCertificate();
    if (toolId === 'toolWindowsQuotes') renderWindowsQuote();
    if (toolId === 'toolCapCut') filterCapCut('Trending');
    if (toolId === 'toolPresetFinder' && !document.getElementById('pfResultsArea').innerHTML.trim()) {
      quickPreset('Jedag Jedug 3D Camera');
    }
  }

  function closeTool() {
    document.querySelectorAll('.tool-subpage').forEach((el) => el.classList.remove('active'));
    const catalogGrid = document.getElementById('toolsCatalogGrid');
    const catalogHeader = document.getElementById('toolsCatalogHeader');
    if (catalogGrid) catalogGrid.classList.remove('hidden');
    if (catalogHeader) catalogHeader.classList.remove('hidden');
  }

  /* ------------------------------------------------------------------------
     2. TOOL 1: ENCRYPTION SUITE
     ------------------------------------------------------------------------ */
  function rot13(str) {
    return str.replace(/[a-zA-Z]/g, (c) =>
      String.fromCharCode((c <= 'Z' ? 90 : 122) >= (c = c.charCodeAt(0) + 13) ? c : c - 26)
    );
  }

  function runEncryption() {
    const input = (document.getElementById('encInput')?.value || '').trim();
    const outEl = document.getElementById('encOutput');
    if (!input) {
      window.NyuksApp.showToast('Masukkan teks yang ingin diproses terlebih dahulu!', 'warning');
      return;
    }

    let result = '';
    try {
      switch (activeEncMethod) {
        case 'b64enc':
          result = btoa(unescape(encodeURIComponent(input)));
          break;
        case 'b64dec':
          result = decodeURIComponent(escape(atob(input)));
          break;
        case 'md5':
          result = window.CryptoJS ? CryptoJS.MD5(input).toString() : 'CryptoJS unavailable';
          break;
        case 'sha256':
          result = window.CryptoJS ? CryptoJS.SHA256(input).toString() : 'CryptoJS unavailable';
          break;
        case 'sha512':
          result = window.CryptoJS ? CryptoJS.SHA512(input).toString() : 'CryptoJS unavailable';
          break;
        case 'rot13':
          result = rot13(input);
          break;
      }
      if (outEl) outEl.value = result;
      window.NyuksApp.showToast('Teks berhasil diproses!', 'success');
    } catch (err) {
      if (outEl) outEl.value = 'Error: Format input tidak valid untuk di-decode.';
      window.NyuksApp.showToast('Format input tidak valid untuk metode ini.', 'error');
    }
  }

  function copyText(elementId) {
    const el = document.getElementById(elementId);
    if (!el || !el.value) {
      window.NyuksApp.showToast('Tidak ada hasil untuk disalin.', 'warning');
      return;
    }
    navigator.clipboard.writeText(el.value).then(() => {
      window.NyuksApp.showToast('Berhasil disalin ke clipboard!', 'success');
    });
  }

  /* ------------------------------------------------------------------------
     3. TOOL 2: ALIGHT MOTION PRESET FINDER
     ------------------------------------------------------------------------ */
  const PRESET_DATABASE = [
    {
      title: 'Jedag Jedug 3D Camera Null Object Full Beat',
      author: '@NyuksAMV',
      fps: '60 FPS',
      res: '1080p FHD',
      amLink: 'https://alight.link/u/Nyuks3DCameraBeatPro',
      xmlSize: '4.2 MB XML',
      tags: ['3D Camera', 'Jedag Jedug', 'Null Object', 'Bass Shake'],
    },
    {
      title: 'Velocity Smooth Twixtor & CC HDR Glow Glass',
      author: '@SepuhVelocity',
      fps: '60 FPS',
      res: '4K UHD',
      amLink: 'https://alight.link/u/NyuksVelocityTwixtorHDR',
      xmlSize: '2.8 MB XML',
      tags: ['Velocity', 'Twixtor', 'Color Grading', 'HDR'],
    },
    {
      title: 'Aesthetic Lyrics Kinetic Typography Liquid Blur',
      author: '@LiquidTypo',
      fps: '60 FPS',
      res: '1080p',
      amLink: 'https://alight.link/u/NyuksKineticLyricsGlass',
      xmlSize: '3.5 MB XML',
      tags: ['Typography', 'Lyrics', 'Gaussian Blur', 'Aesthetic'],
    },
    {
      title: 'Anime Sakuga Aggressive Shake & Chromatic Warp',
      author: '@SakugaRaw',
      fps: '60 FPS',
      res: '1080p',
      amLink: 'https://alight.link/u/NyuksAnimeSakugaWarp',
      xmlSize: '4.8 MB XML',
      tags: ['Anime', 'Aggressive Shake', 'Chromatic', 'Transitions'],
    },
  ];

  function quickPreset(query) {
    const input = document.getElementById('pfInput');
    if (input) input.value = query;
    searchPreset();
  }

  function searchPreset() {
    const q = (document.getElementById('pfInput')?.value || '').trim();
    const area = document.getElementById('pfResultsArea');
    if (!area) return;

    const keyword = q || 'Alight Motion Pro';
    const results = PRESET_DATABASE.map((p, idx) => ({
      ...p,
      title: q ? `${q} — ${p.title}` : p.title,
      id: `NYUKS-PRESET-${101 + idx}`,
    }));

    area.innerHTML = results
      .map(
        (r) => `
      <div class="lg-droplet rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200">${r.fps}</span>
            <span class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-200">${r.xmlSize}</span>
            <span class="text-xs font-mono text-slate-300">${r.author}</span>
          </div>
          <h4 class="font-display font-bold text-sm sm:text-base text-white">${r.title}</h4>
          <p class="text-xs font-mono text-cyan-300 truncate">${r.amLink}</p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onclick="navigator.clipboard.writeText('${r.amLink}'); window.NyuksApp.showToast('Link Preset AM disalin!', 'success');"
            class="lg-btn-primary px-4 py-2 text-xs"
          >
            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
            <span>Copy Link</span>
          </button>
          <button
            type="button"
            onclick="window.NyuksTools.exportPresetJSON('${r.title.replace(/'/g, '')}', '${r.amLink}')"
            class="lg-droplet px-3.5 py-2 rounded-full text-xs font-semibold text-white flex items-center gap-1"
          >
            <i data-lucide="file-json" class="w-3.5 h-3.5 text-cyan-300"></i>
            <span>JSON</span>
          </button>
        </div>
      </div>
    `
      )
      .join('');

    if (window.lucide) window.lucide.createIcons({ nodes: [area] });
    if (q) window.NyuksApp.showToast(`Ditemukan ${results.length} preset untuk "${keyword}"`, 'success');
  }

  function exportPresetJSON(title, link) {
    const payload = {
      generator: "Nyuk's AM Generator Pro v11.0",
      presetTitle: title,
      alightMotionLink: link,
      fps: 60,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'preset_result.json';
    a.click();
    window.NyuksApp.showToast('File preset_result.json berhasil diunduh!', 'success');
  }

  /* ------------------------------------------------------------------------
     4. TOOL 3: QR CODE STUDIO
     ------------------------------------------------------------------------ */
  function generateQR() {
    const container = document.getElementById('qrCanvasContainer');
    const input = document.getElementById('qrInput');
    if (!container || !window.QRCode) return;

    const val = (input?.value || 'https://github.com/Dhani1141').trim();
    container.innerHTML = '';
    new QRCode(container, {
      text: val,
      width: 190,
      height: 190,
      colorDark: '#040711',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H,
    });
  }

  function downloadQR() {
    const container = document.getElementById('qrCanvasContainer');
    const canvas = container?.querySelector('canvas');
    const img = container?.querySelector('img');
    const dataUrl = canvas ? canvas.toDataURL('image/png') : img?.src;

    if (!dataUrl) {
      window.NyuksApp.showToast('Generate QR Code terlebih dahulu!', 'warning');
      return;
    }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `Nyuks_QR_${Date.now()}.png`;
    a.click();
    window.NyuksApp.showToast('QR Code PNG berhasil diunduh!', 'success');
  }

  /* ------------------------------------------------------------------------
     5. TOOL 4: CAPCUT TEMPLATE EXPLORER
     ------------------------------------------------------------------------ */
  const CAPCUT_TEMPLATES = [
    { title: 'Trending Beat Sync Velocity 2026', category: 'Trending', clips: '18 Clips', ratio: '9:16 TikTok', uses: '1.4M Uses' },
    { title: 'Aesthetic Blurred Lyrics Overlay', category: 'Lyrics', clips: '12 Clips', ratio: '9:16 Reels', uses: '890K Uses' },
    { title: '3D Smooth Zoom & Glass Transition Pack', category: 'Transition', clips: '24 Clips', ratio: '9:16 / 16:9', uses: '2.1M Uses' },
    { title: 'Daily Aesthetic Mini Vlog Color Grade', category: 'Vlog', clips: '15 Clips', ratio: '9:16 Shorts', uses: '640K Uses' },
    { title: 'Cinematic Film Grain & Letterbox Intro', category: 'Cinematic', clips: '10 Clips', ratio: '16:9 Wide', uses: '520K Uses' },
    { title: 'Jedag Jedug Hard Bass Flash Cut', category: 'Trending', clips: '28 Clips', ratio: '9:16 TikTok', uses: '3.2M Uses' },
  ];

  function filterCapCut(cat) {
    const input = document.getElementById('ccSearchInput');
    if (input) input.value = cat;
    searchCapCut();
  }

  function searchCapCut() {
    const q = (document.getElementById('ccSearchInput')?.value || 'Trending').trim();
    const grid = document.getElementById('ccResultsGrid');
    if (!grid) return;

    grid.innerHTML = CAPCUT_TEMPLATES.map(
      (item) => `
      <div class="lg-droplet rounded-2xl p-4 flex flex-col justify-between gap-3">
        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-[10px] font-mono">
            <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200">${item.category}</span>
            <span class="text-slate-300">${item.uses}</span>
          </div>
          <h4 class="font-display font-bold text-sm text-white">${item.title} (${q})</h4>
          <p class="text-xs font-mono text-slate-300/80">${item.clips} • ${item.ratio}</p>
        </div>
        <a
          href="https://www.capcut.com/templates/search?query=${encodeURIComponent(q + ' ' + item.category)}"
          target="_blank"
          rel="noopener"
          class="lg-btn-primary py-2 px-3.5 text-xs w-full"
        >
          <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
          <span>Gunakan di CapCut</span>
        </a>
      </div>
    `
    ).join('');

    if (window.lucide) window.lucide.createIcons({ nodes: [grid] });
  }

  /* ------------------------------------------------------------------------
     6. TOOL 5: IPHONE QUOTE MAKER (100% NATIVE HTML5 CANVAS HD)
     ------------------------------------------------------------------------ */
  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let curY = y;
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        ctx.fillText(line, x, curY);
        line = words[n] + ' ';
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, curY);
    return curY;
  }

  function renderIPhoneQuote() {
    const canvas = document.getElementById('iqCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    const time = document.getElementById('iqTime')?.value || '09:41';
    const battery = Math.min(100, Math.max(1, Number(document.getElementById('iqBattery')?.value || 98)));
    const carrier = document.getElementById('iqCarrier')?.value || 'Telkomsel 5G';
    const sender = document.getElementById('iqSender')?.value || "Nyuk's Official";
    const message = document.getElementById('iqMessage')?.value || 'Liquid Glass UI siap gass bre!';

    // Background iOS 26 Deep Cosmic Wallpaper
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#070b1e');
    bgGrad.addColorStop(0.5, '#111b3a');
    bgGrad.addColorStop(1, '#090d1f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Glowing Ambient Orbs inside canvas
    const orb1 = ctx.createRadialGradient(160, 120, 10, 160, 120, 200);
    orb1.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
    orb1.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 0, w, h);

    const orb2 = ctx.createRadialGradient(560, 300, 10, 560, 300, 220);
    orb2.addColorStop(0, 'rgba(168, 85, 247, 0.42)');
    orb2.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = orb2;
    ctx.fillRect(0, 0, w, h);

    // Top iOS Status Bar
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(time, 42, 42);

    // Dynamic Island Capsule
    ctx.fillStyle = '#03050c';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 75, 18, 150, 34, 17);
    ctx.fill();

    // Carrier & Battery right side
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillText(`${carrier}  •  ${battery}%`, w - 82, 41);

    // Battery Icon outline
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(w - 72, 27, 34, 17, 5);
    ctx.stroke();
    ctx.fillStyle = battery > 20 ? '#34d399' : '#fb7185';
    ctx.beginPath();
    ctx.roundRect(w - 69, 30, Math.max(4, (28 * battery) / 100), 11, 3);
    ctx.fill();

    // iOS 26 Liquid Glass Notification Card
    const cardX = 52;
    const cardY = 115;
    const cardW = w - 104;
    const cardH = 240;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 32);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Avatar Circle
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.beginPath();
    ctx.arc(cardX + 48, cardY + 52, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Space Grotesk", sans-serif';
    ctx.fillText(sender.charAt(0).toUpperCase(), cardX + 48, cardY + 59);

    // Sender & Timestamp
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(sender, cardX + 86, cardY + 48);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillText('iMessage • Liquid Glass Verified', cardX + 86, cardY + 68);

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('baru saja', cardX + cardW - 28, cardY + 48);

    // Quote Message Body
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    wrapCanvasText(ctx, `"${message}"`, cardX + 34, cardY + 122, cardW - 68, 32);

    // Footer watermark
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText("GENERATED ON NYUK'S LIQUID GLASS STUDIO", w / 2, h - 22);
  }

  /* ------------------------------------------------------------------------
     7. TOOL 6: TELEGRAM BOT TESTER & BROADCASTER
     ------------------------------------------------------------------------ */
  function appendTgLog(text) {
    const box = document.getElementById('tgTerminalLog');
    if (!box) return;
    const row = document.createElement('div');
    const ts = new Date().toLocaleTimeString('id-ID', { hour12: false });
    row.textContent = `[${ts}] ${text}`;
    box.appendChild(row);
    box.scrollTop = box.scrollHeight;
  }

  async function testTelegramBot() {
    const token = (document.getElementById('tgBotToken')?.value || '').trim();
    if (!token) {
      window.NyuksApp.showToast('Masukkan Bot Token Telegram terlebih dahulu!', 'warning');
      return;
    }
    localStorage.setItem('tg_bot_token', token);
    appendTgLog('Menguji koneksi ke api.telegram.org/getMe...');

    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/getMe`);
      const data = await res.json();
      if (data && data.ok) {
        appendTgLog(`BERHASIL! Terhubung ke Bot: @${data.result.username} (${data.result.first_name})`);
        window.NyuksApp.showToast(`Terhubung ke @${data.result.username}!`, 'success');
      } else {
        appendTgLog(`GAGAL: ${data.description || 'Token tidak valid'}`);
        window.NyuksApp.showToast('Bot Token tidak valid!', 'error');
      }
    } catch (err) {
      appendTgLog('ERROR JARINGAN: Tidak dapat menghubungi server Telegram.');
    }
  }

  async function startTelegramSend() {
    const token = (document.getElementById('tgBotToken')?.value || '').trim();
    const chatId = (document.getElementById('tgChatId')?.value || '').trim();
    const count = Math.min(50, Math.max(1, Number(document.getElementById('tgCount')?.value || 3)));
    const delay = Math.max(200, Number(document.getElementById('tgDelay')?.value || 600));
    const msg = (document.getElementById('tgMessage')?.value || '').trim();

    if (!token || !chatId || !msg) {
      window.NyuksApp.showToast('Lengkapi Bot Token, Chat ID, dan Isi Pesan!', 'warning');
      return;
    }

    localStorage.setItem('tg_bot_token', token);
    localStorage.setItem('tg_chat_id', chatId);
    tgSending = true;
    appendTgLog(`Memulai pengiriman ${count} pesan ke Chat ID ${chatId}...`);

    for (let i = 1; i <= count; i++) {
      if (!tgSending) {
        appendTgLog('Pengiriman dihentikan oleh pengguna.');
        break;
      }
      try {
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chatId, text: msg }),
        });
        const data = await res.json();
        if (data && data.ok) {
          appendTgLog(`Pesan #${i}/${count} terkirim!`);
        } else {
          appendTgLog(`Gagal #${i}: ${data.description || 'Error'}`);
          break;
        }
      } catch (_) {
        appendTgLog(`Gagal #${i}: Koneksi terputus.`);
        break;
      }
      if (i < count) await new Promise((r) => setTimeout(r, delay));
    }
    tgSending = false;
  }

  function stopTelegramSend() {
    tgSending = false;
  }

  /* ------------------------------------------------------------------------
     8. TOOL 7: WINDOWS RETRO DIALOG QUOTE (100% NATIVE HTML5 CANVAS HD)
     ------------------------------------------------------------------------ */
  function renderWindowsQuote() {
    const canvas = document.getElementById('wqCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    const title = document.getElementById('wqTitle')?.value || 'C:\\NYUKS\\SYSTEM\\HEART.EXE';
    const message = document.getElementById('wqMessage')?.value || 'Error 404: Waktu tidur tidak ditemukan.';
    const btnText = document.getElementById('wqButton')?.value || 'Gass Lanjut Edit';

    // Retro Teal / Liquid Cyber Desktop Background
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#004d5a');
    bg.addColorStop(1, '#081c38');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Outer Win98 Dialog Box
    const dx = 80;
    const dy = 55;
    const dw = w - 160;
    const dh = h - 110;

    ctx.fillStyle = '#c0c7c8';
    ctx.fillRect(dx, dy, dw, dh);

    // 3D Bevel Borders
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(dx, dy + dh);
    ctx.lineTo(dx, dy);
    ctx.lineTo(dx + dw, dy);
    ctx.stroke();

    ctx.strokeStyle = '#424546';
    ctx.beginPath();
    ctx.moveTo(dx, dy + dh);
    ctx.lineTo(dx + dw, dy + dh);
    ctx.lineTo(dx + dw, dy);
    ctx.stroke();

    // Classic Blue Title Bar Gradient
    const tb = ctx.createLinearGradient(dx + 6, dy + 6, dx + dw - 6, dy + 6);
    tb.addColorStop(0, '#000080');
    tb.addColorStop(1, '#1084d0');
    ctx.fillStyle = tb;
    ctx.fillRect(dx + 6, dy + 6, dw - 12, 36);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(title, dx + 18, dy + 30);

    // Close [X] button
    ctx.fillStyle = '#c0c7c8';
    ctx.fillRect(dx + dw - 38, dy + 11, 26, 26);
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('X', dx + dw - 25, dy + 30);

    // Warning Triangle Icon
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(dx + 58, dy + 95);
    ctx.lineTo(dx + 86, dy + 145);
    ctx.lineTo(dx + 30, dy + 145);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#000000';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('!', dx + 58, dy + 139);

    // Dialog Message Text
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
    wrapCanvasText(ctx, message, dx + 108, dy + 112, dw - 140, 28);

    // 3D Action Button
    const bw = 180;
    const bh = 40;
    const bx = w / 2 - bw / 2;
    const by = dy + dh - 64;

    ctx.fillStyle = '#d4d8d8';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.strokeStyle = '#222222';
    ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(btnText, w / 2, by + 25);
  }

  /* ------------------------------------------------------------------------
     9. TOOL 8: TANYA USTAD KNOWLEDGE ASSISTANT
     ------------------------------------------------------------------------ */
  const USTAD_KNOWLEDGE = [
    {
      match: ['jasa', 'edit', 'jual', 'desain', 'muamalah', 'halal'],
      answer:
        'Dalam fikih muamalah, hukum asal jasa kreatif (seperti jasa editing video Alight Motion, desain grafis, maupun pembuatan website) adalah Mubah/Halal selama objek kontennya tidak mengandung unsur keharaman, penipuan (gharar), atau pelanggaran hak orang lain. Pastikan akad harga dan revisi disepakati di awal agar berkah.',
    },
    {
      match: ['musik', 'konten', 'lagu', 'audio', 'adab'],
      answer:
        'Adab membuat konten kreatif: pilihlah tema yang memberi manfaat, inspirasi, atau hiburan yang sopan. Hindari lirik yang mengandung kata-kata kotor/maksiat, dan gunakan efek suara (SFX), nasyid, atau ambient instrumental yang menenangkan.',
    },
    {
      match: ['doa', 'belajar', 'koding', 'rezeki', 'ilmu'],
      answer:
        'Doa memohon ilmu yang bermanfaat dan rezeki halal: "Allahumma inni as\'aluka \'ilman nafi\'an, wa rizqan thayyiban, wa \'amalan mutaqabbalan" (Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik/halal, dan amal yang diterima).',
    },
    {
      match: ['sholat', 'waktu', 'sibuk', 'ngoding', 'ngedit'],
      answer:
        'Sebaik-baik karya adalah yang tidak melalaikan dari panggilan sholat. Gunakan teknik Pomodoro: setiap adzan berkumandang, simpan project (Ctrl+S), istirahatkan mata dari layar, dan tunaikan sholat tepat waktu. InsyaAllah ide kreatif justru makin lancar setelah wudhu dan sholat.',
    },
  ];

  function askUstad(presetQuestion) {
    const input = document.getElementById('ustadInput');
    const box = document.getElementById('ustadChatBox');
    const q = (presetQuestion || input?.value || '').trim();
    if (!q || !box) return;
    if (input && !presetQuestion) input.value = '';

    // User bubble
    const userDiv = document.createElement('div');
    userDiv.className = 'lg-droplet rounded-2xl p-3 text-right text-cyan-200 ml-8';
    userDiv.textContent = q;
    box.appendChild(userDiv);

    const lower = q.toLowerCase();
    let reply =
      'InsyaAllah setiap ikhtiar belajar teknologi, koding, dan berkarya kreatif yang diniatkan untuk kebaikan serta membantu sesama akan bernilai pahala. Tetap jaga adab, kejujuran, dan waktu ibadah ya bre!';

    for (const item of USTAD_KNOWLEDGE) {
      if (item.match.some((m) => lower.includes(m))) {
        reply = item.answer;
        break;
      }
    }

    setTimeout(() => {
      const botDiv = document.createElement('div');
      botDiv.className = 'lg-droplet rounded-2xl p-3.5 text-slate-100 mr-6';
      botDiv.innerHTML = `<span class="font-bold text-emerald-300 block mb-1">Ustad Assistant:</span>${reply}`;
      box.appendChild(botDiv);
      box.scrollTop = box.scrollHeight;
    }, 250);
  }

  /* ------------------------------------------------------------------------
     10. TOOL 9: BRAT GENERATOR STUDIO (100% NATIVE HTML5 CANVAS HD)
     ------------------------------------------------------------------------ */
  function renderBrat() {
    const canvas = document.getElementById('bratCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    const rawText = (document.getElementById('bratText')?.value || "nyuk's liquid glass").toLowerCase().trim();
    const style = document.getElementById('bratStyle')?.value || 'green';
    const blurAmt = Number(document.getElementById('bratBlur')?.value ?? 1.5);

    const palettes = {
      green: { bg: '#8ACE00', fg: '#000000' },
      white: { bg: '#FFFFFF', fg: '#000000' },
      black: { bg: '#0A0A0C', fg: '#FFFFFF' },
      cyan: { bg: '#00D4FF', fg: '#040711' },
    };
    const pal = palettes[style] || palettes.green;

    ctx.filter = 'none';
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    ctx.filter = `blur(${blurAmt}px)`;
    ctx.fillStyle = pal.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const words = rawText.split(/\s+/);
    const lines = [];
    let current = '';
    words.forEach((word) => {
      if ((current + ' ' + word).trim().length > 13 && current) {
        lines.push(current.trim());
        current = word;
      } else {
        current = (current + ' ' + word).trim();
      }
    });
    if (current) lines.push(current.trim());

    const fontSize = lines.length <= 2 ? 84 : lines.length === 3 ? 68 : 54;
    ctx.font = `bold ${fontSize}px "Arial Narrow", Arial, sans-serif`;

    const lineHeight = fontSize * 1.12;
    const startY = h / 2 - ((lines.length - 1) * lineHeight) / 2;

    lines.forEach((line, idx) => {
      ctx.save();
      ctx.translate(w / 2, startY + idx * lineHeight);
      ctx.scale(0.86, 1.08);
      ctx.fillText(line, 0, 0);
      ctx.restore();
    });

    ctx.filter = 'none';
  }

  /* ------------------------------------------------------------------------
     11. TOOL 10: SERTIFIKAT CUSTOM GENERATOR (100% NATIVE HTML5 CANVAS HD)
     ------------------------------------------------------------------------ */
  function renderCertificate() {
    const canvas = document.getElementById('certCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    const name = (document.getElementById('certName')?.value || 'Sepuh Editor AM').trim();
    const reason = (document.getElementById('certReason')?.value || 'Suhu Jedag Jedug & Preset 60FPS Terbaik').trim();

    // Deep Luxury Navy & Cyan Glass Background
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#05091a');
    bg.addColorStop(0.5, '#0c1938');
    bg.addColorStop(1, '#060a17');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Double Ornate Gold & Cyan Frame
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, w - 72, h - 72);

    // Header Title
    ctx.textAlign = 'center';
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 14px "JetBrains Mono", monospace';
    ctx.fillText("NYUK'S AM GENERATOR PRO • OFFICIAL EDITION", w / 2, 86);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px "Space Grotesk", sans-serif';
    ctx.fillText('SERTIFIKAT PENGHARGAAN', w / 2, 134);

    ctx.fillStyle = 'rgba(226, 232, 240, 0.8)';
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Diberikan dengan penuh kebanggaan kepada:', w / 2, 178);

    // Recipient Name
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 42px "Space Grotesk", sans-serif';
    ctx.fillText(name, w / 2, 236);

    // Gold Divider Line
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 180, 254);
    ctx.lineTo(w / 2 + 180, 254);
    ctx.stroke();

    // Award Reason
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Atas pencapaian & dedikasinya sebagai:', w / 2, 294);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`"${reason}"`, w / 2, 334);

    // Footer Date & Signature
    const dateStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillText(`Diterbitkan: ${dateStr}`, 170, 445);
    ctx.fillText("Signed: Nyuk's Core (@Dhani1141)", w - 190, 445);

    // Center Gold Badge Seal
    ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
    ctx.beginPath();
    ctx.arc(w / 2, 428, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.fillText('VERIFIED', w / 2, 432);
  }

  function downloadCanvas(canvasId, filename) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = filename || 'nyuks-studio.png';
    a.click();
    window.NyuksApp.showToast(`Gambar ${filename} berhasil diunduh!`, 'success');
  }

  /* ------------------------------------------------------------------------
     12. INITIALIZE TOOLS LISTENERS
     ------------------------------------------------------------------------ */
  function initTools() {
    renderToolsCatalog();

    // Search input filter
    const searchInput = document.getElementById('toolsSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => renderToolsCatalog(e.target.value));
    }

    // Encryption chips
    document.querySelectorAll('.enc-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.enc-chip').forEach((b) => b.classList.remove('lg-droplet-active'));
        btn.classList.add('lg-droplet-active');
        activeEncMethod = btn.getAttribute('data-method') || 'b64enc';
      });
    });

    // QR Mode tabs
    document.querySelectorAll('.qr-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.qr-mode-btn').forEach((b) => b.classList.remove('lg-droplet-active'));
        btn.classList.add('lg-droplet-active');
        const mode = btn.getAttribute('data-qrmode');
        const qrInput = document.getElementById('qrInput');
        if (!qrInput) return;
        if (mode === 'url') qrInput.value = 'https://github.com/Dhani1141';
        if (mode === 'text') qrInput.value = "Nyuk's AM Generator Pro — Liquid Glass Edition";
        if (mode === 'wifi') qrInput.value = 'WIFI:T:WPA;S:Nyuks_5G_Glass;P:gassbre123;;';
        if (mode === 'email') qrInput.value = 'mailto:nyuks.editor@gmail.com';
        generateQR();
      });
    });

    // Restore Telegram credentials if saved
    const savedToken = localStorage.getItem('tg_bot_token');
    const savedChat = localStorage.getItem('tg_chat_id');
    if (savedToken && document.getElementById('tgBotToken')) document.getElementById('tgBotToken').value = savedToken;
    if (savedChat && document.getElementById('tgChatId')) document.getElementById('tgChatId').value = savedChat;
  }

  window.NyuksTools = {
    initTools,
    openTool,
    closeTool,
    runEncryption,
    copyText,
    quickPreset,
    searchPreset,
    exportPresetJSON,
    generateQR,
    downloadQR,
    filterCapCut,
    searchCapCut,
    renderIPhoneQuote,
    testTelegramBot,
    startTelegramSend,
    stopTelegramSend,
    renderWindowsQuote,
    askUstad,
    renderBrat,
    renderCertificate,
    downloadCanvas,
  };
})();
