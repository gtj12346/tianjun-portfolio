(() => {
  const L = window.GalaxyLocale;
  const copy = {
    en: {
      title: 'Galaxy — Contact',
      description: 'Get in touch with Tianjun Gao via email, Instagram, or LinkedIn.',
      skip: 'Skip to contact',
      brand: 'Galaxy<span class="logo-dot"></span>',
      blog: 'Journal',
      usage: 'AI Token Usage',
      eyebrow: 'CONTACT',
      headline: 'Good things start<br>with a conversation<span>.</span>',
      deck: 'Sydney & Shenzhen — always happy to talk about AI products, agent workflows, collaborations, or grab a drink.',
      copy: 'Copy email',
      copied: 'Email copied.',
      copyFallback: 'Select the email address above to copy it, or click it to open your email app.',
      pigeonCaption: 'YES, I ACTUALLY REPLY ↗',
      socials: 'FIND ME ON SOCIALS',
      backHome: '← Back home',
      name: 'Tianjun Gao',
      navLabel: 'Main navigation',
      homeLabel: 'Galaxy home'
    },
    zh: {
      title: 'Galaxy — 聯絡',
      description: '透過電郵、Instagram 或 LinkedIn 與高天駿聯繫。',
      skip: '跳至聯絡方式',
      brand: 'Galaxy<span class="logo-dot"></span>',
      blog: '隨筆',
      usage: 'AI Token 用量',
      eyebrow: '聯絡方式',
      headline: '好的開始，<br>來自一次<span>對話。</span>',
      deck: '悉尼與深圳之間 — 歡迎聊 AI 產品、Agent 工作流、合作機會，或者一起來一杯。',
      copy: '複製電郵',
      copied: '電郵地址已複製。',
      copyFallback: '可選取上方電郵地址複製，或點擊開啟郵件應用程式。',
      pigeonCaption: '放心，真的會回郵件 ↗',
      socials: '在這些地方找到我',
      backHome: '← 回到首頁',
      name: '高天駿',
      navLabel: '主要導覽',
      homeLabel: 'Galaxy 首頁'
    }
  };

  let lang = L.initial();
  const t = key => L.text(copy[lang === 'en' ? 'en' : 'zh'][key], lang);

  function applyLanguage(next, persist = true) {
    lang = L.normalize(next);
    document.documentElement.lang = L.htmlLang(lang);
    document.title = t('title');
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.content = t('description');
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.innerHTML = t(el.dataset.i18n);
    });
    document.querySelectorAll('.brand-wordmark').forEach(el => (el.lang = 'en'));
    document.querySelector('header .wordmark')?.setAttribute('aria-label', t('homeLabel'));
    document.querySelector('header nav')?.setAttribute('aria-label', t('navLabel'));
    document.querySelectorAll('[data-language]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.language === lang));
    });
    const status = document.querySelector('#copy-status');
    if (status) status.textContent = '';
    if (persist) {
      try { localStorage.setItem('tianjun-language', lang); } catch {}
    }
  }

  document.querySelectorAll('[data-language]').forEach(btn => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.language));
  });

  const pigeon = document.querySelector('#contact-pigeon');
  let pigeonTimer = 0;
  async function handleCopyEmail() {
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText('gaotianjun319@gmail.com');
      if (status) status.textContent = t('copied');
      if (pigeon) {
        pigeon.classList.remove('is-delivered');
        void pigeon.offsetWidth;
        pigeon.classList.add('is-delivered');
        clearTimeout(pigeonTimer);
        pigeonTimer = setTimeout(() => pigeon.classList.remove('is-delivered'), 2600);
      }
    } catch {
      if (status) status.textContent = t('copyFallback');
    }
  }

  document.querySelector('#copy-email')?.addEventListener('click', handleCopyEmail);
  pigeon?.addEventListener('click', handleCopyEmail);

  applyLanguage(lang, false);
})();
