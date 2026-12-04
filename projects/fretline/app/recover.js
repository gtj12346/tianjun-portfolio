// Older releases cached /index.html after the hosting service redirected it
// to /. A navigation cannot reuse that redirected Response in manual mode.
const root = new URL('./', document.currentScript.src);
const legacyIndex = new URL('index.html', root);
const prefix = 'fretline:' + root.pathname + ':';
const statusText = document.getElementById('recoveryStatus');
const retry = document.getElementById('retryUpdate');
const onlineEntry = document.getElementById('onlineEntry');
const existingEntry = document.getElementById('existingEntry');

function launchURL() {
  const target = new URL(root);
  const apple = new URL(location.href).searchParams.get('apple');
  if (apple) {
    try {
      const link = new URL(apple);
      if (link.protocol === 'https:' && link.hostname === 'music.apple.com' &&
          !link.port && !link.username && !link.password) {
        link.hash = '';
        target.hash = new URLSearchParams({apple:link.href}).toString();
      }
    } catch { /* Ignore malformed share links. */ }
  }
  return target;
}

async function repairHomepage(cache, key) {
  const saved = await cache.match(key);
  if (!saved || !saved.redirected) return;
  const finalURL = new URL(saved.url);
  if (!saved.ok || finalURL.origin !== root.origin || finalURL.pathname !== root.pathname ||
      !saved.headers.get('Content-Type')?.toLowerCase().startsWith('text/html')) return;
  const body = await saved.text();
  if (!body.includes('id="deck"') || !body.includes('id="sheet"')) return;
  const headers = new Headers(saved.headers);
  headers.delete('Content-Encoding');
  headers.delete('Content-Length');
  await cache.put(key, new Response(body, {status: saved.status, headers}));
}

async function openWorkstation() {
  retry.hidden = true;
  onlineEntry.hidden = true;
  statusText.textContent = '正在检查离线首页…';
  const fallback = launchURL();
  existingEntry.href = fallback.href;
  if ('caches' in window) try {
    const names = (await caches.keys()).filter(name => name.startsWith(prefix));
    await Promise.all(names.map(async name => {
      const cache = await caches.open(name);
      await Promise.all([repairHomepage(cache, legacyIndex.href), repairHomepage(cache, root.href)]);
    }));
  } catch { /* The online entry also works if storage is unavailable. */ }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistration(root.href).then(reg => reg?.update()).catch(() => {});
  }
  // 1.2.2 strips every query string from root and index.html. It never
  // caches /open/, so this route works even while that worker still controls the tab.
  const target = new URL('open/',root);
  target.hash = fallback.hash;
  target.searchParams.set('refresh', String(Date.now()));
  onlineEntry.href = target.href;
  if (navigator.onLine === false) {
    statusText.textContent = '当前离线。可以进入已缓存的工作台，联网后再检查更新。';
    retry.hidden = false;
    return;
  }
  statusText.textContent = '正在检查在线工作台…';
  const probe = new URL(target);
  probe.hash = '';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(probe, {cache:'no-store',credentials:'same-origin',signal:controller.signal});
    if (!response.ok || !response.headers.get('Content-Type')?.toLowerCase().includes('text/html')) {
      throw new Error();
    }
    const html = await response.text();
    if (!html.includes('id="songSearch"') || !html.includes('id="deck"')) {
      statusText.textContent = '暂时无法读取工作台，可能需要先登录站点。';
      onlineEntry.hidden = false;
    } else if (!/<script\b[^>]*\bsrc=["'](?:\.\/)?workbench-\d+\.\d+\.\d+\.js["']/i.test(html)) {
      statusText.textContent = '站点仍在提供旧版工作台。可以稍后重试，或先进入现有工作台。';
    } else {
      statusText.textContent = '正在进入新版工作台…';
      location.replace(target.href);
      return;
    }
  } catch {
    statusText.textContent = '暂时连不上在线工作台。可以重试、在线登录或先进入现有工作台。';
    onlineEntry.hidden = false;
  } finally {
    clearTimeout(timeout);
  }
  retry.hidden = false;
}

retry.onclick = openWorkstation;
openWorkstation();
