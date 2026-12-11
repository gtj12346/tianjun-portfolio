(() => {
  const menu = document.querySelector('.site-explore');
  if (!menu) return;
  const label = menu.querySelector('summary');
  const panel = menu.querySelector('.explore-menu');
  if (!label || !panel) return;

  const scriptEl = document.querySelector('script[src*="header.js"], script[src*="home.min.js"]');
  const siteRoot = scriptEl ? new URL('./', scriptEl.src).href : new URL('/tianjun-portfolio/', location.href).href;
  const asset = rel => new URL(rel, siteRoot).href;

  const projectLinks = [...panel.querySelectorAll('[data-project-nav]')];
  const PREVIEWS = {
    default: { img: 'assets/photos/tianjun-sydney-small.jpg', pos: '50% 24%', accent: 'var(--yellow)' },
    attention: { img: 'assets/previews/cs14.jpg', pos: '50% 0%', accent: 'var(--red)' },
    flash: { img: 'assets/previews/flash-man.jpg', pos: '50% 0%', accent: 'var(--yellow)' },
    deyan: { vector: true, accent: 'var(--blue)' },
    raizz: { img: 'assets/previews/raizz.jpg', pos: '50% 0%', accent: 'var(--green)' },
    fretline: { img: 'assets/previews/fretline.jpg', pos: '50% 0%', accent: '#f18936' }
  };

  // Upgrade native <summary> with crisp centered chevron SVG (MindMarket pill style)
  const labelText = document.createElement('span');
  labelText.className = 'explore-summary-text';
  labelText.textContent = label.textContent.trim() || 'Explore';
  const chevron = document.createElement('span');
  chevron.className = 'explore-chevron';
  chevron.setAttribute('aria-hidden', 'true');
  chevron.innerHTML = '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.25 6 7.75l3.5-3.5"/></svg>';
  label.replaceChildren(labelText, chevron);

  // Build MindMarket full-width 2-column Mega Menu (left rounded visual card + right editorial list)
  menu.classList.add('glass-explore', 'mm-mega-explore');
  panel.classList.add('mm-mega-panel');

  const previewCard = document.createElement('a');
  previewCard.className = 'mm-mega-preview';
  previewCard.href = '/tianjun-portfolio/#work';
  previewCard.innerHTML = `
    <div class="mm-mega-media">
      <img class="mm-mega-img" alt="" decoding="async">
      <div class="mm-mega-gis" hidden aria-hidden="true">
        <svg viewBox="0 0 360 240"><g fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.4"><path d="M-10 190 Q80 120 160 150 T370 88"/><path d="M-10 158 Q90 82 180 118 T370 50"/><path d="M-10 220 Q110 162 200 186 T370 142"/><circle cx="180" cy="120" r="92" stroke-dasharray="5 6"/><circle cx="180" cy="120" r="56"/><circle cx="180" cy="120" r="22"/></g><line x1="180" y1="12" x2="180" y2="228" stroke="rgba(255,255,255,0.2)"/><line x1="24" y1="120" x2="336" y2="120" stroke="rgba(255,255,255,0.2)"/><circle cx="180" cy="120" r="8" fill="#f6cb38"/><circle cx="116" cy="92" r="5.5" fill="#ed4332"/><circle cx="248" cy="144" r="5.5" fill="#32986a"/></svg>
      </div>
    </div>
    <div class="mm-mega-caption">
      <span class="mm-mega-title">Explore</span>
      <span class="mm-mega-arrow" aria-hidden="true">→</span>
    </div>
  `;

  const linksCol = document.createElement('div');
  linksCol.className = 'mm-mega-links';
  projectLinks.forEach(link => {
    const meta = PREVIEWS[link.dataset.projectNav];
    if (meta?.accent) link.style.setProperty('--project-accent', meta.accent);
    linksCol.append(link);
  });

  const viewAllLink = document.createElement('a');
  viewAllLink.className = 'mm-mega-all';
  viewAllLink.href = '/tianjun-portfolio/#work';
  linksCol.append(viewAllLink);

  panel.replaceChildren(previewCard, linksCol);

  const previewImg = previewCard.querySelector('.mm-mega-img');
  const previewGis = previewCard.querySelector('.mm-mega-gis');
  const previewTitle = previewCard.querySelector('.mm-mega-title');
  let activeKey = 'default';
  let mediaHydrated = false;

  function getLocale() {
    const english = document.documentElement.lang.startsWith('en');
    const locale = document.documentElement.lang === 'zh-Hans' ? 'zh-CN' : 'zh';
    return { english, locale };
  }

  function localizedText(enStr, zhHantStr) {
    const { english, locale } = getLocale();
    if (english) return enStr;
    return window.GalaxyLocale ? window.GalaxyLocale.text(zhHantStr, locale) : zhHantStr;
  }

  function setPreview(key, forceLoad = false) {
    activeKey = key && PREVIEWS[key] ? key : 'default';
    const spec = PREVIEWS[activeKey];
    const link = activeKey === 'default' ? null : projectLinks.find(a => a.dataset.projectNav === activeKey);

    previewCard.href = link ? link.getAttribute('href') : '/tianjun-portfolio/#work';
    previewTitle.textContent = link ? link.textContent : localizedText('Explore work', '探索作品');

    if (!mediaHydrated && !forceLoad) return;
    mediaHydrated = true;

    if (spec.vector) {
      previewImg.hidden = true;
      previewGis.hidden = false;
      previewCard.classList.add('is-vector');
    } else {
      previewGis.hidden = true;
      previewImg.hidden = false;
      previewCard.classList.remove('is-vector');
      const nextSrc = asset(spec.img);
      if (previewImg.dataset.src !== nextSrc) {
        previewImg.dataset.src = nextSrc;
        previewImg.classList.add('is-swapping');
        previewImg.src = nextSrc;
        previewImg.style.objectPosition = spec.pos || '50% 0%';
        requestAnimationFrame(() => previewImg.classList.remove('is-swapping'));
      }
    }
  }

  function defaultKeyForPage() {
    const current = projectLinks.find(a => a.getAttribute('aria-current') === 'page');
    return current ? current.dataset.projectNav : 'default';
  }

  function language() {
    const { english, locale } = getLocale();
    labelText.textContent = english ? 'Explore' : '探索';
    viewAllLink.textContent = localizedText('View all projects', '查看全部作品');
    projectLinks.forEach(link => {
      const names = {
        attention: english ? 'Attention research platform' : '社交媒體實驗與注意力分析平台',
        flash: 'Flash Man',
        deyan: english ? 'AI + GIS internship' : 'AI + GIS 實習',
        raizz: english ? 'raizz internship' : 'raizz 實習',
        fretline: english ? 'Fretline' : '弦錄 Fretline'
      };
      const text = names[link.dataset.projectNav];
      link.textContent = english ? text : window.GalaxyLocale.text(text, locale);
      if (new URL(link.href).pathname === location.pathname) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    setPreview(expanded ? activeKey : defaultKeyForPage(), mediaHydrated);
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const canHover = matchMedia('(hover: hover) and (pointer: fine)');
  let animation = null;
  let expanded = menu.open;
  let closeTimer = 0;
  let lastHoverOpenAt = 0;

  language();
  new MutationObserver(language).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  label.setAttribute('aria-expanded', String(expanded));
  panel.inert = !expanded;

  function setOpen(open) {
    clearTimeout(closeTimer);
    if (expanded === open) return;
    expanded = open;
    if (open) {
      setPreview(defaultKeyForPage(), true);
    }
    const current = menu.open ? getComputedStyle(panel) : null;
    const from = current
      ? { opacity: current.opacity, transform: current.transform }
      : { opacity: 0, transform: 'translateY(-10px) scale(0.985)' };
    if (animation) { animation.cancel(); animation = null; }
    label.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    if (open) menu.open = true;
    panel.inert = !open;
    if (reduce.matches) { menu.open = open; return; }
    animation = panel.animate(
      [from, open ? { opacity: 1, transform: 'translateY(0) scale(1)' } : { opacity: 0, transform: 'translateY(-8px) scale(0.985)' }],
      { duration: open ? 260 : 160, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }
    );
    const running = animation;
    running.onfinish = () => {
      if (animation !== running) return;
      menu.open = expanded;
      running.cancel();
      animation = null;
    };
  }

  // Click toggles cleanly (with guard so hovering-then-immediately-clicking doesn't snap shut)
  label.addEventListener('click', event => {
    event.preventDefault();
    if (expanded && performance.now() - lastHoverOpenAt < 280) return;
    setOpen(!expanded);
  });

  // Desktop hover-to-open with smooth 160ms anti-flicker grace across the 10px seam
  menu.addEventListener('pointerenter', event => {
    if (!canHover.matches || event.pointerType !== 'mouse') return;
    clearTimeout(closeTimer);
    if (!expanded) {
      lastHoverOpenAt = performance.now();
      setOpen(true);
    }
  });
  menu.addEventListener('pointerleave', event => {
    if (!canHover.matches || event.pointerType !== 'mouse') return;
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => setOpen(false), 160);
  });

  // Swap left visual preview card on hover / keyboard focus
  projectLinks.forEach(link => {
    const activate = () => setPreview(link.dataset.projectNav, true);
    link.addEventListener('pointerenter', activate);
    link.addEventListener('focus', activate);
    link.addEventListener('click', () => setOpen(false));
  });
  viewAllLink.addEventListener('pointerenter', () => setPreview('default', true));
  viewAllLink.addEventListener('focus', () => setPreview('default', true));
  viewAllLink.addEventListener('click', () => setOpen(false));
  previewCard.addEventListener('click', () => setOpen(false));

  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setOpen(false);
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setOpen(false);
      label.focus();
    }
  });
  reduce.addEventListener('change', () => {
    if (animation) { animation.cancel(); animation = null; }
    menu.open = expanded;
  });
})();

