/* Tran Duy – portfolio. Nội dung đọc từ /content/*.json (sửa qua /admin). */
(async function () {
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === '') continue;
      if (k === 'class') n.className = v; else n.setAttribute(k, v);
    }
    kids.flat().forEach(c => c != null && n.append(c.nodeType ? c : document.createTextNode(c)));
    return n;
  };
  const isExternal = u => /^https?:\/\//.test(u || '');
  const link = (label, url, cls, newTab) => {
    const a = el('a', { class: cls, href: url || null }, label);
    if (newTab || isExternal(url)) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  };

  const bust = '?v=' + Date.now();
  const [site, data] = await Promise.all([
    fetch('/content/site.json' + bust).then(r => r.json()),
    fetch('/content/projects.json' + bust).then(r => r.json()).catch(() => ({ projects: [] }))
  ]);
  const projects = (data.projects || []).filter(p => p && p.title);

  /* ---------- SEO ---------- */
  document.title = site.seo_title || site.name || 'Portfolio';
  $('meta[name=description]').content = site.seo_description || site.bio || '';

  /* ---------- NAV ---------- */
  document.querySelectorAll('[data-bind=name]').forEach(n => n.textContent = site.name || '');
  const bioMore = $('#bioMore');
  bioMore.append(' ' + (site.bio || '') + ' ');
  if (site.email) bioMore.append(link(site.email, 'mailto:' + site.email));
  $('#bio').addEventListener('click', e => { if (e.target.tagName !== 'A') go('home'); });

  const navLeft = $('#navLeft'), navRight = $('#navRight');
  (site.nav_left || []).forEach(l => navLeft.append(link(l.label, l.url, 'topnav__btn', l.new_tab)));
  const infoBtn = navRight.querySelector('[data-view=info]');
  (site.nav_right || []).forEach(l => navRight.insertBefore(link(l.label, l.url, 'topnav__btn', l.new_tab), infoBtn));
  if (site.portfolio_label) $('[data-view=portfolio]').textContent = site.portfolio_label;
  if (site.info_label) infoBtn.textContent = site.info_label;

  /* ---------- HOME ---------- */
  const logoText = $('#logoText'), logoSvg = $('#logoSvg');
  logoText.textContent = site.logo_text || site.name || '';
  $('#logo').setAttribute('aria-label', site.logo_text || site.name || '');
  logoText.setAttribute('font-size', 200);
  const fitLogo = () => {
    const b = logoText.getBBox();
    if (!b.width) return;
    logoSvg.setAttribute('viewBox', `${b.x} ${b.y + b.height * 0.12} ${b.width} ${b.height * 0.88}`);
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fitLogo);
  setTimeout(fitLogo, 300);
  // bảo vệ ảnh cá nhân: chặn chuột phải / kéo thả ảnh ở trang chủ
  document.querySelectorAll('.square').forEach(sq => ['contextmenu', 'dragstart'].forEach(ev => sq.addEventListener(ev, e => e.preventDefault())));
  if (site.photo) $('#photo').src = site.photo; else $('#photo').parentNode.remove();
  if (site.icon) $('#icon').src = site.icon; else $('#icon').parentNode.remove();

  /* ---------- INFORMATION ---------- */
  const infoGrid = $('#infoGrid');
  (site.info_columns || []).forEach(col => {
    const c = el('div', { class: 'info-col' });
    c.style.gridColumn = `span ${col.span || 2}`;
    (col.sections || []).forEach(sec => {
      const s = el('div', { class: 'info-sec' });
      if (sec.title) s.append(el('p', { class: 'title' }, sec.title));
      (sec.items || []).forEach(it => s.append(link(it.label, it.url)));
      if (sec.text) {
        const t = el('p', { class: 'text' });
        // cho phép [chữ](link) trong đoạn văn
        const parts = sec.text.split(/(\[[^\]]+\]\([^)]+\))/g);
        parts.forEach(p => {
          const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
          t.append(m ? link(m[1], m[2]) : p);
        });
        s.append(t);
      }
      c.append(s);
    });
    infoGrid.append(c);
  });

  /* ---------- PORTFOLIO ---------- */
  const grid = $('#grid'), list = $('#list'), filters = $('#filters');
  let current = new URLSearchParams(location.search).get('service') || '';

  const services = [...new Set(projects.flatMap(p => p.services || []))].sort();
  const mkFilter = (label, value) => {
    const b = el('button', { class: 'filterButton' + (value === current ? ' active' : '') }, label);
    b.onclick = () => {
      current = value;
      filters.querySelectorAll('.filterButton').forEach(x => x.classList.toggle('active', x === b));
      const u = new URL(location.href);
      value ? u.searchParams.set('service', value) : u.searchParams.delete('service');
      history.replaceState(null, '', u);
      layout();
      renderList();
    };
    return b;
  };
  filters.append(mkFilter(site.filter_all_label || 'All', ''));
  services.forEach(s => filters.append(mkFilter(s, s)));

  const carousel = (imgs, title) => {
    const track = el('div', { class: 'carousel-track' });
    imgs.forEach(src => track.append(el('img', { src, alt: title, loading: 'lazy' })));
    const wrap = el('div', { class: 'carousel' }, track);
    if (imgs.length > 1) {
      let i = 0;
      const counter = el('span', { class: 'carousel-counter' }, `1 / ${imgs.length}`);
      const goTo = n => { i = (n + imgs.length) % imgs.length; track.style.transform = `translateX(${-100 * i}%)`; counter.textContent = `${i + 1} / ${imgs.length}`; };
      const prev = el('button', {}, '◀'), next = el('button', {}, '▶');
      prev.onclick = () => goTo(i - 1); next.onclick = () => goTo(i + 1);
      wrap.append(el('div', { class: 'carousel-ui' }, prev, counter, next));
      let x0 = null;
      wrap.addEventListener('pointerdown', e => { x0 = e.clientX; });
      wrap.addEventListener('pointerup', e => {
        if (x0 == null) return; const dx = e.clientX - x0; x0 = null;
        if (Math.abs(dx) > 40) goTo(i + (dx < 0 ? 1 : -1));
      });
    }
    return wrap;
  };

  const blocks = projects.map(p => {
    const imgs = (p.gallery || []).map(g => typeof g === 'string' ? g : g.image).filter(Boolean);
    const b = el('div', { class: 'useblock' },
      carousel(imgs, p.title),
      el('div', { class: 'usecredits' }, el('h2', {}, p.title, el('span', { class: 'studiocredit' }, (p.services || []).join(', '))))
    );
    b._p = p;
    b._hasImg = imgs.length > 0;
    b._ready = new Promise(res => {
      const first = b.querySelector('img');
      if (!first) return res();
      first.loading = 'eager';
      first.complete ? res() : (first.onload = first.onerror = res);
    });
    return b;
  });

  const colCount = () => innerWidth <= 640 ? 1 : innerWidth <= 900 ? 2 : 3;
  let lastCols = 0;
  function layout() {
    const visible = blocks.filter(b => b._hasImg && (!current || (b._p.services || []).includes(current)));
    const n = colCount(); lastCols = n;
    grid.innerHTML = '';
    const cols = Array.from({ length: n }, () => { const c = el('div', { class: 'grid__col' }); grid.append(c); c._h = 0; return c; });
    visible.forEach(b => {
      const img = b.querySelector('img');
      const ratio = img && img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1;
      const target = cols.reduce((a, c) => (c._h < a._h ? c : a), cols[0]);
      target.append(b);
      target._h += ratio + 0.12;
    });
  }
  function renderList() {
    list.innerHTML = '';
    const sorted = [...projects].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
      .filter(p => !current || (p.services || []).includes(current));
    sorted.forEach(p => {
      const imgs = (p.gallery || []).map(g => typeof g === 'string' ? g : g.image).filter(Boolean);
      const item = el('div', { class: 'projItem' },
        el('div', { class: 'projTitle' },
          el('p', {}, p.title), el('p', { class: 'muted' }, (p.services || []).join(', ')),
          el('p', { class: 'muted' }, p.date ? new Date(p.date).getFullYear() : '')),
        el('div', { class: 'projContent' }, imgs.map(src => el('img', { src, alt: p.title, loading: 'lazy' })))
      );
      item.firstChild.onclick = () => item.classList.toggle('open');
      list.append(item);
    });
  }
  Promise.all(blocks.map(b => b._ready)).then(layout);
  layout();
  renderList();
  addEventListener('resize', () => { if (colCount() !== lastCols) layout(); });

  /* Tạm ẩn dự án, hiện thông báo "chưa sẵn sàng" (bật/tắt trong /admin) */
  if (site.portfolio_coming_soon) {
    const pv = $('#portfolioView');
    [$('.controls', pv), grid, list].forEach(n => n && (n.style.display = 'none'));
    pv.append(el('div', { class: 'soon' },
      site.coming_soon_image ? el('img', { src: site.coming_soon_image, alt: 'Logo Tran Duy' }) : null,
      el('p', {}, site.coming_soon_text || 'Chưa sẵn sàng, Duy sẽ cập nhật sau.')));
  }

  /* ---------- ROUTING + HIỆU ỨNG LẬT ---------- */
  const container = $('#container');
  const backs = { portfolio: $('#portfolioView'), info: $('#infoView') };
  const setFrontHeight = () => {
    const top = container.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(container).paddingTop);
    container.style.setProperty('--front-h', `${innerHeight - top - innerHeight * 0.02}px`);
  };
  setFrontHeight();
  addEventListener('resize', setFrontHeight);
  let hideTimer;
  function go(name, push = true) {
    clearTimeout(hideTimer);
    if (name === 'home') {
      container.classList.remove('flipped');
      Object.values(backs).forEach(b => b.classList.remove('is-active'));
      // để mặt sau mờ dần trong lúc lật rồi mới ẩn
      hideTimer = setTimeout(() => Object.values(backs).forEach(b => b.classList.remove('is-shown')), 600);
    } else {
      Object.entries(backs).forEach(([k, b]) => {
        b.classList.toggle('is-shown', k === name);
        b.classList.toggle('is-active', k === name);
      });
      container.classList.add('flipped');
    }
    document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === name));
    $('#bio').classList.toggle('topnav__bio--expandable', name !== 'portfolio');
    if (push) {
      const u = new URL(location.href);
      name === 'home' ? u.searchParams.delete('s') : u.searchParams.set('s', name);
      if (name !== 'portfolio') u.searchParams.delete('service');
      history.pushState(null, '', u);
    }
    if (name === 'home') { fitLogo(); setFrontHeight(); }
    if (name === 'portfolio') layout();
    scrollTo(0, 0);
  }
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => go(b.dataset.view)));
  addEventListener('popstate', () => go(new URLSearchParams(location.search).get('s') || 'home', false));
  addEventListener('keyup', e => { if (e.key === 'Escape') go('home'); });
  go(new URLSearchParams(location.search).get('s') || 'home', false);
})();
