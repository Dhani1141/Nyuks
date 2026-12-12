# Nyuk's — AM Generator Pro (Liquid Glass Edition v12.0)

Platform All-in-One **Alight Motion Pro 3-Step Magic Link Generator**, **TikTok No-Watermark & MP3 Downloader**, **TeraBox Cloud & Video Downloader**, dan **10+ Creative Tools Studio** dengan sistem desain **3D Optical Liquid Glass** (ala visionOS / iOS 26).

---

## Fitur Utama

### 1. True Liquid Glass UI Architecture
- **3D Specular Rim Reflection:** Setiap komponen kartu, tombol, input, dan kapsul navigasi memiliki ketebalan kaca 3D (`inset` multi-layer highlight & bias warna cyan/ungu).
- **SVG Optical Lens Refraction:** Pembiasan lensa kaca menggunakan `feDisplacementMap` di atas bola cahaya (*ambient fluid orbs*) yang bergerak dinamis.
- **Interactive Cursor Dome Glare:** Pantulan cahaya permukaan kaca mengikuti pergerakan kursor secara real-time.
- **100% Lucide Vector Icons:** Seluruh antarmuka menggunakan ikon vektor Lucide yang tajam tanpa emoji.
- **GSAP + ScrollTrigger + Lenis:** Animasi judul per kata saat discroll, *stagger card entrance*, dan *smooth scrolling* yang halus.

### 2. Core Generator Engine
- **Alight Motion Pro 3-Step Generator:**
  - Terintegrasi dengan endpoint Magic Link Verification + fitur **`+Alias Gmail Trick`** otomatis.
  - Dilengkapi **AM Pro Account Vault** lokal untuk menyimpan riwayat email, Order ID, dan masa berlaku akun di perangkat.
- **TikTok No-Watermark & MP3 Downloader:**
  - Ekstraksi video HD tanpa watermark, slide foto, dan audio MP3 melalui API TikWM.
- **TeraBox Cloud & Video Downloader:**
  - **Multi-Server Auto-Fallback Engine** + dukungan endpoint **Custom Cloudflare Worker / API** (`{url}` / `{surl}`).
  - Mendukung semua domain mirror TeraBox (`terabox.com`, `1024tera.com`, `terabox.app`, `1024terabox.com`, `terabox.fun`, `terasharelink.com`, `teraboxlinks.com`, dll.) serta link ber-password (`pwd`).
  - **Folder Explorer & Recursive Deep Scan:** Navigasi breadcrumb folder, pencarian file instan, dan pemindaian seluruh sub-folder sekaligus.
  - **Built-in Liquid Glass Video Player Modal & Auto `.TS` → `.MP4` Remuxer:** Streaming video langsung (`mpegts.js` + PTS range duration probe), kontrol kecepatan (`1x`–`2x`), Picture-in-Picture (PiP), konversi instan `.ts` ke `.mp4` `faststart` di browser (`mux.js` + ISO-BMFF defragmenter) agar kompatibel di Galeri HP/Alight Motion/CapCut, serta **Riwayat Link TeraBox Lokal**.

### 3. 10 Creative Tools Studio (Local HTML5 Canvas HD)
1. **Encryption & Hash Suite:** Base64 Encode/Decode, MD5, SHA256, SHA512, dan ROT13.
2. **Alight Motion Preset Finder:** Pencarian link XML & `alight.link` + ekspor JSON.
3. **QR Code Glass Studio:** Pembuat QR Code HD untuk URL, Teks, WiFi, dan Email.
4. **CapCut Template Explorer:** Pencarian & filter template CapCut berdasarkan kategori.
5. **iPhone Quote Maker (Canvas HD):** Render kartu notifikasi iMessage iOS 26 Liquid Glass langsung di browser.
6. **BRAT Generator Studio (Canvas HD):** Desain tipografi BRAT (Green, White, Black, Cyan) dengan kontrol blur.
7. **Sertifikat Custom Generator (Canvas HD):** Cetak sertifikat penghargaan/gelar custom resolusi tinggi.
8. **Windows Retro Dialog Maker (Canvas HD):** Buat pop-up dialog Windows 98 / Glass OS tanpa ketergantungan iframe luar.
9. **Tanya Ustad & Kajian Assistant:** Asisten tanya jawab adab berkarya, muamalah digital, dan doa harian.
10. **Telegram Bot Tester & Broadcaster:** Uji koneksi Bot Token (`getMe`) dan kirim pesan ke Chat ID dengan terminal log live.

### 4. Bento Command Deck Dashboard
- **Live BTC/USDT Interactive Chart & Market Pulse:** Terhubung langsung ke CoinGecko API (BTC, ETH, SOL, BNB).
- **Real Web Audio Ambient Synth Player:** Generator suara synth pad menenangkan berbasis Web Audio API murni.
- **Device Core HUD, Real-time Clock, Anime Station, Rules, & Core Agents Showcase.**

---

## Profil Kreator — Elkunyuk's (Nyuk.)

- **Gaya Tech & Santai:** `Elkunyuk's (Nyuk) | Ngoprek AI, automasi & tools mandiri. Update jalan terus, gas tipis-tipis.`
- **Gaya Minimalis:** `Nyuk. — Builder of Jarvis | Code, AI & Visuals.`
- **Gaya Slengean:** `Elkunyuk's | Keliatannya gabut, aslinya lagi nyiapin versi terbaru.`

### About Me
**Elkunyuk's (Nyuk)** adalah kreator independen dan pengoprek teknologi yang fokus membangun tools praktis berbasis automasi dan kecerdasan buatan—termasuk proyek **Jarvis By Elkunyuk's** yang terus berevolusi lewat iterasi cepat dari satu versi ke versi berikutnya hingga **seri v57**. Di luar urusan skrip Python, integrasi AI, dan eksperimen terminal seperti ASCII art, ia juga aktif mengulik editing visual dan berbagai proyek digital lepas. Prinsip kerjanya simpel: *bikin alat yang benar-benar kepakai, perbaiki cepat kalau ada celah, dan pastikan versi besok selalu lebih tajam dari hari ini.*

### Ringkasan Karakter
- **Alias:** Elkunyuk's / Nyuk.
- **Fokus Utama:** Automasi desktop (Autoketik / Jarvis), integrasi AI cloud, dan eksperimen skrip Python.
- **Sisi Kreatif:** Eksplorasi ASCII art terminal dan editing visual (Alight Motion preset).
- **Gaya Kerja:** Cepat, iteratif, praktis, dan terbiasa bongkar pasang sampai beres.

---

## Menjalankan Secara Lokal

Cukup buka `index.html` di browser modern atau jalankan static server:

```bash
npx serve .
```

Dikembangkan oleh **Elkunyuk's / Nyuk. ([@Dhani1141](https://github.com/Dhani1141))**.
