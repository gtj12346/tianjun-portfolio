(() => {
  const SESSION_KEY = 'galaxy-intro-played-v3';
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
  const easeInOutQuint = t => (t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2);
  const easeOutBack = t => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

  function handSVG(side) {
    const flip = side === 'right' ? 'transform="translate(74,0) scale(-1,1)"' : '';
    return `<svg viewBox="0 0 74 62" aria-hidden="true"><g ${flip}>
      <path d="M2 15 L28 15 C34 15 36 20 36 31 C36 42 34 47 28 47 L2 47 Z" fill="#2456df" stroke="#171716" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M27 17 C33 13 48 13 55 17 C60 20 60 27 54 29 C60 31 60 39 54 42 C58 45 55 51 47 51 C39 51 31 48 27 44 Z" fill="#f0c18c" stroke="#171716" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M39 24 L53 24 M39 33 L54 33 M39 42 L51 42" stroke="#171716" stroke-width="2.2" stroke-linecap="round"/>
    </g></svg>`;
  }

  function effortSVG() {
    return `<svg viewBox="0 0 240 140" aria-hidden="true">
      <g stroke="#ed4332" stroke-width="3.2" stroke-linecap="round">
        <line x1="42" y1="36" x2="22" y2="20"/>
        <line x1="34" y1="60" x2="10" y2="56"/>
        <line x1="198" y1="36" x2="218" y2="20"/>
        <line x1="206" y1="60" x2="230" y2="56"/>
      </g>
      <g stroke="#171716" stroke-width="3" stroke-linecap="round">
        <line x1="94" y1="16" x2="88" y2="2"/>
        <line x1="146" y1="16" x2="152" y2="2"/>
      </g>
    </svg>`;
  }

  let running = false;
  let rafId = 0;
  let stageEl = null;

  function assetUrl(name) {
    const script = document.querySelector('script[src*="intro-stage.js"], script[src*="home.min.js"]');
    return new URL(`assets/pet/${name}`, script ? script.src : location.href).href;
  }

  function shouldAutoPlay() {
    if (reduceQuery.matches) return false;
    if (location.hash && location.hash !== '#') return false;
    try {
      if (sessionStorage.getItem(SESSION_KEY) === '1') return false;
    } catch {}
    return true;
  }

  function finishIntro(immediate = false) {
    if (!running) return;
    running = false;
    cancelAnimationFrame(rafId);
    rafId = 0;

    if (stageEl) {
      stageEl.remove();
      stageEl = null;
    }
    document.body.classList.remove('is-intro-active');
    document.documentElement.classList.add('is-hero-entered');
    if (!immediate) {
      const twin = document.querySelector('.scene-mini-twin');
      if (twin) {
        twin.classList.remove('is-popping');
        void twin.offsetWidth;
        twin.classList.add('is-popping');
        setTimeout(() => twin.classList.remove('is-popping'), 500);
      }
    }
    window.dispatchEvent(new CustomEvent('galaxy:intro-complete', { detail: { immediate } }));
  }

  function playIntro(force = false) {
    if (running) return;
    if (!force && !shouldAutoPlay()) {
      document.documentElement.classList.add('is-hero-entered');
      return;
    }

    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {}

    running = true;
    document.body.classList.add('is-intro-active');
    document.documentElement.classList.remove('is-hero-entered');
    window.dispatchEvent(new CustomEvent('galaxy:intro-start'));

    const companionAvif = assetUrl('hero-companion.avif');
    const companionWebp = assetUrl('companion.webp');
    const waveAvif = assetUrl('hero-wave.avif');
    const wavePng = assetUrl('hero-wave.png');

    const lang = document.documentElement.lang || 'en';
    const skipLabel = lang === 'zh-Hans' ? '点击任意处跳过' : lang.startsWith('zh') ? '點擊任意處跳過' : 'CLICK TO SKIP';
    const hiLabel = lang === 'zh-Hans' ? '吃了吗您内？逛逛吧 ✌️' : lang.startsWith('zh') ? '食咗飯未呀？逛下啦 ✌️' : 'Good day, mate! ✌️';

    const stage = document.createElement('div');
    stage.className = 'intro-stage';
    stage.setAttribute('role', 'presentation');
    stage.innerHTML = `
      <div class="intro-actor" aria-hidden="true">
        <span class="intro-hi-bubble">${hiLabel}</span>
        <div class="intro-actor-inner">
          <picture><source srcset="${companionAvif}" type="image/avif"><img class="intro-actor-img" src="${companionWebp}" alt="" width="156" height="234" fetchpriority="high" decoding="async" draggable="false"></picture>
          <picture><source srcset="${waveAvif}" type="image/avif"><img class="intro-actor-excited" src="${wavePng}" alt="" width="156" height="234" decoding="async" draggable="false"></picture>
        </div>
      </div>
      <div class="intro-effort" aria-hidden="true">${effortSVG()}</div>
      <div class="intro-door intro-door-left">
        <span class="intro-door-mark">Gal</span>
        <span class="intro-hand intro-hand-left">${handSVG('left')}</span>
      </div>
      <div class="intro-door intro-door-right">
        <span class="intro-door-mark">axy<i class="intro-door-dot"></i></span>
        <span class="intro-hand intro-hand-right">${handSVG('right')}</span>
      </div>
      <span class="intro-skip-hint">${skipLabel}</span>
    `;
    document.body.append(stage);
    stageEl = stage;

    const leftDoor = stage.querySelector('.intro-door-left');
    const rightDoor = stage.querySelector('.intro-door-right');
    const leftHand = stage.querySelector('.intro-hand-left');
    const rightHand = stage.querySelector('.intro-hand-right');
    const leftMark = leftDoor.querySelector('.intro-door-mark');
    const rightMark = rightDoor.querySelector('.intro-door-mark');
    const actor = stage.querySelector('.intro-actor');
    const hiBubble = stage.querySelector('.intro-hi-bubble');
    const effort = stage.querySelector('.intro-effort');
    const skipHint = stage.querySelector('.intro-skip-hint');

    const onSkip = () => finishIntro(true);
    const onKey = e => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        finishIntro(true);
      }
    };
    stage.addEventListener('click', onSkip, { once: true });
    window.addEventListener('keydown', onKey, { once: true });

    // Snappy Timeline (1800ms):
    // 0 -> 90ms:       Brief beat on closed split doors
    // 90 -> 380ms:     Hands grab seam & crack open with comedic strain
    // 380 -> 880ms:    Pry doors wide open, revealing Bauhaus Yellow Hero!
    // 880 -> 1280ms:   Wave hello + greeting bubble
    // 1280 -> 1800ms:  Squash → Parabolic leap into Mini-Tianjun's Hero stage spot!
    const TOTAL = 1800;
    const T_GRAB_START = 90;
    const T_PRY_START = 380;
    const T_PRY_END = 880;
    const T_WAVE_END = 1280;
    const T_SQUASH_END = 1360;
    const startTime = performance.now();

    function getStageLanding() {
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const twinImg = document.querySelector('.scene-mini-twin img');
      if (twinImg) {
        const r = twinImg.getBoundingClientRect();
        if (r.width > 20 && r.height > 20) {
          return { x: r.left, y: r.top, w: r.width, h: r.height };
        }
      }
      const w = vw <= 760 ? 102 : 144;
      const h = w * 1.5;
      return { x: vw * 0.56 - w / 2, y: vh - h - 24, w, h };
    }

    function frame(now) {
      if (!running) return;
      const elapsed = now - startTime;
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const actorW = actor.offsetWidth || (vw <= 760 ? 120 : 156);
      const actorH = actor.offsetHeight || actorW * 1.5;
      const cx = (vw - actorW) / 2;
      const cy = (vh - actorH) / 2 + 12;

      if (elapsed < T_GRAB_START) {
        leftDoor.style.transform = 'translate3d(0, 0, 0)';
        rightDoor.style.transform = 'translate3d(0, 0, 0)';
        actor.style.opacity = '0';
      } else if (elapsed < T_PRY_START) {
        const p = clamp((elapsed - T_GRAB_START) / (T_PRY_START - T_GRAB_START), 0, 1);
        const handPop = easeOutBack(clamp(p * 1.6, 0, 1));
        const crack = easeOutCubic(clamp((p - 0.35) / 0.65, 0, 1)) * 18;
        const wobble = p > 0.35 ? Math.sin(p * Math.PI * 6) * 2.5 : 0;

        leftDoor.style.transform = `translate3d(${-(crack + wobble).toFixed(2)}px, 0, 0)`;
        rightDoor.style.transform = `translate3d(${(crack + wobble).toFixed(2)}px, 0, 0)`;

        leftHand.style.opacity = String(clamp(p * 3, 0, 1));
        rightHand.style.opacity = String(clamp(p * 3, 0, 1));
        leftHand.style.transform = `translate3d(${((1 - handPop) * 24).toFixed(2)}px, -42%, 0) scale(${(0.75 + handPop * 0.25).toFixed(3)})`;
        rightHand.style.transform = `translate3d(${(-(1 - handPop) * 24).toFixed(2)}px, -42%, 0) scale(${(0.75 + handPop * 0.25).toFixed(3)})`;

        const peekScale = 0.88 + easeOutCubic(p) * 0.12;
        actor.style.opacity = String(clamp((p - 0.2) * 2.2, 0, 1));
        actor.style.transform = `translate3d(${cx.toFixed(1)}px, ${(cy + 10).toFixed(1)}px, 0) scale(${peekScale.toFixed(3)})`;
        effort.classList.toggle('is-visible', p > 0.48);
      } else if (elapsed < T_PRY_END) {
        const p = clamp((elapsed - T_PRY_START) / (T_PRY_END - T_PRY_START), 0, 1);
        const openEase = easeInOutQuint(p);
        const doorShiftPct = openEase * 106;
        const baseCrack = (1 - openEase) * 18;

        leftDoor.style.transform = `translate3d(calc(${-doorShiftPct.toFixed(2)}% - ${baseCrack.toFixed(1)}px), 0, 0)`;
        rightDoor.style.transform = `translate3d(calc(${doorShiftPct.toFixed(2)}% + ${baseCrack.toFixed(1)}px), 0, 0)`;

        const handFade = clamp(1 - (p - 0.5) / 0.22, 0, 1);
        leftHand.style.opacity = String(handFade);
        rightHand.style.opacity = String(handFade);
        leftMark.style.opacity = String(clamp(1 - p * 2.4, 0, 1));
        rightMark.style.opacity = String(clamp(1 - p * 2.4, 0, 1));
        effort.classList.toggle('is-visible', p < 0.45);

        if (p > 0.42) {
          document.documentElement.classList.add('is-hero-entered');
          skipHint.style.opacity = '0';
        }

        const sx = 1 + Math.sin(p * Math.PI) * 0.08;
        const sy = 1 - Math.sin(p * Math.PI) * 0.05;
        actor.classList.toggle('is-excited', p > 0.55);
        actor.style.opacity = '1';
        actor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      } else if (elapsed < T_WAVE_END) {
        // Phase 3: Wave Hello!
        stage.classList.add('is-vaulting');
        leftDoor.style.transform = 'translate3d(-110%, 0, 0)';
        rightDoor.style.transform = 'translate3d(110%, 0, 0)';
        effort.classList.remove('is-visible');
        document.documentElement.classList.add('is-hero-entered');
        actor.classList.add('is-excited');
        hiBubble.classList.add('is-shown');

        const wp = (elapsed - T_PRY_END) / (T_WAVE_END - T_PRY_END);
        const hopBob = Math.abs(Math.sin(wp * Math.PI * 2)) * 10;
        const waveRot = Math.sin(wp * Math.PI * 4) * 4;
        actor.style.transform = `translate3d(${cx.toFixed(1)}px, ${(cy - hopBob).toFixed(1)}px, 0) rotate(${waveRot.toFixed(2)}deg)`;
      } else if (elapsed < TOTAL) {
        // Phase 4: Squash → Parabolic Leap straight into his own spot beside the Sydney Polaroid!
        hiBubble.classList.remove('is-shown');
        const landing = getStageLanding();
        const targetScale = landing.w / actorW;

        if (elapsed < T_SQUASH_END) {
          const sp = (elapsed - T_WAVE_END) / (T_SQUASH_END - T_WAVE_END);
          const sq = Math.sin(sp * Math.PI);
          actor.style.transform = `translate3d(${cx.toFixed(1)}px, ${(cy + sq * 14).toFixed(1)}px, 0) scale(${(1 + sq * 0.18).toFixed(3)}, ${(1 - sq * 0.22).toFixed(3)})`;
        } else {
          const jp = clamp((elapsed - T_SQUASH_END) / (TOTAL - T_SQUASH_END), 0, 1);
          const moveT = easeOutCubic(jp);

          const endX = landing.x - (actorW - landing.w) * 0.5;
          const endY = landing.y - (actorH - landing.h) * 0.85;

          const curX = cx + (endX - cx) * moveT;
          const linearY = cy + (endY - cy) * moveT;
          const arcLift = Math.sin(jp * Math.PI) * Math.min(170, vh * 0.22);
          const curY = linearY - arcLift;

          const curScale = 1 + (targetScale - 1) * moveT;
          const stretch = Math.sin(jp * Math.PI);
          const rot = stretch * 10;

          actor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${(curScale * (1 - stretch * 0.08)).toFixed(3)}, ${(curScale * (1 + stretch * 0.12)).toFixed(3)})`;
          actor.style.opacity = jp > 0.9 ? String(clamp(1 - (jp - 0.9) / 0.1, 0, 1)) : '1';
        }
      } else {
        window.removeEventListener('keydown', onKey);
        finishIntro(false);
        return;
      }

      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);
  }

  window.GalaxyIntro = {
    replay() {
      if (reduceQuery.matches) return;
      window.scrollTo({ top: 0, behavior: 'auto' });
      playIntro(true);
    }
  };

  if (document.body.classList.contains('home-editorial')) {
    playIntro(false);
  }
})();
