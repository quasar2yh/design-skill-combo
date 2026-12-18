/* 모음(Moeum) 랜딩 페이지 스크립트
   - 수익 예시 계산기
   - 사전 등록 폼 검증 (프런트엔드 전용: 데이터는 전송하지 않음)
*/
(function () {
  'use strict';

  /* ---------- 수익 계산기 ---------- */
  var FEE_RATE = 0.1; // 예시 수수료 10%
  var rows = document.querySelectorAll('[data-calc-row]');
  var grossEl = document.getElementById('calc-gross');
  var feeEl = document.getElementById('calc-fee');
  var netEl = document.getElementById('calc-net');

  function formatWon(value) {
    return value.toLocaleString('ko-KR') + '원';
  }

  function updateCalc() {
    var gross = 0;

    rows.forEach(function (row) {
      var price = Number(row.getAttribute('data-price'));
      var input = row.querySelector('input[type="range"]');
      var days = Number(input.value);
      var amount = price * days;

      row.querySelector('[data-days-label]').textContent = days + '일';
      row.querySelector('[data-amount]').textContent = formatWon(amount);
      gross += amount;
    });

    var fee = Math.round(gross * FEE_RATE);
    var net = gross - fee;

    grossEl.textContent = formatWon(gross);
    feeEl.textContent = '-' + formatWon(fee);
    netEl.textContent = formatWon(net);
  }

  rows.forEach(function (row) {
    row.querySelector('input[type="range"]').addEventListener('input', updateCalc);
  });
  updateCalc();

  /* ---------- 사전 등록 폼 ---------- */
  var form = document.getElementById('signup-form');
  var msg = document.getElementById('form-msg');

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var emailInput = form.elements.namedItem('email');
      var email = emailInput.value.trim();
      var isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!isValid) {
        msg.textContent = '이메일 주소를 정확히 입력해 주세요.';
        msg.classList.add('error');
        emailInput.focus();
        return;
      }

      msg.classList.remove('error');
      msg.textContent = '사전 등록이 완료됐어요. 오픈 소식을 가장 먼저 알려드릴게요!';
      form.reset();
    });
  }
})();
