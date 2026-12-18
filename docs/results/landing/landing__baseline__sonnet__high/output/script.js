(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const won = (n) => Number(n).toLocaleString('ko-KR') + '원';

  /* 첫 화면 선반 */
  const pegs = $$('button.peg');
  pegs.forEach((peg) => peg.addEventListener('click', () => {
    pegs.forEach((p) => p.setAttribute('aria-pressed', String(p === peg)));
    const d = peg.dataset;
    $('#pickName').textContent = d.name;
    $('#pickWho').textContent = d.who;
    $('#pickNote').textContent = `“${d.note}”`;
    $('#pickPrice').textContent = won(d.price);
    $('#pickDeposit').textContent = won(d.deposit);
  }));

  /* 인기 물건 분류 */
  const filters = $$('.filters button');
  filters.forEach((btn) => btn.addEventListener('click', () => {
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const f = btn.dataset.filter;
    $$('.card').forEach((c) => { c.hidden = f !== 'all' && !c.dataset.cat.split(' ').includes(f); });
  }));

  /* 수익 계산 */
  const boxes = $$('.own input');
  const days = $('#days');
  const calc = () => {
    const d = Number(days.value);
    const picked = boxes.filter((b) => b.checked);
    const gross = picked.reduce((sum, b) => sum + b.value * d, 0);
    const fee = Math.round(gross * 0.1);
    const net = gross - fee;
    $('#daysOut').textContent = d;
    $('#lines').innerHTML = picked.length
      ? picked.map((b) => `<li><span>${b.dataset.label} × ${d}일</span><span>${won(b.value * d)}</span></li>`).join('')
      : '<li><span>물건을 하나 이상 골라 주세요</span></li>';
    $('#fee').textContent = (fee ? '-' : '') + won(fee);
    $('#total').textContent = won(net);
    $('#year').textContent = won(net * 12);
  };
  boxes.forEach((b) => b.addEventListener('change', calc));
  days.addEventListener('input', calc);
  calc();

  /* 앱 버튼 */
  $$('.store').forEach((s) => s.addEventListener('click', () => {
    $('#storeMsg').textContent = `${s.dataset.store} 버전은 준비 중이에요. 사전 등록하면 출시 때 알려드릴게요.`;
  }));

  /* 사전 등록 (시안: 전송하지 않음) */
  const form = $('#form');
  const done = $('#done');
  const err = $('#formErr');
  const { dong, phone, agree } = form.elements;

  phone.addEventListener('input', () => {
    const n = phone.value.replace(/\D/g, '').slice(0, 11);
    phone.value = n.length > 7 ? `${n.slice(0, 3)}-${n.slice(3, -4)}-${n.slice(-4)}`
      : n.length > 3 ? `${n.slice(0, 3)}-${n.slice(3)}` : n;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const checks = [
      [dong, !!dong.value, '사는 동네를 선택해 주세요.'],
      [phone, /^01\d-\d{3,4}-\d{4}$/.test(phone.value), '휴대폰 번호를 확인해 주세요. 예: 010-1234-5678'],
      [agree, agree.checked, '개인정보 수집 동의가 필요해요.'],
    ];
    checks.forEach(([el, ok]) => el.setAttribute('aria-invalid', String(!ok)));
    const bad = checks.find(([, ok]) => !ok);
    if (bad) { err.textContent = bad[2]; bad[0].focus(); return; }
    err.textContent = '';
    const role = { borrow: '빌릴 만한 물건', lend: '빌려주는 방법', both: '빌리고 빌려주는 방법' }[form.elements.role.value];
    $('#doneMsg').textContent = `${dong.value} 이웃님, 고마워요. 문을 여는 날 ${role}부터 알려드릴게요.`;
    form.hidden = true;
    done.hidden = false;
    done.focus();
  });

  $('#again').addEventListener('click', () => {
    form.reset();
    done.hidden = true;
    form.hidden = false;
    dong.focus();
  });

  /* 모바일 하단 버튼: 첫 화면을 지나면 보이고, 등록 영역에서는 숨김 */
  const dock = $('#dock');
  let heroGone = false;
  let joinSeen = false;
  const sync = () => dock.classList.toggle('show', heroGone && !joinSeen);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting && e.boundingClientRect.top < 0; sync(); }).observe($('.hero-cta'));
    new IntersectionObserver(([e]) => { joinSeen = e.isIntersecting; sync(); }).observe($('#join'));
  }
})();
