/* ADMIN · #/ dashboard · #/products · #/orders · in-memory demo data */
(function () {
  var t = App.t, L = App.L, esc = App.esc, money = App.money;
  var P = JSON.parse(JSON.stringify(MD.products));
  var IMG = '../img/products/';
  var seed = 20261208;
  function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
  var STATUSES = ['PAID', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  var NAMES = { KR: ['김*연', '이*준', '박*아', '최*우', '정*민', '한*서'], US: ['J. Miller', 'A. Brown', 'K. Davis', 'S. Wilson'], JP: ['佐藤 *', '鈴木 *', '高橋 *', '田中 *'] };
  var sellable = P.filter(function (p) { return p.status !== 'UPCOMING'; });
  var today = new Date(); today.setHours(12, 0, 0, 0);
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var orders = [];
  for (var i = 0; i < 48; i++) {
    var ago = Math.floor(rnd() * 14), d = new Date(today.getTime() - ago * 864e5);
    var cc = ['KR', 'KR', 'KR', 'US', 'JP'][Math.floor(rnd() * 5)];
    var n = 1 + Math.floor(rnd() * 3), items = [], total = 0;
    for (var j = 0; j < n; j++) { var p = sellable[Math.floor(rnd() * sellable.length)], q = 1 + Math.floor(rnd() * 2); items.push({ id: p.id, q: q }); total += p.price * q; }
    var st = ago <= 1 ? (rnd() < .6 ? 'PAID' : 'PREPARING') : ago <= 4 ? STATUSES[Math.floor(rnd() * 3)] : (rnd() < .9 ? 'DELIVERED' : 'CANCELLED');
    orders.push({ no: 'MD' + ymd(d).replace(/-/g, '').slice(2) + '-' + ('00' + (i + 1)).slice(-3), date: ymd(d), ago: ago, cc: cc, name: NAMES[cc][Math.floor(rnd() * NAMES[cc].length)], items: items, total: total, status: st });
  }
  orders.sort(function (a, b) { return a.ago - b.ago || (a.no < b.no ? 1 : -1); });
  var ui = { q: '', artist: 'all', ost: 'all' };

  function stockState(p) { return p.stock <= 0 ? 'out' : p.stock < p.safety ? 'low' : 'ok'; }
  function suggest(p) { return Math.max(0, p.safety * 2 - p.stock); }
  function name(id) { var p = App.product(id); return p ? L(p.name) : id; }
  function live() { return orders.filter(function (o) { return o.status !== 'CANCELLED'; }); }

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
    var low = P.filter(function (p) { return p.status !== 'UPCOMING' && stockState(p) !== 'ok'; });
    var h = '<div class="kpis"><div class="kpi"><span>' + t('todaySales') + '</span><b>' + money(todayS) + '</b></div>' +
      '<div class="kpi"><span>' + t('monthSales') + '</span><b>' + money(monthS) + '</b></div>' +
      '<div class="kpi"><span>' + t('toShip') + '</span><b>' + toShip + ' ' + t('count') + '</b></div>' +
      '<div class="kpi warn"><span>' + t('lowStock') + '</span><b>' + low.length + ' ' + t('count') + '</b></div></div>';
    var max = Math.max.apply(null, days.map(function (x) { return x.v; })) || 1, W = 560, H = 220, bw = 52, gap = (W - 40 - bw * 7) / 6;
    var svg = '<svg viewBox="0 0 ' + W + ' ' + (H + 40) + '" role="img" aria-label="' + t('sales7') + '">';
    days.forEach(function (x, i) {
      var bh = Math.round((x.v / max) * (H - 30)), xx = 20 + i * (bw + gap), y = H - bh;
      svg += '<rect x="' + xx + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="4" fill="' + (i === 6 ? '#b8892b' : '#141414') + '"><title>' + x.d + ' ' + money(x.v) + '</title></rect>';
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

  function products() {
    var h = '<div class="filters"><input type="search" id="q" placeholder="' + t('search') + '" value="' + esc(ui.q) + '" aria-label="' + t('search') + '"><div class="tabs">';
    [['all', t('all')]].concat(MD.artists.map(function (a) { return [a.id, a.name]; })).forEach(function (x) {
      h += '<button type="button" data-ar="' + x[0] + '" class="' + (ui.artist === x[0] ? 'on' : '') + '">' + x[1] + '</button>';
    });
    h += '</div></div><div class="panel"><div class="tbl"><table><thead><tr><th></th><th>' + t('items') + '</th><th>' + t('artist') + '</th><th>' + t('status') + '</th><th>' + t('price') + '</th><th>' + t('stock') + '</th><th>' + t('safety') + '</th><th>' + t('stockState') + '</th><th>' + t('suggest') + '</th></tr></thead><tbody id="rows">' + rows() + '</tbody></table></div></div>';
    return h;
  }
  function rows() {
    var q = ui.q.toLowerCase();
    return P.filter(function (p) {
      return (ui.artist === 'all' || p.artist === ui.artist) && (!q || (p.name.ko + p.name.en + p.name.ja + p.id).toLowerCase().indexOf(q) > -1);
    }).map(function (p) {
      var s = stockState(p), opts = ['ON_SALE', 'PRE_ORDER', 'SOLD_OUT', 'UPCOMING'].map(function (o) { return '<option value="' + o + '"' + (p.status === o ? ' selected' : '') + '>' + t(o) + '</option>'; }).join('');
      return '<tr><td>' + App.img(IMG + p.id + '.jpg', '', 'th pc pc-' + p.cat) + '</td><td class="nm">' + esc(L(p.name)) + '<br><small style="color:var(--sub);font-weight:500">' + p.id + '</small></td><td>' + App.artist(p.artist).name + '</td>' +
        '<td><select data-st="' + p.id + '" aria-label="' + t('status') + '">' + opts + '</select></td><td>' + money(p.price) + '</td>' +
        '<td><span class="sbtn"><button type="button" data-sd="' + p.id + '" aria-label="-10">−</button><b>' + p.stock + '</b><button type="button" data-si="' + p.id + '" aria-label="+10">+</button></span></td>' +
        '<td>' + p.safety + '</td><td><span class="st st-' + s + '">' + t(s) + '</span></td><td>' + (suggest(p) || '-') + '</td></tr>';
    }).join('') || '<tr><td colspan="9" style="color:var(--sub)">' + t('none') + '</td></tr>';
  }

  function ordersView() {
    var h = '<div class="filters"><div class="tabs">';
    ['all'].concat(STATUSES).forEach(function (s) {
      var n = s === 'all' ? orders.length : orders.filter(function (o) { return o.status === s; }).length;
      h += '<button type="button" data-os="' + s + '" class="' + (ui.ost === s ? 'on' : '') + '">' + t(s) + ' ' + n + '</button>';
    });
    h += '</div></div><div class="panel"><div class="tbl"><table><thead><tr><th>' + t('order') + '</th><th>' + t('date') + '</th><th>' + t('customer') + '</th><th>' + t('country') + '</th><th>' + t('items') + '</th><th>' + t('amount') + '</th><th>' + t('status') + '</th></tr></thead><tbody>';
    var list = orders.filter(function (o) { return ui.ost === 'all' || o.status === ui.ost; });
    h += list.map(function (o) {
      var first = name(o.items[0].id) + (o.items.length > 1 ? ' +' + (o.items.length - 1) : '');
      var opts = STATUSES.map(function (s) { return '<option value="' + s + '"' + (o.status === s ? ' selected' : '') + '>' + t(s) + '</option>'; }).join('');
      return '<tr><td><b>' + o.no + '</b></td><td>' + o.date + '</td><td>' + esc(o.name) + '</td><td>' + o.cc + '</td><td class="nm" style="font-weight:500">' + esc(first) + '</td><td><b>' + money(o.total) + '</b></td>' +
        '<td><select class="o-' + o.status + '" data-on="' + o.no + '" aria-label="' + t('status') + '">' + opts + '</select></td></tr>';
    }).join('') || '<tr><td colspan="7" style="color:var(--sub)">' + t('none') + '</td></tr>';
    return h + '</tbody></table></div></div>';
  }

  function render() {
    var r = (location.hash || '#/').slice(2);
    var pages = [['', 'dashboard'], ['products', 'inventory'], ['orders', 'orders']];
    var cur = pages.filter(function (p) { return p[0] === r; })[0] || pages[0];
    document.getElementById('concept').innerHTML = '<span>' + t('banner') + '</span><a href="../../">← Portfolio</a><a href="../">' + t('shopLink') + ' →</a>';
    document.getElementById('side').innerHTML = '<a class="logo" href="#/">MD ADMIN<small>DEMO</small></a>' +
      pages.map(function (p) { return '<a href="#/' + p[0] + '" class="' + (p === cur ? 'on' : '') + '">' + t(p[1]) + '</a>'; }).join('');
    var body = cur[0] === 'products' ? products() : cur[0] === 'orders' ? ordersView() : dashboard();
    document.getElementById('app').innerHTML = '<div class="abar"><div><h1>' + t(cur[1]) + '</h1><span class="demo">' + t('demoData') + '</span></div><div class="tools">' + App.controls(render) + '</div></div>' + body +
      '<p class="note" style="text-align:left;margin-top:20px">' + t('rateNote') + '</p>';
    bind();
  }
  function bind() {
    var q = document.getElementById('q');
    if (q) q.oninput = function () { ui.q = q.value; document.getElementById('rows').innerHTML = rows(); bindRows(); };
    document.querySelectorAll('[data-ar]').forEach(function (b) { b.onclick = function () { ui.artist = b.dataset.ar; render(); }; });
    document.querySelectorAll('[data-os]').forEach(function (b) { b.onclick = function () { ui.ost = b.dataset.os; render(); }; });
    document.querySelectorAll('[data-on]').forEach(function (s) { s.onchange = function () { orders.forEach(function (o) { if (o.no === s.dataset.on) o.status = s.value; }); render(); }; });
    var ra = document.getElementById('ra');
    if (ra) ra.onclick = function () { P.forEach(function (p) { if (p.status !== 'UPCOMING' && stockState(p) !== 'ok') { p.stock += suggest(p); if (p.status === 'SOLD_OUT') p.status = 'ON_SALE'; } }); App.toast(t('reordered')); render(); };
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
