// CIP — interazioni: menu a tutto schermo, carousel, torna su, fade d'ingresso
(() => {
  const menu = document.getElementById('menu');
  const apri = document.querySelector('.header__menu');
  const chiudi = menu?.querySelector('.menu__chiudi');
  const set = (aperto) => {
    menu.classList.toggle('aperto', aperto);
    document.body.classList.toggle('menu-aperto', aperto);
    apri.setAttribute('aria-expanded', aperto);
    menu.setAttribute('aria-hidden', !aperto);
    if (aperto) chiudi.focus(); else apri.focus();
  };
  apri?.addEventListener('click', () => set(true));
  chiudi?.addEventListener('click', () => set(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('aperto')) set(false); });

  // Carousel: frecce scorrono di una card
  document.querySelectorAll('.carosello').forEach((c) => {
    const t = c.querySelector('.carosello__traccia');
    const passo = () => (t.querySelector('.card')?.offsetWidth || 300) + 40;
    c.querySelector('.carosello__freccia--prev')?.addEventListener('click', () => {
      t.scrollBy({ left: t.scrollLeft <= 5 ? t.scrollWidth : -passo(), behavior: 'smooth' });
    });
    c.querySelector('.carosello__freccia--next')?.addEventListener('click', () => {
      const fine = t.scrollLeft + t.clientWidth >= t.scrollWidth - 5;
      t.scrollBy({ left: fine ? -t.scrollWidth : passo(), behavior: 'smooth' });
    });
  });

  // Torna su
  const su = document.querySelector('.su');
  if (su) addEventListener('scroll', () => su.classList.toggle('visibile', scrollY > 500), { passive: true });

  // Hero: zoom legato allo scroll (Motion FX Elementor: 1.2 → 1)
  const hero = document.querySelector('.hero');
  const hc = hero?.querySelector('.hero__contenuto');
  if (hc && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const zoom = () => {
      const k = Math.max(0, 1 - scrollY / hero.offsetHeight);
      hc.style.transform = `scale(${(1 + 0.2 * k * k).toFixed(4)})`;
    };
    zoom(); addEventListener('scroll', zoom, { passive: true });
  }

  // Avviso versione inglese: solo su pagine italiane, browser non in italiano, non già chiuso
  const en = document.querySelector('link[rel=alternate][hreflang=en]');
  const lingue = navigator.languages?.length ? navigator.languages : [navigator.language || 'it'];
  let chiuso = false;
  try { chiuso = localStorage.getItem('cip-lingua') === 'chiuso'; } catch (e) {}
  if (document.documentElement.lang === 'it' && en && !chiuso && !lingue.some((l) => /^it\b/i.test(l))) {
    const av = document.createElement('div');
    av.className = 'avviso-lingua'; av.lang = 'en';
    av.innerHTML = `<a href="${new URL(en.href).pathname}" hreflang="en">English version →</a><button type="button" aria-label="Close">&times;</button>`;
    av.querySelector('button').onclick = () => { try { localStorage.setItem('cip-lingua', 'chiuso'); } catch (e) {} av.remove(); };
    av.querySelector('a').onclick = () => { try { localStorage.setItem('cip-lingua', 'chiuso'); } catch (e) {} };
    document.body.appendChild(av);
    setTimeout(() => av.classList.add('aperto'), 1200);
  }

  // Fade d'ingresso
  const io = new IntersectionObserver((voci) => voci.forEach((v) => {
    if (v.isIntersecting) { v.target.classList.add('visto'); io.unobserve(v.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll('.fade').forEach((el) => io.observe(el));
})();

// Video YouTube a clic: prima del clic nessuna richiesta a YouTube (regole privacy)
(() => {
  const EN = document.documentElement.lang === 'en';
  document.querySelectorAll('.yt[data-yt]').forEach((box) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'yt__play';
    b.setAttribute('aria-label', (EN ? 'Play video: ' : 'Guarda il video: ') + (box.dataset.titolo || 'YouTube'));
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z"/></svg>';
    const p = document.createElement('p');
    p.className = 'yt__nota';
    p.textContent = EN ? 'Clicking loads the video from YouTube.' : 'Cliccando, il video viene caricato da YouTube.';
    box.append(b, p);
    box.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + box.dataset.yt + '?autoplay=1';
      f.title = box.dataset.titolo || 'Video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      box.replaceChildren(f);
    }, { once: true });
  });
})();
