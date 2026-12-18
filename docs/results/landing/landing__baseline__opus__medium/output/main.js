(function () {
  var won = function (n) { return n.toLocaleString('ko-KR') + '원'; };

  // nav border on scroll
  var nav = document.querySelector('.nav');
  var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // category filter
  var chips = document.querySelectorAll('.chip');
  var tags = document.querySelectorAll('.tag');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-selected', on);
      });
      tags.forEach(function (t) {
        t.classList.toggle('is-hidden', f !== 'all' && t.dataset.cat !== f);
      });
    });
  });

  // earnings calculator (lender keeps 90%)
  var price = document.getElementById('price');
  var days = document.getElementById('days');
  var calc = function () {
    var p = +price.value, d = +days.value;
    var m = Math.round(p * d * 0.9);
    document.getElementById('priceOut').textContent = won(p);
    document.getElementById('daysOut').textContent = d + '일';
    document.getElementById('earn').textContent = won(m);
    document.getElementById('earnY').textContent = won(m * 12);
  };
  price.addEventListener('input', calc);
  days.addEventListener('input', calc);
  calc();

  // pre-registration form (local demo only)
  var form = document.getElementById('preForm');
  var msg = document.getElementById('formMsg');
  var phone = form.elements.phone;
  phone.addEventListener('input', function () {
    var v = phone.value.replace(/\D/g, '').slice(0, 11);
    phone.value = v.length > 7 ? v.replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3')
      : v.length > 3 ? v.replace(/(\d{3})(\d+)/, '$1-$2') : v;
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.querySelectorAll('.field').forEach(function (f) { f.classList.remove('is-error'); });
    var err = '';
    if (!form.elements.dong.value) { err = '사는 동네를 선택해 주세요.'; form.elements.dong.closest('.field').classList.add('is-error'); }
    else if (!/^01\d-\d{3,4}-\d{4}$/.test(phone.value)) { err = '휴대폰 번호를 확인해 주세요.'; phone.closest('.field').classList.add('is-error'); }
    else if (!form.elements.agree.checked) { err = '알림 수신 동의가 필요해요.'; }
    if (err) { msg.className = 'form__msg err'; msg.textContent = err; return; }
    var dong = form.elements.dong.value;
    form.classList.add('is-done');
    form.querySelector('button').textContent = '등록 완료 ✓';
    form.querySelector('button').disabled = true;
    msg.className = 'form__msg ok';
    msg.textContent = dong + ' 이웃으로 등록됐어요! 오픈 날 문자로 쿠폰을 보내 드릴게요.';
  });

  // reveal on scroll
  var els = document.querySelectorAll('.sec-head, .step, .tag, .guards li, .receipt, .calc, .review, .why__big, .why__body, .form');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      io.observe(el);
    });
  }

  // mobile sticky CTA hides near hero & join sections
  var sticky = document.querySelector('.sticky-cta');
  var join = document.getElementById('join');
  var hero = document.querySelector('.hero');
  var vis = { hero: true, join: false };
  var upd = function () { sticky.classList.toggle('is-hidden', vis.hero || vis.join); };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { vis.hero = e[0].isIntersecting; upd(); }, { threshold: 0.25 }).observe(hero.querySelector('.hero__cta'));
    new IntersectionObserver(function (e) { vis.join = e[0].isIntersecting; upd(); }).observe(join);
  }
  upd();
})();
