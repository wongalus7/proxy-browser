export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const target = url.searchParams.get('url');

    // Kalau TIDAK ada parameter ?url=..., tampilkan halaman depan (index.html)
    if (!target) {
      return new Response(getLandingPage(), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      });
    }

    // === BAGIAN PROXY (jika parameter ?url=... ada) ===
    // Validasi URL target
    let targetUrl = target;
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = 'https://' + targetUrl;
    }

    const headers = new Headers(request.headers);
    // Hapus header yang berpotensi bikin situs tujuan blokir
    headers.delete('host');
    headers.delete('origin');
    headers.delete('referer');
    headers.set('User-Agent', 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 ...');

    try {
      const response = await fetch(targetUrl, {
        method: request.method,
        headers: headers,
        body: request.method !== 'GET' && request.method !== 'HEAD' ? await request.arrayBuffer() : null,
        redirect: 'follow'
      });

      const responseHeaders = new Headers(response.headers);
      responseHeaders.set('Access-Control-Allow-Origin', '*');
      // Biar embed di WebView aman
      responseHeaders.set('X-Frame-Options', 'SAMEORIGIN');

      return new Response(response.body, {
        status: response.status,
        headers: responseHeaders
      });
    } catch (err) {
      return new Response('Gagal mengambil halaman tujuan', { status: 500 });
    }
  }
};

function getLandingPage() {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes">
  <title>Proxy Browser</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      background: linear-gradient(135deg, #1e293b, #0f172a);
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      color: white;
      padding: 20px;
    }
    .container {
      background: rgba(255,255,255,0.05);
      backdrop-filter: blur(12px);
      border-radius: 28px;
      padding: 40px 30px;
      width: 100%;
      max-width: 500px;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);
      border: 1px solid rgba(255,255,255,0.1);
      text-align: center;
    }
    h1 {
      font-size: 2.2rem;
      margin-bottom: 0.5rem;
      font-weight: 700;
      background: linear-gradient(to right, #60a5fa, #a78bfa);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    p.desc {
      margin-bottom: 1.8rem;
      color: #94a3b8;
      font-size: 0.95rem;
    }
    .input-group {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    input {
      padding: 16px 20px;
      border-radius: 18px;
      border: 1px solid rgba(255,255,255,0.15);
      background: rgba(255,255,255,0.08);
      color: white;
      font-size: 1rem;
      outline: none;
      transition: all 0.2s;
      backdrop-filter: blur(4px);
    }
    input:focus {
      border-color: #60a5fa;
      background: rgba(255,255,255,0.14);
      box-shadow: 0 0 0 3px rgba(96,165,250,0.3);
    }
    input::placeholder {
      color: #64748b;
    }
    button {
      padding: 16px 20px;
      background: #2563eb;
      border: none;
      border-radius: 18px;
      color: white;
      font-weight: 600;
      font-size: 1.1rem;
      cursor: pointer;
      transition: background 0.2s;
      box-shadow: 0 10px 15px -3px rgba(37,99,235,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    button:hover {
      background: #1d4ed8;
    }
    .shortcuts {
      margin-top: 24px;
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
    }
    .shortcut-btn {
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.1);
      padding: 10px 16px;
      border-radius: 40px;
      font-size: 0.85rem;
      color: #cbd5e1;
      cursor: pointer;
      transition: 0.2s;
      backdrop-filter: blur(4px);
    }
    .shortcut-btn:hover {
      background: rgba(255,255,255,0.18);
      color: white;
    }
    .footer {
      margin-top: 28px;
      font-size: 0.75rem;
      color: #475569;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🌐 MiniBrowser</h1>
    <p class="desc">Masukkan alamat situs yang ingin dibuka</p>
    <div class="input-group">
      <input type="text" id="urlInput" placeholder="https://example.com" autofocus>
      <button onclick="goToUrl()">
        <span>🔍</span> Buka
      </button>
    </div>
    <div class="shortcuts">
      <span class="shortcut-btn" onclick="setUrl('google.com')">Google</span>
      <span class="shortcut-btn" onclick="setUrl('youtube.com')">YouTube</span>
      <span class="shortcut-btn" onclick="setUrl('wikipedia.org')">Wikipedia</span>
      <span class="shortcut-btn" onclick="setUrl('github.com')">GitHub</span>
    </div>
    <div class="footer">
      Akses aman melalui proxy Cloudflare
    </div>
  </div>
  <script>
    function goToUrl() {
      let raw = document.getElementById('urlInput').value.trim();
      if (!raw) return;
      // Otomatis tambahkan https:// jika tidak ada
      if (!/^https?:\/\//i.test(raw)) {
        raw = 'https://' + raw;
      }
      // Arahkan ke halaman proxy dengan parameter url
      window.location.href = '/?url=' + encodeURIComponent(raw);
    }
    function setUrl(site) {
      document.getElementById('urlInput').value = site;
      // Langsung bisa panggil goToUrl atau biarkan user klik tombol
    }
    // Izinkan tekan Enter di input
    document.getElementById('urlInput').addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        goToUrl();
      }
    });
  </script>
</body>
</html>`;
}
