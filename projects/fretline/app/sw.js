/* Change RELEASE whenever the bundled files change. */
const RELEASE = '1.3.3';
const scope = self.registration.scope;
const cachePrefix = 'fretline:' + new URL(scope).pathname + ':';
const cacheName = cachePrefix + RELEASE;
const bundle = [
  'style.css', 'search.css', `workbench-${RELEASE}.js`, 'engine.js', 'demo.mp3',
  'demo-credit.txt', 'cover.jpg', 'manifest.webmanifest', 'icon.svg',
  'vendor/chord.js', 'vendor/fft.js', 'vendor/pitchy.js',
  'icon-180.png', 'icon-192.png', 'icon-512.png'
].map(path => new URL(path, scope).href);
const bundledURLs = new Set(bundle);
const indexURL = new URL('index.html', scope).href;
const freshEntry = new URL('open/', scope).href;

function releaseRequest(url) {
  return new Request(url, {cache: 'reload', credentials: 'same-origin', mode: 'same-origin', redirect: 'error'});
}

async function fetchShell() {
  // The host redirects index.html to the scope root. A followed response cannot
  // satisfy a browser navigation whose redirect mode is manual.
  const shell = await fetch(releaseRequest(scope));
  if (shell.status !== 200 || shell.redirected || shell.url !== scope ||
      !/^text\/html\b/i.test(shell.headers.get('Content-Type') || '')) {
    throw new Error('无法缓存工作台首页');
  }
  const html = await shell.clone().text();
  if (!html.includes('id="songSearch"') || !html.includes('id="deck"')) {
    throw new Error('服务器返回的页面不是弦录工作台');
  }
  return shell;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const shell = await fetchShell();
    const cache = await caches.open(cacheName);
    try {
      await cache.addAll(bundle.map(releaseRequest));
      // Private hosts can send a sign-in page with a success status.
      await Promise.all(bundle.map(async url => {
        const asset = await cache.match(url);
        if (!asset || /^text\/html\b/i.test(asset.headers.get('Content-Type') || '')) {
          throw new Error('服务器返回了无效的离线资源');
        }
      }));
      await cache.put(scope, shell);
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
    await self.skipWaiting();
  })());
});

// Switch only after the complete offline release is cached. Open tabs keep their
// loaded UI and audio; the next navigation receives the new application shell.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function audioRange(response, range) {
  const parts = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  if (!parts || (!parts[1] && !parts[2])) return response;
  const audio = await response.blob();
  const size = audio.size;
  const start = parts[1] ? Number(parts[1]) : Math.max(0, size - Number(parts[2]));
  const end = parts[1] && parts[2] ? Math.min(Number(parts[2]), size - 1) : size - 1;
  if (!Number.isSafeInteger(start) || start >= size || end < start) {
    return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */' + size}});
  }
  const headers = new Headers(response.headers);
  headers.delete('Content-Encoding');
  headers.set('Content-Length', String(end - start + 1));
  headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
  headers.set('Accept-Ranges', 'bytes');
  return new Response(audio.slice(start, end + 1), {status: 206, headers});
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.hash = '';
  url.search = '';
  if (request.mode === 'navigate') {
    if ([scope, indexURL, freshEntry].includes(url.href)) {
      event.respondWith(navigate(request, url.href === freshEntry));
    }
    return;
  }
  // recordings.json is deliberately outside this list. An online lookup
  // checks the current catalog independently of the installed app version.
  if (!bundledURLs.has(url.href)) return;
  const key = url.href;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const response = await cache.match(key);
    if (!response) return fetch(request);
    const range = request.headers.get('Range');
    return range && key.endsWith('.mp3') ? audioRange(response, range) : response;
  })());
});

async function navigate(request, atFreshEntry) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(request, {cache:'no-cache',signal:controller.signal});
    if (response.status < 500) return response;
  } catch { /* Use the installed app when the network cannot serve the page. */ }
  finally { clearTimeout(timer); }
  const cache = await caches.open(cacheName);
  const saved = await cache.match(scope);
  if (!saved || saved.redirected) return Response.error();
  if (!atFreshEntry) return saved;
  const body = (await saved.text()).replace('<head>', '<head><base href="../">');
  return new Response(body, {headers:{'Content-Type':'text/html; charset=utf-8'}});
}
