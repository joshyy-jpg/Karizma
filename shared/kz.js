/* Karizma shared behaviour: hours, hero film, scroll progress, reveals, menu tabs. */
{
  const KZ = window.KZ;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  KZ.reduce = reduce;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  KZ.esc = esc;
  const fmtH = h => { const hh = h % 24; const ap = hh >= 12 ? 'PM' : 'AM'; const x = hh % 12 || 12; return x + ' ' + ap; };
  KZ.fmtH = fmtH;
  KZ.money = p => p ? '$' + p : 'Inquire';

  /* New York time, and whether Karizma is open right now. */
  KZ.now = () => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const g = t => parts.find(p => p.type === t)?.value;
    const dayIdx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
    const hour = (+g('hour') % 24) + (+g('minute')) / 60;
    return { dayIdx, hour };
  };
  KZ.status = () => {
    const { dayIdx, hour } = KZ.now();
    const today = KZ.hours[dayIdx];
    const prev = KZ.hours[(dayIdx + 6) % 7];
    let open = false, closes = null, label;
    if (hour < prev.close) { open = true; closes = prev.close; }
    else if (hour >= today.open) { open = true; closes = today.close; }
    if (open) label = 'Open now until ' + fmtH(closes);
    else label = 'Opens today at ' + fmtH(today.open);
    return { open, label, today, todayRange: fmtH(today.open) + ' – ' + fmtH(today.close), dayIdx };
  };
  const paintHours = () => {
    const s = KZ.status();
    document.querySelectorAll('[data-kz=status]').forEach(el => { el.textContent = s.label; el.classList.toggle('is-open', s.open); });
    document.querySelectorAll('[data-kz=today]').forEach(el => { el.textContent = s.todayRange; });
    document.querySelectorAll('[data-kz=dayname]').forEach(el => { el.textContent = s.today.d; });
    document.querySelectorAll('[data-kz=hours]').forEach(el => {
      el.innerHTML = KZ.hours.map((h, i) => `<li class="${i === s.dayIdx ? 'is-today' : ''}"><span>${h.d}</span><span>${fmtH(h.open)} – ${fmtH(h.close)}</span></li>`).join('');
    });
  };
  paintHours();
  setInterval(paintHours, 60000);

  /* Info fills */
  document.querySelectorAll('[data-info]').forEach(el => { const v = KZ.info[el.dataset.info]; if (v) el.textContent = v; });
  document.querySelectorAll('[data-kz=sample]').forEach(el => { el.textContent = KZ.sampleNote; });

  /* Hero film: plays a <video> when data-video is set, otherwise a slow cut sequence of stills. */
  document.querySelectorAll('[data-film]').forEach(film => {
    const src = film.dataset.video;
    if (src && !reduce) {
      const v = document.createElement('video');
      Object.assign(v, { src, muted: true, loop: true, autoplay: true, playsInline: true });
      v.className = 'film-video';
      film.prepend(v);
      return;
    }
    const frames = [...film.querySelectorAll('.frame')];
    if (frames.length < 2) { frames[0]?.classList.add('on'); return; }
    let i = 0;
    frames[0].classList.add('on');
    if (reduce) return;
    const step = +film.dataset.step || 5200;
    const timer = setInterval(() => {
      frames[i].classList.remove('on');
      frames[i].classList.add('off');
      const last = i;
      setTimeout(() => frames[last].classList.remove('off'), 1800);
      i = (i + 1) % frames.length;
      frames[i].classList.add('on');
      const dots = film.parentElement.querySelectorAll('[data-film-dot]');
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
    }, step);
    film.dataset.timer = timer;
  });

  /* Scroll progress: each [data-progress] gets --p from 0 to 1 while it travels through the viewport.
     data-progress="pin" measures across a tall sticky section instead. */
  const tracked = [...document.querySelectorAll('[data-progress]')];
  const measure = () => {
    const vh = innerHeight;
    for (const el of tracked) {
      const r = el.getBoundingClientRect();
      let p;
      if (el.dataset.progress === 'pin') p = -r.top / Math.max(1, r.height - vh);
      else p = (vh - r.top) / (vh + r.height);
      p = Math.min(1, Math.max(0, p));
      el.style.setProperty('--p', p.toFixed(4));
      el.dispatchEvent(new CustomEvent('kz:progress', { detail: p }));
    }
    document.documentElement.style.setProperty('--scroll', Math.min(1, scrollY / Math.max(1, document.body.scrollHeight - vh)).toFixed(4));
    document.documentElement.classList.toggle('is-scrolled', scrollY > 40);
  };
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { measure(); ticking = false; }); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  measure();

  /* Reveals: imagery eases in once; text is never hidden. */
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]').forEach(el => reduce ? el.classList.add('in') : io.observe(el));

  /* Menu tabs: any [data-menu] container renders KZ.menu with its own template hooks. */
  KZ.renderMenu = (root, opts = {}) => {
    const tabs = root.querySelector('[data-menu-tabs]');
    const panel = root.querySelector('[data-menu-panel]');
    const img = root.querySelector('[data-menu-img]');
    const show = id => {
      const c = KZ.menu.find(m => m.id === id) || KZ.menu[0];
      tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.id === c.id));
      panel.innerHTML = `<p class="menu-note">${esc(c.note)}</p><ul class="menu-list">${c.items.map(it => `<li><div class="mi-top"><span class="mi-n">${esc(it.n)}</span><span class="mi-dots" aria-hidden="true"></span><span class="mi-p">${esc(KZ.money(it.p))}</span></div><p class="mi-d">${esc(it.d)}</p></li>`).join('')}</ul>`;
      if (img) { img.classList.remove('swap'); void img.offsetWidth; img.src = c.img; img.alt = c.name; img.classList.add('swap'); }
    };
    tabs.innerHTML = KZ.menu.map(m => `<button type="button" role="tab" data-id="${m.id}" aria-selected="false">${esc(m.name)}</button>`).join('');
    tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.id); });
    tabs.addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      const bs = [...tabs.querySelectorAll('button')]; const i = bs.indexOf(document.activeElement);
      const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); n.click();
    });
    show(opts.start || 'hookah');
  };

  /* Wire every reserve/event trigger. */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-reserve]');
    if (!t) return;
    e.preventDefault();
    KZ.openReserve?.({ mode: t.dataset.reserve || 'table', pkg: t.dataset.pkg });
  });
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
}
