/* KQ PORTFOLIO 홈 버튼 · 한 곳 수정 → 세 페이지 반영
   data-mode="fixed" : 화면 왼쪽 위 고정 (제안서)
   그 외              : window.KQ_HOME(href) 로 HTML만 제공 (MD SHOP 상단 메뉴에 삽입) */
(function () {
  var s = document.currentScript, href = (s && s.getAttribute('data-href')) || '../';
  window.KQ_HOME = function (h) { return '<a class="kqhome" href="' + (h || href) + '" aria-label="KQ PORTFOLIO 홈으로 이동">← KQ PORTFOLIO</a>'; };
  if (s && s.getAttribute('data-mode') === 'fixed') {
    var add = function () { var d = document.createElement('div'); d.innerHTML = window.KQ_HOME(); var a = d.firstChild; a.className += ' fixed'; document.body.appendChild(a); };
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', add) : add();
  }
})();