// Shared continuous spring for language and time-range controls.
document.querySelectorAll('.language-switch, .range-switch').forEach(group => {
  const buttons = [...group.querySelectorAll('button[data-language], button[data-range]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let x = 0, velocity = 0, target = 0, width = 44, frame = 0, last = 0;
  let pressure = 0, pressureVelocity = 0, pressed = false, initialized = false;
  let gesture = null, suppressClick = false;
  const draw = () => {
    const stretch = reduce.matches ? 0 : Math.min(Math.abs(velocity) / 1600, .16);
    group.style.setProperty('--lens-x', `${x.toFixed(3)}px`);
    group.style.setProperty('--lens-width', `${width}px`);
    group.style.setProperty('--lens-sx', (1 + stretch + pressure * .065).toFixed(4));
    group.style.setProperty('--lens-sy', (1 - stretch * .35 + pressure * .045).toFixed(4));
    group.style.setProperty('--lens-clarity', (0.62 - pressure * .2).toFixed(3));
  };
  const settle = () => {
    cancelAnimationFrame(frame); frame = 0; last = 0;
    x = target; velocity = 0; pressure = 0; pressureVelocity = 0; draw();
  };
  const tick = time => {
    const dt = Math.min((time - (last || time - 16.67)) / 1000, .032);
    last = time;
    // Substeps keep the spring stable on slower displays and after a busy frame.
    for (let i = 0; i < 4; i++) {
      const step = dt / 4;
      velocity += ((target - x) * 230 - velocity * 29) * step;
      x += velocity * step;
      pressureVelocity += (((pressed ? 1 : 0) - pressure) * 420 - pressureVelocity * 32) * step;
      pressure += pressureVelocity * step;
    }
    draw();
    if (Math.abs(target - x) > .015 || Math.abs(velocity) > .03 ||
        Math.abs((pressed ? 1 : 0) - pressure) > .002 || Math.abs(pressureVelocity) > .01) {
      frame = requestAnimationFrame(tick);
    } else { frame = 0; last = 0; x = target; velocity = 0; draw(); }
  };
  const start = () => {
    if (reduce.matches) { settle(); return; }
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const selected = () => buttons.find(button => button.getAttribute('aria-pressed') === 'true') || buttons[0];
  const aim = button => { target = button.offsetLeft; width = button.offsetWidth; start(); };
  const measure = () => {
    const button = selected(); target = button.offsetLeft; width = button.offsetWidth;
    settle(); initialized = true; group.classList.add('has-lens');
  };
  group.classList.add('glass-language');
  new MutationObserver(() => { if (initialized && !gesture) aim(selected()); }).observe(group,
    {subtree:true, attributes:true, attributeFilter:['aria-pressed']});
  const resize = new ResizeObserver(measure); resize.observe(group);
  measure();
  const nearest = clientX => buttons.reduce((best, button) => {
    const box = button.getBoundingClientRect();
    const distance = Math.abs(clientX - box.left - box.width / 2);
    return distance < best.distance ? {button, distance} : best;
  }, {button:buttons[0], distance:Infinity}).button;
  group.addEventListener('pointerdown', event => {
    const button = event.target.closest('button[data-language], button[data-range]');
    if (!button || !event.isPrimary || event.button !== 0) return;
    gesture = {id:event.pointerId, startX:event.clientX, moved:false};
    group.setPointerCapture(event.pointerId); pressed = true; aim(button);
  });
  group.addEventListener('pointermove', event => {
    const box = group.getBoundingClientRect();
    group.style.setProperty('--light-x', `${event.clientX - box.left}px`);
    if (!gesture || gesture.id !== event.pointerId) return;
    if (Math.abs(event.clientX - gesture.startX) > 5) gesture.moved = true;
    if (gesture.moved) { target = Math.max(buttons[0].offsetLeft, Math.min(buttons.at(-1).offsetLeft, event.clientX - box.left - width / 2)); start(); }
  }, {passive:true});
  const release = event => {
    if (!gesture || (event.pointerId !== undefined && gesture.id !== event.pointerId)) return;
    const previous = gesture; gesture = null; pressed = false;
    if (group.hasPointerCapture(previous.id)) group.releasePointerCapture(previous.id);
    if (event.type === 'pointerup') {
      const button = nearest(event.clientX);
      // Pointer capture retargets the native click; dispatch exactly one selection change.
      button.focus({preventScroll:true}); button.click(); suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
    }
    aim(selected());
  };
  group.addEventListener('click', event => {
    if (suppressClick && event.detail > 0) { event.preventDefault(); event.stopImmediatePropagation(); }
  }, true);
  for (const name of ['pointerup','pointercancel','lostpointercapture']) group.addEventListener(name, release);
  group.addEventListener('pointerleave', () => group.style.removeProperty('--light-x'));
  window.addEventListener('blur', () => { if (gesture) release({type:'cancel'}); });
  reduce.addEventListener('change', settle);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (gesture) release({type:'cancel'}); settle(); } });
});
