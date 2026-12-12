const TERASTREAM_ORIGIN = 'https://terasnap.netlify.app';

function rewriteTeraStreamFiles(files) {
  return files.map((f) => {
    const out = { ...f };
    ['thumbnail', 'stream_url', 'download_url'].forEach((k) => {
      if (typeof out[k] === 'string' && out[k].startsWith('/')) {
        out[k] = `${TERASTREAM_ORIGIN}${out[k]}`;
      }
    });
    return out;
  });
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 18000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch (_) {}
    return { ok: res.ok, status: res.status, json };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  let targetUrl = '';
  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    targetUrl = body.url || body.link || '';
  } else {
    targetUrl = (req.query && (req.query.url || req.query.link)) || '';
  }

  targetUrl = String(targetUrl || '').trim();
  if (!targetUrl) {
    return res.status(400).json({ error: 'Missing required url parameter.' });
  }

  try {
    const tsRes = await fetchJsonWithTimeout(
      `${TERASTREAM_ORIGIN}/api/download`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ link: targetUrl }),
      },
      18000
    );

    if (tsRes.ok && tsRes.json && Array.isArray(tsRes.json.files) && tsRes.json.files.length > 0) {
      return res.status(200).json({
        ...tsRes.json,
        files: rewriteTeraStreamFiles(tsRes.json.files),
      });
    }
  } catch (_) {}

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const wdRes = await fetchJsonWithTimeout(
        `https://wdzone-terabox-api.vercel.app/api?url=${encodeURIComponent(targetUrl)}`,
        {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
        },
        15000
      );
      if (wdRes.ok && wdRes.json && Array.isArray(wdRes.json['\ud83d\udcdc Extracted Info']) && wdRes.json['\ud83d\udcdc Extracted Info'].length > 0) {
        return res.status(200).json(wdRes.json);
      }
    } catch (_) {}
  }

  return res.status(502).json({ error: 'Upstream TeraBox resolvers are currently busy or unreachable.' });
};
