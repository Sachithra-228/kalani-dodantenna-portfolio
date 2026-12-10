// The Studio: portfolio site for Kalani Dodantenna, built by SYNCODE.
// Plain JavaScript, no build step. Each section below runs on its own part of index.html.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img = n => `assets/img/${n}.jpg`;
  const embed = (id, title) =>
    `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${title}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;

  /* ---------- loader ---------- */
  const loader = $('#loader');
  const words = ['Squeezing the paint', 'Washing the brushes', 'Stretching the canvas', 'Hanging the frames'];
  const start = performance.now();
  const length = calm ? 200 : 2100;
  let loaded = false;
  addEventListener('load', () => { loaded = true; });
  setTimeout(() => { loaded = true; }, 5000);
  (function tick(now = performance.now()) {
    const t = Math.min(1, (now - start) / length);
    const pct = Math.round(t * (loaded ? 100 : 92));
    $('#loadPct').textContent = pct;
    $('#loadBar').style.width = pct + '%';
    $('#loadWord').textContent = words[Math.min(words.length - 1, Math.floor(t * words.length))];
    if (t < 1 || !loaded) return requestAnimationFrame(tick);
    loader.classList.add('done');
    document.body.classList.remove('loading');
    setTimeout(startVeil, calm ? 0 : 500);
  })();

  /* ---------- hero: paint the portrait into view ---------- */
  const veil = $('#veil');
  const vctx = veil.getContext('2d');
  const hint = $('#veilHint');
  const cells = new Set();           // which parts have been brushed
  const GRID = 12;
  let last = null, veilDone = false, veilW = 0, veilH = 0;

  function paintVeil() {
    const r = veil.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    veilW = r.width; veilH = r.height;
    veil.width = veilW * dpr; veil.height = veilH * dpr;
    vctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    vctx.globalCompositeOperation = 'source-over';
    vctx.fillStyle = '#efe6d4';
    vctx.fillRect(0, 0, veilW, veilH);
    // canvas weave
    vctx.strokeStyle = 'rgba(120,100,70,.12)';
    vctx.lineWidth = 1;
    for (let x = 0; x < veilW; x += 5) { vctx.beginPath(); vctx.moveTo(x, 0); vctx.lineTo(x, veilH); vctx.stroke(); }
    for (let y = 0; y < veilH; y += 5) { vctx.beginPath(); vctx.moveTo(0, y); vctx.lineTo(veilW, y); vctx.stroke(); }
    // a few colourful dabs on the blank canvas
    [['#c4472b', .14, .16, 26], ['#e9a319', .84, .12, 34], ['#2d4fc4', .12, .84, 30], ['#3e8461', .88, .72, 20], ['#d94f7a', .74, .92, 24]]
      .forEach(([c, x, y, rad]) => { vctx.fillStyle = c; vctx.beginPath(); vctx.arc(x * veilW, y * veilH, rad, 0, 7); vctx.fill(); });
    vctx.globalCompositeOperation = 'destination-out';
    cells.clear();
    $('#veilMeter').style.width = '0%';
  }

  // erase with a bristly brush
  function brush(a, b, size) {
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.max(1, Math.ceil(dist / (size / 4)));
    vctx.fillStyle = '#000';
    for (let i = 0; i <= steps; i++) {
      const x = a.x + (b.x - a.x) * i / steps;
      const y = a.y + (b.y - a.y) * i / steps;
      vctx.beginPath(); vctx.arc(x, y, size * .72, 0, 7); vctx.fill();
      for (let k = 0; k < 6; k++) {
        const ang = Math.random() * 6.28, d = size * (.7 + Math.random() * .5);
        vctx.beginPath(); vctx.arc(x + Math.cos(ang) * d, y + Math.sin(ang) * d, 1 + Math.random() * 4, 0, 7); vctx.fill();
      }
      for (let gx = 0; gx < GRID; gx++) for (let gy = 0; gy < GRID; gy++) {
        if (Math.hypot((gx + .5) * veilW / GRID - x, (gy + .5) * veilH / GRID - y) < size) cells.add(gx * GRID + gy);
      }
    }
    const share = cells.size / (GRID * GRID);
    $('#veilMeter').style.width = Math.min(100, share / .6 * 100) + '%';
    if (share > .6) revealAll();
  }

  function revealAll() {
    veilDone = true;
    veil.classList.add('gone');
    hint.style.opacity = 0;
    $('#veilMeter').style.width = '100%';
    $('#veilBtn').textContent = 'Paint it again';
  }

  function startVeil() {
    paintVeil();
    if (calm) return revealAll();
    // one teaser stroke so visitors see what is underneath
    let t = 0;
    let prev = { x: veilW * .2, y: veilH * .34 };
    (function stroke() {
      t = Math.min(1, t + .03);
      const p = { x: veilW * (.2 + t * .62), y: veilH * (.34 - Math.sin(t * Math.PI) * .09 + t * .04) };
      if (!veilDone) brush(prev, p, 34);
      prev = p;
      if (t < 1) requestAnimationFrame(stroke);
    })();
  }

  const at = (e, el) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  veil.addEventListener('pointermove', e => {
    if (veilDone) return;
    const p = at(e, veil);
    brush(last || p, p, 30);
    last = p;
    hint.style.opacity = 0;
  });
  veil.addEventListener('pointerdown', e => { if (veilDone) return; last = at(e, veil); brush(last, last, 36); hint.style.opacity = 0; });
  ['pointerleave', 'pointerup', 'pointercancel'].forEach(n => veil.addEventListener(n, () => { last = null; }));
  $('#veilBtn').addEventListener('click', () => {
    if (!veilDone) return revealAll();
    veilDone = false;
    veil.classList.remove('gone');
    hint.style.opacity = 1;
    $('#veilBtn').textContent = 'Reveal all';
    paintVeil();
  });

  /* ---------- ribbon loops seamlessly ---------- */
  const ribbon = $('#ribbon');
  ribbon.innerHTML += ribbon.innerHTML;

  /* ---------- menu ---------- */
  const nav = $('#nav'), menuBtn = $('#menuBtn');
  const setMenu = open => { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

  /* ---------- two sides ---------- */
  const sides = {
    actress: ['thaala-still', 'Still from the Thaala trailer', '70% 30%'],
    therapist: ['terrace', 'Kalani at a table on a terrace with an open book', '50% 25%']
  };
  $$('[data-side]').forEach(btn => btn.addEventListener('click', () => {
    const key = btn.dataset.side;
    $$('[data-side]').forEach(b => b.setAttribute('aria-selected', b === btn));
    $$('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== key; });
    const pic = $('#sideImg');
    const [name, alt, pos] = sides[key];
    pic.src = img(name); pic.alt = alt; pic.style.objectPosition = pos;
    pic.classList.remove('swap'); void pic.offsetWidth; pic.classList.add('swap');
  }));

  /* ---------- exhibition ---------- */
  const works = [
    { title: 'Thaala', kind: 'Feature film · 2019 · Lead role', pic: 'thaala-still', video: 'J6Xkd9vw7Iw', wood: '#b8863e',
      text: 'A musical drama directed by Paalitha Perera about a young teacher who wakes up a remote village school. Kalani plays Arundathi, alongside Hemal Ranasinghe, Jayalath Manoratne and Kaushalya Fernando.' },
    { title: 'Sahodaraya', kind: 'Teledrama · ITN · 2017', pic: 'sahodaraya-smile', video: 'vLB2yf3Jlyk', wood: '#8a4b2c',
      text: 'Her performance here won her Best Actress at the State Television Awards and at the SIGNIS Awards, and the Sumathi award for Best Upcoming Actress.' },
    { title: 'Amuthu Dosthara', kind: 'Mini series · Rupavahini · 2024', pic: 'dosthara', wood: '#3e6b52',
      text: 'Kalani appears as Dr. Yohani in this Rupavahini series.' },
    { title: 'Jeewithaye Ek Dawasak', kind: 'Mini series · ITN · 2023', paint: 'linear-gradient(135deg,#2d4fc4,#7a4fc0 55%,#d94f7a)', wood: '#b8863e',
      text: 'A series from ITN, its title meaning "One Day in a Life".' },
    { title: 'Koombiyo', kind: 'Teledrama · 2017 · Guest appearance', paint: 'linear-gradient(135deg,#c4472b,#e9a319)', wood: '#4a3b55',
      text: 'A one episode appearance in the much loved series that starred Thumindu Dodantenna.' },
    { title: 'CineMa', kind: 'Feature film · 2022', paint: 'linear-gradient(135deg,#1f5c58,#3e8461 55%,#e9c04a)', wood: '#8a4b2c',
      text: 'Part of the cast of CineMa.' }
  ];

  const wall = $('#wall');
  wall.innerHTML = works.map((w, i) => `
    <button class="art reveal" data-work="${i}" aria-label="${w.title}, ${w.kind}">
      <span class="art-frame" style="--wood:${w.wood}"><span class="art-pic">
        ${w.pic ? `<img src="${img(w.pic)}" alt="Still from ${w.title}" loading="lazy">`
                : `<span class="abstract" style="background:${w.paint}">${w.title}</span>`}
      </span></span>
      <span class="placard"><b>${w.title}</b><small>${w.kind}</small></span>
    </button>`).join('');

  if (!calm && matchMedia('(hover: hover)').matches) {
    $$('.art', wall).forEach(a => {
      const f = $('.art-frame', a);
      a.addEventListener('pointermove', e => {
        const r = f.getBoundingClientRect();
        f.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 10 + 'deg');
        f.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 8 + 'deg');
      });
      a.addEventListener('pointerleave', () => { f.style.setProperty('--rx', '0deg'); f.style.setProperty('--ry', '0deg'); });
    });
  }

  const modal = $('#modal'), mMedia = $('#mMedia'), mPlay = $('#mPlay');
  let opener = null, current = null;
  wall.addEventListener('click', e => {
    const art = e.target.closest('[data-work]');
    if (!art) return;
    current = works[art.dataset.work];
    opener = art;
    mMedia.innerHTML = current.pic ? `<img src="${img(current.pic)}" alt="Still from ${current.title}">`
      : `<span class="abstract" style="background:${current.paint}">${current.title}</span>`;
    $('#mTitle').textContent = current.title;
    $('#mKind').textContent = current.kind;
    $('#mText').textContent = current.text;
    mPlay.hidden = !current.video;
    openDialog(modal);
  });
  mPlay.addEventListener('click', () => { mMedia.innerHTML = embed(current.video, current.title + ' trailer'); mPlay.hidden = true; });

  function openDialog(d) { d.hidden = false; document.body.classList.add('locked'); $('.close', d).focus(); }
  function closeDialogs() {
    if (modal.hidden && viewer.hidden) return;
    modal.hidden = viewer.hidden = true;
    mMedia.innerHTML = '';
    document.body.classList.remove('locked');
    if (opener) opener.focus({ preventScroll: true });
  }

  /* ---------- awards ---------- */
  $$('.rosette').forEach(r => r.addEventListener('click', () => {
    r.classList.remove('swing'); void r.offsetWidth; r.classList.add('swing');
  }));

  /* ---------- free painting ---------- */
  const colours = [
    ['#c4472b', 'Fiery red. Big feelings are welcome here.'],
    ['#e9a319', 'Warm yellow. Something good is going on.'],
    ['#3e8461', 'Calm green. Take a slow breath.'],
    ['#2d4fc4', 'Deep blue. Quiet days count too.'],
    ['#d94f7a', 'Bright pink. Someone is feeling playful.'],
    ['#7a4fc0', 'Purple. Your imagination is awake.'],
    ['#211d30', 'Ink. Get it all out on the page.'],
    ['#fffdf8', 'White. Room for a fresh start.']
  ];
  const pad = $('#pad'), pctx = pad.getContext('2d'), swatches = $('#swatches');
  let colour = colours[0][0], prevPt = null, padW = 0, padH = 0;
  const names = ['Red', 'Yellow', 'Green', 'Blue', 'Pink', 'Purple', 'Ink', 'White'];
  swatches.innerHTML = colours.map(([c], i) =>
    `<button class="swatch" role="radio" aria-checked="${i === 0}" aria-label="${names[i]}" style="--c:${c}" data-i="${i}"></button>`).join('');
  swatches.addEventListener('click', e => {
    const s = e.target.closest('[data-i]');
    if (!s) return;
    [colour] = colours[s.dataset.i];
    $('#mood').textContent = colours[s.dataset.i][1];
    $$('.swatch', swatches).forEach(b => b.setAttribute('aria-checked', b === s));
  });

  function sizePad() {
    const r = pad.getBoundingClientRect();
    if (Math.round(r.width) === padW && Math.round(r.height) === padH) return;
    const keep = document.createElement('canvas');
    keep.width = pad.width; keep.height = pad.height;
    if (padW) keep.getContext('2d').drawImage(pad, 0, 0);
    const dpr = Math.min(2, devicePixelRatio || 1);
    const had = padW;
    padW = Math.round(r.width); padH = Math.round(r.height);
    pad.width = padW * dpr; pad.height = padH * dpr;
    if (had) pctx.drawImage(keep, 0, 0, pad.width, pad.height);
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function dab(a, b) {
    const size = +$('#brushSize').value;
    pctx.strokeStyle = colour;
    pctx.lineCap = pctx.lineJoin = 'round';
    pctx.globalAlpha = .82;
    pctx.lineWidth = size;
    pctx.beginPath(); pctx.moveTo(a.x, a.y); pctx.lineTo(b.x + .01, b.y); pctx.stroke();
    // loose bristles around the stroke
    pctx.globalAlpha = .35;
    pctx.lineWidth = Math.max(1, size * .08);
    for (let i = 0; i < 4; i++) {
      const dx = (Math.random() - .5) * size * 1.4, dy = (Math.random() - .5) * size * 1.4;
      pctx.beginPath(); pctx.moveTo(a.x + dx, a.y + dy); pctx.lineTo(b.x + dx, b.y + dy); pctx.stroke();
    }
    pctx.globalAlpha = 1;
  }
  pad.addEventListener('pointerdown', e => {
    sizePad();
    pad.setPointerCapture(e.pointerId);
    prevPt = at(e, pad);
    dab(prevPt, prevPt);
    $('#padHint').hidden = true;
  });
  pad.addEventListener('pointermove', e => {
    if (!prevPt) return;
    const p = at(e, pad);
    dab(prevPt, p);
    prevPt = p;
  });
  ['pointerup', 'pointercancel'].forEach(n => pad.addEventListener(n, () => { prevPt = null; }));
  $('#clearBtn').addEventListener('click', () => { pctx.clearRect(0, 0, padW, padH); $('#padHint').hidden = false; });
  $('#saveBtn').addEventListener('click', () => {
    sizePad();
    const out = document.createElement('canvas');
    out.width = pad.width; out.height = pad.height;
    const o = out.getContext('2d');
    o.fillStyle = '#fffdf8'; o.fillRect(0, 0, out.width, out.height);
    o.drawImage(pad, 0, 0);
    const a = document.createElement('a');
    a.download = 'my-painting.png';
    a.href = out.toDataURL('image/png');
    a.click();
  });

  /* ---------- sketchbook ---------- */
  const photos = [
    ['saree', 'In a rust red saree'],
    ['terrace', 'A quiet moment with a book'],
    ['costume-aisle', 'In costume, down the aisle'],
    ['costume-prayer', 'In costume, in prayer'],
    ['thaala-still', 'From the Thaala trailer'],
    ['thaala-title', 'Thaala, 2019'],
    ['sahodaraya-smile', 'From Sahodaraya'],
    ['sahodaraya-quiet', 'From Sahodaraya'],
    ['sahodaraya-window', 'From the Sahodaraya teaser'],
    ['sahodaraya-night', 'From the Sahodaraya trailer'],
    ['dosthara', 'From Amuthu Dosthara'],
    ['talk-white', 'In conversation'],
    ['talk-stage', 'Speaking as an art therapist'],
    ['talk-garden', 'With Thumindu, in the garden'],
    ['event-talk', 'Out and about'],
    ['event-group', 'In good company']
  ];
  const tilts = [-2.5, 2, -1.5, 3, -3, 1.5];
  const tapes = ['rgba(233,163,25,.6)', 'rgba(217,79,122,.45)', 'rgba(62,132,97,.45)', 'rgba(45,79,196,.38)'];
  const page = (i, side) => `<div class="face ${side}">
      <button class="pasted" data-photo="${i}" style="--tilt:${tilts[i % tilts.length]}deg;--tape:${tapes[i % tapes.length]}">
        <img src="${img(photos[i][0])}" alt="${photos[i][1]}" loading="lazy"></button>
      <p>${photos[i][1]}</p></div>`;

  const book = $('#book'), strip = $('#strip');
  const narrow = matchMedia('(max-width: 700px)');
  let leaves = [], turned = 0, shown = 0;

  function buildBook() {
    const single = narrow.matches;
    book.classList.toggle('single', single);
    let html = '<div class="base l"></div><div class="base r"></div>';
    const per = single ? 1 : 2;
    for (let i = 0; i < photos.length; i += per) {
      html += `<div class="leaf">${page(i, 'front')}${!single && photos[i + 1] ? page(i + 1, 'back') : ''}</div>`;
    }
    book.innerHTML = html;
    leaves = $$('.leaf', book);
    goTo(shown);
  }
  // the last position: on one page the final leaf stays; on a spread every leaf can turn
  const maxTurn = () => narrow.matches ? leaves.length - 1 : leaves.length;
  function turnTo(n) {
    turned = Math.max(0, Math.min(maxTurn(), n));
    leaves.forEach((l, i) => {
      const flipped = i < turned;
      l.classList.toggle('flipped', flipped);
      l.style.zIndex = flipped ? i + 1 : leaves.length - i;
      // only the pages you can see take clicks and focus
      const front = l.querySelector('.front'), back = l.querySelector('.back');
      if (front) front.inert = i !== turned;
      if (back) back.inert = i !== turned - 1;
    });
    const single = narrow.matches;
    const visible = single ? [turned] : [turned * 2 - 1, turned * 2].filter(i => i >= 0 && i < photos.length);
    shown = visible[visible.length - 1];
    $('#pageNo').textContent = `${visible.map(i => i + 1).join(' – ')} of ${photos.length}`;
    $('#prevPage').disabled = turned === 0;
    $('#nextPage').disabled = turned === maxTurn();
    $$('button', strip).forEach((b, i) => b.classList.toggle('on', visible.includes(i)));
  }
  function goTo(i) { turnTo(narrow.matches ? i : Math.ceil(i / 2)); }

  strip.innerHTML = photos.map(([n, c], i) => `<button data-jump="${i}" aria-label="Go to: ${c}"><img src="${img(n)}" alt="" loading="lazy"></button>`).join('');
  strip.addEventListener('click', e => { const b = e.target.closest('[data-jump]'); if (b) goTo(+b.dataset.jump); });
  $('#prevPage').addEventListener('click', () => turnTo(turned - 1));
  $('#nextPage').addEventListener('click', () => turnTo(turned + 1));
  narrow.addEventListener('change', buildBook);
  let swipeX = null;
  book.addEventListener('touchstart', e => { swipeX = e.touches[0].clientX; }, { passive: true });
  book.addEventListener('touchend', e => {
    if (swipeX === null) return;
    const dx = e.changedTouches[0].clientX - swipeX;
    if (Math.abs(dx) > 45) turnTo(turned + (dx < 0 ? 1 : -1));
    swipeX = null;
  });
  buildBook();

  /* ---------- photo viewer ---------- */
  const viewer = $('#viewer');
  let vi = 0;
  function showPhoto(i) {
    vi = (i + photos.length) % photos.length;
    $('#vImg').src = img(photos[vi][0]);
    $('#vImg').alt = photos[vi][1];
    $('#vCap').textContent = photos[vi][1];
  }
  book.addEventListener('click', e => {
    const p = e.target.closest('[data-photo]');
    if (!p) return;
    opener = p;
    showPhoto(+p.dataset.photo);
    openDialog(viewer);
  });
  $('#vPrev').addEventListener('click', () => showPhoto(vi - 1));
  $('#vNext').addEventListener('click', () => showPhoto(vi + 1));

  [modal, viewer].forEach(d => d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-close]')) closeDialogs();
  }));
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeDialogs(); setMenu(false); }
    if (!viewer.hidden && e.key === 'ArrowLeft') showPhoto(vi - 1);
    if (!viewer.hidden && e.key === 'ArrowRight') showPhoto(vi + 1);
  });

  /* ---------- videos load only when asked ---------- */
  $$('[data-video]').forEach(b => b.addEventListener('click', () => {
    b.innerHTML = embed(b.dataset.video, b.getAttribute('aria-label'));
  }, { once: true }));

  /* ---------- reveal on scroll + counters ---------- */
  function count(el) {
    const target = +el.dataset.count, suffix = el.dataset.suffix || '';
    if (calm) { el.textContent = target + suffix; return; }
    const t0 = performance.now();
    (function step(now = t0) {
      const t = Math.min(1, (now - t0) / 1300);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + suffix;
      if (t < 1) requestAnimationFrame(step);
    })();
  }
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    $$('[data-count]', en.target).forEach(count);
    io.unobserve(en.target);
  }), { threshold: .12 });
  $$('.reveal').forEach(el => io.observe(el));

  let resizeTimer;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (padW) sizePad();
      if (!veilDone && Math.abs(veil.getBoundingClientRect().width - veilW) > 2) paintVeil();
    }, 200);
  });
})();
