/* i18n · currency · storage helpers */
(function () {
  var S = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var T = {
    ko: {
      banner: 'Portfolio Concept · Not Official — 지원자 포트폴리오용 시안이며 실제 판매·회사와 무관',
      home: '홈', all: '전체', online: '온라인 상시', tour: '투어', season: '시즌 한정',
      artists: '아티스트', products: '상품', viewAll: '전체 보기', heroTitle: 'MD SHOP 콘셉트 데모',
      heroSub: '상시 · 투어 · 시즌 한정, 세 갈래로 설계한 아티스트 MD 판매 화면',
      ON_SALE: '판매중', PRE_ORDER: '예약판매', SOLD_OUT: '품절', UPCOMING: '오픈 예정',
      qty: '수량', addCart: '장바구니 담기', added: '장바구니에 담김', components: '구성품', spec: '스펙',
      point: '포인트', cart: '장바구니', empty: '장바구니가 비어 있음', remove: '삭제', subtotal: '상품 금액',
      shipping: '배송비', free: '무료', total: '결제 예정 금액', checkout: '주문하기',
      checkoutNote: '데모 화면 · 결제 기능 없음', freeShip: '50,000원 이상 무료배송', back: '뒤로',
      rateNote: '참고 환율 가정: 1 USD = 1,400 KRW · 1 JPY = 9.4 KRW', notFound: '상품 없음',
      soldOutBtn: '품절', soonBtn: '오픈 알림 (데모)', footer: '더미 데이터 · 포트폴리오 콘셉트',
      adminLink: 'ADMIN 데모', shopLink: 'SHOP 데모',
      dashboard: '대시보드', inventory: '상품/재고', orders: '주문관리', demoData: '데모 데이터 · 새로고침 시 초기화',
      todaySales: '오늘 매출', monthSales: '이번 달 매출', toShip: '출고 대기', lowStock: '재고 부족',
      sales7: '최근 7일 매출', topProducts: '판매 상위 상품', reorder: '발주 제안', sold: '판매',
      artist: '아티스트', status: '상태', price: '가격', stock: '재고', safety: '안전재고', stockState: '재고 상태',
      ok: '정상', low: '부족', out: '없음', search: '상품명 검색', suggest: '제안 수량', order: '주문번호',
      date: '주문일', customer: '고객', country: '국가', items: '상품', amount: '금액', count: '건',
      PAID: '결제완료', PREPARING: '상품준비', SHIPPED: '배송중', DELIVERED: '배송완료', CANCELLED: '취소',
      none: '해당 없음', reorderAll: '부족 상품 일괄 발주 (데모)', reordered: '발주 요청 처리됨 (데모)', ea: '개'
    },
    en: {
      banner: 'Portfolio Concept · Not Official — An applicant portfolio mockup, not affiliated with any company or real sales',
      home: 'Home', all: 'All', online: 'Always online', tour: 'Tour', season: 'Season limited',
      artists: 'Artists', products: 'Products', viewAll: 'View all', heroTitle: 'MD SHOP Concept Demo',
      heroSub: 'An artist MD storefront designed in three lines: always-on, tour, and season limited',
      ON_SALE: 'On sale', PRE_ORDER: 'Pre-order', SOLD_OUT: 'Sold out', UPCOMING: 'Coming soon',
      qty: 'Qty', addCart: 'Add to cart', added: 'Added to cart', components: 'Contents', spec: 'Spec',
      point: 'Point', cart: 'Cart', empty: 'Your cart is empty', remove: 'Remove', subtotal: 'Subtotal',
      shipping: 'Shipping', free: 'Free', total: 'Estimated total', checkout: 'Checkout',
      checkoutNote: 'Demo screen · No payment function', freeShip: 'Free shipping over ₩50,000', back: 'Back',
      rateNote: 'Assumed rates: 1 USD = 1,400 KRW · 1 JPY = 9.4 KRW', notFound: 'Product not found',
      soldOutBtn: 'Sold out', soonBtn: 'Notify me (demo)', footer: 'Dummy data · Portfolio concept',
      adminLink: 'ADMIN demo', shopLink: 'SHOP demo',
      dashboard: 'Dashboard', inventory: 'Products / Stock', orders: 'Orders', demoData: 'Demo data · Resets on reload',
      todaySales: 'Sales today', monthSales: 'Sales this month', toShip: 'Awaiting shipment', lowStock: 'Low stock',
      sales7: 'Sales, last 7 days', topProducts: 'Top products', reorder: 'Reorder suggestions', sold: 'Sold',
      artist: 'Artist', status: 'Status', price: 'Price', stock: 'Stock', safety: 'Safety stock', stockState: 'Stock state',
      ok: 'OK', low: 'Low', out: 'Out', search: 'Search products', suggest: 'Suggested qty', order: 'Order No.',
      date: 'Date', customer: 'Customer', country: 'Country', items: 'Items', amount: 'Amount', count: '',
      PAID: 'Paid', PREPARING: 'Preparing', SHIPPED: 'Shipped', DELIVERED: 'Delivered', CANCELLED: 'Cancelled',
      none: 'None', reorderAll: 'Reorder all low items (demo)', reordered: 'Reorder request sent (demo)', ea: 'pcs'
    },
    ja: {
      banner: 'Portfolio Concept · Not Official — 応募者ポートフォリオ用の試案であり、実際の販売・企業とは無関係',
      home: 'ホーム', all: 'すべて', online: 'オンライン常設', tour: 'ツアー', season: 'シーズン限定',
      artists: 'アーティスト', products: '商品', viewAll: 'すべて見る', heroTitle: 'MD SHOP コンセプトデモ',
      heroSub: '常設・ツアー・シーズン限定の3ラインで設計したアーティストMD販売画面',
      ON_SALE: '販売中', PRE_ORDER: '予約販売', SOLD_OUT: '品切れ', UPCOMING: '近日公開',
      qty: '数量', addCart: 'カートに入れる', added: 'カートに追加済み', components: 'セット内容', spec: '仕様',
      point: 'ポイント', cart: 'カート', empty: 'カートは空です', remove: '削除', subtotal: '商品金額',
      shipping: '送料', free: '無料', total: 'お支払い予定金額', checkout: '注文する',
      checkoutNote: 'デモ画面・決済機能なし', freeShip: '₩50,000以上で送料無料', back: '戻る',
      rateNote: '参考レート仮定：1 USD = 1,400 KRW・1 JPY = 9.4 KRW', notFound: '商品がありません',
      soldOutBtn: '品切れ', soonBtn: '入荷通知（デモ）', footer: 'ダミーデータ・ポートフォリオコンセプト',
      adminLink: 'ADMIN デモ', shopLink: 'SHOP デモ',
      dashboard: 'ダッシュボード', inventory: '商品/在庫', orders: '注文管理', demoData: 'デモデータ・再読み込みで初期化',
      todaySales: '本日の売上', monthSales: '今月の売上', toShip: '出荷待ち', lowStock: '在庫不足',
      sales7: '直近7日の売上', topProducts: '販売上位商品', reorder: '発注提案', sold: '販売',
      artist: 'アーティスト', status: 'ステータス', price: '価格', stock: '在庫', safety: '安全在庫', stockState: '在庫状態',
      ok: '正常', low: '不足', out: 'なし', search: '商品名で検索', suggest: '提案数量', order: '注文番号',
      date: '注文日', customer: '顧客', country: '国', items: '商品', amount: '金額', count: '件',
      PAID: '決済完了', PREPARING: '準備中', SHIPPED: '配送中', DELIVERED: '配達完了', CANCELLED: 'キャンセル',
      none: '該当なし', reorderAll: '不足商品を一括発注（デモ）', reordered: '発注リクエスト送信済み（デモ）', ea: '個'
    }
  };
  var App = window.App = {
    lang: S.get('md_lang', 'ko'),
    cur: S.get('md_cur', 'KRW'),
    store: S,
    t: function (k) { return (T[App.lang] && T[App.lang][k]) || T.ko[k] || k; },
    L: function (o) { return o ? (o[App.lang] || o.ko) : ''; },
    money: function (krw) {
      var c = App.cur, v = krw / MD.rates[c];
      if (c === 'KRW') return '₩' + Math.round(v).toLocaleString('en-US');
      if (c === 'JPY') return '¥' + Math.round(v).toLocaleString('en-US');
      return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },
    esc: function (s) { return String(s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); },
    product: function (id) { for (var i = 0; i < MD.products.length; i++) if (MD.products[i].id === id) return MD.products[i]; return null; },
    artist: function (id) { for (var i = 0; i < MD.artists.length; i++) if (MD.artists[i].id === id) return MD.artists[i]; return null; },
    img: function (src, label, cls) {
      return '<div class="slot ' + (cls || '') + '" data-label="' + App.esc(label) + '"><img src="' + src + '" alt="" loading="lazy" onerror="this.remove()"></div>';
    },
    controls: function (onChange) {
      var langs = [['ko', 'KR'], ['en', 'EN'], ['ja', 'JA']], curs = ['KRW', 'USD', 'JPY'];
      var h = '<div class="ctl" role="group" aria-label="Language">';
      langs.forEach(function (l) { h += '<button type="button" data-lang="' + l[0] + '" class="' + (App.lang === l[0] ? 'on' : '') + '">' + l[1] + '</button>'; });
      h += '</div><div class="ctl" role="group" aria-label="Currency">';
      curs.forEach(function (c) { h += '<button type="button" data-cur="' + c + '" class="' + (App.cur === c ? 'on' : '') + '">' + c + '</button>'; });
      h += '</div>';
      setTimeout(function () {
        document.querySelectorAll('[data-lang]').forEach(function (b) { b.onclick = function () { App.lang = b.dataset.lang; S.set('md_lang', App.lang); document.documentElement.lang = App.lang; onChange(); }; });
        document.querySelectorAll('[data-cur]').forEach(function (b) { b.onclick = function () { App.cur = b.dataset.cur; S.set('md_cur', App.cur); onChange(); }; });
      });
      return h;
    },
    toast: function (msg) {
      var el = document.getElementById('toast');
      if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
      el.textContent = msg; el.className = 'show';
      clearTimeout(App._tt); App._tt = setTimeout(function () { el.className = ''; }, 1800);
    }
  };
  document.documentElement.lang = App.lang;
})();
