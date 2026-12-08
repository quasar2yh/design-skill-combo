/* 모음 (Moeum) landing — interactions */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- line icons (64×64) ---------- */
  var S = 'fill="none" stroke="#1C2A22" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
  var ICONS = {
    drill:
      '<svg viewBox="0 0 64 64" aria-hidden="true"><g ' + S + '>' +
      '<rect x="9" y="17" width="34" height="15" rx="6" fill="#FFFCF6"/>' +
      '<rect x="43" y="20" width="7" height="9" rx="1.5" fill="#FFFCF6"/>' +
      '<path d="M50 24.5h9"/>' +
      '<path d="M19 32l-3 15h12l2-15" fill="#FFFCF6"/>' +
      '<rect x="13" y="47" width="19" height="8" rx="2.5" fill="#1C2A22"/>' +
      '<path d="M30 36h3M15 23h8"/></g></svg>',
    tent:
      '<svg viewBox="0 0 64 64" aria-hidden="true"><g ' + S + '>' +
      '<path d="M6 51L32 12l26 39z" fill="#FFFCF6"/>' +
      '<path d="M32 12v-5l6 2.5-6 2.5"/>' +
      '<path d="M32 28l-8 23h16z" fill="#1C2A22"/>' +
      '<path d="M2 51h60"/></g></svg>',
    stroller:
      '<svg viewBox="0 0 64 64" aria-hidden="true"><g ' + S + '>' +
      '<path d="M12 33a20 20 0 0 1 20-20v20z" fill="#1C2A22"/>' +
      '<path d="M12 33h34l-5 11H17z" fill="#FFFCF6"/>' +
      '<path d="M46 33l6-17h5"/>' +
      '<circle cx="20" cy="52" r="5" fill="#FFFCF6"/><circle cx="40" cy="52" r="5" fill="#FFFCF6"/>' +
      '<path d="M22 44l-2 3M38 44l2 3"/></g></svg>',
    projector:
      '<svg viewBox="0 0 64 64" aria-hidden="true"><g ' + S + '>' +
      '<rect x="6" y="24" width="38" height="22" rx="5" fill="#FFFCF6"/>' +
      '<circle cx="33" cy="35" r="6.5" fill="#1C2A22"/><circle cx="33" cy="35" r="2" fill="#FFFCF6" stroke="none"/>' +
      '<path d="M46 30l13-7M46 40l13 7M47 35h12" stroke-dasharray="2 4"/>' +
      '<path d="M12 46v4M38 46v4M13 31h7"/></g></svg>',
    ladder:
      '<svg viewBox="0 0 64 64" aria-hidden="true"><g ' + S + '>' +
      '<path d="M22 6L14 58M42 6l8 52"/>' +
      '<path d="M20.5 16h23M18.6 28h26.8M16.8 40h30.4M15.2 51h33.6"/>' +
      '<rect x="20" y="4" width="24" height="6" rx="2" fill="#1C2A22"/></g></svg>',
    cooler:
      '<svg viewBox="0 0 64 64" aria-hidden="true"><g ' + S + '>' +
      '<path d="M22 24v-7h20v7"/>' +
      '<rect x="7" y="24" width="50" height="30" rx="5" fill="#FFFCF6"/>' +
      '<path d="M7 33h50"/>' +
      '<rect x="27" y="30" width="10" height="7" rx="1.5" fill="#1C2A22"/>' +
      '<path d="M14 44h8"/></g></svg>',
    chair:
      '<svg viewBox="0 0 64 64" aria-hidden="true"><g ' + S + '>' +
      '<path d="M17 10l5 24h20l5-24c-10 4-20 4-30 0z" fill="#FFFCF6"/>' +
      '<path d="M12 34h40"/>' +
      '<path d="M18 34l26 22M46 34L20 56"/>' +
      '<path d="M10 26h11M43 26h11"/></g></svg>',
    carseat:
      '<svg viewBox="0 0 64 64" aria-hidden="true"><g ' + S + '>' +
      '<path d="M20 8h18a6 6 0 0 1 6 6v18l8 10v10H18a6 6 0 0 1-6-6V40l4-8V12a4 4 0 0 1 4-4z" fill="#FFFCF6"/>' +
      '<path d="M24 20h14M28 26v16M36 26v16M22 42h24"/>' +
      '<rect x="27" y="32" width="10" height="6" rx="2" fill="#1C2A22"/></g></svg>'
  };

  function paintIcons(root) {
    (root || document).querySelectorAll('[data-icon]').forEach(function (el) {
      var k = el.getAttribute('data-icon');
      if (ICONS[k] && !el.firstElementChild) el.innerHTML = ICONS[k];
    });
  }
  paintIcons();

  /* ---------- weekly ranking data ---------- */
  var ITEMS = {
    drill:     { name: '충전식 전동드릴',  icon: 'drill',     price: 4000,  deposit: 30000,  c: '#C7D9B0' },
    tent:      { name: '4인용 원터치 텐트', icon: 'tent',      price: 15000, deposit: 100000, c: '#F9C7B3' },
    stroller:  { name: '휴대용 유아차',     icon: 'stroller',  price: 7000,  deposit: 80000,  c: '#D7E6EC' },
    projector: { name: '미니 빔프로젝터',   icon: 'projector', price: 9000,  deposit: 100000, c: '#F5C94B' },
    ladder:    { name: '3단 접이식 사다리', icon: 'ladder',    price: 3000,  deposit: 20000,  c: '#EBE2D0' },
    cooler:    { name: '아이스박스 45L',    icon: 'cooler',    price: 4000,  deposit: 20000,  c: '#D7E6EC' },
    chair:     { name: '캠핑 의자 2개 세트', icon: 'chair',    price: 5000,  deposit: 30000,  c: '#C7D9B0' },
    carseat:   { name: '유아 카시트',       icon: 'carseat',   price: 6000,  deposit: 60000,  c: '#F9C7B3' }
  };

  var WEEKLY = {
    all: [
      ['drill', 47, '비트 12종 세트 포함', '성산동 · 성산시영'],
      ['tent', 38, '성인 4명 · 설치 3분', '상암동 · 월드컵파크'],
      ['stroller', 31, '기내 반입 가능 · 6.2kg', '공덕동 · 래미안'],
      ['projector', 26, '스크린·스피커 포함', '망원동 · 한강아파트'],
      ['ladder', 22, '최대 2.1m · 150kg', '아현동 · 아현역 푸르지오'],
      ['cooler', 19, '보냉 48시간', '합정동 · 합정 마포한강']
    ],
    mangwon: [
      ['projector', 18, '스크린·스피커 포함', '망원동 · 한강아파트'],
      ['drill', 14, '비트 12종 세트 포함', '망원동 · 망원 동아'],
      ['chair', 12, '접이식 · 하중 120kg', '합정동 · 합정 마포한강'],
      ['cooler', 9, '보냉 48시간', '합정동 · 합정 마포한강'],
      ['stroller', 8, '기내 반입 가능 · 6.2kg', '망원동 · 한강아파트'],
      ['ladder', 6, '최대 2.1m · 150kg', '서교동 · 서교 자이']
    ],
    seongsan: [
      ['tent', 24, '성인 4명 · 설치 3분', '상암동 · 월드컵파크'],
      ['drill', 19, '비트 12종 세트 포함', '성산동 · 성산시영'],
      ['chair', 15, '접이식 · 하중 120kg', '성산동 · 성산시영'],
      ['cooler', 11, '보냉 48시간', '상암동 · 월드컵파크'],
      ['carseat', 7, 'ISOFIX · 0~4세', '상암동 · 상암 월드컵'],
      ['projector', 5, '스크린·스피커 포함', '성산동 · 성산 e편한'],
    ],
    gongdeok: [
      ['stroller', 21, '기내 반입 가능 · 6.2kg', '공덕동 · 래미안'],
      ['carseat', 16, 'ISOFIX · 0~4세', '공덕동 · 래미안'],
      ['ladder', 13, '최대 2.1m · 150kg', '아현동 · 아현역 푸르지오'],
      ['drill', 12, '비트 12종 세트 포함', '도화동 · 도화 현대'],
      ['projector', 8, '스크린·스피커 포함', '아현동 · 마포 래미안푸르지오'],
      ['tent', 6, '성인 4명 · 설치 3분', '공덕동 · 공덕 삼성']
    ]
  };

  var TILTS = ['-1.2deg', '0.8deg', '-0.5deg', '1.1deg', '-0.9deg', '0.6deg'];
  var PIN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15s5-4.6 5-8.5A5 5 0 0 0 3 6.5C3 10.4 8 15 8 15z" fill="currentColor"/><circle cx="8" cy="6.5" r="1.8" fill="#FFFCF6"/></svg>';

  function won(n) { return n.toLocaleString('ko-KR'); }

  var tagsEl = document.getElementById('tags');
  function renderWeekly(area) {
    var list = WEEKLY[area] || WEEKLY.all;
    tagsEl.innerHTML = list.map(function (row, i) {
      var it = ITEMS[row[0]];
      return (
        '<article class="tag" data-rank="' + (i + 1) + '" style="--i:' + i + ';--tilt:' + TILTS[i] + '">' +
          '<span class="tag__rank">' + String(i + 1).padStart(2, '0') + '위</span>' +
          '<span class="tag__count">이번 주 ' + row[1] + '회</span>' +
          '<div class="tag__body">' +
            '<div class="tag__icon" style="--c:' + it.c + '">' + ICONS[it.icon] + '</div>' +
            '<div><h3>' + it.name + '</h3><p class="tag__meta">' + row[2] + '</p></div>' +
          '</div>' +
          '<dl class="tag__price">' +
            '<div><dt>하루 대여료</dt><dd>' + won(it.price) + '<small>원</small></dd></div>' +
            '<div><dt>보증금 · 반납 시 환급</dt><dd>' + won(it.deposit) + '<small>원</small></dd></div>' +
          '</dl>' +
          '<p class="tag__where">' + PIN + row[3] + '</p>' +
        '</article>'
      );
    }).join('');
    tagsEl.scrollLeft = 0;
  }
  renderWeekly('all');

  var tabs = document.querySelectorAll('.tabs [role="tab"]');
  tabs.forEach(function (tab, idx) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      var next = tabs[(idx + dir + tabs.length) % tabs.length];
      next.focus(); selectTab(next);
    });
  });
  function selectTab(tab) {
    tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); t.tabIndex = t === tab ? 0 : -1; });
    renderWeekly(tab.dataset.area);
  }
  tabs.forEach(function (t, i) { t.tabIndex = i === 0 ? 0 : -1; });

  /* ---------- earnings calculator ---------- */
  var CALC = ['drill', 'tent', 'chair', 'cooler', 'stroller', 'projector'];
  var DEFAULT_ON = { drill: 1, tent: 1, chair: 1 };
  var calcItems = document.getElementById('calcItems');
  calcItems.innerHTML = CALC.map(function (k) {
    var it = ITEMS[k];
    var short = it.name.replace('4인용 원터치 ', '').replace(' 2개 세트', '').replace('충전식 ', '').replace(' 45L', '').replace('미니 ', '');
    return '<label class="item-chip"><input type="checkbox" value="' + k + '"' + (DEFAULT_ON[k] ? ' checked' : '') + '>' +
      '<span><i style="--c:' + it.c + '">' + ICONS[it.icon] + '</i><span class="item-chip__txt"><strong>' + short + '</strong><small>' + won(it.price) + '원/일</small></span></span></label>';
  }).join('');

  var days = document.getElementById('days');
  var daysOut = document.getElementById('daysOut');
  var monthlyEl = document.getElementById('monthly');
  var yearlyEl = document.getElementById('yearly');
  var bigEl = monthlyEl.parentElement;

  function calc() {
    var d = +days.value;
    var sum = 0;
    calcItems.querySelectorAll('input:checked').forEach(function (inp) { sum += ITEMS[inp.value].price; });
    var monthly = Math.round(sum * d * 0.9);
    daysOut.textContent = d + '일';
    monthlyEl.textContent = won(monthly);
    yearlyEl.textContent = won(monthly * 12) + '원';
    days.style.setProperty('--p', ((d - days.min) / (days.max - days.min) * 100) + '%');
    bigEl.classList.remove('bump'); void bigEl.offsetWidth; bigEl.classList.add('bump');
  }
  days.addEventListener('input', calc);
  calcItems.addEventListener('change', calc);
  calc();

  /* ---------- nav border on scroll ---------- */
  var nav = document.querySelector('.nav');
  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- sticky mobile CTA ---------- */
  var sticky = document.getElementById('stickyCta');
  var hero = document.querySelector('.hero');
  var signup = document.getElementById('signup');
  var heroVisible = true, signupVisible = false;
  function updateSticky() {
    var show = !heroVisible && !signupVisible;
    sticky.classList.toggle('show', show);
    sticky.setAttribute('aria-hidden', String(!show));
    sticky.querySelector('a').tabIndex = show ? 0 : -1;
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; updateSticky(); }, { threshold: 0.05 }).observe(hero);
    new IntersectionObserver(function (e) { signupVisible = e[0].isIntersecting; updateSticky(); }, { threshold: 0.05 }).observe(signup);
  }

  /* ---------- toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2800);
  }
  document.querySelectorAll('.store').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      toast(a.dataset.store + ' 출시는 2027년 3월이에요. 사전 등록하면 알려드릴게요!');
      document.getElementById('phone').focus({ preventScroll: false });
    });
  });

  /* ---------- signup form ---------- */
  var form = document.getElementById('signupForm');
  var phone = document.getElementById('phone');
  var dong = document.getElementById('dong');
  var agree = document.getElementById('agree');
  var regCount = document.getElementById('regCount');

  phone.addEventListener('input', function () {
    var v = phone.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 7) v = v.replace(/(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3').replace(/^(\d{3})(\d{4})(\d{1,3})$/, '$1-$2-$3');
    else if (v.length > 3) v = v.slice(0, 3) + '-' + v.slice(3);
    phone.value = v;
    if (/^01[016789]-?\d{3,4}-?\d{4}$/.test(v)) setErr(phone, 'phoneErr', '');
  });
  dong.addEventListener('change', function () { if (dong.value) setErr(dong, 'dongErr', ''); });
  agree.addEventListener('change', function () { if (agree.checked) document.getElementById('agreeErr').textContent = ''; });

  function setErr(input, id, msg) {
    document.getElementById(id).textContent = msg;
    var f = input.closest('.field');
    if (f) f.classList.toggle('is-error', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true, first = null;
    if (!/^01[016789]-?\d{3,4}-?\d{4}$/.test(phone.value)) {
      setErr(phone, 'phoneErr', '휴대폰 번호를 다시 확인해 주세요. 예) 010-1234-5678'); ok = false; first = first || phone;
    } else setErr(phone, 'phoneErr', '');
    if (!dong.value) {
      setErr(dong, 'dongErr', '사는 동네를 골라주세요.'); ok = false; first = first || dong;
    } else setErr(dong, 'dongErr', '');
    if (!agree.checked) {
      document.getElementById('agreeErr').textContent = '알림을 보내드리려면 동의가 필요해요.'; ok = false; first = first || agree;
    } else document.getElementById('agreeErr').textContent = '';
    if (!ok) { first.focus(); return; }

    var n = parseInt(regCount.textContent.replace(/,/g, ''), 10) + 1;
    regCount.textContent = won(n);
    var label = dong.value === 'other'
      ? '마포구 다음 지역으로 확장할 때 알려드릴게요.'
      : dong.value + ' ' + won(n) + '번째 이웃';
    document.getElementById('doneDong').textContent = dong.value === 'other' ? '' : '· ' + label;
    var done = document.getElementById('formDone');
    if (dong.value === 'other') done.querySelector('p:last-child').textContent = label + ' 마포구 소식도 함께 보내드려요.';
    done.hidden = false;
    done.focus();
  });

  /* ---------- pause SVG motion when reduced ---------- */
  if (reduceMotion) {
    var art = document.querySelector('.hero__art');
    if (art && art.pauseAnimations) art.pauseAnimations();
  }
})();
