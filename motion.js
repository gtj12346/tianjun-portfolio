(() => {
  const CONFIG = {
    lerp: 0.26,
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

    // Detached MindMarket-style right CTA pill ("Contact / 联络" + flat blue face badge) -> /contact/ across ALL pages!
    let navCta = header.querySelector('.mm-nav-cta');
    const contactHref = `${CONFIG.basePath}contact/`;
    if (!navCta) {
      navCta = document.createElement('a');
      navCta.className = 'mm-nav-cta';
      navCta.href = contactHref;
      navCta.innerHTML = `<span class="mm-nav-cta-label">Contact</span><span class="mm-badge-circle mm-badge-face" aria-hidden="true">${NAV_FACE_SVG}</span>`;
      header.append(navCta);
    } else {
      navCta.setAttribute('href', contactHref);
    }

    const isContactPage = location.pathname === contactHref || location.pathname === `${CONFIG.basePath}contact`;
    if (isContactPage) navCta.setAttribute('aria-current', 'page');
    else navCta.removeAttribute('aria-current');

    const ctaLabel = navCta.querySelector('.mm-nav-cta-label');
    const syncNavCta = () => {
      const l = document.documentElement.lang || 'en';
      const txt = l === 'zh-Hans' ? '联络' : l.startsWith('zh') ? '聯絡' : 'Contact';
      if (ctaLabel) ctaLabel.textContent = txt;
      navCta.setAttribute('aria-label', txt);
    };
    syncNavCta();
    new MutationObserver(syncNavCta).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang']
    });

    if (!isHome) {
      document.body.classList.add('has-floating-nav-offset');
    }

    initMobileNav(header.querySelector('.header-pill'), contactHref, isContactPage);
  }

  /* ========================================================================
     2A. SLIM MINDMARKET-STYLE 56px MOBILE NAVBAR + DRAWER (<= 760px, SITEWIDE)
     ======================================================================== */
  function initMobileNav(pill, contactHref, isContactPage) {
    if (!pill || pill.querySelector('.mm-mobile-actions')) return;

    const actions = document.createElement('div');
    actions.className = 'mm-mobile-actions';
    actions.innerHTML = `
      <button type="button" class="mm-mob-lang" aria-label="Switch language">EN</button>
      <a class="mm-mob-contact" href="${contactHref}">Contact</a>
      <button type="button" class="mm-mob-burger" aria-expanded="false" aria-label="Menu"><i></i><i></i></button>
    `;

    const drawer = document.createElement('div');
    drawer.className = 'mm-mobile-drawer';
    drawer.hidden = true;
    drawer.innerHTML = `
      <div class="mm-mob-section">
        <p class="mm-mob-heading"></p>
        <div class="mm-mob-projects"></div>
      </div>
      <div class="mm-mob-pages"></div>
      <div class="mm-mob-lang-bar" role="group" aria-label="Language">
        <button type="button" data-mob-lang="en">EN</button>
        <button type="button" data-mob-lang="zh-CN">简中</button>
        <button type="button" data-mob-lang="zh">繁中</button>
      </div>
    `;

    pill.append(actions, drawer);

    const langBtn = actions.querySelector('.mm-mob-lang');
    const contactLink = actions.querySelector('.mm-mob-contact');
    const burgerBtn = actions.querySelector('.mm-mob-burger');
    const headingEl = drawer.querySelector('.mm-mob-heading');
    const projectsHost = drawer.querySelector('.mm-mob-projects');
    const pagesHost = drawer.querySelector('.mm-mob-pages');
    const drawerLangBtns = [...drawer.querySelectorAll('[data-mob-lang]')];

    if (isContactPage) contactLink.setAttribute('aria-current', 'page');

    const getLocaleCode = () => {
      const l = document.documentElement.lang || 'en';
      if (l === 'zh-Hans') return 'zh-CN';
      if (l.startsWith('zh')) return 'zh';
      return 'en';
    };

    const triggerRealLang = code => {
      const realBtn = pill.querySelector(`.language-switch button[data-language="${code}"]`);
      if (realBtn) realBtn.click();
    };

    langBtn.addEventListener('click', () => {
      const order = ['en', 'zh-CN', 'zh'];
      const cur = getLocaleCode();
      const next = order[(order.indexOf(cur) + 1) % order.length];
      triggerRealLang(next);
    });

    drawerLangBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        triggerRealLang(btn.dataset.mobLang);
      });
    });

    const ACCENTS = {
      attention: 'var(--red)',
      flash: 'var(--yellow)',
      deyan: 'var(--blue)',
      raizz: 'var(--green)',
      fretline: '#f18936'
    };

    function syncMobileMenu() {
      const code = getLocaleCode();
      langBtn.textContent = code === 'zh-CN' ? '简中' : code === 'zh' ? '繁中' : 'EN';
      contactLink.textContent = code === 'zh-CN' ? '联络' : code === 'zh' ? '聯絡' : 'Contact';
      headingEl.textContent = code === 'en' ? 'EXPLORE' : '探索作品';
      drawerLangBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mobLang === code)));

      // Mirror live localized links from desktop <nav> so all 9 pages stay 100% synced!
      projectsHost.replaceChildren();
      pill.querySelectorAll('.site-explore a[data-project-nav]').forEach(src => {
        const a = document.createElement('a');
        a.href = src.getAttribute('href');
        a.style.setProperty('--dot-color', ACCENTS[src.dataset.projectNav] || 'var(--red)');
        if (src.getAttribute('aria-current') === 'page') a.setAttribute('aria-current', 'page');
        const dot = document.createElement('i');
        dot.setAttribute('aria-hidden', 'true');
        const span = document.createElement('span');
        span.textContent = src.textContent;
        a.append(dot, span);
        a.addEventListener('click', () => setDrawer(false));
        projectsHost.append(a);
      });

      pagesHost.replaceChildren();
      pill.querySelectorAll('nav > a').forEach(src => {
        const a = document.createElement('a');
        a.href = src.getAttribute('href');
        a.textContent = src.textContent;
        if (src.getAttribute('aria-current') === 'page') a.setAttribute('aria-current', 'page');
        a.addEventListener('click', () => setDrawer(false));
        pagesHost.append(a);
      });
    }

    let open = false;
    function setDrawer(next) {
      if (open === next) return;
      open = next;
      burgerBtn.setAttribute('aria-expanded', String(open));
      burgerBtn.classList.toggle('is-open', open);
      drawer.hidden = !open;
      if (open) syncMobileMenu();
    }

    burgerBtn.addEventListener('click', event => {
      event.stopPropagation();
      setDrawer(!open);
    });
    document.addEventListener('click', event => {
      if (open && !pill.contains(event.target)) setDrawer(false);
    });
    document.addEventListener('keydown', event => {
      if (open && event.key === 'Escape') {
        setDrawer(false);
        burgerBtn.focus();
      }
    });

    syncMobileMenu();
    new MutationObserver(() => requestAnimationFrame(syncMobileMenu)).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang']
    });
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
    ribbonPath: null,
    activePath: null,
    accentPath: null,
    totalLength: 0,
    samples: [],
    nodes: [],
    mainEl: null,
    yStart: 0,
    yEnd: 0
  };

  function lengthForY(targetY) {
    const s = journey.samples;
    if (!s.length || targetY <= s[0].y) return 0;
    const last = s[s.length - 1];
    if (targetY >= last.y) return journey.totalLength;
    let lo = 0;
    let hi = s.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (s[mid].y <= targetY) lo = mid;
      else hi = mid;
    }
    const a = s[lo];
    const b = s[hi];
    const span = b.y - a.y;
    const t = span > 0.001 ? clamp((targetY - a.y) / span, 0, 1) : 1;
    return a.len + (b.len - a.len) * t;
  }

  function updateJourneyAtScroll(y) {
    if (!isHome || !journey.activePath || journey.totalLength <= 0 || isReduced()) return;
    const vh = window.innerHeight || 800;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    const mainTop = journey.mainEl.getBoundingClientRect().top + window.scrollY;

    // Eye-level probe mid-page + smooth tail reach so the line ALWAYS reaches 100% at page bottom!
    const scrollRatio = clamp(y / maxScroll, 0, 1);
    const tailT = clamp((scrollRatio - 0.65) / 0.34, 0, 1);
    const tailEase = tailT * tailT * (3 - 2 * tailT);
    const eyeY = (y - mainTop) + vh * 0.62;
    const maxReachY = Math.max(eyeY, journey.yEnd + 2);
    const targetY = eyeY + (maxReachY - eyeY) * tailEase;

    const drawnLen = clamp(lengthForY(targetY), 0, journey.totalLength);
    const offset = journey.totalLength - drawnLen;

    if (journey.ribbonPath) {
      journey.ribbonPath.style.strokeDashoffset = offset.toFixed(2);
    }
    journey.activePath.style.strokeDashoffset = offset.toFixed(2);

    const comet = Math.min(180, journey.totalLength * 0.1);
    const ratio = drawnLen / journey.totalLength;
    const accentOffset = comet - ratio * (journey.totalLength + comet);
    journey.accentPath.style.strokeDashoffset = accentOffset.toFixed(2);
    journey.accentPath.style.opacity = ratio > 0.01 && ratio < 0.99 ? '0.9' : '0';

    for (const node of journey.nodes) {
      node.el.classList.toggle('is-lit', drawnLen >= node.len - 10);
    }
  }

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
    const yEnd = getRelY('#about', 0.94) ?? Math.min(height - 100, yAbout + 520);

    let d = '';
    let milestones = [];

    if (mobile) {
      const x = 10;
      d = `M ${x} ${yStart} L ${x} ${yEnd}`;
      milestones = [
        { x, y: yStart, color: 'var(--red)', shape: 'circle', r: 5 },
        { x, y: yWork, color: 'var(--yellow)', shape: 'square', r: 5 },
        { x, y: yAbout, color: 'var(--blue)', shape: 'circle', r: 5 },
        { x, y: yEnd, color: 'var(--green)', shape: 'circle', r: 5 }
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
        `L ${leftX} ${yEnd - 90}`,
        `C ${leftX} ${yEnd + 20}, ${midX - 90} ${yEnd}, ${midX} ${yEnd}`
      ].join(' ');

      milestones = [
        { x: width * 0.26, y: yStart, color: 'var(--red)', shape: 'circle', r: 10 },
        { x: rightX, y: yWork, color: 'var(--yellow)', shape: 'square', r: 10 },
        { x: rightX, y: yWorkEnd - 80, color: '#f18936', shape: 'circle', r: 9 },
        { x: leftX, y: yAbout, color: 'var(--blue)', shape: 'ring', r: 11 },
        { x: midX, y: yEnd, color: 'var(--green)', shape: 'circle', r: 11 }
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

    const nodeEls = milestones.map(m => {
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
      return { el, x: m.x, y: m.y };
    });

    journey.layer.replaceChildren(svg);
    journey.svg = svg;
    journey.ribbonPath = ribbon;
    journey.activePath = active;
    journey.accentPath = accent;
    journey.yStart = yStart;
    journey.yEnd = yEnd;

    const len = active.getTotalLength();
    journey.totalLength = len;

    // Precompute exact monotonic Y -> arc-length lookup table so horizontal sweeps NEVER lag behind!
    const samples = [];
    const STEPS = 160;
    let maxSeenY = -Infinity;
    for (let i = 0; i <= STEPS; i++) {
      const l = (i / STEPS) * len;
      const pt = active.getPointAtLength(l);
      const sy = Math.max(maxSeenY, pt.y);
      maxSeenY = sy;
      samples.push({ y: sy, len: l });
    }
    journey.samples = samples;

    // Compute exact arc-length position of each milestone node along the path
    journey.nodes = nodeEls.map((n, idx) => {
      if (idx === 0) return { el: n.el, len: 0 };
      if (idx === nodeEls.length - 1) return { el: n.el, len };
      let bestLen = lengthForY(n.y);
      let bestDist = Infinity;
      for (let i = 0; i <= STEPS; i++) {
        const l = (i / STEPS) * len;
        const pt = active.getPointAtLength(l);
        const dist = Math.hypot(pt.x - n.x, pt.y - n.y);
        if (dist < bestDist) {
          bestDist = dist;
          bestLen = l;
        }
      }
      return { el: n.el, len: bestLen };
    });

    if (isReduced()) {
      ribbon.style.strokeDasharray = 'none';
      active.style.strokeDasharray = 'none';
      active.style.strokeDashoffset = '0';
      accent.style.display = 'none';
      journey.nodes.forEach(n => n.el.classList.add('is-lit'));
    } else {
      ribbon.style.strokeDasharray = `${len}`;
      active.style.strokeDasharray = `${len}`;
      const comet = Math.min(180, len * 0.1);
      accent.style.strokeDasharray = `${comet} ${len}`;
      updateJourneyAtScroll(smoothScrollY);
    }
  }

  /* ========================================================================
     4. SELECTED WORK: 5-CARD SCROLL STACK (Desktop Sticky Depth Scaling)
     ======================================================================== */
  const stackState = {
    slots: [],
    cards: [],
    inners: []
  };

  function bindStackCards() {
    const shell = document.querySelector('.work-stack-shell');
    if (!shell) return;
    stackState.slots = [...shell.querySelectorAll('.stack-card-slot')];
    stackState.cards = [...shell.querySelectorAll('.project-stack-card')];
    stackState.inners = [...shell.querySelectorAll('.stack-card-inner')];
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

    // Homepage Bauhaus Wide Ribbon & SVG Path Scrubbing (Exact Y -> Arc-Length Sync!)
    updateJourneyAtScroll(y);

    // Selected Work 5-Card Stack depth (Desktop only — mobile uses clean natural flow)
    if (stackState.slots.length && window.innerWidth > 760) {
      const deltaY = y - window.scrollY;
      const count = stackState.slots.length;
      const slotTops = stackState.slots.map(slot => slot.getBoundingClientRect().top - deltaY);
      const stickyTops = stackState.cards.map(card => parseFloat(getComputedStyle(card).top) || 96);

      for (let i = 0; i < count; i++) {
        if (isReduced()) continue;
        let depth = 0;
        for (let j = i + 1; j < count; j++) {
          const nextTop = slotTops[j];
          const cardH = Math.max(320, stackState.inners[i]?.offsetHeight || 480);
          const cover = clamp((stickyTops[i] + cardH * 0.85 - nextTop) / (cardH * 0.72), 0, 1);
          depth += cover;
        }
        const inner = stackState.inners[i];
        if (inner) {
          inner.style.setProperty('--stack-depth', Math.min(depth, 2.4).toFixed(4));
        }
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
    if (isReduced() || !finePointerQuery.matches) {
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
      '.contact > *',
      '.contact-social-section > *',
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
     BOOT & EVENT HOOKS
     ======================================================================== */
  initPageTransitions();
  triggerHeroEnter();
  initHeroPlayfulness();
  setupJourneyPath();
  bindStackCards();
  annotateRevealTargets();
  bindMagneticElements();
  initSubpageEnhancements();
  updateScrollVisuals(window.scrollY);

  window.addEventListener('scroll', requestScrollTick, { passive: true });
  window.addEventListener('resize', () => {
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
      rebuildJourneyPath();
      requestScrollTick();
    });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
