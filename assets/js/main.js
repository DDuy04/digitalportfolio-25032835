(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Mục lục trên điện thoại
  const side = document.querySelector('.side'), toggle = document.getElementById('menu');
  const menu = open => { side.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open); };
  toggle.onclick = () => menu(!side.classList.contains('open'));

  const root = document.documentElement, body = document.body;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* bỏ qua */ } }
  };

  // Ban ngày / ban đêm
  const theme = document.getElementById('theme');
  const night = on => {
    root.classList.toggle('dark', on);
    theme.title = on ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
    theme.setAttribute('aria-label', theme.title);
    store.set('dem', on ? '1' : '');
  };
  theme.onclick = () => night(!root.classList.contains('dark'));
  night(store.get('dem') === '1');

  // Cánh hoa rơi, sao đêm và cành hoa nở dần trên bìa
  if (!calm) {
    const sky = document.querySelector('.petalfall');
    const stars = document.createElement('div');
    stars.className = 'stars';
    for (let i = 0; i < 36; i++) {
      const s = document.createElement('i'), d = 1 + Math.random() * 2;
      s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 48}%;width:${d}px;height:${d}px;animation-duration:${2.5 + Math.random() * 4}s;animation-delay:-${Math.random() * 6}s`;
      stars.append(s);
    }
    sky.before(stars);
    $$('.card .fl > g').forEach((f, i) => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'pop');
      g.style.animationDelay = `${.5 + i * .11}s`;
      g.append(...f.childNodes);
      f.append(g);
    });
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('i'), t = 13 + Math.random() * 13;
      p.style.cssText = `left:${Math.random() * 106}%;animation-duration:${t}s;animation-delay:-${Math.random() * t}s`;
      sky.append(p);
    }
  }

  // Lời chào theo thời điểm trong ngày
  const hour = new Date().getHours();
  document.querySelector('.hi').textContent = `Chào buổi ${hour < 11 ? 'sáng' : hour < 13 ? 'trưa' : hour < 18 ? 'chiều' : 'tối'}, mời bạn ghé xem portfolio của tôi.`;

  // Lật trang theo địa chỉ (#bia, #gioi-thieu, #du-an, #bai-1 … #tong-ket)
  // Chuyển id sang data-id để trình duyệt không tự cuộn đến anchor
  const cover = document.getElementById('bia'), views = $$('.view');
  cover.removeAttribute('id');
  views.forEach(v => { v.dataset.id = v.id; v.removeAttribute('id'); });
  const prev = document.querySelector('.prev'), next = document.querySelector('.next');
  const seen = new Set((store.get('da-doc') || '').split(',').filter(Boolean));
  let cur = -1;

  // Các mục nằm dưới màn hình hiện dần khi cuộn tới
  const io = calm ? null : new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  const reveal = v => {
    if (!io) return;
    io.disconnect();
    $$('.wait').forEach(x => x.classList.remove('wait'));
    $$('.part, .index li, .acc.refs', v).filter(x => x.getBoundingClientRect().top > innerHeight).forEach(x => { x.classList.add('wait'); io.observe(x); });
  };

  // Mưa cánh hoa khi mở sách và khi xem đủ sáu bài
  const shower = () => {
    if (calm) return;
    $$('.shower').forEach(x => x.remove());
    const box = document.createElement('div');
    box.className = 'shower';
    box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 40; i++) {
      const p = document.createElement('i');
      p.style.cssText = `left:${Math.random() * 100}%;animation-duration:${3 + Math.random() * 2.5}s;animation-delay:${Math.random() * 1.2}s`;
      box.append(p);
    }
    body.append(box);
    setTimeout(() => box.remove(), 7000);
  };
  const bloom = () => {
    const buds = $$('.side [data-bai]');
    buds.forEach(a => a.classList.toggle('seen', seen.has(a.hash.slice(1))));
    document.querySelector('.bloom').textContent = seen.size < buds.length ? `Đã xem ${seen.size} / ${buds.length} bài` : 'Hoa đã nở đủ sáu bông. Cảm ơn bạn đã xem hết!';
  };
  function route(focus) {
    const id = location.hash.slice(1);
    if (id === 'noi-dung') return;
    const i = views.findIndex(x => x.dataset.id === id), v = views[i];
    body.classList.toggle('at-cover', !v);
    body.classList.toggle('in-book', !!v);
    body.classList.remove('opening-book');
    menu(false);
    scrollTo(0, 0);
    if (!v) {
      cur = -1;
      document.title = 'Digital Portfolio – Đào Phương Thuý';
      if (focus) cover.querySelector('h1').focus({ preventScroll: true });
      return;
    }
    views.forEach(x => { x.classList.toggle('on', x === v); x.classList.remove('fwd', 'back'); });
    if (focus) v.classList.add(i >= cur ? 'fwd' : 'back');
    cur = i;
    $$('.side nav a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    prev.href = '#' + (i ? views[i - 1].dataset.id : 'bia');
    prev.querySelector('span').textContent = i ? 'Trang trước' : 'Về trang bìa';
    next.hidden = i === views.length - 1;
    if (!next.hidden) next.href = '#' + views[i + 1].dataset.id;
    document.querySelector('.pos').textContent = `${i + 1} / ${views.length}`;
    document.title = v.dataset.title + ' – Đào Phương Thuý';
    if (/^bai-[1-6]$/.test(id)) {
      const before = seen.size;
      seen.add(id);
      store.set('da-doc', [...seen].join());
      if (before === 5 && seen.size === 6) shower();
    }
    bloom();
    reveal(v);
    if (focus) v.querySelector('h1').focus({ preventScroll: true });
  }
  addEventListener('hashchange', () => route(true));
  history.scrollRestoration = 'manual';
  route(false);
  addEventListener('load', () => scrollTo(0, 0), { once: true });

  // Mở bìa
  document.querySelector('.open').onclick = e => {
    if (calm || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    body.classList.add('opening-book');
    shower();
    setTimeout(() => { location.hash = 'gioi-thieu'; }, 700);
  };

  // Phím mũi tên và vuốt ngang để lật trang
  const flip = d => { if (cur >= 0 && !document.querySelector('dialog[open]')) { const a = d > 0 ? next : prev; if (!a.hidden) location.hash = a.hash; } };
  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') flip(1);
    if (e.key === 'ArrowLeft') flip(-1);
  });
  let t0 = null;
  const main = document.querySelector('main');
  main.addEventListener('touchstart', e => { t0 = e.target.closest('.scroll,.tablist') ? null : e.changedTouches[0]; }, { passive: true });
  main.addEventListener('touchend', e => {
    if (!t0) return;
    const t = e.changedTouches[0], dx = t.clientX - t0.clientX, dy = t.clientY - t0.clientY;
    if (Math.abs(dx) > 80 && Math.abs(dx) > Math.abs(dy) * 2) flip(-dx);
  }, { passive: true });

  // Tab
  let uid = 0;
  $$('.tabs').forEach(box => {
    const list = box.querySelector(':scope > .tablist');
    const btns = [...list.children];
    const panels = $$(':scope > .panel', box);
    const pick = (i, focus) => {
      btns.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      panels.forEach((p, k) => p.classList.toggle('on', k === i));
      if (focus) btns[i].focus();
    };
    btns.forEach((b, i) => {
      const n = ++uid;
      b.id = 'tab-' + n; panels[i].id = 'panel-' + n;
      b.setAttribute('aria-controls', panels[i].id);
      panels[i].setAttribute('aria-labelledby', b.id);
      b.onclick = () => pick(i);
      b.onkeydown = e => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); pick((i + d + btns.length) % btns.length, true); }
      };
    });
    pick(0);
  });

  // Lọc danh sách tài liệu ở Bài 2
  const filters = $$('.filter button');
  filters.forEach(b => b.onclick = () => {
    filters.forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.sources tbody tr').forEach(r => r.hidden = b.dataset.f !== 'all' && r.dataset.type !== b.dataset.f);
  });

  // Xem ảnh lớn, chuyển qua lại giữa các ảnh trong cùng một bài
  const box = document.getElementById('lightbox'), big = box.querySelector('img');
  let set = [], at = 0;
  const show = i => {
    at = (i + set.length) % set.length;
    const a = set[at], alt = a.querySelector('img').alt;
    big.src = a.href; big.alt = alt;
    box.querySelector('p').textContent = alt;
    box.querySelector('.cnt').textContent = `${at + 1} / ${set.length}`;
  };
  $$('.zoom').forEach(a => a.onclick = e => {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    set = $$('.zoom', a.closest('.view'));
    show(set.indexOf(a));
    box.showModal();
  });
  box.onclick = e => {
    const b = e.target.closest('button');
    if (e.target === box || (b && b.dataset.d === '0')) box.close();
    else if (b) show(at + +b.dataset.d);
  };
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });

  // Lưu PDF: tải đủ phông chữ và ảnh, mở mọi phần ẩn rồi gọi hộp thoại in của trình duyệt
  async function prepare() {
    $$('.wait').forEach(x => x.classList.remove('wait'));
    $$('details').forEach(d => d.open = true);
    filters[0].click();
    await Promise.all([...document.fonts].map(f => f.load().catch(() => {})));
    await Promise.all($$('.view img').map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); }));
  }
  document.getElementById('print').onclick = async e => {
    const b = e.currentTarget, text = b.querySelector('span'), label = text.textContent;
    b.disabled = true; text.textContent = 'Đang chuẩn bị…';
    await prepare();
    b.disabled = false; text.textContent = label;
    print();
  };
  if (new URLSearchParams(location.search).has('print')) prepare();
})();
