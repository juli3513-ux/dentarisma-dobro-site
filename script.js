(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const icon = (n) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;

  /* ---------- шапка и меню ---------- */
  const hd = $('.hd');
  const burger = $('.hd-burger');
  const closeMenu = () => { hd.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => {
    const open = !hd.classList.contains('open');
    hd.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });
  $$('#nav a').forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- плеер ---------- */
  const fmt = (s) => { s = isFinite(s) ? s : 0; return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
  $$('.player').forEach((root) => {
    const v = $('video', root), cover = $('.pl-cover', root), play = $('.pl-play', root), time = $('.pl-time', root),
      seek = $('.pl-seek', root), mute = $('.pl-mute', root), full = $('.pl-full', root);
    let dur = 0, idleT;
    const render = () => {
      const t = v.currentTime || 0, p = dur ? t / dur : 0;
      time.textContent = fmt(t) + ' / ' + fmt(dur);
      seek.value = Math.round(p * 1000);
      seek.style.setProperty('--p', (p * 100).toFixed(2) + '%');
    };
    const setDur = () => {
      if (!isFinite(v.duration) || v.duration <= 0) return;
      dur = v.duration;
      render();
      $$('.cv-dur', root).forEach((n) => (n.textContent = fmt(Math.round(dur))));
    };
    v.addEventListener('loadedmetadata', () => {
      if (isFinite(v.duration)) return setDur();
      // у роликов без длительности в заголовке узнаём её, перемотав в конец
      const fix = () => { v.removeEventListener('timeupdate', fix); v.currentTime = 0; setDur(); };
      v.addEventListener('timeupdate', fix);
      v.currentTime = 1e7;
    });
    v.addEventListener('durationchange', setDur);
    v.addEventListener('timeupdate', render);
    const start = () => { root.classList.add('started'); v.play().catch(() => {}); };
    const toggle = () => (v.paused ? start() : v.pause());
    const armIdle = () => {
      root.classList.remove('idle');
      clearTimeout(idleT);
      if (!v.paused) idleT = setTimeout(() => root.classList.add('idle'), 2600);
    };
    cover.addEventListener('click', () => { start(); root.focus({ preventScroll: true }); });
    play.addEventListener('click', toggle);
    v.addEventListener('click', toggle);
    v.addEventListener('play', () => { root.classList.add('started', 'is-playing'); play.innerHTML = icon('pause'); play.setAttribute('aria-label', 'Пауза'); armIdle(); });
    v.addEventListener('pause', () => { root.classList.remove('is-playing', 'idle'); play.innerHTML = icon('play'); play.setAttribute('aria-label', 'Смотреть'); });
    v.addEventListener('ended', () => { root.classList.remove('started'); v.currentTime = 0; });
    seek.addEventListener('input', () => { if (dur) { v.currentTime = (seek.value / 1000) * dur; render(); } });
    mute.addEventListener('click', () => {
      v.muted = !v.muted;
      mute.innerHTML = icon(v.muted ? 'mute' : 'vol');
      mute.setAttribute('aria-label', v.muted ? 'Включить звук' : 'Выключить звук');
    });
    full.addEventListener('click', () => {
      if (document.fullscreenElement) return document.exitFullscreen().catch(() => {});
      if (root.requestFullscreen) root.requestFullscreen().catch(() => v.webkitEnterFullscreen && v.webkitEnterFullscreen());
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    });
    root.addEventListener('pointermove', armIdle);
    root.addEventListener('focusin', armIdle);
    root.addEventListener('keydown', (e) => {
      if (e.target === seek && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
      if ((e.key === ' ' && e.target.tagName !== 'BUTTON') || e.key === 'k' || e.key === 'л') { e.preventDefault(); toggle(); }
      else if (e.key === 'ArrowRight') v.currentTime = Math.min(dur || 0, v.currentTime + 5);
      else if (e.key === 'ArrowLeft') v.currentTime = Math.max(0, v.currentTime - 5);
      else if (e.key === 'f' || e.key === 'а') full.click();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => es.forEach((en) => { if (!en.isIntersecting && !v.paused) v.pause(); }), { threshold: 0.2 }).observe(root);
    }
  });

  /* Текст обращения для чата проекта */
  const message = $('.tg-text');
  const form = $('.form');
  const send = $('.tg-send');
  const val = (id) => $('#' + id).value.trim() || '…';
  const compose = () => {
    const text = [
      'Здравствуйте! Пишу с сайта Дентаризмы Добро.',
      'Хочу рассказать о семье, которой нужна помощь с лечением зубов ребёнка.',
      '',
      'Как ко мне обращаться: ' + val('f-name'),
      'Город: ' + val('f-city'),
      'Возраст ребёнка и ситуация: ' + val('f-story')
    ].join('\n');
    message.textContent = text;
    send.href = 'https://t.me/dntrsma?text=' + encodeURIComponent(text);
  };
  form.addEventListener('input', compose);
  compose();

  /* ---------- бумажный край у видео ---------- */
  const paper = $('.paper');
  if (paper) {
    const rnd = (i, s) => ((Math.sin(i * 12.9898 + s) * 43758.5453) % 1 + 1) % 1;
    const pts = [], n = 56;
    for (let i = 0; i <= n; i++) pts.push(`${((i / n) * 100).toFixed(2)}% ${(1 + rnd(i, 1) * 9).toFixed(1)}px`);
    for (let i = n; i >= 0; i--) pts.push(`${((i / n) * 100).toFixed(2)}% calc(100% - ${(1 + rnd(i, 7) * 9).toFixed(1)}px)`);
    paper.style.clipPath = `polygon(${pts.join(',')})`;
  }

  /* ---------- анимации ---------- */
  $$('.draw path').forEach((p) => { try { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 1); } catch (e) {} });
  const root = document.documentElement;
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.remove('pre'); io.unobserve(en.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('.rv:not([data-hero])').forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight * 0.92) { el.classList.add('pre'); io.observe(el); }
    });
  }
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('go')));

  const pars = reduce ? [] : $$('[data-par]');
  const scalers = reduce ? [] : $$('[data-scale]');
  let ticking = false;
  const update = () => {
    ticking = false;
    hd.classList.toggle('scrolled', scrollY > 8);
    const h = innerHeight;
    pars.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -300 || r.top > h + 300) return;
      el.style.translate = `0 ${(-(r.top + r.height / 2 - h / 2) * parseFloat(el.dataset.par)).toFixed(1)}px`;
    });
    scalers.forEach((el) => {
      const r = el.getBoundingClientRect();
      const c = Math.abs(r.top + r.height / 2 - h / 2);
      el.style.scale = (0.86 + 0.14 * Math.max(0, 1 - c / (h * 0.8))).toFixed(3);
    });
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
})();
