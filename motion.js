(() => {
  const CONFIG = {
    lerp: 0.12,
    heroMinScale: 0.945,
    cardScaleStep: 0.042,
    magneticStrength: 0.22,
    magneticMaxPx: 7,
    curtainMs: 320,
    basePath: '/tianjun-portfolio/'
  };

  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(pointer: fine)');
  const isReduced = () => reduceQuery.matches;

  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const lerp = (a, b, t) => a + (b - a) * t;

  document.documentElement.classList.add('motion-ready');

  /* ========================================================================
     1. PAGE TRANSITION CURTAIN (Seamless /tianjun-portfolio/ navigation)
     ======================================================================== */
  function initPageTransitions() {
    if (isReduced()) return;

    const curtain = document.createElement('div');
    curtain.className = 'galaxy-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    curtain.innerHTML = '<span class="galaxy-curtain-mark">Galaxy<i></i></span>';
    document.body.append(curtain);

    let entering = false;
    try {
      entering = sessionStorage.getItem('galaxy-transition') === '1';
      sessionStorage.removeItem('galaxy-transition');
    } catch {}

    if (entering) {
      curtain.classList.add('is-entering');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          curtain.classList.remove('is-entering');
          curtain.classList.add('is-revealing');
          window.setTimeout(() => {
            curtain.classList.remove('is-revealing');
          }, 600);
        });
      });
    }

    // Clear curtain on bfcache restore (Back / Forward)
    window.addEventListener('pageshow', () => {
      curtain.classList.remove('is-leaving', 'is-entering', 'is-revealing');
    });

    document.addEventListener('click', event => {
      if (isReduced() || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const link = event.target.closest('a[href]');
      if (!link) return;
      if (link.target && link.target !== '_self') return;
      if (link.hasAttribute('download')) return;
      if (link.closest('.figure-link')) return;

      const rawHref = link.getAttribute('href') || '';
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;

      let url;
      try {
        url = new URL(link.href, location.href);
      } catch {
        return;
      }

      if (url.origin !== location.origin) return;
      if (!url.pathname.startsWith(CONFIG.basePath)) return;
      if (url.pathname.startsWith(`${CONFIG.basePath}projects/fretline/app/`)) return;
      if (/\.(png|jpe?g|webp|gif|svg|pdf|mp4|mp3)$/i.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.search === location.search) return;

      event.preventDefault();
      try {
        sessionStorage.setItem('galaxy-transition', '1');
      } catch {}

      curtain.classList.remove('is-revealing');
      curtain.classList.add('is-leaving');
      window.setTimeout(() => {
        location.href = url.href;
      }, CONFIG.curtainMs);
    });
  }

  /* ========================================================================
     2. MINDMARKET SPLIT FLOATING WHITE HEADER + "呼叫小高" BUTTON (SITEWIDE)
     ======================================================================== */
  const header = document.querySelector('body > header');
  const isHome = document.body.classList.contains('home-editorial');

  function motionAssetUrl(relPath) {
    const script = document.querySelector('script[src*="motion.js"], script[src*="home.min.js"]');
    return new URL(relPath, script ? script.src : location.href).href;
  }

  const NAV_FACE_SVG = '<svg viewBox="0 0 48 48"><path d="M-2 17 C2 2, 20 -1, 24 9 C28 -1, 46 2, 50 17 C41 15, 31 14, 24 10 C17 14, 7 15, -2 17 Z" fill="#1e1e1d"/><path d="M15.5 22.5 Q18.5 18.8 21.5 22.5 M26.5 22.5 Q29.5 18.8 32.5 22.5" fill="none" stroke="#1e1e1d" stroke-width="2.4" stroke-linecap="round"/><path d="M14.5 29.2 C14.5 25.2, 33.5 25.2, 33.5 29.2 C33.5 36.2, 14.5 36.2, 14.5 29.2 Z" fill="#1e1e1d"/><path d="M16.4 28.5 C19.2 26.8, 28.8 26.8, 31.6 28.5 L31.2 30.4 L16.8 30.4 Z" fill="#ffffff"/><ellipse cx="24" cy="34.4" rx="5.2" ry="2.2" fill="#ed4332"/></svg>';

  function initSplitHeader() {
    if (!header) return;
    if (!header.classList.contains('mm-split-header')) {
      header.classList.add('mm-split-header');
      const pill = document.createElement('div');
      pill.className = 'header-pill';
      while (header.firstChild) {
        pill.append(header.firstChild);
      }
      header.append(pill);
    }

    // Detached MindMarket-style right CTA pill ("Say hi / 留个言" + flat blue face badge) across ALL pages!
    let navCta = header.querySelector('.mm-nav-cta');
    if (!navCta) {
      navCta = document.createElement('a');
      navCta.className = 'mm-nav-cta';
      navCta.href = isHome ? '#guestbook' : `${CONFIG.basePath}#guestbook`;
      navCta.innerHTML = `<span class="mm-nav-cta-label">Say hi</span><span class="mm-badge-circle mm-badge-face" aria-hidden="true">${NAV_FACE_SVG}</span>`;
      header.append(navCta);
    }

    const ctaLabel = navCta.querySelector('.mm-nav-cta-label');
    const syncNavCta = () => {
      const l = document.documentElement.lang || 'en';
      const txt = l === 'zh-Hans' ? '留个言' : l.startsWith('zh') ? '留個言' : 'Say hi';
      if (ctaLabel) ctaLabel.textContent = txt;
      navCta.setAttribute('aria-label', txt);
    };
    syncNavCta();
    new MutationObserver(syncNavCta).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang']
    });

    if (isHome) {
      navCta.addEventListener('click', event => {
        const gb = document.querySelector('#guestbook');
        if (!gb) return;
        event.preventDefault();
        gb.scrollIntoView({ behavior: isReduced() ? 'auto' : 'smooth', block: 'start' });
        window.dispatchEvent(new CustomEvent('galaxy:focus-guestbook'));
      });
    }

    if (!isHome) {
      document.body.classList.add('has-floating-nav-offset');
    }
  }

  initSplitHeader();

  /* ========================================================================
     2B. INTERACTIVE HERO CHARACTERS (Guitar Singing + Normal Tianjun Quips + Coder)
     ======================================================================== */
  function initHeroCharacters() {
    if (!isHome) return;

    const getLangKey = () => {
      const l = document.documentElement.lang || 'en';
      if (l === 'zh-Hans') return 'zh-Hans';
      if (l.startsWith('zh')) return 'zh-Hant';
      return 'en';
    };

    const COPY = {
      en: {
        askSing: 'Wanna hear me sing a song?',
        yes: 'Sure ♪',
        no: 'No thanks',
        pause: 'Pause',
        resume: 'Play',
        stop: 'Stop',
        coding: 'Shipping ideas with AI… 💻',
        normal: [
          'Good day, mate!\nCome grab a drink 🍺',
          'Hey, the guy on my left\nis literally me!',
          'Scroll down — lots of\nfun builds ahead ↓',
          'Click guitar-me on the right\nif you want a song 🎸'
        ]
      },
      'zh-Hans': {
        askSing: '想不想听我唱首歌？',
        yes: '想听 ♪',
        no: '下次吧',
        pause: '暂停',
        resume: '继续',
        stop: '结束',
        coding: '正在用 AI 搓新点子… 💻',
        normal: [
          '吃了吗您内？\n来一杯聊聊！🍺',
          '哎，左边拍立得那位\n就是真人版我！',
          '别拘着了，往下滑\n看看我做的几个作品 ↓',
          '点右边弹吉他的我，\n还能给你唱首歌 🎸'
        ]
      },
      'zh-Hant': {
        askSing: '想不想聽我唱首歌？',
        yes: '想聽 ♪',
        no: '下次吧',
        pause: '暫停',
        resume: '繼續',
        stop: '結束',
        coding: '正在用 AI 打造新點子… 💻',
        normal: [
          '食咗飯未呀？\n一齊飲一杯！🍺',
          '欸，左邊拍立得嗰位\n就係真人版我！',
          '別拘著了，往下滑\n看看我做的幾個作品 ↓',
          '點右邊彈結他的我，\n仲可以唱首歌比你聽 🎸'
        ]
      }
    };

    const t = () => COPY[getLangKey()] || COPY.en;

    // Lazy-load 4-frame interactive sprite sheets ONLY on hover/click (0 KB on initial page open!)
    function preloadSheet(el, avifRel, webpRel) {
      if (!el || el.dataset.sheetLoading) return;
      el.dataset.sheetLoading = '1';
      const tryLoad = (url, fallback) => {
        const img = new Image();
        img.onload = () => {
          el.style.backgroundImage = `url('${url}')`;
          el.classList.add('has-sheet');
        };
        img.onerror = () => { if (fallback) fallback(); };
        img.src = url;
      };
      tryLoad(motionAssetUrl(avifRel), () => tryLoad(motionAssetUrl(webpRel)));
    }

    // 1. Normal Mini-Tianjun in Hero center: click to pop witty lines + bounce!
    const miniTwin = document.querySelector('.scene-mini-twin');
    if (miniTwin) {
      const bubble = document.createElement('div');
      bubble.className = 'scene-bubble scene-bubble-normal';
      bubble.setAttribute('role', 'status');
      bubble.setAttribute('aria-live', 'polite');
      miniTwin.append(bubble);

      let lineIdx = 0;
      let hideTimer = 0;
      const showNormalLine = customText => {
        const lines = t().normal;
        bubble.textContent = customText || lines[lineIdx % lines.length];
        if (!customText) lineIdx += 1;
        bubble.classList.add('is-open');
        miniTwin.classList.remove('is-popping');
        void miniTwin.offsetWidth;
        miniTwin.classList.add('is-popping');
        setTimeout(() => miniTwin.classList.remove('is-popping'), 480);

        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => bubble.classList.remove('is-open'), 4200);
      };

      miniTwin.addEventListener('click', event => {
        event.stopPropagation();
        showNormalLine();
      });

      // Clicking the Sydney Polaroid clinks glasses with Mini-Tianjun right beside it!
      const heroPolaroid = document.querySelector('.hero-polaroid');
      if (heroPolaroid) {
        heroPolaroid.addEventListener('click', event => {
          event.stopPropagation();
          heroPolaroid.classList.remove('is-toasting');
          void heroPolaroid.offsetWidth;
          heroPolaroid.classList.add('is-toasting');
          setTimeout(() => heroPolaroid.classList.remove('is-toasting'), 680);
          showNormalLine(t().normal[1]);
        });
      }
    }

    // 2. Coding Tianjun on Hero left: click for rapid typing + quip
    const codingItem = document.querySelector('.scene-coding');
    if (codingItem) {
      const codingSprite = codingItem.querySelector('.sprite-coding');
      const loadCodingSheet = () => preloadSheet(codingSprite, 'assets/pet/coding-sheet.avif', 'assets/pet/coding.webp');
      codingItem.addEventListener('pointerenter', loadCodingSheet, { once: true });

      const bubble = document.createElement('div');
      bubble.className = 'scene-bubble';
      bubble.setAttribute('role', 'status');
      codingItem.prepend(bubble);

      let timer = 0;
      codingItem.style.cursor = 'pointer';
      codingItem.addEventListener('click', () => {
        loadCodingSheet();
        bubble.textContent = t().coding;
        bubble.classList.add('is-open');
        codingItem.classList.add('is-typing-fast');
        clearTimeout(timer);
        timer = setTimeout(() => {
          bubble.classList.remove('is-open');
          codingItem.classList.remove('is-typing-fast');
        }, 3200);
      });
    }

    // 3. Guitar Tianjun on Hero right: click -> ask "想不想听我唱首歌？" -> sing with song.mp3!
    const singingItem = document.querySelector('.scene-singing');
    if (singingItem) {
      const spriteEl = singingItem.querySelector('.sprite-singing');
      const loadSingingSheet = () => preloadSheet(spriteEl, 'assets/pet/singing-sheet.avif', 'assets/pet/singing.webp');
      singingItem.addEventListener('pointerenter', loadSingingSheet, { once: true });
      singingItem.style.cursor = 'pointer';

      const askBubble = document.createElement('div');
      askBubble.className = 'scene-bubble scene-bubble-sing';
      askBubble.innerHTML = `<p class="scene-ask-text"></p><div class="scene-song-choices"><button type="button" class="scene-btn-yes"></button><button type="button" class="scene-btn-no"></button></div>`;
      singingItem.prepend(askBubble);

      const controls = document.createElement('div');
      controls.className = 'scene-song-controls';
      controls.hidden = true;
      controls.innerHTML = `<button type="button" class="scene-ctl-toggle"></button><button type="button" class="scene-ctl-stop" aria-label="Stop">×</button>`;
      singingItem.append(controls);

      const askText = askBubble.querySelector('.scene-ask-text');
      const btnYes = askBubble.querySelector('.scene-btn-yes');
      const btnNo = askBubble.querySelector('.scene-btn-no');
      const btnToggle = controls.querySelector('.scene-ctl-toggle');
      const btnStop = controls.querySelector('.scene-ctl-stop');

      const audio = document.createElement('audio');
      audio.preload = 'none';
      audio.src = motionAssetUrl('assets/pet/song.mp3');

      let playing = false;
      let animTimer = 0;
      const frames = ['0% 0%', '100% 0%', '0% 100%', '100% 100%'];
      const seq = [0, 1, 0, 3, 2, 1, 0, 3];

      function syncLabels() {
        const c = t();
        askText.textContent = c.askSing;
        btnYes.textContent = c.yes;
        btnNo.textContent = c.no;
        btnToggle.textContent = playing ? c.pause : c.resume;
        btnStop.title = c.stop;
      }
      syncLabels();
      new MutationObserver(syncLabels).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang']
      });

      function tickSing() {
        clearTimeout(animTimer);
        if (!playing || !spriteEl) return;
        if (spriteEl.classList.contains('has-sheet')) {
          const idx = seq[Math.floor(audio.currentTime / 0.22) % seq.length];
          spriteEl.style.backgroundPosition = frames[idx];
        }
        animTimer = setTimeout(tickSing, 110);
      }

      function stopSing() {
        playing = false;
        clearTimeout(animTimer);
        audio.pause();
        audio.currentTime = 0;
        singingItem.classList.remove('is-playing');
        controls.hidden = true;
        if (spriteEl) {
          spriteEl.style.backgroundPosition = spriteEl.classList.contains('has-sheet') ? '100% 0%' : 'center bottom';
        }
        syncLabels();
      }

      function startSing() {
        loadSingingSheet();
        askBubble.classList.remove('is-open');
        controls.hidden = false;
        singingItem.classList.add('is-playing');
        window.dispatchEvent(new CustomEvent('galaxy:hero-song-start'));
        const res = audio.play();
        if (res?.catch) res.catch(() => {});
      }

      audio.addEventListener('playing', () => {
        playing = true;
        singingItem.classList.add('is-playing');
        syncLabels();
        tickSing();
      });
      audio.addEventListener('pause', () => {
        playing = false;
        clearTimeout(animTimer);
        singingItem.classList.remove('is-playing');
        syncLabels();
      });
      audio.addEventListener('ended', stopSing);

      btnYes.addEventListener('click', e => { e.stopPropagation(); startSing(); });
      btnNo.addEventListener('click', e => { e.stopPropagation(); askBubble.classList.remove('is-open'); });
      btnToggle.addEventListener('click', e => {
        e.stopPropagation();
        if (audio.paused) startSing();
        else audio.pause();
      });
      btnStop.addEventListener('click', e => { e.stopPropagation(); stopSing(); });

      singingItem.addEventListener('click', () => {
        loadSingingSheet();
        if (!controls.hidden) {
          if (audio.paused) startSing();
          else audio.pause();
          return;
        }
        syncLabels();
        askBubble.classList.toggle('is-open');
      });

      document.addEventListener('click', e => {
        if (!singingItem.contains(e.target)) askBubble.classList.remove('is-open');
      });
      window.addEventListener('pagehide', stopSing);
    }
  }

  initHeroCharacters();

  const progressTrack = document.createElement('div');
  progressTrack.className = 'scroll-progress-track';
  progressTrack.setAttribute('aria-hidden', 'true');
  progressTrack.innerHTML = '<span class="scroll-progress-bar"></span>';
  document.body.append(progressTrack);
  const progressBar = progressTrack.querySelector('.scroll-progress-bar');

  const heroSection = document.querySelector('.home-editorial .hero-editorial');
  const heroStickers = [...document.querySelectorAll('.hero-sticker[data-parallax], .hero-sky-deco [data-parallax]')];
  const sceneItems = [...document.querySelectorAll('.hero-foreground-scene [data-scene-depth]')];
  const bauhausEyes = [...document.querySelectorAll('.bauhaus-eye')];

  function triggerHeroEnter() {
    if (document.body.classList.contains('is-intro-active')) return;
    document.documentElement.classList.add('is-hero-entered');
  }

  function initHeroPlayfulness() {
    if (!heroSection || !finePointerQuery.matches || isReduced()) return;

    heroSection.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const rect = heroSection.getBoundingClientRect();
      const nx = clamp(((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2, -1, 1);
      const ny = clamp(((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2, -1, 1);

      // Cursor-tracking Bauhaus eyes
      for (const eye of bauhausEyes) {
        const er = eye.getBoundingClientRect();
        const dx = event.clientX - (er.left + er.width / 2);
        const dy = event.clientY - (er.top + er.height / 2);
        const angle = Math.atan2(dy, dx);
        const dist = Math.min(5.5, Math.hypot(dx, dy) / 36);
        const pupil = eye.querySelector('i');
        if (pupil) {
          pupil.style.setProperty('--eye-x', `${(Math.cos(angle) * dist).toFixed(2)}px`);
          pupil.style.setProperty('--eye-y', `${(Math.sin(angle) * dist).toFixed(2)}px`);
        }
      }

      // Subtle pointer parallax on orbiting Bauhaus stickers
      for (const sticker of heroStickers) {
        const strength = parseFloat(sticker.dataset.parallax || '12') * 0.55;
        sticker.style.setProperty('--st-x', `${(nx * strength).toFixed(2)}px`);
        sticker.style.setProperty('--st-y', `${(ny * strength).toFixed(2)}px`);
      }
    }, { passive: true });

    heroSection.addEventListener('pointerleave', () => {
      for (const eye of bauhausEyes) {
        const pupil = eye.querySelector('i');
        if (pupil) {
          pupil.style.setProperty('--eye-x', '0px');
          pupil.style.setProperty('--eye-y', '0px');
        }
      }
      for (const sticker of heroStickers) {
        sticker.style.setProperty('--st-x', '0px');
        sticker.style.setProperty('--st-y', '0px');
      }
    });
  }

  /* ========================================================================
     3. DYNAMIC BAUHAUS SVG PATH THREAD (Homepage Scroll-Driven Path)
     ======================================================================== */
  const journey = {
    layer: null,
    svg: null,
    activePath: null,
    accentPath: null,
    totalLength: 0,
    nodes: [],
    mainEl: null
  };

  function setupJourneyPath() {
    if (!isHome) return;
    const sheetEl = document.querySelector('.paper-sheet') || document.querySelector('main');
    if (!sheetEl) return;
    journey.mainEl = sheetEl;

    let layer = sheetEl.querySelector('.journey-path-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'journey-path-layer';
      layer.setAttribute('aria-hidden', 'true');
      sheetEl.prepend(layer);
    }
    journey.layer = layer;
    rebuildJourneyPath();

    const ro = new ResizeObserver(() => rebuildJourneyPath());
    ro.observe(sheetEl);
    window.addEventListener('resize', rebuildJourneyPath, { passive: true });
    document.fonts?.ready?.then(rebuildJourneyPath);
  }

  function rebuildJourneyPath() {
    if (!journey.layer || !journey.mainEl) return;
    const mainRect = journey.mainEl.getBoundingClientRect();
    const width = Math.max(mainRect.width, 320);
    const height = Math.max(journey.mainEl.scrollHeight, 1200);
    const mobile = width <= 760;

    const getRelY = (selector, ratio = 0.5) => {
      const el = journey.mainEl.querySelector(selector);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return (r.top - mainRect.top) + r.height * ratio;
    };

    const yStart = Math.max(30, getRelY('.paper-sheet-intro', 0.35) ?? 80);
    const yWork = getRelY('#work .section-heading', 0.35) ?? yStart + 220;
    const yWorkEnd = getRelY('#work .project-footnote', 0.5) ?? yWork + 950;
    const yAbout = getRelY('#about .about-opening', 0.35) ?? yWorkEnd + 280;
    const yAboutEnd = getRelY('#about', 0.92) ?? yAbout + 520;
    const yGuestbook = getRelY('#guestbook', 0.25) ?? yAboutEnd + 160;
    const yContact = getRelY('#contact', 0.25) ?? Math.min(height - 160, yGuestbook + 260);

    let d = '';
    let milestones = [];

    if (mobile) {
      const x = 18;
      d = `M ${x} ${yStart} L ${x} ${yContact}`;
      milestones = [
        { x, y: yStart, color: 'var(--red)', shape: 'circle', r: 6 },
        { x, y: yWork, color: 'var(--yellow)', shape: 'square', r: 6 },
        { x, y: yAbout, color: 'var(--blue)', shape: 'circle', r: 6 },
        { x, y: yGuestbook, color: '#f18936', shape: 'circle', r: 6 },
        { x, y: yContact, color: 'var(--green)', shape: 'circle', r: 6 }
      ];
    } else {
      const rightX = width - Math.max(48, width * 0.055);
      const leftX = Math.max(48, width * 0.055);
      const midX = width * 0.52;

      d = [
        `M ${width * 0.26} ${yStart}`,
        `C ${width * 0.32} ${yStart + 110}, ${rightX} ${yWork - 110}, ${rightX} ${yWork}`,
        `L ${rightX} ${yWorkEnd - 80}`,
        `C ${rightX} ${yWorkEnd + 110}, ${leftX} ${yWorkEnd + 40}, ${leftX} ${yAbout}`,
        `L ${leftX} ${yAboutEnd - 70}`,
        `C ${leftX} ${yAboutEnd + 90}, ${rightX} ${yGuestbook - 80}, ${rightX} ${yGuestbook}`,
        `C ${rightX} ${yGuestbook + 140}, ${midX} ${yContact - 100}, ${midX} ${yContact}`
      ].join(' ');

      milestones = [
        { x: width * 0.26, y: yStart, color: 'var(--red)', shape: 'circle', r: 10 },
        { x: rightX, y: yWork, color: 'var(--yellow)', shape: 'square', r: 10 },
        { x: rightX, y: yWorkEnd - 80, color: '#f18936', shape: 'circle', r: 9 },
        { x: leftX, y: yAbout, color: 'var(--blue)', shape: 'ring', r: 11 },
        { x: rightX, y: yGuestbook, color: '#f18936', shape: 'square', r: 9 },
        { x: midX, y: yContact, color: 'var(--green)', shape: 'circle', r: 11 }
      ];
    }

    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'journey-path-svg');
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('preserveAspectRatio', 'none');

    // Bold MindMarket-style wide organic colored ribbon behind the crisp editorial line!
    const ribbon = document.createElementNS(ns, 'path');
    ribbon.setAttribute('class', 'journey-ribbon-wide');
    ribbon.setAttribute('d', d);

    const ghost = document.createElementNS(ns, 'path');
    ghost.setAttribute('class', 'journey-path-ghost');
    ghost.setAttribute('d', d);

    const active = document.createElementNS(ns, 'path');
    active.setAttribute('class', 'journey-path-active');
    active.setAttribute('d', d);

    const accent = document.createElementNS(ns, 'path');
    accent.setAttribute('class', 'journey-path-accent');
    accent.setAttribute('d', d);

    svg.append(ribbon, ghost, active, accent);

    const nodeEntries = milestones.map(m => {
      let el;
      if (m.shape === 'square') {
        el = document.createElementNS(ns, 'rect');
        el.setAttribute('x', String(m.x - m.r));
        el.setAttribute('y', String(m.y - m.r));
        el.setAttribute('width', String(m.r * 2));
        el.setAttribute('height', String(m.r * 2));
        el.setAttribute('rx', '3');
        el.setAttribute('fill', m.color);
        el.setAttribute('stroke', '#171716');
        el.setAttribute('stroke-width', '2');
      } else if (m.shape === 'ring') {
        el = document.createElementNS(ns, 'circle');
        el.setAttribute('cx', String(m.x));
        el.setAttribute('cy', String(m.y));
        el.setAttribute('r', String(m.r));
        el.setAttribute('fill', 'var(--paper)');
        el.setAttribute('stroke', m.color);
        el.setAttribute('stroke-width', '4');
      } else {
        el = document.createElementNS(ns, 'circle');
        el.setAttribute('cx', String(m.x));
        el.setAttribute('cy', String(m.y));
        el.setAttribute('r', String(m.r));
        el.setAttribute('fill', m.color);
        el.setAttribute('stroke', '#171716');
        el.setAttribute('stroke-width', '2');
      }
      el.setAttribute('class', 'journey-node');
      svg.append(el);
      const ratio = clamp((m.y - yStart) / Math.max(1, yContact - yStart), 0, 1);
      return { el, y: m.y, ratio };
    });

    journey.layer.replaceChildren(svg);
    journey.svg = svg;
    journey.ribbonPath = ribbon;
    journey.activePath = active;
    journey.accentPath = accent;
    journey.nodes = nodeEntries;
    journey.yStart = yStart;
    journey.yEnd = yContact;

    const len = active.getTotalLength();
    journey.totalLength = len;

    if (isReduced()) {
      ribbon.style.strokeDasharray = 'none';
      active.style.strokeDasharray = 'none';
      active.style.strokeDashoffset = '0';
      accent.style.display = 'none';
      nodeEntries.forEach(n => n.el.classList.add('is-lit'));
    } else {
      ribbon.style.strokeDasharray = `${len}`;
      ribbon.style.strokeDashoffset = `${len}`;
      active.style.strokeDasharray = `${len}`;
      active.style.strokeDashoffset = `${len}`;
      const comet = Math.min(180, len * 0.1);
      accent.style.strokeDasharray = `${comet} ${len}`;
      accent.style.strokeDashoffset = `${comet}`;
    }
  }

  /* ========================================================================
     4. SELECTED WORK: 5-CARD SCROLL STACK + 01–05 FLOATING INDEX PILL
     ======================================================================== */
  const stackState = {
    slots: [],
    cards: [],
    inners: [],
    nav: null,
    pill: null,
    buttons: [],
    activeIndex: 0
  };

  function bindStackCards() {
    const shell = document.querySelector('.work-stack-shell');
    if (!shell) return;
    stackState.slots = [...shell.querySelectorAll('.stack-card-slot')];
    stackState.cards = [...shell.querySelectorAll('.project-stack-card')];
    stackState.inners = [...shell.querySelectorAll('.stack-card-inner')];
    stackState.nav = shell.querySelector('.stack-nav');
    stackState.pill = shell.querySelector('.stack-nav-pill');
    stackState.buttons = [...shell.querySelectorAll('.stack-nav button[data-stack-target]')];

    stackState.buttons.forEach((btn, idx) => {
      if (btn.dataset.stackBound) return;
      btn.dataset.stackBound = '1';
      btn.addEventListener('click', () => {
        const slot = stackState.slots[idx];
        const card = stackState.cards[idx];
        if (!slot || !card) return;
        const stickyTop = parseFloat(getComputedStyle(card).top) || 160;
        const targetY = Math.max(0, slot.getBoundingClientRect().top + window.scrollY - stickyTop + 6);
        window.scrollTo({
          top: targetY,
          behavior: isReduced() ? 'auto' : 'smooth'
        });
        setActiveStackTab(idx, true);
      });
    });

    positionStackPill(stackState.activeIndex);
  }

  function positionStackPill(index) {
    if (!stackState.nav || !stackState.pill || !stackState.buttons[index]) return;
    const btn = stackState.buttons[index];
    stackState.nav.style.setProperty('--pill-x', `${btn.offsetLeft}px`);
    stackState.nav.style.setProperty('--pill-w', `${btn.offsetWidth}px`);
  }

  function setActiveStackTab(index, scrollNavIntoView = false) {
    if (!stackState.buttons.length) return;
    const clamped = clamp(index, 0, stackState.buttons.length - 1);
    const changed = clamped !== stackState.activeIndex;
    stackState.activeIndex = clamped;

    stackState.buttons.forEach((btn, i) => {
      btn.setAttribute('aria-current', i === clamped ? 'true' : 'false');
    });
    positionStackPill(clamped);

    if ((changed || scrollNavIntoView) && stackState.nav && stackState.buttons[clamped]) {
      const btn = stackState.buttons[clamped];
      const nav = stackState.nav;
      if (nav.scrollWidth > nav.clientWidth + 4) {
        const targetLeft = btn.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2;
        nav.scrollTo({ left: Math.max(0, targetLeft), behavior: isReduced() ? 'auto' : 'smooth' });
      }
    }
  }

  /* ========================================================================
     5. UNIFIED DAMPED SCROLL ENGINE (Hero Framing + Path + Stack + Parallax)
     ======================================================================== */
  const aboutPhoto = document.querySelector('.about-photo');
  let targetScrollY = window.scrollY;
  let smoothScrollY = window.scrollY;
  let rafId = 0;

  function updateScrollVisuals(y) {
    const vh = window.innerHeight || 800;
    const docHeight = Math.max(1, document.documentElement.scrollHeight - vh);
    const globalProgress = clamp(y / docHeight, 0, 1);

    // Top reading/scroll progress hairline
    progressBar.style.transform = `scaleX(${globalProgress.toFixed(4)})`;
    progressTrack.classList.toggle('is-visible', y > 40);

    // Floating header scroll elevation
    if (header) {
      header.classList.toggle('is-scrolled', y > 32);
    }

    // Homepage Hero MindMarket 1->2->3 scroll curtain progress (0 at top -> 1 as paper sheet covers hero)
    if (isHome && heroSection && !isReduced()) {
      const heroH = Math.max(heroSection.offsetHeight, vh);
      const heroP = clamp(y / (heroH * 0.88), 0, 1);
      document.documentElement.style.setProperty('--hero-p', heroP.toFixed(4));
      for (const item of sceneItems) {
        const depth = parseFloat(item.dataset.sceneDepth || '1');
        const shiftY = heroP * -26 * depth;
        item.style.setProperty('--scene-py', `${shiftY.toFixed(2)}px`);
      }
    }

    // Homepage Bauhaus Wide Ribbon & SVG Path Scrubbing
    if (isHome && journey.activePath && journey.totalLength > 0 && !isReduced()) {
      const mainTop = journey.mainEl.getBoundingClientRect().top + window.scrollY;
      const probeY = (y - mainTop) + vh * 0.62;
      const pathProgress = clamp(
        (probeY - journey.yStart) / Math.max(1, journey.yEnd - journey.yStart),
        0,
        1
      );
      const offset = journey.totalLength * (1 - pathProgress);
      if (journey.ribbonPath) {
        journey.ribbonPath.style.strokeDashoffset = offset.toFixed(2);
      }
      journey.activePath.style.strokeDashoffset = offset.toFixed(2);

      const comet = Math.min(180, journey.totalLength * 0.1);
      const accentOffset = comet - pathProgress * (journey.totalLength + comet);
      journey.accentPath.style.strokeDashoffset = accentOffset.toFixed(2);
      journey.accentPath.style.opacity = pathProgress > 0.01 && pathProgress < 0.99 ? '0.9' : '0';

      for (const node of journey.nodes) {
        node.el.classList.toggle('is-lit', pathProgress >= node.ratio - 0.03);
      }
    }

    // Selected Work 5-Card Stack depth & active tab sync
    if (stackState.slots.length) {
      const deltaY = y - window.scrollY;
      const count = stackState.slots.length;
      let currentActive = 0;

      // Read natural slot viewport positions adjusted by damped delta
      const slotTops = stackState.slots.map(slot => slot.getBoundingClientRect().top - deltaY);
      const stickyTops = stackState.cards.map(card => parseFloat(getComputedStyle(card).top) || 158);

      for (let i = 0; i < count; i++) {
        if (slotTops[i] <= stickyTops[i] + vh * 0.24) {
          currentActive = i;
        }
        if (isReduced()) continue;

        let depth = 0;
        for (let j = i + 1; j < count; j++) {
          const nextTop = slotTops[j];
          const cardH = Math.max(320, stackState.inners[i]?.offsetHeight || 480);
          // Smoothly ramp from 0 → 1 as card j rises across card i
          const cover = clamp((stickyTops[i] + cardH * 0.85 - nextTop) / (cardH * 0.72), 0, 1);
          depth += cover;
        }
        const inner = stackState.inners[i];
        if (inner) {
          inner.style.setProperty('--stack-depth', Math.min(depth, 2.4).toFixed(4));
        }
      }

      if (currentActive !== stackState.activeIndex) {
        setActiveStackTab(currentActive, false);
      }
    }

    // Subtle About Photo vertical parallax
    if (aboutPhoto && !isReduced()) {
      const rect = aboutPhoto.getBoundingClientRect();
      if (rect.bottom > -120 && rect.top < vh + 120) {
        const centerProgress = ((rect.top + rect.height * 0.5) - vh * 0.5) / vh;
        const shift = clamp(centerProgress * -22, -20, 20);
        aboutPhoto.style.setProperty('--photo-py', `${shift.toFixed(2)}px`);
      }
    }
  }

  function tickScroll() {
    if (isReduced()) {
      smoothScrollY = targetScrollY;
      updateScrollVisuals(smoothScrollY);
      rafId = 0;
      return;
    }

    smoothScrollY = lerp(smoothScrollY, targetScrollY, CONFIG.lerp);
    if (Math.abs(targetScrollY - smoothScrollY) < 0.35) {
      smoothScrollY = targetScrollY;
    }
    updateScrollVisuals(smoothScrollY);

    if (Math.abs(targetScrollY - smoothScrollY) >= 0.35) {
      rafId = requestAnimationFrame(tickScroll);
    } else {
      rafId = 0;
    }
  }

  function requestScrollTick() {
    targetScrollY = window.scrollY;
    if (!rafId) rafId = requestAnimationFrame(tickScroll);
  }

  /* ========================================================================
     6. EDITORIAL SCROLL REVEALS (IntersectionObserver)
     ======================================================================== */
  let revealObserver = null;

  function annotateRevealTargets() {
    const selectors = [
      '.section-heading > *',
      '.project-footnote',
      '.about-copy > *',
      '.about-photo',
      '.about-grid > div',
      '.guestbook-heading > *',
      '.mm-social-row',
      '.guestbook-board',
      '.contact > *',
      '.journal-intro > *',
      '.journal-toolbar',
      '.story-hero > div > *',
      '.story-hero > [aria-hidden="true"]',
      '.fretline-intro > *',
      '.essay-chapter',
      '.essay-figure',
      '.usage-intro > *',
      '.total-block',
      '.model-section',
      '#trend'
    ];

    selectors.forEach(sel => {
      document.querySelectorAll(sel).forEach((el, idx) => {
        if (el.hasAttribute('data-reveal')) return;
        el.setAttribute('data-reveal', '');
        const stagger = Math.min(idx * 0.06, 0.24);
        el.style.setProperty('--reveal-delay', `${stagger.toFixed(2)}s`);
      });
    });

    if (isReduced()) {
      document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-revealed'));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        entries => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              revealObserver.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.06, rootMargin: '0px 0px -4% 0px' }
      );
    }

    document.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        el.classList.add('is-revealed');
      } else {
        revealObserver.observe(el);
      }
    });
  }

  /* ========================================================================
     7. MAGNETIC SPRING BUTTONS + ABOUT PHOTO 3D TILT
     ======================================================================== */
  function bindMagneticElements() {
    if (!finePointerQuery.matches || isReduced()) return;

    const targets = document.querySelectorAll(
      '[data-magnetic], .hero-copy .button, .project-actions .text-button, #copy-email, .blog-page .button, .story-back, .fretline-back, .fretline-cta'
    );

    targets.forEach(el => {
      if (el.dataset.magBound) return;
      el.dataset.magBound = '1';
      el.setAttribute('data-magnetic', '');

      el.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect();
        const dx = (event.clientX - (r.left + r.width / 2)) * CONFIG.magneticStrength;
        const dy = (event.clientY - (r.top + r.height / 2)) * CONFIG.magneticStrength;
        const mx = clamp(dx, -CONFIG.magneticMaxPx, CONFIG.magneticMaxPx);
        const my = clamp(dy, -CONFIG.magneticMaxPx, CONFIG.magneticMaxPx);
        el.classList.add('is-magnet-active');
        el.style.setProperty('--mag-x', `${mx.toFixed(2)}px`);
        el.style.setProperty('--mag-y', `${my.toFixed(2)}px`);
      });

      const reset = () => {
        el.classList.remove('is-magnet-active');
        el.style.setProperty('--mag-x', '0px');
        el.style.setProperty('--mag-y', '0px');
      };
      el.addEventListener('pointerleave', reset);
      el.addEventListener('blur', reset);
    });

    if (aboutPhoto && !aboutPhoto.dataset.tiltBound) {
      aboutPhoto.dataset.tiltBound = '1';
      aboutPhoto.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        const r = aboutPhoto.getBoundingClientRect();
        const nx = ((event.clientX - r.left) / r.width - 0.5) * 2;
        const ny = ((event.clientY - r.top) / r.height - 0.5) * 2;
        aboutPhoto.classList.add('is-tilting');
        aboutPhoto.style.setProperty('--tilt-y', `${(nx * 3.8).toFixed(2)}deg`);
        aboutPhoto.style.setProperty('--tilt-x', `${(-ny * 3.8).toFixed(2)}deg`);
      });
      aboutPhoto.addEventListener('pointerleave', () => {
        aboutPhoto.classList.remove('is-tilting');
        aboutPhoto.style.setProperty('--tilt-x', '0deg');
        aboutPhoto.style.setProperty('--tilt-y', '0deg');
      });
    }
  }

  /* ========================================================================
     8. SUBPAGE ENHANCEMENTS (Blog Hub Focus + Story Active Chapter)
     ======================================================================== */
  function initSubpageEnhancements() {
    // Blog Hub hover focus
    const postList = document.querySelector('#post-list');
    if (postList) {
      postList.addEventListener('pointerover', event => {
        if (event.target.closest('.post-row')) postList.classList.add('has-row-hover');
      });
      postList.addEventListener('pointerleave', () => {
        postList.classList.remove('has-row-hover');
      });
      postList.addEventListener('focusin', event => {
        if (event.target.closest('.post-row')) postList.classList.add('has-row-hover');
      });
      postList.addEventListener('focusout', event => {
        if (!postList.contains(event.relatedTarget)) postList.classList.remove('has-row-hover');
      });
    }

    // Story sidebar active-chapter tracking
    const tocLinks = [...document.querySelectorAll('.story-contents nav a[href^="#"]')];
    if (tocLinks.length) {
      const chapters = tocLinks
        .map(a => document.querySelector(a.getAttribute('href')))
        .filter(Boolean);

      const updateToc = () => {
        let activeId = chapters[0]?.id;
        for (const ch of chapters) {
          if (ch.getBoundingClientRect().top <= 160) activeId = ch.id;
        }
        tocLinks.forEach(a => {
          const match = a.getAttribute('href') === `#${activeId}`;
          if (match) a.setAttribute('aria-current', 'location');
          else a.removeAttribute('aria-current');
        });
      };

      window.addEventListener('scroll', updateToc, { passive: true });
      updateToc();
    }
  }

  /* ========================================================================
     8B. GUESTBOOK WALL (Zero-Login Instant Post + Email Relay + Lazy JSON)
     ======================================================================== */
  function initGuestbook() {
    const section = document.querySelector('#guestbook');
    const form = document.querySelector('#guestbook-form');
    const wall = document.querySelector('#guestbook-wall');
    if (!section || !form || !wall) return;

    const LOCAL_KEY = 'galaxy-guestbook-local-v1';
    const MOOD_COLORS = { hi: '#f6cb38', drink: '#ed4332', idea: '#2456df', music: '#32986a' };
    const COPY = {
      en: {
        namePh: 'Your name (optional)',
        contactPh: 'Instagram / email (optional)',
        msgPh: 'Write something nice, ask a question, or recommend a track…',
        submit: 'Post note',
        sending: 'Sending…',
        anon: 'A curious visitor',
        justPosted: 'JUST POSTED',
        emptyErr: 'Write a short message first!',
        sentOk: 'Posted on your wall & sent straight to Tianjun\'s inbox ✉️',
        sentLocal: 'Saved on your wall! Network blocked relay — ',
        mailtoLabel: 'send via email ↗',
        moods: { hi: 'Say hi 👋', drink: 'Grab a drink 🍺', idea: 'Cool idea 💡', music: 'Song rec 🎸' }
      },
      'zh-Hans': {
        namePh: '你的昵称（选填）',
        contactPh: '你的 Ins / 邮箱（选填）',
        msgPh: '写点什么都可以，打个招呼、问个问题，或者推一首好听的歌…',
        submit: '发送留言',
        sending: '发送中…',
        anon: '路过的朋友',
        justPosted: '刚刚贴上墙',
        emptyErr: '先写一句留言再发送吧！',
        sentOk: '已贴上留言墙，并同步发送到天骏邮箱啦 ✉️',
        sentLocal: '已贴在你的留言墙！当前网络未直连邮局 — ',
        mailtoLabel: '点此用邮件发送 ↗',
        moods: { hi: '打招呼 👋', drink: '来一杯 🍺', idea: '聊点子 💡', music: '推首歌 🎸' }
      },
      'zh-Hant': {
        namePh: '你的暱稱（選填）',
        contactPh: '你的 Ins / 電郵（選填）',
        msgPh: '寫點什麼都可以，打個招呼、問個問題，或者推一首好聽的歌…',
        submit: '發送留言',
        sending: '發送中…',
        anon: '路過的朋友',
        justPosted: '剛剛貼上牆',
        emptyErr: '先寫一句留言再發送吧！',
        sentOk: '已貼上留言牆，並同步發送到天駿信箱啦 ✉️',
        sentLocal: '已貼在你的留言牆！當前網路未直連郵局 — ',
        mailtoLabel: '點此用電郵發送 ↗',
        moods: { hi: '打招呼 👋', drink: '來一杯 🍺', idea: '聊點子 💡', music: '推首歌 🎸' }
      }
    };

    const getLangKey = () => {
      const l = document.documentElement.lang || 'en';
      if (l === 'zh-Hans') return 'zh-Hans';
      if (l.startsWith('zh')) return 'zh-Hant';
      return 'en';
    };
    const t = () => COPY[getLangKey()] || COPY.en;
    const pickLocalized = val => {
      if (typeof val === 'string') return val;
      if (!val || typeof val !== 'object') return '';
      const l = getLangKey();
      return val[l === 'zh-Hans' ? 'zh-CN' : l === 'zh-Hant' ? 'zh' : 'en'] || val.en || '';
    };

    const nameInput = form.querySelector('#gb-name');
    const contactInput = form.querySelector('#gb-contact');
    const msgInput = form.querySelector('#gb-message');
    const statusEl = form.querySelector('#gb-status');
    const submitBtn = form.querySelector('#gb-submit');
    const submitLabel = form.querySelector('.gb-submit-label');
    const moodBtns = [...form.querySelectorAll('.gb-mood-btn')];
    const writeBtn = document.querySelector('#guestbook-write-btn');

    let activeMood = 'hi';
    let remoteNotes = [];
    let loaded = false;

    function readLocalNotes() {
      try {
        const raw = localStorage.getItem(LOCAL_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    function saveLocalNotes(list) {
      try {
        localStorage.setItem(LOCAL_KEY, JSON.stringify(list.slice(0, 12)));
      } catch {}
    }

    function syncCopy() {
      const c = t();
      nameInput.placeholder = c.namePh;
      contactInput.placeholder = c.contactPh;
      msgInput.placeholder = c.msgPh;
      submitLabel.textContent = c.submit;
      moodBtns.forEach(btn => {
        const span = btn.querySelector('[data-gb-mood]');
        if (span && c.moods[btn.dataset.mood]) span.textContent = c.moods[btn.dataset.mood];
      });
      if (loaded) renderWall();
    }

    function renderWall() {
      const c = t();
      const locals = readLocalNotes();
      const all = [...locals, ...remoteNotes];
      wall.replaceChildren();
      for (const note of all) {
        const card = document.createElement('article');
        card.className = `gb-note-card${note.pinned ? ' is-pinned' : ''}${note.local ? ' is-local' : ''}`;
        const accent = note.color || MOOD_COLORS[note.mood] || '#f6cb38';
        card.style.setProperty('--gb-accent', accent);

        const head = document.createElement('div');
        head.className = 'gb-note-head';

        const dot = document.createElement('span');
        dot.className = 'gb-note-avatar';
        dot.setAttribute('aria-hidden', 'true');
        const moodEmoji = note.mood === 'drink' ? '🍺' : note.mood === 'idea' ? '💡' : note.mood === 'music' ? '🎸' : '👋';
        dot.textContent = moodEmoji;

        const meta = document.createElement('div');
        meta.className = 'gb-note-meta';
        const authorEl = document.createElement('strong');
        authorEl.textContent = pickLocalized(note.author) || c.anon;
        const dateEl = document.createElement('span');
        dateEl.textContent = note.date || '';
        meta.append(authorEl, dateEl);

        head.append(dot, meta);
        const tagText = note.local ? c.justPosted : pickLocalized(note.tag);
        if (tagText) {
          const badge = document.createElement('span');
          badge.className = 'gb-note-badge';
          badge.textContent = tagText;
          head.append(badge);
        }

        const body = document.createElement('p');
        body.className = 'gb-note-body';
        body.textContent = pickLocalized(note.message);

        card.append(head, body);
        wall.append(card);
      }
    }

    function loadNotes() {
      if (loaded) return;
      loaded = true;
      renderWall();
      fetch(motionAssetUrl('assets/data/guestbook.json'), { cache: 'no-cache' })
        .then(r => (r.ok ? r.json() : []))
        .then(data => {
          if (Array.isArray(data)) {
            remoteNotes = data;
            renderWall();
            rebuildJourneyPath();
          }
        })
        .catch(() => {});
    }

    moodBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        activeMood = btn.dataset.mood || 'hi';
        moodBtns.forEach(b => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
      });
    });

    function focusComposer() {
      loadNotes();
      form.classList.remove('is-highlighted');
      void form.offsetWidth;
      form.classList.add('is-highlighted');
      setTimeout(() => form.classList.remove('is-highlighted'), 900);
      msgInput.focus({ preventScroll: true });
    }

    writeBtn?.addEventListener('click', () => {
      form.scrollIntoView({ behavior: isReduced() ? 'auto' : 'smooth', block: 'center' });
      focusComposer();
    });
    window.addEventListener('galaxy:focus-guestbook', focusComposer);

    form.addEventListener('submit', async event => {
      event.preventDefault();
      const c = t();
      if (form.querySelector('.gb-honey')?.value) return;

      const message = msgInput.value.trim();
      if (!message) {
        statusEl.textContent = c.emptyErr;
        msgInput.focus();
        return;
      }

      const author = nameInput.value.trim() || c.anon;
      const contact = contactInput.value.trim();
      const today = new Date().toISOString().slice(0, 10);
      const entry = {
        id: `local-${Date.now()}`,
        local: true,
        mood: activeMood,
        color: MOOD_COLORS[activeMood] || '#f6cb38',
        date: today,
        author,
        message
      };

      const locals = [entry, ...readLocalNotes()];
      saveLocalNotes(locals);
      loadNotes();
      renderWall();
      rebuildJourneyPath();

      submitBtn.disabled = true;
      submitLabel.textContent = c.sending;
      statusEl.textContent = '';

      try {
        const res = await fetch('https://formsubmit.co/ajax/gaotianjun319@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            _subject: `[Galaxy Guestbook] New note from ${author}`,
            _template: 'table',
            name: author,
            mood: activeMood,
            contact: contact || '(none)',
            message
          })
        });
        if (!res.ok) throw new Error('relay');
        statusEl.textContent = c.sentOk;
      } catch {
        statusEl.textContent = '';
        statusEl.append(document.createTextNode(c.sentLocal));
        const mailLink = document.createElement('a');
        mailLink.className = 'gb-mailto-fallback';
        mailLink.href = `mailto:gaotianjun319@gmail.com?subject=${encodeURIComponent(`[Galaxy Guestbook] Note from ${author}`)}&body=${encodeURIComponent(`${message}\n\n— ${author}${contact ? ` (${contact})` : ''}`)}`;
        mailLink.textContent = c.mailtoLabel;
        statusEl.append(mailLink);
      } finally {
        msgInput.value = '';
        submitBtn.disabled = false;
        submitLabel.textContent = t().submit;
      }
    });

    syncCopy();
    new MutationObserver(syncCopy).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang']
    });

    // Lazy-load guestbook JSON only when user scrolls near #guestbook (0 KB on initial open!)
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) {
          loadNotes();
          io.disconnect();
        }
      }, { rootMargin: '280px 0px' });
      io.observe(section);
    } else {
      loadNotes();
    }

    if (location.hash === '#guestbook') {
      loadNotes();
    }
  }

  /* ========================================================================
     BOOT & EVENT HOOKS
     ======================================================================== */
  initPageTransitions();
  triggerHeroEnter();
  initHeroPlayfulness();
  initGuestbook();
  setupJourneyPath();
  bindStackCards();
  annotateRevealTargets();
  bindMagneticElements();
  initSubpageEnhancements();
  updateScrollVisuals(window.scrollY);

  window.addEventListener('scroll', requestScrollTick, { passive: true });
  window.addEventListener('resize', () => {
    positionStackPill(stackState.activeIndex);
    requestScrollTick();
  }, { passive: true });

  // Sync whenever app.js renders/updates projects or switches language
  window.addEventListener('galaxy:projects-rendered', () => {
    bindStackCards();
    bindMagneticElements();
    annotateRevealTargets();
    rebuildJourneyPath();
    requestScrollTick();
  });

  new MutationObserver(() => {
    requestAnimationFrame(() => {
      positionStackPill(stackState.activeIndex);
      rebuildJourneyPath();
      requestScrollTick();
    });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
