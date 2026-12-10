/* SHOP · hash router: #/ · #/artist/:id · #/cat/:cat · #/product/:id · #/event/:id · #/cart · #/my */
(function () {
  var t = App.t, L = App.L, esc = App.esc, money = App.money;
  var mem = App.store.get('md_cart', {});
  var cart = (mem && typeof mem === 'object') ? mem : {};
  var state = { tab: 'all', ar: 'all', qty: 1 };
  var timer = null;
  function save() { App.store.set('md_cart', cart); }
  function count() { var n = 0; for (var k in cart) n += cart[k]; return n; }
  function route() { var h = (location.hash || '#/').slice(2).split('/'); return { p: h[0] || '', id: decodeURIComponent(h[1] || '') }; }
  function lim(p) { return p.limit || 10; }
  function pimg(p) { return App.pimg(p, 'img/products/'); }
  function price(p) { return p.free ? t('freeEntry') : money(p.price); }

  /* ── 배너: 3장 무한 루프 2.5초 · 마우스 올림 · 터치 시 일시정지 ── */
  function slide(b, clone) {
    return '<a class="bn bn-' + b.side + '" href="' + b.href + '"' + (clone ? ' tabindex="-1" aria-hidden="true"' : '') + ' data-label="' + esc(b.img.split('/').pop()) + '">' +
      '<img src="' + b.img + '" alt="" onerror="this.remove()"><span class="bn-txt"><small>' + esc(L(b.kicker)) + '</small><b>' + esc(L(b.title)) + '</b><span>' + esc(L(b.sub)) + '</span></span></a>';
  }
  function evSlide(e, clone) {
    return '<a class="bn bn-ev" href="#/event/' + e.id + '" style="--ev:' + e.color + '"' + (clone ? ' tabindex="-1" aria-hidden="true"' : '') + '>' +
      '<span class="ev-in"><small>' + esc(App.artist(e.artist).name) + ' · ' + t('event').toUpperCase() + '</small><b>' + esc(L(e.title)) + '</b>' +
      '<span>' + t('period') + ' ' + e.period + ' · ' + t('announce') + ' ' + e.announce + '</span><span class="c">' + esc(L(e.cond)) + '</span><em>' + t('viewEvent') + ' →</em></span></a>';
  }
  function carousel(list, fn, label) {
    if (!list.length) return '';
    var h = '<section class="bnr" aria-roledescription="carousel" aria-label="' + esc(label) + '"><div class="bn-track">' + list.map(function (x) { return fn(x); }).join('');
    if (list.length < 2) return h + '</div></section>';
    h += fn(list[0], true) + '</div><button type="button" class="bn-arw prev" aria-label="Previous">&lsaquo;</button><button type="button" class="bn-arw next" aria-label="Next">&rsaquo;</button><div class="bn-dots">';
    list.forEach(function (x, i) { h += '<button type="button" aria-label="' + (i + 1) + '" data-dot="' + i + '"></button>'; });
    return h + '</div></section>';
  }
  function bannerHTML() { return carousel(MD.banners.filter(function (b) { return b.on; }), slide, 'Main banner'); }
  function artistBanner(id) { return carousel(MD.events.filter(function (e) { return e.on && e.artist === id; }), evSlide, 'Artist events'); }
  function bannerBind() {
    var root = document.querySelector('.bnr'); if (!root) return;
    var track = root.querySelector('.bn-track'), dots = root.querySelectorAll('[data-dot]'), n = dots.length, i = 0, paused = false, busy = false;
    if (n < 2) return;
    function paint() { dots.forEach(function (d, k) { d.classList.toggle('on', k === i % n); }); }
    function go(k, anim) {
      track.style.transition = anim === false ? 'none' : '';
      i = k; track.style.transform = 'translateX(' + (-100 * i) + '%)'; paint();
    }
    track.addEventListener('transitionend', function () {
      busy = false;
      if (i >= n) go(0, false);
    });
    function next() { if (busy) return; if (i >= n) go(0, false); busy = true; void track.offsetWidth; go(i + 1); }
    function prev() {
      if (busy) return;
      if (i === 0) { go(n, false); void track.offsetWidth; }
      busy = true; go(i - 1);
    }
    function play() { clearInterval(timer); timer = setInterval(function () { if (!paused && !document.hidden) next(); }, 2500); }
    root.addEventListener('mouseenter', function () { paused = true; });
    root.addEventListener('mouseleave', function () { paused = false; });
    root.addEventListener('focusin', function () { paused = true; });
    root.addEventListener('focusout', function () { paused = false; });
    var tx = 0, ty = 0;
    root.addEventListener('touchstart', function (e) { paused = true; tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    root.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? next : prev)();
      setTimeout(function () { paused = false; }, 2500);
    }, { passive: true });
    root.querySelector('.next').onclick = function () { next(); };
    root.querySelector('.prev').onclick = function () { prev(); };
    dots.forEach(function (d, k) { d.onclick = function () { busy = false; go(k); }; });
    paint(); play();
  }

  /* ── 상품 카드 · 목록 ── */
  function card(p) {
    var a = App.artist(p.artist);
    var chips = (p.made ? '<span class="chip">' + t('made') + '</span>' : '') + (p.event && !p.free ? '<span class="chip acc">' + t('autoEntry') + '</span>' : '');
    return '<a class="pcard' + (p.status === 'SOLD_OUT' ? ' so' : '') + '" href="#/product/' + p.id + '">' +
      '<div class="slot sq pc pc-' + p.cat + '" data-label="' + esc(L(p.name)) + '"><span class="badge b-' + p.status + '">' + t(p.status) + '</span>' +
      (p.img ? '<img src="' + pimg(p) + '" alt="' + esc(L(p.name)) + '" loading="lazy" onerror="this.remove()">' : '') + '</div>' +
      '<div class="ar">' + a.name + ' · ' + t(p.cat) + '</div><div class="nm">' + esc(L(p.name)) + '</div><div class="pr">' + price(p) + '</div>' +
      (p.ship && p.status === 'PRE_ORDER' ? '<div class="sm">' + t('shipDate') + ' ' + p.ship + '</div>' : '') +
      (chips ? '<div class="chips">' + chips + '</div>' : '') + '</a>';
  }
  function shopList(list, withArtist) {
    var h = '';
    if (withArtist) {
      h += '<div class="tabs sub" role="group" aria-label="' + t('artist') + '">';
      [['all', t('all')]].concat(MD.artists.map(function (a) { return [a.id, a.name]; })).forEach(function (x) {
        h += '<button type="button" data-ar="' + x[0] + '" class="' + (state.ar === x[0] ? 'on' : '') + '">' + x[1] + '</button>';
      });
      h += '</div>';
    }
    h += '<div class="tabs" role="tablist">';
    ['all'].concat(MD.cats).forEach(function (c) { h += '<button type="button" role="tab" aria-selected="' + (state.tab === c) + '" class="' + (state.tab === c ? 'on' : '') + '" data-tab="' + c + '">' + t(c) + '</button>'; });
    h += '</div>';
    var f = list.filter(function (p) { return (state.tab === 'all' || p.cat === state.tab) && (!withArtist || state.ar === 'all' || p.artist === state.ar); });
    f.sort(function (a, b) { return MD.cats.indexOf(a.cat) - MD.cats.indexOf(b.cat); });
    return h + (f.length ? '<div class="grid">' + f.map(card).join('') + '</div>' : '<p class="emptyc">' + t('none') + '</p>');
  }
  function eventCards() {
    return '<div class="evs">' + MD.events.filter(function (e) { return e.on; }).map(function (e) {
      return '<a class="ev" href="#/event/' + e.id + '" style="--ev:' + e.color + '"><b>' + esc(L(e.title)) + '</b>' +
        '<dl><dt>' + t('period') + '</dt><dd>' + e.period + '</dd><dt>' + t('cond') + '</dt><dd>' + esc(L(e.cond)) + '</dd><dt>' + t('announce') + '</dt><dd>' + e.announce + '</dd></dl>' +
        '<span class="go">' + t('viewEvent') + ' →</span></a>';
    }).join('') + '</div>';
  }

  /* ── 화면 ── */
  function home() {
    return '<div class="hlist">' + shopList(MD.products, true) + '</div>' +
      '<h2 class="sec">' + t('events') + '</h2>' + eventCards();
  }
  function artist(id) {
    var a = App.artist(id); if (!a) return '<p class="emptyc">' + t('notFound') + '</p>';
    return '<h1 class="ahead">' + a.name + '<small>' + esc(L(a.tag)) + '</small></h1><h2 class="sec">' + t('products') + '</h2>' +
      shopList(MD.products.filter(function (p) { return p.artist === id; }));
  }
  function catView(c) {
    if (MD.cats.indexOf(c) < 0) return '<p class="emptyc">' + t('notFound') + '</p>';
    state.tab = c;
    return '<h2 class="sec">' + t(c) + '</h2>' + shopList(MD.products, true);
  }
  function detail(id) {
    var p = App.product(id); if (!p) return '<p class="emptyc">' + t('notFound') + '</p>';
    var a = App.artist(p.artist), canBuy = !p.free && (p.status === 'ON_SALE' || p.status === 'PRE_ORDER');
    var ev = p.event ? App.event(p.event) : null;
    var btn = p.free ? '<button type="button" class="btn" disabled>' + t('entryBtn') + '</button>'
      : canBuy ? '<button type="button" class="btn" id="add">' + t('addCart') + '</button>'
      : '<button type="button" class="btn" disabled>' + (p.status === 'SOLD_OUT' ? t('soldOutBtn') : t('soonBtn')) + '</button>';
    var info = '<ul class="info">' +
      (p.status === 'PRE_ORDER' && p.ship ? '<li><span>' + t('shipDate') + '</span><b>' + p.ship + '</b></li>' : '') +
      (!p.free ? '<li><span>' + t('limit') + '</span><b>' + t('limitN', lim(p)) + '</b></li>' : '') +
      (p.made ? '<li><span>' + t('made') + '</span><b>' + t('madeNote') + '</b></li>' : '') + '</ul>';
    var evBox = ev ? '<a class="evbox" href="#/event/' + ev.id + '" style="--ev:' + ev.color + '"><small>' + (p.free ? t('event').toUpperCase() : t('autoEntry')) + '</small><b>' + esc(L(ev.title)) + '</b>' +
      '<span>' + t('period') + ' ' + ev.period + ' · ' + t('announce') + ' ' + ev.announce + '</span><span>' + esc(L(ev.cond)) + '</span></a>' : '';
    var comps = '<ul>' + L(p.comps).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>';
    return '<a class="back" href="#/artist/' + a.id + '">← ' + a.name + '</a><div class="detail">' +
      '<div class="slot sq pc pc-' + p.cat + '" data-label="' + esc(L(p.name)) + '">' + (p.img ? '<img src="' + pimg(p) + '" alt="' + esc(L(p.name)) + '" onerror="this.remove()">' : '') + '</div>' +
      '<div><span class="badge b-' + p.status + '">' + t(p.status) + '</span> <span class="badge" style="background:var(--soft)">' + t(p.cat) + '</span>' +
      '<h1>' + esc(L(p.name)) + '</h1><p class="copy">' + esc(L(p.copy)) + '</p><div class="pr">' + price(p) + '</div>' + info +
      '<div class="buy">' + (canBuy ? '<div class="qty"><button type="button" id="qm" aria-label="-">−</button><span id="qv">' + state.qty + '</span><button type="button" id="qp" aria-label="+">+</button></div>' : '') + btn + '</div>' +
      evBox +
      '<div class="box"><h3>' + t('components').toUpperCase() + '</h3>' + comps + '</div>' +
      '<div class="box"><h3>' + t('spec').toUpperCase() + '</h3>' + esc(p.spec) + '</div>' +
      '<div class="box"><h3>' + a.name + ' ' + t('point').toUpperCase() + '</h3>' + esc(L(a.tag)) + '</div></div></div>';
  }
  function eventView(id) {
    var e = App.event(id); if (!e) return '<p class="emptyc">' + t('notFound') + '</p>';
    var rel = MD.products.filter(function (p) { return p.event === e.id; });
    return '<a class="back" href="#/">← ' + t('home') + '</a><section class="evhead" style="--ev:' + e.color + '"><small>' + t('event').toUpperCase() + '</small><h1>' + esc(L(e.title)) + '</h1>' +
      '<dl><dt>' + t('period') + '</dt><dd>' + e.period + '</dd><dt>' + t('cond') + '</dt><dd>' + esc(L(e.cond)) + '</dd><dt>' + t('announce') + '</dt><dd>' + e.announce + '</dd><dt>' + t('prize') + '</dt><dd>' + esc(L(e.prize)) + '</dd></dl></section>' +
      '<h2 class="sec">' + t('relProducts') + '</h2><div class="grid">' + rel.map(card).join('') + '</div>';
  }
  function cartView() {
    var ids = Object.keys(cart).filter(function (k) { var p = App.product(k); return p && !p.free && cart[k] > 0; });
    if (!ids.length) return '<h2 class="sec">' + t('cart') + '</h2><div class="emptyc">' + t('empty') + '<br><br><a class="btn ghost" style="display:inline-flex;align-items:center" href="#/">' + t('home') + '</a></div>';
    var sub = 0, h = '<h2 class="sec">' + t('cart') + '</h2><div class="cart"><div>';
    ids.forEach(function (id) {
      var p = App.product(id), q = Math.min(cart[id], lim(p)); cart[id] = q; sub += p.price * q;
      h += '<div class="citem">' + App.img(pimg(p), '', 'pc pc-' + p.cat) +
        '<div><div class="nm">' + esc(L(p.name)) + '</div><div style="color:var(--sub);font-size:14px">' + App.artist(p.artist).name + ' · ' + money(p.price) + ' · ' + t('limitN', lim(p)) + '</div>' +
        (p.status === 'PRE_ORDER' && p.ship ? '<div class="sm">' + t('shipDate') + ' ' + p.ship + '</div>' : '') +
        '<div class="qty" style="margin-top:8px"><button type="button" data-dec="' + id + '" aria-label="-">−</button><span>' + q + '</span><button type="button" data-inc="' + id + '" aria-label="+">+</button></div></div>' +
        '<button type="button" class="x" data-rm="' + id + '">' + t('remove') + '</button></div>';
    });
    var ship = sub >= 50000 ? 0 : 3000;
    h += '</div><aside class="box sum" style="margin-top:0;align-self:start"><div class="row"><span>' + t('subtotal') + '</span><b>' + money(sub) + '</b></div>' +
      '<div class="row"><span>' + t('shipping') + '</span><b>' + (ship ? money(ship) : t('free')) + '</b></div>' +
      '<div class="note" style="text-align:left;margin:0">' + t('freeShip') + '</div>' +
      '<div class="row t"><span>' + t('total') + '</span><span>' + money(sub + ship) + '</span></div>' +
      '<button type="button" class="btn" id="co">' + t('checkout') + '</button><div class="note">' + t('checkoutNote') + '</div></aside></div>';
    return h;
  }
  function steps(list, cur) {
    var k = list.indexOf(cur);
    return '<ol class="steps">' + list.map(function (s, i) { return '<li class="' + (i < k ? 'done' : i === k ? 'now' : '') + '">' + t(s) + '</li>'; }).join('') + '</ol>';
  }
  function myOrders() {
    var extra = App.store.get('md_my', null);
    return MD.myOrders.concat(extra && extra.no ? [extra] : []).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (a.no < b.no ? 1 : -1); });
  }
  function myView() {
    var h = '<h2 class="sec">' + t('my') + ' · ' + t('myOrders') + '<span class="demo">' + t('myNote') + '</span></h2>';
    myOrders().forEach(function (o) {
      var total = 0;
      var items = o.items.map(function (it) {
        var p = App.product(it.id); if (!p) return '';
        total += p.price * it.q;
        return '<div class="oitem">' + App.img(pimg(p), '', 'pc pc-' + p.cat) + '<div><div class="nm">' + esc(L(p.name)) + ' × ' + it.q + '</div>' +
          '<div class="sm">' + money(p.price * it.q) + (p.status === 'PRE_ORDER' && p.ship ? ' · ' + t('shipDate') + ' ' + p.ship : '') + '</div>' +
          (p.made ? '<div class="ostep"><span>' + t('makeStep') + '</span>' + steps(MD.make, it.make || 'M_RECEIVED') + '</div>' : '') +
          (p.qr ? '<div class="sm">' + t('qrState') + ' · <b class="qr-' + (it.qr || 'NONE') + '">' + t('qr' + (it.qr || 'NONE')) + '</b></div>' : '') + '</div></div>';
      }).join('');
      h += '<article class="order"><header><div><b>' + o.no + '</b><span>' + t('orderDate') + ' ' + o.date + '</span></div><b>' + money(total) + '</b></header>' +
        '<div class="ostep"><span>' + t('shipStep') + '</span>' + steps(MD.ship, o.status) + '</div>' +
        '<div class="sm">' + t('tracking') + ' · <b>' + (o.tracking || t('trackingNone')) + '</b></div>' + items +
        '<footer><button type="button" class="btn ghost" disabled>' + t('exchange') + '</button><button type="button" class="btn ghost" disabled>' + t('refund') + '</button><span class="note">' + t('exNote') + '</span></footer></article>';
    });
    return h;
  }

  function render() {
    var r = route();
    clearInterval(timer);
    var nav = '';
    MD.artists.forEach(function (a) { nav += '<a href="#/artist/' + a.id + '" class="' + (r.p === 'artist' && r.id === a.id ? 'on' : '') + '">' + a.name + '</a>'; });
    nav += '<a href="#/my" class="' + (r.p === 'my' ? 'on' : '') + '">' + t('my') + '</a>';
    document.getElementById('head').innerHTML = (window.KQ_HOME ? window.KQ_HOME() : '') + '<a class="logo" href="#/">MD SHOP</a><nav class="main">' + nav + '</nav>' +
      '<div class="tools">' + App.controls(render) + '<a class="cartbtn" href="#/cart" aria-label="' + t('cart') + '"><svg class="cart-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 8h13l-1.1 12.5H6.6L5.5 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg><span class="ct">' + t('cart') + '</span><b>' + count() + '</b></a></div>';
    document.getElementById('hero').innerHTML = r.p === '' ? bannerHTML() : r.p === 'artist' && App.artist(r.id) ? artistBanner(r.id) : '';
    var app = document.getElementById('app');
    app.innerHTML = (r.p === 'cart' || r.p === 'product' ? '<p class="shipnote" role="note">' + esc(L(MD.notice)) + '</p>' : '') + (r.p === 'artist' ? artist(r.id) : r.p === 'cat' ? catView(r.id) : r.p === 'product' ? detail(r.id) : r.p === 'event' ? eventView(r.id) :
      r.p === 'cart' ? cartView() : r.p === 'my' ? myView() : home());
    document.getElementById('foot').innerHTML = '<span>' + t('banner') + '</span><a href="admin/">' + t('adminLink') + ' →</a>';
    if (r.p === '' || r.p === 'artist') bannerBind();
    bind(r);
  }
  function bind(r) {
    document.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { state.tab = b.dataset.tab; render(); }; });
    document.querySelectorAll('[data-ar]').forEach(function (b) { b.onclick = function () { state.ar = b.dataset.ar; render(); }; });
    var qm = document.getElementById('qm'), qp = document.getElementById('qp'), add = document.getElementById('add'), p = r.p === 'product' ? App.product(r.id) : null;
    if (qm) qm.onclick = function () { state.qty = Math.max(1, state.qty - 1); document.getElementById('qv').textContent = state.qty; };
    if (qp) qp.onclick = function () { if (state.qty >= lim(p)) return App.toast(t('limitHit', lim(p))); state.qty++; document.getElementById('qv').textContent = state.qty; };
    if (add) add.onclick = function () {
      var have = cart[r.id] || 0;
      if (have + state.qty > lim(p)) { cart[r.id] = lim(p); save(); render(); return App.toast(t('limitHit', lim(p))); }
      cart[r.id] = have + state.qty; save(); App.toast(t('added')); render();
    };
    document.querySelectorAll('[data-inc]').forEach(function (b) { b.onclick = function () { var k = b.dataset.inc, m = lim(App.product(k)); if (cart[k] >= m) return App.toast(t('limitHit', m)); cart[k]++; save(); render(); }; });
    document.querySelectorAll('[data-dec]').forEach(function (b) { b.onclick = function () { var k = b.dataset.dec; cart[k] = Math.max(1, cart[k] - 1); save(); render(); }; });
    document.querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { delete cart[b.dataset.rm]; save(); render(); }; });
    var co = document.getElementById('co');
    if (co) co.onclick = function () {
      var d = new Date(), ymd = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      var items = Object.keys(cart).filter(function (k) { return App.product(k) && cart[k] > 0; }).map(function (k) {
        var p = App.product(k), it = { id: k, q: cart[k] }; if (p.made) it.make = 'M_RECEIVED'; if (p.qr) it.qr = 'NONE'; return it;
      });
      App.store.set('md_my', { no: 'MD' + ymd.replace(/-/g, '').slice(2) + '-' + String(Math.floor(Math.random() * 900) + 100), date: ymd, status: 'PAID', tracking: '', items: items });
      cart = {}; save(); App.toast(t('ordered')); location.hash = '#/my';
    };
  }
  window.addEventListener('hashchange', function () { state.qty = 1; state.tab = 'all'; state.ar = 'all'; render(); window.scrollTo(0, 0); });
  render();
})();
