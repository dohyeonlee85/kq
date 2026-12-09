/* SHOP · hash router: #/ · #/artist/:id · #/product/:id · #/cart */
(function () {
  var t = App.t, L = App.L, esc = App.esc, money = App.money;
  var mem = App.store.get('md_cart', {});
  var cart = (mem && typeof mem === 'object') ? mem : {};
  var state = { tab: 'all', qty: 1 };
  function save() { App.store.set('md_cart', cart); }
  function count() { var n = 0; for (var k in cart) n += cart[k]; return n; }
  function route() { var h = (location.hash || '#/').slice(2).split('/'); return { p: h[0] || '', id: h[1] || '' }; }

  function card(p) {
    var a = App.artist(p.artist);
    return '<a class="pcard' + (p.status === 'SOLD_OUT' ? ' so' : '') + '" href="#/product/' + p.id + '">' +
      '<div class="slot sq pc pc-' + p.cat + '" data-label="' + esc(L(p.name)) + '"><span class="badge b-' + p.status + '">' + t(p.status) + '</span>' +
      '<img src="img/products/' + p.id + '.jpg" alt="' + esc(L(p.name)) + '" loading="lazy" onerror="this.remove()"></div>' +
      '<div class="ar">' + a.name + '</div><div class="nm">' + esc(L(p.name)) + '</div><div class="pr">' + money(p.price) + '</div></a>';
  }
  function tabs(list) {
    var cats = ['all', 'online', 'tour', 'season'], h = '<div class="tabs" role="tablist">';
    cats.forEach(function (c) { h += '<button type="button" role="tab" aria-selected="' + (state.tab === c) + '" class="' + (state.tab === c ? 'on' : '') + '" data-tab="' + c + '">' + t(c) + '</button>'; });
    h += '</div><div class="grid">';
    list.filter(function (p) { return state.tab === 'all' || p.cat === state.tab; }).forEach(function (p) { h += card(p); });
    return h + '</div>';
  }

  function home() {
    var h = '<section class="hero">' + App.img('img/hero.jpg', 'img/hero.jpg · 1600x700') +
      '<div class="txt"><h1>' + t('heroTitle') + '</h1><p>' + t('heroSub') + '</p></div></section>';
    h += '<h2 class="sec">' + t('artists') + '</h2><div class="artists">';
    MD.artists.forEach(function (a) {
      h += '<a class="acard" href="#/artist/' + a.id + '" style="--acc:' + a.accent + '">' + App.img('img/artists/' + a.id + '.jpg', 'img/artists/' + a.id + '.jpg') +
        '<div class="t"><b>' + a.name + '</b><span>' + L(a.tag) + '</span></div></a>';
    });
    h += '</div><h2 class="sec">' + t('products') + '</h2>' + tabs(MD.products);
    return h;
  }
  function artist(id) {
    var a = App.artist(id); if (!a) return '<p class="emptyc">' + t('notFound') + '</p>';
    return '<section class="abanner" style="--acc:' + a.accent + '">' + App.img('img/artists/' + a.id + '.jpg', 'img/artists/' + a.id + '.jpg · 1600x600') +
      '<div class="txt"><h1>' + a.name + '</h1><p>' + L(a.tag) + '</p></div></section><h2 class="sec">' + t('products') + '</h2>' +
      tabs(MD.products.filter(function (p) { return p.artist === id; }));
  }
  function detail(id) {
    var p = App.product(id); if (!p) return '<p class="emptyc">' + t('notFound') + '</p>';
    var a = App.artist(p.artist), canBuy = p.status === 'ON_SALE' || p.status === 'PRE_ORDER';
    var btn = canBuy ? '<button type="button" class="btn" id="add">' + t('addCart') + '</button>'
      : '<button type="button" class="btn" disabled>' + (p.status === 'SOLD_OUT' ? t('soldOutBtn') : t('soonBtn')) + '</button>';
    var comps = '<ul>' + L(p.comps).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>';
    return '<a class="back" href="#/artist/' + a.id + '">← ' + a.name + '</a><div class="detail">' +
      '<div class="slot sq pc pc-' + p.cat + '" data-label="' + esc(L(p.name)) + '"><img src="img/products/' + p.id + '.jpg" alt="' + esc(L(p.name)) + '" onerror="this.remove()"></div>' +
      '<div><span class="badge b-' + p.status + '">' + t(p.status) + '</span> <span class="badge" style="background:var(--soft)">' + t(p.cat) + '</span>' +
      '<h1>' + esc(L(p.name)) + '</h1><p class="copy">' + esc(L(p.copy)) + '</p><div class="pr">' + money(p.price) + '</div>' +
      '<div class="buy">' + (canBuy ? '<div class="qty"><button type="button" id="qm" aria-label="-">−</button><span id="qv">' + state.qty + '</span><button type="button" id="qp" aria-label="+">+</button></div>' : '') + btn + '</div>' +
      '<div class="box"><h3>' + t('components').toUpperCase() + '</h3>' + comps + '</div>' +
      '<div class="box"><h3>' + t('spec').toUpperCase() + '</h3>' + esc(p.spec) + '</div>' +
      '<div class="box"><h3>' + a.name + ' ' + t('point').toUpperCase() + '</h3>' + esc(L(a.tag)) + '</div></div></div>';
  }
  function cartView() {
    var ids = Object.keys(cart).filter(function (k) { return App.product(k) && cart[k] > 0; });
    if (!ids.length) return '<h2 class="sec">' + t('cart') + '</h2><div class="emptyc">' + t('empty') + '<br><br><a class="btn ghost" style="display:inline-flex;align-items:center" href="#/">' + t('home') + '</a></div>';
    var sub = 0, h = '<h2 class="sec">' + t('cart') + '</h2><div class="cart"><div>';
    ids.forEach(function (id) {
      var p = App.product(id), q = cart[id]; sub += p.price * q;
      h += '<div class="citem">' + App.img('img/products/' + id + '.jpg', '', 'pc pc-' + p.cat) +
        '<div><div class="nm">' + esc(L(p.name)) + '</div><div style="color:var(--sub);font-size:14px">' + App.artist(p.artist).name + ' · ' + money(p.price) + '</div>' +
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

  function render() {
    var r = route();
    document.getElementById('concept').innerHTML = '<span>' + t('banner') + '</span><a href="../">← Portfolio</a><a href="admin/">' + t('adminLink') + ' →</a>';
    var nav = '';
    MD.artists.forEach(function (a) { nav += '<a href="#/artist/' + a.id + '" class="' + (r.p === 'artist' && r.id === a.id ? 'on' : '') + '">' + a.name + '</a>'; });
    document.getElementById('head').innerHTML = '<a class="logo" href="#/">MD SHOP<small>DEMO</small></a><nav class="main">' + nav + '</nav>' +
      '<div class="tools">' + App.controls(render) + '<a class="cartbtn" href="#/cart">' + t('cart') + '<b>' + count() + '</b></a></div>';
    var app = document.getElementById('app');
    app.innerHTML = r.p === 'artist' ? artist(r.id) : r.p === 'product' ? detail(r.id) : r.p === 'cart' ? cartView() : home();
    document.getElementById('foot').innerHTML = t('footer') + '<br>' + t('rateNote') + '<br>Portfolio Concept · Not Official';
    bind(r);
  }
  function bind(r) {
    document.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { state.tab = b.dataset.tab; render(); }; });
    var qm = document.getElementById('qm'), qp = document.getElementById('qp'), add = document.getElementById('add');
    if (qm) qm.onclick = function () { state.qty = Math.max(1, state.qty - 1); document.getElementById('qv').textContent = state.qty; };
    if (qp) qp.onclick = function () { state.qty = Math.min(10, state.qty + 1); document.getElementById('qv').textContent = state.qty; };
    if (add) add.onclick = function () { cart[r.id] = Math.min(10, (cart[r.id] || 0) + state.qty); save(); App.toast(t('added')); render(); };
    document.querySelectorAll('[data-inc]').forEach(function (b) { b.onclick = function () { var k = b.dataset.inc; cart[k] = Math.min(10, cart[k] + 1); save(); render(); }; });
    document.querySelectorAll('[data-dec]').forEach(function (b) { b.onclick = function () { var k = b.dataset.dec; cart[k] = Math.max(1, cart[k] - 1); save(); render(); }; });
    document.querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { delete cart[b.dataset.rm]; save(); render(); }; });
    var co = document.getElementById('co'); if (co) co.onclick = function () { App.toast(t('checkoutNote')); };
  }
  window.addEventListener('hashchange', function () { state.qty = 1; state.tab = 'all'; render(); window.scrollTo(0, 0); });
  render();
})();
