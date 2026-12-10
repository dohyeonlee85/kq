/* ADMIN · #/ · #/products · #/orders · #/making · #/returns · #/banners · in-memory demo data (resets on reload) */
(function () {
  var t = App.t, L = App.L, esc = App.esc, money = App.money;
  var P = JSON.parse(JSON.stringify(MD.products));
  var BN = JSON.parse(JSON.stringify(MD.banners));
  var EV = JSON.parse(JSON.stringify(MD.events));
  var IMG = '../img/products/';
  var seed = 20261210;
  function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
  var STATUSES = ['PAID', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  var NAMES = { KR: ['김*연', '이*준', '박*아', '최*우', '정*민', '한*서'], US: ['J. Miller', 'A. Brown', 'K. Davis', 'S. Wilson'], JP: ['S. Sato', 'K. Suzuki', 'T. Takahashi', 'Y. Tanaka'] };
  var sellable = P.filter(function (p) { return p.status !== 'UPCOMING' && !p.free; });
  var today = new Date(); today.setHours(12, 0, 0, 0);
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var orders = [];
  for (var i = 0; i < 48; i++) {
    var ago = Math.floor(rnd() * 14), d = new Date(today.getTime() - ago * 864e5);
    var cc = ['KR', 'KR', 'KR', 'US', 'JP'][Math.floor(rnd() * 5)];
    var n = 1 + Math.floor(rnd() * 3), items = [], total = 0;
    for (var j = 0; j < n; j++) {
      var p = sellable[Math.floor(rnd() * sellable.length)], q = 1 + Math.floor(rnd() * Math.min(2, p.limit || 2));
      var it = { id: p.id, q: q }; if (p.made) it.make = MD.make[Math.min(3, Math.floor(rnd() * 4))];
      items.push(it); total += p.price * q;
    }
    var st = ago <= 1 ? (rnd() < .6 ? 'PAID' : 'PREPARING') : ago <= 4 ? STATUSES[Math.floor(rnd() * 3)] : (rnd() < .9 ? 'DELIVERED' : 'CANCELLED');
    var trk = (st === 'SHIPPED' || st === 'DELIVERED') ? '60' + String(Math.floor(rnd() * 1e10)).padStart(10, '0') : '';
    orders.push({ no: 'MD' + ymd(d).replace(/-/g, '').slice(2) + '-' + ('00' + (i + 1)).slice(-3), date: ymd(d), ago: ago, cc: cc, name: NAMES[cc][Math.floor(rnd() * NAMES[cc].length)], items: items, total: total, status: st, tracking: trk });
  }
  orders.sort(function (a, b) { return a.ago - b.ago || (a.no < b.no ? 1 : -1); });
  var RT = [
    { no: 'RQ-2612-01', order: orders[10].no, type: 'R_EX', item: 'a02', reason: { ko: '사이즈 교환 (M → L)', en: 'Size exchange (M → L)' }, st: 'RS_REQ' },
    { no: 'RQ-2612-02', order: orders[14].no, type: 'R_RF', item: 'a04', reason: { ko: '봉제 불량 · 사진 첨부', en: 'Stitching defect · Photo attached' }, st: 'RS_PICK' },
    { no: 'RQ-2612-03', order: orders[20].no, type: 'R_EX', item: 'a07', reason: { ko: '구성품 누락 (시리얼 카드)', en: 'Missing serial card' }, st: 'RS_CHECK' }
  ];
  var RS = ['RS_REQ', 'RS_PICK', 'RS_CHECK', 'RS_DONE'];
  var ui = { q: '', artist: 'all', cat: 'all', ost: 'all', sel: {} };

  function stockState(p) { return p.stock <= 0 ? 'out' : p.stock < p.safety ? 'low' : 'ok'; }
  function suggest(p) { return Math.max(0, p.safety * 2 - p.stock); }
  function name(id) { var p = App.product(id); return p ? L(p.name) : id; }
  function live() { return orders.filter(function (o) { return o.status !== 'CANCELLED'; }); }
  function tracked(p) { return p.status !== 'UPCOMING' && !p.free && !p.made; }
  function opts(list, cur) { return list.map(function (s) { return '<option value="' + s + '"' + (cur === s ? ' selected' : '') + '>' + t(s) + '</option>'; }).join(''); }

  function dashboard() {
    var lv = live(), todayS = 0, monthS = 0, toShip = 0, days = [], sold = {};
    for (var k = 6; k >= 0; k--) days.push({ d: ymd(new Date(today.getTime() - k * 864e5)), v: 0 });
    lv.forEach(function (o) {
      if (o.ago === 0) todayS += o.total;
      if (o.date.slice(0, 7) === ymd(today).slice(0, 7)) monthS += o.total;
      days.forEach(function (x) { if (x.d === o.date) x.v += o.total; });
      o.items.forEach(function (it) { sold[it.id] = (sold[it.id] || 0) + it.q; });
    });
    orders.forEach(function (o) { if (o.status === 'PAID' || o.status === 'PREPARING') toShip++; });
    var low = P.filter(function (p) { return tracked(p) && stockState(p) !== 'ok'; });
    var h = '<div class="kpis"><div class="kpi"><span>' + t('todaySales') + '</span><b>' + money(todayS) + '</b></div>' +
      '<div class="kpi"><span>' + t('monthSales') + '</span><b>' + money(monthS) + '</b></div>' +
      '<div class="kpi"><span>' + t('toShip') + '</span><b>' + toShip + ' ' + t('count') + '</b></div>' +
      '<div class="kpi warn"><span>' + t('lowStock') + '</span><b>' + low.length + ' ' + t('count') + '</b></div></div>';
    var max = Math.max.apply(null, days.map(function (x) { return x.v; })) || 1, W = 560, H = 220, bw = 52, gap = (W - 40 - bw * 7) / 6;
    var svg = '<svg viewBox="0 0 ' + W + ' ' + (H + 40) + '" role="img" aria-label="' + t('sales7') + '">';
    days.forEach(function (x, i) {
      var bh = Math.round((x.v / max) * (H - 30)), xx = 20 + i * (bw + gap), y = H - bh;
      svg += '<rect x="' + xx + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="4" fill="' + (i === 6 ? '#1F4FD8' : '#141414') + '"><title>' + x.d + ' ' + money(x.v) + '</title></rect>';
      svg += '<text x="' + (xx + bw / 2) + '" y="' + (y - 6) + '" text-anchor="middle" font-size="12" fill="#55524c">' + (x.v ? money(x.v).replace(/(\.\d\d)$/, '') : '') + '</text>';
      svg += '<text x="' + (xx + bw / 2) + '" y="' + (H + 22) + '" text-anchor="middle" font-size="13" fill="#141414">' + x.d.slice(5) + '</text>';
    });
    svg += '<line x1="10" x2="' + (W - 10) + '" y1="' + H + '" y2="' + H + '" stroke="#e6e3dc"/></svg>';
    var top = Object.keys(sold).sort(function (a, b) { return sold[b] - sold[a]; }).slice(0, 5);
    h += '<div class="two"><div class="panel chart"><h2>' + t('sales7') + '</h2>' + svg + '</div>' +
      '<div class="panel"><h2>' + t('topProducts') + '</h2><ul class="list">' +
      top.map(function (id, i) { return '<li><span>' + (i + 1) + '. ' + esc(name(id)) + '</span><b>' + sold[id] + ' ' + t('ea') + '</b></li>'; }).join('') + '</ul></div></div>';
    h += '<div class="panel" style="margin-top:14px"><h2>' + t('reorder') + (low.length ? '<button type="button" class="btn" style="height:38px;font-size:14px;padding:0 14px" id="ra">' + t('reorderAll') + '</button>' : '') + '</h2>';
    if (!low.length) h += '<p style="color:var(--sub);margin:0">' + t('none') + '</p>';
    else h += '<div class="tbl"><table><thead><tr><th>' + t('items') + '</th><th>' + t('stock') + '</th><th>' + t('safety') + '</th><th>' + t('stockState') + '</th><th>' + t('suggest') + '</th></tr></thead><tbody>' +
      low.map(function (p) { var s = stockState(p); return '<tr><td class="nm">' + esc(L(p.name)) + '</td><td>' + p.stock + '</td><td>' + p.safety + '</td><td><span class="st st-' + s + '">' + t(s) + '</span></td><td><b>' + suggest(p) + '</b></td></tr>'; }).join('') + '</tbody></table></div>';
    return h + '</div>';
  }

  function chips(key, cur, list) {
    return '<div class="tabs">' + list.map(function (x) { return '<button type="button" data-' + key + '="' + x[0] + '" class="' + (cur === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function products() {
    var h = '<div class="filters"><input type="search" id="q" placeholder="' + t('search') + '" value="' + esc(ui.q) + '" aria-label="' + t('search') + '">' +
      chips('ar', ui.artist, [['all', t('all')]].concat(MD.artists.map(function (a) { return [a.id, a.name]; }))) +
      chips('ct', ui.cat, [['all', t('all')]].concat(MD.cats.map(function (c) { return [c, t(c)]; }))) +
      '<div class="abtns" style="margin-left:auto"><button type="button" class="btn ghost" id="dls">' + t('dlStock') + '</button></div></div>' +
      '<div class="panel"><div class="tbl"><table><thead><tr><th></th><th>' + t('items') + '</th><th>' + t('artist') + '</th><th>' + t('category') + '</th><th>' + t('status') + '</th><th>' + t('price') + '</th><th>' + t('limit') + '</th><th>' + t('stock') + '</th><th>' + t('safety') + '</th><th>' + t('stockState') + '</th><th>' + t('suggest') + '</th></tr></thead><tbody id="rows">' + rows() + '</tbody></table></div></div>';
    return h;
  }
  function filtered() {
    var q = ui.q.toLowerCase();
    return P.filter(function (p) {
      return (ui.artist === 'all' || p.artist === ui.artist) && (ui.cat === 'all' || p.cat === ui.cat) && (!q || (p.name.ko + p.name.en + p.id).toLowerCase().indexOf(q) > -1);
    });
  }
  function rows() {
    return filtered().map(function (p) {
      var s = stockState(p), so = opts(['ON_SALE', 'PRE_ORDER', 'SOLD_OUT', 'UPCOMING'], p.status);
      var stockCell = p.free ? '-' : p.made ? t('made') : '<span class="sbtn"><button type="button" data-sd="' + p.id + '" aria-label="-10">−</button><b>' + p.stock + '</b><button type="button" data-si="' + p.id + '" aria-label="+10">+</button></span>';
      return '<tr><td>' + App.img(App.pimg(p, IMG), '', 'th pc pc-' + p.cat) + '</td><td class="nm">' + esc(L(p.name)) + '<br><small style="color:var(--sub);font-weight:500">' + p.id + (p.ship ? ' · ' + t('shipDate') + ' ' + p.ship : '') + '</small></td><td>' + App.artist(p.artist).name + '</td><td>' + t(p.cat) + '</td>' +
        '<td><select data-st="' + p.id + '" aria-label="' + t('status') + '">' + so + '</select></td><td>' + (p.free ? t('freeEntry') : money(p.price)) + '</td><td>' + (p.free ? '-' : p.limit || '-') + '</td>' +
        '<td>' + stockCell + '</td><td>' + (tracked(p) ? p.safety : '-') + '</td><td>' + (tracked(p) ? '<span class="st st-' + s + '">' + t(s) + '</span>' : '-') + '</td><td>' + (tracked(p) && suggest(p) || '-') + '</td></tr>';
    }).join('') || '<tr><td colspan="11" style="color:var(--sub)">' + t('none') + '</td></tr>';
  }

  function ordersView() {
    var h = '<div class="filters">' + chips('os', ui.ost, ['all'].concat(STATUSES).map(function (s) {
      var n = s === 'all' ? orders.length : orders.filter(function (o) { return o.status === s; }).length; return [s, t(s) + ' ' + n];
    })) + '<div class="abtns" style="margin-left:auto"><button type="button" class="btn ghost" id="up">' + t('excelUp') + '</button><button type="button" class="btn ghost" id="dlo">' + t('dlOrders') + '</button></div></div>';
    var nsel = Object.keys(ui.sel).filter(function (k) { return ui.sel[k]; }).length;
    h += '<div class="bulk"><b>' + t('selected') + ' ' + nsel + '</b><span>' + t('bulkTo') + '</span><select id="bst">' + opts(STATUSES, 'SHIPPED') + '</select><button type="button" class="btn" id="bap">' + t('apply') + '</button></div>';
    h += '<div class="panel"><div class="tbl"><table><thead><tr><th><input type="checkbox" id="all" aria-label="all"></th><th>' + t('order') + '</th><th>' + t('date') + '</th><th>' + t('customer') + '</th><th>' + t('country') + '</th><th>' + t('items') + '</th><th>' + t('amount') + '</th><th>' + t('status') + '</th><th>' + t('tracking') + '</th></tr></thead><tbody>';
    var list = orders.filter(function (o) { return ui.ost === 'all' || o.status === ui.ost; });
    h += list.map(function (o) {
      var first = name(o.items[0].id) + (o.items.length > 1 ? ' +' + (o.items.length - 1) : '');
      return '<tr><td><input type="checkbox" data-sel="' + o.no + '"' + (ui.sel[o.no] ? ' checked' : '') + ' aria-label="' + o.no + '"></td><td><b>' + o.no + '</b></td><td>' + o.date + '</td><td>' + esc(o.name) + '</td><td>' + o.cc + '</td><td class="nm" style="font-weight:500">' + esc(first) + '</td><td><b>' + money(o.total) + '</b></td>' +
        '<td><select class="o-' + o.status + '" data-on="' + o.no + '" aria-label="' + t('status') + '">' + opts(STATUSES, o.status) + '</select></td>' +
        '<td><input class="trk" data-trk="' + o.no + '" value="' + esc(o.tracking) + '" placeholder="' + t('trackIn') + '" aria-label="' + t('tracking') + '"></td></tr>';
    }).join('') || '<tr><td colspan="9" style="color:var(--sub)">' + t('none') + '</td></tr>';
    return h + '</tbody></table></div></div>';
  }

  function makingView() {
    var rowsH = '';
    orders.forEach(function (o) {
      if (o.status === 'CANCELLED') return;
      o.items.forEach(function (it, k) {
        var p = App.product(it.id); if (!p || !p.made) return;
        rowsH += '<tr><td><b>' + o.no + '</b></td><td>' + o.date + '</td><td class="nm">' + esc(L(p.name)) + ' × ' + it.q + '</td><td>' + (p.ship || '-') + '</td>' +
          '<td><select data-mk="' + o.no + '|' + k + '" aria-label="' + t('makeStep') + '">' + opts(MD.make, it.make || 'M_RECEIVED') + '</select></td><td>' + t(o.status) + '</td></tr>';
      });
    });
    var cnt = MD.make.map(function (s) { var n = 0; orders.forEach(function (o) { if (o.status !== 'CANCELLED') o.items.forEach(function (it) { if (it.make === s) n++; }); }); return '<div class="kpi"><span>' + t(s) + '</span><b>' + n + ' ' + t('count') + '</b></div>'; }).join('');
    return '<div class="kpis" style="margin-bottom:14px">' + cnt + '</div><div class="panel"><div class="tbl"><table><thead><tr><th>' + t('order') + '</th><th>' + t('date') + '</th><th>' + t('items') + '</th><th>' + t('shipDate') + '</th><th>' + t('makeStep') + '</th><th>' + t('shipStep') + '</th></tr></thead><tbody>' +
      (rowsH || '<tr><td colspan="6" style="color:var(--sub)">' + t('none') + '</td></tr>') + '</tbody></table></div></div>';
  }

  function returnsView() {
    return '<div class="panel"><div class="tbl"><table><thead><tr><th>' + t('reqNo') + '</th><th>' + t('order') + '</th><th>' + t('reqType') + '</th><th>' + t('items') + '</th><th>' + t('reason') + '</th><th>' + t('status') + '</th></tr></thead><tbody>' +
      RT.map(function (r) {
        return '<tr><td><b>' + r.no + '</b></td><td>' + r.order + '</td><td>' + t(r.type) + '</td><td class="nm">' + esc(name(r.item)) + '</td><td class="nm" style="font-weight:500">' + esc(L(r.reason)) + '</td>' +
          '<td><select data-rt="' + r.no + '" aria-label="' + t('status') + '">' + opts(RS, r.st) + '</select></td></tr>';
      }).join('') + '</tbody></table></div></div>';
  }

  function bannersView() {
    var h = '<div class="panel"><h2>' + t('bannerList') + '</h2><div class="tbl"><table><thead><tr><th>#</th><th>' + t('image') + '</th><th>' + t('title') + '</th><th>' + t('link') + '</th><th>' + t('show') + '</th></tr></thead><tbody>' +
      BN.map(function (b, i) {
        return '<tr><td>' + (i + 1) + '</td><td><code>' + esc(b.img.replace('img/banners/', '')) + '</code></td><td class="nm">' + esc(L(b.kicker)) + ' · ' + esc(L(b.title)) + '</td><td><code>' + esc(b.href) + '</code></td>' +
          '<td><input type="checkbox" class="tog" data-bn="' + b.id + '"' + (b.on ? ' checked' : '') + ' aria-label="' + t('show') + '"></td></tr>';
      }).join('') + '</tbody></table></div></div>';
    h += '<div class="panel" style="margin-top:14px"><h2>' + t('eventList') + '</h2><div class="tbl"><table><thead><tr><th>' + t('title') + '</th><th>' + t('period') + '</th><th>' + t('cond') + '</th><th>' + t('announce') + '</th><th>' + t('show') + '</th></tr></thead><tbody>' +
      EV.map(function (e) {
        return '<tr><td class="nm"><span class="swatch" style="background:' + e.color + '"></span>' + esc(L(e.title)) + '</td><td>' + e.period + '</td><td class="nm" style="font-weight:500">' + esc(L(e.cond)) + '</td><td>' + e.announce + '</td>' +
          '<td><input type="checkbox" class="tog" data-evt="' + e.id + '"' + (e.on ? ' checked' : '') + ' aria-label="' + t('show') + '"></td></tr>';
      }).join('') + '</tbody></table></div></div>';
    return h;
  }

  function render() {
    var r = (location.hash || '#/').slice(2);
    var pages = [['', 'dashboard'], ['products', 'inventory'], ['orders', 'orders'], ['making', 'making'], ['returns', 'returns'], ['banners', 'bannersAdm']];
    var cur = pages.filter(function (p) { return p[0] === r; })[0] || pages[0];
    document.getElementById('concept').innerHTML = '<span>' + t('banner') + '</span><span class="lk"><a href="../../">← Portfolio</a><a href="../">' + t('shopLink') + ' →</a></span>';
    document.getElementById('side').innerHTML = '<a class="logo" href="#/">MD ADMIN</a>' +
      pages.map(function (p) { return '<a href="#/' + p[0] + '" class="' + (p === cur ? 'on' : '') + '">' + t(p[1]) + '</a>'; }).join('');
    var body = { products: products, orders: ordersView, making: makingView, returns: returnsView, banners: bannersView }[cur[0]];
    document.getElementById('app').innerHTML = '<div class="abar"><div><h1>' + t(cur[1]) + '</h1><span class="demo" style="margin-left:0">' + t('demoData') + '</span></div><div class="tools">' + App.controls(render) + '</div></div>' + (body ? body() : dashboard());
    bind();
  }
  function bind() {
    var q = document.getElementById('q');
    if (q) q.oninput = function () { ui.q = q.value; document.getElementById('rows').innerHTML = rows(); bindRows(); };
    document.querySelectorAll('[data-ar]').forEach(function (b) { b.onclick = function () { ui.artist = b.dataset.ar; render(); }; });
    document.querySelectorAll('[data-ct]').forEach(function (b) { b.onclick = function () { ui.cat = b.dataset.ct; render(); }; });
    document.querySelectorAll('[data-os]').forEach(function (b) { b.onclick = function () { ui.ost = b.dataset.os; ui.sel = {}; render(); }; });
    document.querySelectorAll('[data-on]').forEach(function (s) { s.onchange = function () { orders.forEach(function (o) { if (o.no === s.dataset.on) o.status = s.value; }); render(); }; });
    document.querySelectorAll('[data-sel]').forEach(function (c) { c.onchange = function () { ui.sel[c.dataset.sel] = c.checked; render(); }; });
    var all = document.getElementById('all');
    if (all) all.onchange = function () { document.querySelectorAll('[data-sel]').forEach(function (c) { ui.sel[c.dataset.sel] = all.checked; }); render(); };
    var bap = document.getElementById('bap');
    if (bap) bap.onclick = function () {
      var to = document.getElementById('bst').value, n = 0;
      orders.forEach(function (o) { if (ui.sel[o.no]) { o.status = to; n++; } });
      if (!n) return App.toast(t('noneSel'));
      ui.sel = {}; App.toast(t('applied') + ' · ' + n + ' ' + t('count')); render();
    };
    document.querySelectorAll('[data-trk]').forEach(function (i) { i.onchange = function () { orders.forEach(function (o) { if (o.no === i.dataset.trk) o.tracking = i.value.trim(); }); }; });
    var up = document.getElementById('up'); if (up) up.onclick = function () { App.toast(t('upDemo')); };
    var dlo = document.getElementById('dlo');
    if (dlo) dlo.onclick = function () {
      var rowsC = [[t('order'), t('date'), t('customer'), t('country'), t('items'), t('qty'), t('amount'), t('status'), t('tracking')]];
      orders.forEach(function (o) { o.items.forEach(function (it, k) { rowsC.push([o.no, o.date, o.name, o.cc, name(it.id), it.q, k ? '' : o.total, t(o.status), o.tracking]); }); });
      App.csv('md_orders_' + ymd(today) + '.csv', rowsC);
    };
    var dls = document.getElementById('dls');
    if (dls) dls.onclick = function () {
      var rowsC = [['ID', t('items'), t('artist'), t('category'), t('status'), t('price'), t('stock'), t('safety'), t('suggest')]];
      filtered().forEach(function (p) { rowsC.push([p.id, L(p.name), App.artist(p.artist).name, t(p.cat), t(p.status), p.price, tracked(p) ? p.stock : '', tracked(p) ? p.safety : '', tracked(p) ? suggest(p) : '']); });
      App.csv('md_stock_' + ymd(today) + '.csv', rowsC);
    };
    document.querySelectorAll('[data-mk]').forEach(function (s) { s.onchange = function () { var a = s.dataset.mk.split('|'); orders.forEach(function (o) { if (o.no === a[0]) o.items[+a[1]].make = s.value; }); render(); }; });
    document.querySelectorAll('[data-rt]').forEach(function (s) { s.onchange = function () { RT.forEach(function (r) { if (r.no === s.dataset.rt) r.st = s.value; }); }; });
    document.querySelectorAll('[data-bn]').forEach(function (c) { c.onchange = function () { BN.forEach(function (b) { if (b.id === c.dataset.bn) b.on = c.checked; }); }; });
    document.querySelectorAll('[data-evt]').forEach(function (c) { c.onchange = function () { EV.forEach(function (e) { if (e.id === c.dataset.evt) e.on = c.checked; }); }; });
    var ra = document.getElementById('ra');
    if (ra) ra.onclick = function () { P.forEach(function (p) { if (tracked(p) && stockState(p) !== 'ok') { p.stock += suggest(p); if (p.status === 'SOLD_OUT') p.status = 'ON_SALE'; } }); App.toast(t('reordered')); render(); };
    bindRows();
  }
  function find(id) { return P.filter(function (p) { return p.id === id; })[0]; }
  function bindRows() {
    function upd() { document.getElementById('rows').innerHTML = rows(); bindRows(); }
    document.querySelectorAll('[data-si]').forEach(function (b) { b.onclick = function () { find(b.dataset.si).stock += 10; upd(); }; });
    document.querySelectorAll('[data-sd]').forEach(function (b) { b.onclick = function () { var p = find(b.dataset.sd); p.stock = Math.max(0, p.stock - 10); upd(); }; });
    document.querySelectorAll('[data-st]').forEach(function (s) { s.onchange = function () { find(s.dataset.st).status = s.value; upd(); }; });
  }
  window.addEventListener('hashchange', function () { render(); window.scrollTo(0, 0); });
  render();
})();
