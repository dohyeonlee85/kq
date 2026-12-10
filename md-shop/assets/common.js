/* i18n · currency · storage helpers */
(function () {
  var S = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var T = {
    ko: {
      banner: 'Portfolio Concept · Not Official — 지원자 포트폴리오용 시안이며 실제 판매·회사와 무관',
      home: '홈', all: '전체', album: '앨범', tour: '투어', event: '이벤트', season: '시즌그리팅', membership: '멤버십',
      artists: '아티스트', products: '상품', mdshop: 'MD SHOP', events: '진행 이벤트', viewEvent: '이벤트 보기',
      ON_SALE: '판매중', PRE_ORDER: '예약판매', SOLD_OUT: '품절', UPCOMING: '오픈 예정',
      qty: '수량', addCart: '장바구니 담기', added: '장바구니에 담김', components: '구성품', spec: '스펙',
      point: '포인트', cart: '장바구니', empty: '장바구니가 비어 있음', remove: '삭제', subtotal: '상품 금액',
      shipping: '배송비', free: '무료', total: '결제 예정 금액', checkout: '주문하기',
      checkoutNote: '데모 화면 · 결제 기능 없음 · 마이페이지에 주문 1건 생성', freeShip: '50,000원 이상 무료배송', back: '뒤로',
      notFound: '상품 없음', soldOutBtn: '품절', soonBtn: '오픈 알림 (데모)',
      adminLink: 'ADMIN 데모', shopLink: 'SHOP 데모', my: '마이페이지',
      shipDate: '출고 예정일', limit: '1인 구매 수량 제한', limitN: '1인 최대 {n}개', limitHit: '1인 최대 {n}개까지 구매 가능',
      made: '주문 제작', madeNote: '주문 마감 후 제작 · 출고 예정일 순차 배송', autoEntry: '구매 시 자동 응모',
      freeEntry: '무료 응모', entryBtn: '현장 부스 응모 (데모)', period: '기간', cond: '응모 조건', announce: '당첨 발표일', prize: '경품',
      relProducts: '대상 상품', ordered: '주문 완료 (데모) · 마이페이지에서 확인',
      myOrders: '주문 조회', myNote: '로그인 · 연동 없는 데모 화면', orderNo: '주문번호', orderDate: '주문일',
      tracking: '운송장', trackingNone: '출고 전', qrState: 'QR 등록', qrDONE: '등록 완료', qrNONE: '미등록',
      exchange: '교환 신청', refund: '반품 신청', exNote: '데모 · 비활성', shipStep: '배송 단계', makeStep: '주문 제작 단계',
      M_RECEIVED: '주문 접수', M_MAKING: '제작 중', M_CHECK: '검수', M_DONE: '제작 완료',
      dashboard: '대시보드', inventory: '상품/재고', orders: '주문관리', making: '주문 제작', returns: '교환·반품', bannersAdm: '배너·이벤트',
      demoData: '데모 데이터 · 새로고침 시 초기화',
      todaySales: '오늘 매출', monthSales: '이번 달 매출', toShip: '출고 대기', lowStock: '재고 부족',
      sales7: '최근 7일 매출', topProducts: '판매 상위 상품', reorder: '발주 제안', sold: '판매',
      artist: '아티스트', category: '대분류', status: '상태', price: '가격', stock: '재고', safety: '안전재고', stockState: '재고 상태',
      ok: '정상', low: '부족', out: '없음', search: '상품명 검색', suggest: '제안 수량', order: '주문번호',
      date: '주문일', customer: '고객', country: '국가', items: '상품', amount: '금액', count: '건',
      PAID: '결제완료', PREPARING: '상품준비', SHIPPED: '배송중', DELIVERED: '배송완료', CANCELLED: '취소',
      none: '해당 없음', reorderAll: '부족 상품 일괄 발주 (데모)', reordered: '발주 요청 처리됨 (데모)', ea: '개',
      selected: '선택', bulkTo: '선택 주문 상태 변경', apply: '적용', applied: '변경 완료', noneSel: '선택된 주문 없음',
      trackIn: '운송장 번호 입력', excelUp: '운송장 엑셀 일괄 업로드 (데모)', upDemo: '업로드 데모 · 실제 파일 처리 없음',
      dlOrders: '주문 엑셀 다운로드', dlStock: '재고 엑셀 다운로드',
      reqNo: '요청번호', reqType: '유형', reason: '사유', R_EX: '교환', R_RF: '반품',
      RS_REQ: '접수', RS_PICK: '회수 중', RS_CHECK: '검수', RS_DONE: '완료',
      bannerList: '메인 배너', eventList: '진행 이벤트', link: '연결', show: '노출', title: '제목', image: '이미지'
    },
    en: {
      banner: 'Portfolio Concept · Not Official — An applicant portfolio mockup, not affiliated with any company or real sales',
      home: 'Home', all: 'All', album: 'Album', tour: 'Tour', event: 'Event', season: "Season's Greetings", membership: 'Membership',
      artists: 'Artists', products: 'Products', mdshop: 'MD SHOP', events: 'Ongoing events', viewEvent: 'View event',
      ON_SALE: 'On sale', PRE_ORDER: 'Pre-order', SOLD_OUT: 'Sold out', UPCOMING: 'Coming soon',
      qty: 'Qty', addCart: 'Add to cart', added: 'Added to cart', components: 'Contents', spec: 'Spec',
      point: 'Point', cart: 'Cart', empty: 'Your cart is empty', remove: 'Remove', subtotal: 'Subtotal',
      shipping: 'Shipping', free: 'Free', total: 'Estimated total', checkout: 'Checkout',
      checkoutNote: 'Demo · No payment · Creates one order in My page', freeShip: 'Free shipping over ₩50,000', back: 'Back',
      notFound: 'Product not found', soldOutBtn: 'Sold out', soonBtn: 'Notify me (demo)',
      adminLink: 'ADMIN demo', shopLink: 'SHOP demo', my: 'My page',
      shipDate: 'Ships on', limit: 'Purchase limit', limitN: 'Max {n} per person', limitHit: 'Max {n} per person',
      made: 'Made to order', madeNote: 'Produced after order close · Ships in sequence', autoEntry: 'Auto-entry with purchase',
      freeEntry: 'Free entry', entryBtn: 'Enter at venue booth (demo)', period: 'Period', cond: 'How to enter', announce: 'Winners announced', prize: 'Prize',
      relProducts: 'Eligible items', ordered: 'Order placed (demo) · See My page',
      myOrders: 'Orders', myNote: 'Demo screen · No login or integration', orderNo: 'Order No.', orderDate: 'Date',
      tracking: 'Tracking', trackingNone: 'Not shipped', qrState: 'QR', qrDONE: 'Registered', qrNONE: 'Not registered',
      exchange: 'Exchange', refund: 'Return', exNote: 'Demo · Disabled', shipStep: 'Delivery', makeStep: 'Production',
      M_RECEIVED: 'Received', M_MAKING: 'In production', M_CHECK: 'Inspection', M_DONE: 'Completed',
      dashboard: 'Dashboard', inventory: 'Products / Stock', orders: 'Orders', making: 'Production', returns: 'Exchanges / Returns', bannersAdm: 'Banners / Events',
      demoData: 'Demo data · Resets on reload',
      todaySales: 'Sales today', monthSales: 'Sales this month', toShip: 'Awaiting shipment', lowStock: 'Low stock',
      sales7: 'Sales, last 7 days', topProducts: 'Top products', reorder: 'Reorder suggestions', sold: 'Sold',
      artist: 'Artist', category: 'Category', status: 'Status', price: 'Price', stock: 'Stock', safety: 'Safety stock', stockState: 'Stock state',
      ok: 'OK', low: 'Low', out: 'Out', search: 'Search products', suggest: 'Suggested qty', order: 'Order No.',
      date: 'Date', customer: 'Customer', country: 'Country', items: 'Items', amount: 'Amount', count: '',
      PAID: 'Paid', PREPARING: 'Preparing', SHIPPED: 'Shipped', DELIVERED: 'Delivered', CANCELLED: 'Cancelled',
      none: 'None', reorderAll: 'Reorder all low items (demo)', reordered: 'Reorder request sent (demo)', ea: 'pcs',
      selected: 'Selected', bulkTo: 'Change status of selected', apply: 'Apply', applied: 'Updated', noneSel: 'No orders selected',
      trackIn: 'Enter tracking no.', excelUp: 'Bulk upload tracking (Excel, demo)', upDemo: 'Upload demo · No file processing',
      dlOrders: 'Download orders (Excel)', dlStock: 'Download stock (Excel)',
      reqNo: 'Request No.', reqType: 'Type', reason: 'Reason', R_EX: 'Exchange', R_RF: 'Return',
      RS_REQ: 'Requested', RS_PICK: 'Pickup', RS_CHECK: 'Inspection', RS_DONE: 'Done',
      bannerList: 'Main banners', eventList: 'Ongoing events', link: 'Link', show: 'Visible', title: 'Title', image: 'Image'
    }
  };
  var lang = S.get('md_lang', 'ko'); if (!T[lang]) lang = 'ko';
  var cur = S.get('md_cur', 'KRW'); if (!MD.rates[cur]) cur = 'KRW';
  var App = window.App = {
    lang: lang,
    cur: cur,
    store: S,
    t: function (k, n) { var s = (T[App.lang] && T[App.lang][k]) || T.ko[k] || k; return n == null ? s : s.replace('{n}', n); },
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
    event: function (id) { for (var i = 0; i < MD.events.length; i++) if (MD.events[i].id === id) return MD.events[i]; return null; },
    pimg: function (p, base) { return p.img ? base + p.img : ''; },
    img: function (src, label, cls) {
      return '<div class="slot ' + (cls || '') + '" data-label="' + App.esc(label) + '">' + (src ? '<img src="' + src + '" alt="" loading="lazy" onerror="this.remove()">' : '') + '</div>';
    },
    controls: function (onChange) {
      var langs = [['ko', 'KR'], ['en', 'EN']], curs = ['KRW', 'USD', 'JPY'];
      var h = '<div class="ctl" role="group" aria-label="Language">';
      langs.forEach(function (l) { h += '<button type="button" data-lang="' + l[0] + '" class="' + (App.lang === l[0] ? 'on' : '') + '">' + l[1] + '</button>'; });
      h += '</div><div class="ctl" role="group" aria-label="Currency">';
      curs.forEach(function (c) { h += '<button type="button" data-cur="' + c + '" class="' + (App.cur === c ? 'on' : '') + '">' + c + '</button>'; });
      h += '</div>';
      h += '<select class="ctl-m" data-sl aria-label="Language">' + langs.map(function (l) { return '<option value="' + l[0] + '"' + (App.lang === l[0] ? ' selected' : '') + '>' + l[1] + '</option>'; }).join('') + '</select>';
      h += '<select class="ctl-m" data-sc aria-label="Currency">' + curs.map(function (c) { return '<option value="' + c + '"' + (App.cur === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>';
      setTimeout(function () {
        document.querySelectorAll('[data-sl]').forEach(function (s) { s.onchange = function () { App.lang = s.value; S.set('md_lang', App.lang); document.documentElement.lang = App.lang; onChange(); }; });
        document.querySelectorAll('[data-sc]').forEach(function (s) { s.onchange = function () { App.cur = s.value; S.set('md_cur', App.cur); onChange(); }; });
        document.querySelectorAll('[data-lang]').forEach(function (b) { b.onclick = function () { App.lang = b.dataset.lang; S.set('md_lang', App.lang); document.documentElement.lang = App.lang; onChange(); }; });
        document.querySelectorAll('[data-cur]').forEach(function (b) { b.onclick = function () { App.cur = b.dataset.cur; S.set('md_cur', App.cur); onChange(); }; });
      });
      return h;
    },
    toast: function (msg) {
      var el = document.getElementById('toast');
      if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
      el.textContent = msg; el.className = 'show';
      clearTimeout(App._tt); App._tt = setTimeout(function () { el.className = ''; }, 2000);
    },
    csv: function (name, rows) {
      var s = '﻿' + rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv;charset=utf-8' })); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }
  };
  document.documentElement.lang = App.lang;
})();
