(() => {
  const SESSION_KEY = 'galaxy-intro-played-v2';
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
  const easeInOutQuint = t => (t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2);
  const easeOutBack = t => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

  // Matching South Park chunky cartoon hand gripping door edge (peach #f0c18c + ink #171716 + blue cuff #2456df)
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
      <g stroke="#f6cb38" stroke-width="3" stroke-linecap="round">
        <line x1="94" y1="16" x2="88" y2="2"/>
        <line x1="146" y1="16" x2="152" y2="2"/>
      </g>
    </svg>`;
  }

  let running = false;
  let rafId = 0;
  let stageEl = null;

  function assetUrl(name) {
    const script = document.querySelector('script[src*="intro-stage.js"]');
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

    const companionSrc = assetUrl('companion.webp');
    const actionsSrc = assetUrl('actions.webp');

    const lang = document.documentElement.lang || 'en';
    const skipLabel = lang === 'zh-Hans' ? '点击任意处跳过' : lang.startsWith('zh') ? '點擊任意處跳過' : 'CLICK TO SKIP';

    const stage = document.createElement('div');
    stage.className = 'intro-stage';
    stage.setAttribute('role', 'presentation');
    stage.innerHTML = `
      <div class="intro-actor" aria-hidden="true">
        <div class="intro-actor-inner">
          <img class="intro-actor-img" src="${companionSrc}" alt="" width="156" height="234" draggable="false">
          <span class="intro-actor-excited" style="background-image:url('${actionsSrc}')"></span>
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
    const effort = stage.querySelector('.intro-effort');
    const skipHint = stage.querySelector('.intro-skip-hint');

    // Preload actions sprite in background so excited jump frame is crisp
    const preload = new Image();
    preload.src = actionsSrc;

    const onSkip = () => finishIntro(true);
    const onKey = e => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        finishIntro(true);
      }
    };
    stage.addEventListener('click', onSkip, { once: true });
    window.addEventListener('keydown', onKey, { once: true });

    // Timeline (total 1820ms):
    // 0 -> 240ms:    closed doors settle
    // 240 -> 600ms:  South Park hands clamp onto seam + slight crack & strain wobble
    // 600 -> 1180ms: character pries both doors wide open (-102% / +102%), revealing Hero
    // 1180 -> 1820ms: character squashes, vaults in a joyful parabolic arc straight to pet.js spot!
    const TOTAL = 1820;
    const T_GRAB_START = 220;
    const T_PRY_START = 580;
    const T_PRY_END = 1160;
    const T_SQUASH_END = 1250;
    const startTime = performance.now();

    function getPetLanding() {
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      if (typeof window.GalaxyPetTarget === 'function') {
        const t = window.GalaxyPetTarget();
        if (t && !t.tucked) {
          return { x: t.x, y: t.y, w: t.w, h: t.h };
        }
      }
      const w = vw <= 760 ? 80 : 104;
      const h = w * 1.5;
      return { x: vw - w - 18, y: Math.max(10, vh - h - 14), w, h };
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
        // Phase 0: Crisp closed door moment
        leftDoor.style.transform = 'translate3d(0, 0, 0)';
        rightDoor.style.transform = 'translate3d(0, 0, 0)';
        actor.style.opacity = '0';
      } else if (elapsed < T_PRY_START) {
        // Phase 1: Hands pop onto center seam & crack doors open with comedic strain!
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

        // Peek actor right behind the cracking seam
        const peekScale = 0.88 + easeOutCubic(p) * 0.12;
        actor.style.opacity = String(clamp((p - 0.2) * 2.2, 0, 1));
        actor.style.transform = `translate3d(${cx.toFixed(1)}px, ${(cy + 10).toFixed(1)}px, 0) scale(${peekScale.toFixed(3)})`;
        effort.classList.toggle('is-visible', p > 0.48);
      } else if (elapsed < T_PRY_END) {
        // Phase 2: Prying the webpage wide open!
        const p = clamp((elapsed - T_PRY_START) / (T_PRY_END - T_PRY_START), 0, 1);
        const openEase = easeInOutQuint(p);
        const doorShiftPct = openEase * 105;
        const baseCrack = (1 - openEase) * 18;

        leftDoor.style.transform = `translate3d(calc(${-doorShiftPct.toFixed(2)}% - ${baseCrack.toFixed(1)}px), 0, 0)`;
        rightDoor.style.transform = `translate3d(calc(${doorShiftPct.toFixed(2)}% + ${baseCrack.toFixed(1)}px), 0, 0)`;

        // Hands stay clamped on the doors until ~68% open, then release
        const handFade = clamp(1 - (p - 0.52) / 0.22, 0, 1);
        leftHand.style.opacity = String(handFade);
        rightHand.style.opacity = String(handFade);
        leftMark.style.opacity = String(clamp(1 - p * 2.4, 0, 1));
        rightMark.style.opacity = String(clamp(1 - p * 2.4, 0, 1));
        effort.classList.toggle('is-visible', p < 0.45);

        // Reveal hero typography once doors are halfway open!
        if (p > 0.42) {
          document.documentElement.classList.add('is-hero-entered');
          skipHint.style.opacity = '0';
        }

        // Character stands proud & switches to excited grin as doors clear
        const sx = 1 + Math.sin(p * Math.PI) * 0.08;
        const sy = 1 - Math.sin(p * Math.PI) * 0.05;
        actor.classList.toggle('is-excited', p > 0.55);
        actor.style.opacity = '1';
        actor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      } else if (elapsed < TOTAL) {
        // Phase 3: Squash → Elastic Parabolic Vault straight to pet.js bottom-right spot!
        stage.classList.add('is-vaulting');
        leftDoor.style.transform = 'translate3d(-110%, 0, 0)';
        rightDoor.style.transform = 'translate3d(110%, 0, 0)';
        effort.classList.remove('is-visible');
        document.documentElement.classList.add('is-hero-entered');
        actor.classList.add('is-excited');

        const landing = getPetLanding();
        const targetScale = landing.w / actorW;

        if (elapsed < T_SQUASH_END) {
          const sp = (elapsed - T_PRY_END) / (T_SQUASH_END - T_PRY_END);
          const sq = Math.sin(sp * Math.PI);
          const sx = 1 + sq * 0.18;
          const sy = 1 - sq * 0.2;
          actor.style.transform = `translate3d(${cx.toFixed(1)}px, ${(cy + sq * 12).toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
        } else {
          const jp = clamp((elapsed - T_SQUASH_END) / (TOTAL - T_SQUASH_END), 0, 1);
          const moveT = easeOutCubic(jp);

          // Parabolic arc from center to exact pet coordinates
          const startX = cx;
          const startY = cy;
          // Target origin adjusted because actor transform-origin is (50%, 85%)
          const endX = landing.x - (actorW - landing.w) * 0.5;
          const endY = landing.y - (actorH - landing.h) * 0.85;

          const curX = startX + (endX - startX) * moveT;
          const linearY = startY + (endY - startY) * moveT;
          const arcHeight = Math.min(220, vh * 0.28);
          const curY = linearY - Math.sin(jp * Math.PI) * arcHeight;

          const curScale = 1 + (targetScale - 1) * moveT;
          const stretchY = 1 + Math.sin(jp * Math.PI) * 0.12;
          const stretchX = 1 - Math.sin(jp * Math.PI) * 0.08;
          const rot = Math.sin(jp * Math.PI) * 14;

          actor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${(curScale * stretchX).toFixed(3)}, ${(curScale * stretchY).toFixed(3)})`;
          actor.style.opacity = jp > 0.92 ? String(clamp(1 - (jp - 0.92) / 0.08, 0, 1)) : '1';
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
