(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- Datos básicos ----------
  $('#year').textContent = new Date().getFullYear();
  try {
    const hour = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23' }).format(new Date()));
    const open = hour >= 10 || hour < 2;
    $$('[data-open-status]').forEach((el) => { el.textContent = open ? 'Abierto ahora' : 'Cerrado · abre 10 am'; });
    $$('[data-open-dot]').forEach((el) => el.classList.toggle('is-closed', !open));
  } catch (_) { /* texto por defecto */ }

  // ---------- Utilidades de texto ----------
  const splitChars = (el) => {
    const text = el.textContent;
    el.textContent = '';
    text.split(' ').forEach((word, i) => {
      if (i > 0) el.appendChild(document.createTextNode(' '));
      const wd = document.createElement('span');
      wd.className = 'wd';
      [...word].forEach((c) => {
        const w = document.createElement('span');
        w.className = 'chw';
        const s = document.createElement('span');
        s.className = 'ch';
        s.textContent = c;
        w.appendChild(s);
        wd.appendChild(w);
      });
      el.appendChild(wd);
    });
    return $$('.ch', el);
  };
  const splitWords = (el) => {
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            w.textContent = part;
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          wrap(n);
        }
      });
    };
    wrap(el);
    return $$('.w', el);
  };

  // ---------- Menú overlay ----------
  const menuBtn = $('#menuBtn');
  const overlay = $('#overlay');
  const overlayBg = $('.overlay__bg');
  const overlayLinks = $$('.overlay__nav a span, .overlay__nav a small');
  let menuOpen = false;
  let lenis = null;

  const circleAt = (r) => {
    const b = menuBtn.getBoundingClientRect();
    return `circle(${r}px at ${b.left + b.width / 2}px ${b.top + b.height / 2}px)`;
  };
  const setMenu = (open) => {
    menuOpen = open;
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    overlay.setAttribute('aria-hidden', String(!open));
    $('.nav__menu-label').textContent = open ? 'Cerrar' : 'Menú';
    if (lenis) open ? lenis.stop() : lenis.start();

    if (!hasGsap || reduce) {
      overlay.style.visibility = open ? 'visible' : 'hidden';
      overlayBg.style.clipPath = 'none';
      return;
    }
    const maxR = Math.hypot(window.innerWidth, window.innerHeight);
    gsap.killTweensOf([overlayBg, overlayLinks]);
    if (open) {
      gsap.set(overlay, { visibility: 'visible' });
      gsap.fromTo(overlayBg, { clipPath: circleAt(0) }, { clipPath: circleAt(maxR), duration: 0.9, ease: 'expo.inOut' });
      gsap.fromTo(overlayLinks, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.04, delay: 0.35 });
      gsap.fromTo('.overlay__info > *', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, delay: 0.55 });
    } else {
      gsap.to(overlayLinks, { yPercent: -110, duration: 0.4, ease: 'power2.in', stagger: 0.02 });
      gsap.to(overlayBg, { clipPath: circleAt(0), duration: 0.7, ease: 'expo.inOut', delay: 0.2, onComplete: () => gsap.set(overlay, { visibility: 'hidden' }) });
    }
  };
  menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) setMenu(false); });

  // Enlaces internos
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = $(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const go = () => (lenis ? lenis.scrollTo(target, { duration: 1.6 }) : target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
      if (menuOpen) { setMenu(false); setTimeout(go, 450); } else { go(); }
    });
  });

  // ---------- Reseña destacada (carrusel) ----------
  const slides = $$('.feature__slide');
  const idxEl = $('#featureIdx');
  const bar = $('#featureBar');
  const pad2 = (n) => String(n).padStart(2, '0');
  $('#featureTotal').textContent = pad2(slides.length);
  let cur = 0;
  let timer = null;
  const DUR = 6;
  const animOK = hasGsap && !reduce;
  const show = (next) => {
    next = (next + slides.length) % slides.length;
    if (next === cur) return;
    const from = slides[cur];
    const to = slides[next];
    if (animOK) {
      gsap.to(from, { opacity: 0, y: -24, duration: 0.45, ease: 'power2.in', onComplete: () => { from.classList.remove('is-active'); gsap.set(from, { clearProps: 'all' }); } });
      to.classList.add('is-active');
      gsap.fromTo(to, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', delay: 0.35 });
    } else {
      from.classList.remove('is-active');
      to.classList.add('is-active');
    }
    cur = next;
    idxEl.textContent = pad2(cur + 1);
    restart();
  };
  const restart = () => {
    clearTimeout(timer);
    if (animOK) gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: DUR, ease: 'none', overwrite: true });
    timer = setTimeout(() => show(cur + 1), DUR * 1000);
  };
  $('#featurePrev').addEventListener('click', () => show(cur - 1));
  $('#featureNext').addEventListener('click', () => show(cur + 1));
  restart();

  // ---------- Sin GSAP o con movimiento reducido: versión estática ----------
  if (!hasGsap || reduce) {
    root.classList.add('no-loader');
    const nav = $('#nav');
    const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // ---------- Scroll suave (Lenis) ----------
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  // ---------- Partir textos ----------
  const heroChars = splitChars($('.hero__title .split'));
  const footChars = splitChars($('.footer__giant .split'));
  const words = splitWords($('[data-words]'));

  // ---------- Preloader + entrada ----------
  gsap.set(heroChars, { yPercent: 110 });
  gsap.set('.hero__media img', { scale: 1.35 });
  gsap.set(['.hero__meta', '.hero__foot', '.nav'], { opacity: 0 });

  const counter = { v: 0 };
  const num = $('#loaderNum');
  const lbar = $('#loaderBar');
  const setCount = () => { num.textContent = Math.round(counter.v); lbar.style.transform = `scaleX(${counter.v / 100})`; };
  const heroImg = $('.hero__media img');
  const imgReady = new Promise((res) => (heroImg.complete ? res() : heroImg.addEventListener('load', res, { once: true })));
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  const minTime = new Promise((res) => setTimeout(res, 1500));
  const maxTime = new Promise((res) => setTimeout(res, 3500));

  // Entrada del loader: logo, nombre letra por letra y subtítulo
  const loaderChars = splitChars($('.loader__word .split'));
  gsap.timeline()
    .from('.loader__logo', { scale: 0.4, opacity: 0, duration: 0.8, ease: 'back.out(1.7)' })
    .from(loaderChars, { yPercent: 115, duration: 0.9, ease: 'expo.out', stagger: 0.045 }, 0.1)
    .from('.loader__sub, .loader__bar, .loader__tag, .loader__count', { opacity: 0, y: 14, duration: 0.6, ease: 'power2.out', stagger: 0.06 }, 0.45);
  gsap.to(counter, { v: 86, duration: 1.4, ease: 'power2.out', onUpdate: setCount });

  Promise.race([Promise.all([imgReady, fontsReady, minTime]), maxTime]).then(() => {
    const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' } });
    tl.to(counter, { v: 100, duration: 0.4, ease: 'power1.out', onUpdate: setCount })
      .to(loaderChars, { yPercent: -115, duration: 0.6, ease: 'power3.in', stagger: 0.03 })
      .to('.loader__logo, .loader__sub, .loader__bar, .loader__count, .loader__tag', { opacity: 0, y: -20, duration: 0.5, ease: 'power3.in' }, '<')
      .to('#loader', { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1 }, '-=0.15')
      .to('.hero__media img', { scale: 1.08, duration: 1.8, ease: 'expo.out' }, '-=0.8')
      .to(heroChars, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.05 }, '-=1.6')
      .to(['.hero__meta', '.hero__foot', '.nav'], { opacity: 1, duration: 0.8, ease: 'power2.out' }, '-=0.9')
      .add(() => {
        $('#loader').remove();
        if (lenis) lenis.start();
        ScrollTrigger.refresh();
      });
  });

  // ---------- Nav: se oculta al bajar, aparece al subir ----------
  const nav = $('#nav');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 40);
      nav.classList.toggle('is-hidden', !menuOpen && self.direction === 1 && y > window.innerHeight * 0.6);
    },
  });

  // ---------- Hero: parallax al hacer scroll ----------
  gsap.to('.hero__media', { yPercent: 22, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__title', { yPercent: -35, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.fromTo('.hero__foot, .hero__meta', { opacity: 1, y: 0 }, { opacity: 0, y: -40, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: 'top top', end: '40% top', scrub: true } });

  // ---------- Manifiesto: palabras que se encienden ----------
  gsap.fromTo(words, { opacity: 0.12 }, {
    opacity: 1, ease: 'none', stagger: 0.1,
    scrollTrigger: { trigger: '.manifesto__text', start: 'top 80%', end: 'bottom 45%', scrub: true },
  });

  const mm = gsap.matchMedia();

  // ---------- Zoom: la ventana crece hasta pantalla completa ----------
  mm.add({ desktop: '(min-width: 901px)', mobile: '(max-width: 900px)' }, (ctx) => {
    const from = ctx.conditions.desktop ? 'inset(18% 37% 18% 37% round 18px)' : 'inset(24% 9% 24% 9% round 16px)';
    const tl = gsap.timeline({
      scrollTrigger: { trigger: '.zoom', start: 'top top', end: '+=160%', pin: true, scrub: 1 },
    });
    tl.fromTo('.zoom__frame', { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', duration: 1 }, 0)
      .fromTo('.zoom__frame img', { scale: 1.3 }, { scale: 1, ease: 'none', duration: 1 }, 0)
      .to('.zoom__w--l', { xPercent: ctx.conditions.desktop ? -140 : -120, opacity: 0, ease: 'power1.in', duration: 0.7 }, 0)
      .to('.zoom__w--r', { xPercent: ctx.conditions.desktop ? 140 : 120, opacity: 0, ease: 'power1.in', duration: 0.7 }, 0)
      .fromTo('.zoom__w--c', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, ease: 'power2.out', duration: 0.5 }, 0.55)
      .fromTo('.zoom__caption', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 }, 0.75);
  });

  // ---------- Carta: scroll horizontal con imágenes gigantes ----------
  mm.add('(min-width: 901px)', () => {
    const track = $('#cartaTrack');
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const horiz = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.carta', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true },
    });
    $$('.dish').forEach((dish) => {
      gsap.fromTo($('.dish__img img', dish), { xPercent: -7 }, {
        xPercent: 7, ease: 'none',
        scrollTrigger: { trigger: dish, containerAnimation: horiz, start: 'left right', end: 'right left', scrub: true },
      });
      gsap.fromTo($('.dish__img', dish), { clipPath: 'inset(0% 0% 0% 100%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out',
        scrollTrigger: { trigger: dish, containerAnimation: horiz, start: 'left 95%', end: 'left 55%', scrub: true },
      });
    });
  });
  mm.add('(max-width: 900px)', () => {
    // En celular la carta es un carrusel deslizable: el título y el cierre quedan fuera del carrusel
    const track = $('#cartaTrack');
    const pin = $('.carta__pin');
    const intro = $('.carta__intro');
    const end = $('.carta__end');
    pin.insertBefore(intro, track);
    pin.appendChild(end);

    gsap.fromTo('.dish__img', { clipPath: 'inset(100% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.out', stagger: 0.08,
      scrollTrigger: { trigger: track, start: 'top 85%' },
    });

    return () => { track.prepend(intro); track.append(end); };
  });

  // ---------- Jueves de tacos ----------
  gsap.fromTo('.jueves__marquee:not(.jueves__marquee--rev) span', { xPercent: 0 }, { xPercent: -35, ease: 'none', scrollTrigger: { trigger: '.jueves', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.jueves__marquee--rev span', { xPercent: -35 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.jueves', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.jueves__img', { rotate: -14, scale: 0.75 }, { rotate: 8, scale: 1, ease: 'none', scrollTrigger: { trigger: '.jueves__body', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Contadores
  $$('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || '0', 10);
    const o = { v: 0 };
    el.textContent = (0).toFixed(dec);
    gsap.to(o, {
      v: end, duration: 1.6, ease: 'power3.out',
      onUpdate: () => { el.textContent = o.v.toFixed(dec); },
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });

  // ---------- Títulos grandes ----------
  $$('[data-reveal]').forEach((el) => {
    gsap.from(el, { yPercent: 40, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  // ---------- Eventos ----------
  gsap.set('.ev', { opacity: 0, y: 50 });
  ScrollTrigger.batch('.ev', {
    start: 'top 92%',
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.1, overwrite: true }),
  });

  if (finePointer) {
    const follow = $('#evFollow');
    const fImg = $('img', follow);
    const fx = gsap.quickTo(follow, 'x', { duration: 0.6, ease: 'power3' });
    const fy = gsap.quickTo(follow, 'y', { duration: 0.6, ease: 'power3' });
    gsap.set(follow, { xPercent: -50, yPercent: -50 });
    window.addEventListener('mousemove', (e) => { fx(e.clientX); fy(e.clientY); });
    $$('.ev').forEach((row) => {
      row.addEventListener('mouseenter', () => {
        fImg.src = row.dataset.img;
        gsap.to(follow, { opacity: 1, scale: 1, rotate: gsap.utils.random(-6, 6), duration: 0.5, ease: 'expo.out' });
      });
      row.addEventListener('mouseleave', () => gsap.to(follow, { opacity: 0, scale: 0.6, duration: 0.4, ease: 'power2.out' }));
    });

    // Cursor
    const cursor = $('#cursor');
    const cx = gsap.quickTo(cursor, 'x', { duration: 0.25, ease: 'power3' });
    const cy = gsap.quickTo(cursor, 'y', { duration: 0.25, ease: 'power3' });
    window.addEventListener('mousemove', (e) => { cx(e.clientX); cy(e.clientY); cursor.style.opacity = 1; }, { passive: true });
    document.addEventListener('mouseleave', () => { cursor.style.opacity = 0; });
    $$('a, button, .dish, .gcol img').forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-big'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-big'));
    });
  }

  // ---------- Galería: columnas a distinta velocidad ----------
  gsap.fromTo('.gallery__title span:first-child', { xPercent: -18 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: '.gallery__title', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.gallery__title span:last-child', { xPercent: 18 }, { xPercent: -6, ease: 'none', scrollTrigger: { trigger: '.gallery__title', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.gcol').forEach((col) => {
    gsap.to(col, { yPercent: parseFloat(col.dataset.speed) || 0, ease: 'none', scrollTrigger: { trigger: '.gallery__cols', start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('.gcol img').forEach((img) => {
    gsap.fromTo(img, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.15 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: img, start: 'top 92%' } });
  });

  // ---------- Opiniones: barras de calificación ----------
  gsap.fromTo('.bars b', { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.bars', start: 'top 88%' } });
  gsap.from('.feature', { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.feature', start: 'top 88%' } });

  // ---------- Opiniones: carrusel infinito ----------
  const rTrack = $('#reviewsTrack');
  [...rTrack.children].forEach((q) => { const c = q.cloneNode(true); c.setAttribute('aria-hidden', 'true'); rTrack.appendChild(c); });
  const loop = gsap.to(rTrack, { xPercent: -50, duration: 55, ease: 'none', repeat: -1 });
  rTrack.addEventListener('mouseenter', () => gsap.to(loop, { timeScale: 0.2, duration: 0.6 }));
  rTrack.addEventListener('mouseleave', () => gsap.to(loop, { timeScale: 1, duration: 0.6 }));

  // ---------- Visítanos ----------
  gsap.fromTo('.visit__img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.visit', start: 'top bottom', end: 'bottom top', scrub: true } });

  // ---------- Footer: nombre gigante ----------
  gsap.set(footChars, { yPercent: 105 });
  gsap.to(footChars, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: '.footer__giant', start: 'top 92%' } });

  // ---------- Recalcular al cargar todo ----------
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
