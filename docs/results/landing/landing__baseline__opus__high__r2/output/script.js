(function () {
  'use strict';
  var fmt = function (n) { return Math.round(n).toLocaleString('ko-KR'); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- nav border on scroll ---------- */
  var nav = document.querySelector('.nav');
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal, .receipt-wrap');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var el = e.target;
          // stagger siblings
          var sibs = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); }) : [];
          var idx = Math.max(0, sibs.indexOf(el));
          el.style.transitionDelay = (Math.min(idx, 5) * 80) + 'ms';
          el.classList.add('in');
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- item filter ---------- */
  var chips = document.querySelectorAll('.chip[data-filter]');
  var items = document.querySelectorAll('.item');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      var f = chip.getAttribute('data-filter');
      items.forEach(function (it) {
        var show = f === 'all' || it.getAttribute('data-cat') === f;
        it.hidden = !show;
        if (show) it.classList.add('in');
      });
    });
  });

  /* ---------- number tween ---------- */
  function tween(el, to, suffix) {
    suffix = suffix || '';
    var from = parseInt((el.getAttribute('data-v') || '0'), 10);
    el.setAttribute('data-v', String(to));
    if (reduce || from === to) { el.textContent = fmt(to) + suffix; return; }
    var start = null, dur = 450;
    function step(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- earnings calculator ---------- */
  var range = document.getElementById('days');
  var daysOut = document.getElementById('daysOut');
  var netOut = document.getElementById('netOut');
  var grossOut = document.getElementById('grossOut');
  var feeOut = document.getElementById('feeOut');
  var yearOut = document.getElementById('yearOut');
  var boxes = document.querySelectorAll('.calc-item input');

  function calc() {
    var days = parseInt(range.value, 10);
    var sum = 0;
    boxes.forEach(function (b) { if (b.checked) sum += parseInt(b.value, 10); });
    var gross = sum * days;
    var fee = Math.round(gross * 0.1);
    var net = gross - fee;
    daysOut.textContent = days;
    range.style.setProperty('--p', ((days - 1) / 14 * 100) + '%');
    tween(netOut, net);
    grossOut.textContent = fmt(gross) + '원';
    feeOut.textContent = (fee ? '−' : '') + fmt(fee) + '원';
    tween(yearOut, net * 12, '원');
  }
  if (range) {
    netOut.setAttribute('data-v', '0');
    range.addEventListener('input', calc);
    boxes.forEach(function (b) { b.addEventListener('change', calc); });
    calc();
  }

  /* ---------- pre-registration tally ---------- */
  var dongs = [
    { name: '망원동', n: 1284 }, { name: '성산동', n: 1107 }, { name: '합정동', n: 812 },
    { name: '서교동', n: 702 }, { name: '연남동', n: 640 }, { name: '상암동', n: 590 },
    { name: '공덕동', n: 455 }, { name: '아현동', n: 310 }
  ];
  var GOAL = 1000;
  var tally = document.getElementById('tally');
  var totalOut = document.getElementById('totalOut');
  var extra = 0;

  function renderTally(bumpName) {
    tally.innerHTML = '';
    dongs.forEach(function (d) {
      var open = d.n >= GOAL;
      var li = document.createElement('li');
      if (open) li.className = 'open';
      if (d.name === bumpName) li.classList.add('bump');
      li.innerHTML =
        '<span class="nm">' + d.name + '</span>' +
        '<span class="bar" role="img" aria-label="' + d.name + ' ' + fmt(d.n) + '명 / 목표 ' + fmt(GOAL) + '명"><i data-w="' + Math.min(100, d.n / GOAL * 100) + '"></i></span>' +
        '<span class="num">' + (open ? '오픈 확정' : fmt(d.n) + '명') + '</span>';
      tally.appendChild(li);
    });
    var total = dongs.reduce(function (s, d) { return s + d.n; }, 0) + extra;
    totalOut.textContent = fmt(total);
  }
  function fillBars() {
    tally.querySelectorAll('.bar i').forEach(function (i) { i.style.width = i.getAttribute('data-w') + '%'; });
  }
  if (tally) {
    renderTally();
    if ('IntersectionObserver' in window) {
      var tio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { setTimeout(fillBars, 150); tio.disconnect(); }
      }, { threshold: 0.3 });
      tio.observe(tally);
    } else { fillBars(); }
  }

  /* ---------- form ---------- */
  var form = document.getElementById('joinForm');
  var phone = document.getElementById('phone');
  var dong = document.getElementById('dong');
  var agree = document.getElementById('agree');
  var msg = document.getElementById('formMsg');

  if (phone) {
    phone.addEventListener('input', function () {
      var d = phone.value.replace(/\D/g, '').slice(0, 11);
      var out = d;
      if (d.length > 3 && d.length <= 7) out = d.slice(0, 3) + '-' + d.slice(3);
      else if (d.length > 7) out = d.slice(0, 3) + '-' + d.slice(3, d.length - 4) + '-' + d.slice(-4);
      phone.value = out;
      phone.classList.remove('err');
    });
    dong.addEventListener('change', function () { dong.classList.remove('err'); });
  }

  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var digits = phone.value.replace(/\D/g, '');
      phone.classList.remove('err'); dong.classList.remove('err');
      if (!/^01[016789]\d{7,8}$/.test(digits)) {
        phone.classList.add('err'); msg.textContent = '휴대폰 번호를 다시 확인해 주세요.'; phone.focus(); return;
      }
      if (!dong.value) {
        dong.classList.add('err'); msg.textContent = '우리 동네를 선택해 주세요.'; dong.focus(); return;
      }
      if (!agree.checked) {
        msg.textContent = '개인정보 수집·이용에 동의해 주세요.'; agree.focus(); return;
      }
      var chosen = dong.value;
      var target = null;
      dongs.forEach(function (d) { if (d.name === chosen) target = d; });
      var place;
      if (target) { target.n += 1; place = chosen + ' ' + fmt(target.n) + '번째 이웃'; }
      else { extra += 1; place = '마포구 이웃'; }
      renderTally(chosen); fillBars();

      form.classList.add('done');
      form.innerHTML =
        '<div class="done-ico"><svg><use href="#i-check"/></svg></div>' +
        '<h3>등록 완료! ' + place + '이에요.</h3>' +
        '<p>출시되면 문자로 가장 먼저 알려드릴게요.<br>첫 대여 3회 무료 쿠폰도 함께 보내드려요.</p>';
    });
  }

  /* ---------- mobile sticky CTA ---------- */
  var mCta = document.getElementById('mCta');
  var hero = document.getElementById('hero');
  var join = document.getElementById('join');
  if (mCta && 'IntersectionObserver' in window) {
    var heroVis = true, joinVis = false;
    var update = function () { mCta.classList.toggle('show', !heroVis && !joinVis); };
    new IntersectionObserver(function (en) { heroVis = en[0].isIntersecting; update(); }, { threshold: 0.05 }).observe(hero);
    new IntersectionObserver(function (en) { joinVis = en[0].isIntersecting; update(); }, { threshold: 0 }).observe(join);
  }
})();
