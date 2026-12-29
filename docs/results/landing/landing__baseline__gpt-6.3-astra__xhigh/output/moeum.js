"use strict";

const find = (selector, root = document) => root.querySelector(selector);
const money = amount => amount.toLocaleString("ko-KR") + "원";
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
const items = [
  { name: "충전식 전동드릴", area: "망원동", rate: 5000, deposit: 20000, info: "선반이나 가구를 조립할 때 쓰기 좋은 무선 드릴이에요. 충전기와 드릴 날도 함께 빌려드려요." },
  { name: "4인용 캠핑 텐트", area: "성산동", rate: 15000, deposit: 50000, info: "가족 네 명이 함께 쓸 수 있는 돔 텐트예요. 폴대와 팩, 바닥에 까는 그라운드시트가 들어 있어요." },
  { name: "휴대용 유아차", area: "연남동", rate: 8000, deposit: 30000, info: "한 손으로 접을 수 있어 외출할 때 편해요. 햇빛 가리개와 하단 수납 바구니가 달려 있어요." },
  { name: "미니 빔프로젝터", area: "공덕동", rate: 12000, deposit: 40000, info: "거실에 작은 영화관을 만들 수 있어요. 전원 어댑터와 리모컨, HDMI 케이블이 포함돼요." },
  { name: "즉석카메라", area: "합정동", rate: 6000, deposit: 20000, info: "사진을 찍고 바로 인화할 수 있어요. 필름은 따로 준비해 주세요." },
  { name: "캠핑 아이스박스", area: "상암동", rate: 4000, deposit: 10000, info: "한강 나들이에 음료와 도시락을 담아 가기 좋은 크기예요. 아이스팩 두 개도 같이 드려요." },
  { name: "접이식 3단 사다리", area: "아현동", rate: 3000, deposit: 10000, info: "높은 선반을 정리할 때 유용한 실내용 사다리예요. 접어서 들고 갈 수 있어요." },
  { name: "24인치 여행 가방", area: "서교동", rate: 5000, deposit: 20000, info: "바퀴가 네 개 달린 중형 캐리어예요. 내부에 짐을 고정할 수 있는 벨트와 칸막이가 있어요." }
];
const photo = index => '<span class="photo p' + index + '" aria-hidden="true"><span class="picture"></span></span>';
const place = ({area}) => '<span class="area">' + icon("pin") + area + '</span>';

// File URLs and private windows may have no persistent storage.
const storage = {
  get(key) {
    try { return JSON.parse(localStorage.getItem("moeum." + key)); } catch { return null; }
  },
  put(key, value) {
    try {
      if (value === null) localStorage.removeItem("moeum." + key);
      else localStorage.setItem("moeum." + key, JSON.stringify(value));
      return true;
    } catch { return false; }
  }
};
const products = find("#products");
const previous = find(".back");
const next = find(".forward");
const storedLikes = storage.get("likes");
const likes = new Set(Array.isArray(storedLikes) ? storedLikes : []);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
products.innerHTML = items.map((item, i) => `
  <li class="product">
    <button type="button" class="item" data-item="${i}" aria-haspopup="dialog">
      ${photo(i)}
      ${place(item)}
      <span class="product-name">${item.name}</span>
      <span class="price"><strong>${money(item.rate)}</strong> / 하루</span>
      <span class="deposit">보증금 ${money(item.deposit)}</span>
    </button>
    <button class="round like" aria-label="${item.name} 찜하기" data-like="${i}" aria-pressed="${likes.has(i)}">${icon("heart")}</button>
  </li>`).join("");

function cardWidth() {
  return products.children[1].getBoundingClientRect().left - products.children[0].getBoundingClientRect().left;
}
function visibleItems() { return Math.round(products.clientWidth / cardWidth()); }
function refreshControls() {
  previous.disabled = products.scrollLeft <= 2;
  next.disabled = products.scrollLeft + products.clientWidth >= products.scrollWidth - 2;
  const start = Math.round(products.scrollLeft / cardWidth());
  const label = `총 ${items.length}개 중 ${start + 1}번째부터 ${Math.min(start + visibleItems(), items.length)}번째 물건`;
  if (find("#slide-info").textContent !== label) find("#slide-info").textContent = label;
}
function moveByPage(direction) {
  products.scrollBy({ left: direction * cardWidth() * visibleItems(), behavior: reduced.matches ? "instant" : "smooth" });
}
previous.onclick = () => moveByPage(-1);
next.onclick = () => moveByPage(1);
products.addEventListener("scroll", refreshControls, {passive: true});
new ResizeObserver(refreshControls).observe(products);
refreshControls();
let timer;
function announce(message) {
  const toast = find(".toast");
  clearTimeout(timer);
  toast.textContent = message;
  toast.classList.add("show");
  timer = setTimeout(() => toast.classList.remove("show"), 2100);
}
products.onclick = e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.hasAttribute("data-item")) return openItem(Number(b.dataset.item));
  const i = Number(b.dataset.like);
  const remove = likes.has(i);
  if (remove) likes.delete(i);
  else likes.add(i);
  b.setAttribute("aria-pressed", String(!remove));
  storage.put("likes", [...likes]);
  announce(items[i].name + (remove ? " · 찜을 해제했어요" : " · 찜했어요"));
};

const menu = find(".menu-btn");
const nav = find("nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
}
menu.onclick = event => {
  const opening = !nav.classList.contains("open");
  setMenu(opening);
  if (opening && event.detail === 0) find("a", nav).focus();
};
document.addEventListener("click", e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener("focusin", e => {
  if (!e.target.closest(".navbar")) setMenu(false);
});
matchMedia("(max-width: 800px)").addEventListener("change", () => setMenu(false));
function headerShadow() { find(".topbar").classList.toggle("scrolled", scrollY > 1); }
window.addEventListener("scroll", headerShadow, {passive: true});
headerShadow();

// Share the daily rates between the catalog, cost preview, and earnings example.
function stepper(parent, initial, onChange) {
  const minus = find('[data-delta="-1"]', parent);
  const plus = find('[data-delta="1"]', parent);
  let days = initial;
  function render() {
    minus.disabled = days === 1;
    plus.disabled = days === 30;
    find(".stepper output", parent).textContent = days + "일";
    onChange(days);
  }
  minus.onclick = () => { days = Math.max(1, days - 1); render(); };
  plus.onclick = () => { days = Math.min(30, days + 1); render(); };
  render();
  return render;
}
const calculator = find(".calculator");
const select = find("#calc-select");
select.innerHTML = items.map((item, i) => `<option value="${i}">${item.name}</option>`).join("");
select.value = "1";
const updateIncome = stepper(calculator, 4, days => {
  const item = items[select.value];
  find("#calc-image").innerHTML = photo(select.value);
  find("#calc-rate").textContent = "하루 " + money(item.rate);
  find("#calc-total").textContent = money(item.rate * days);
});
select.onchange = updateIncome;

const dialog = find("#modal");
const content = find("#modal-content");
function showPanel(markup) {
  find(".toast").classList.remove("show");
  content.innerHTML = markup;
  if (!dialog.open) dialog.showModal();
  else find(".close-modal").focus({preventScroll: true});
  dialog.scrollTop = 0;
}
find(".close-modal").onclick = () => dialog.close();
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
function openItem(i) {
  const item = items[i];
  showPanel(`
    <div class="item-detail">
      <div class="item-overview">
        ${photo(i)}
        <div>${place(item)}<h2 id="modal-title">${item.name}</h2><b>하루 ${money(item.rate)}</b></div>
      </div>
      <p class="hint">${item.info}</p>
      <div class="days">
        <label for="borrow-days">대여 기간</label>
        <div class="stepper">
          <button class="round" data-delta="-1" aria-label="대여 기간 줄이기">${icon("minus")}</button>
          <output id="borrow-days">1일</output>
          <button class="round" data-delta="1" aria-label="대여 기간 늘리기">${icon("plus")}</button>
        </div>
      </div>
      <div class="bill">
        <div class="summary-line"><span>대여료</span><span id="borrow-rate"></span></div>
        <div class="summary-line"><span>보증금</span><span>${money(item.deposit)}</span></div>
        <div class="total"><span>예상 결제 금액</span><output id="borrow-total" aria-live="polite"></output></div>
      </div>
      <small>반납 확인 후 보증금 ${money(item.deposit)}을 돌려받아요.</small>
      <button class="btn primary" data-open="join">모음 사전 등록하기 ${icon("arrow")}</button>
    </div>`);
  stepper(content, 1, days => {
    find("#borrow-rate").textContent = money(item.rate * days);
    find("#borrow-total").textContent = money(item.rate * days + item.deposit);
  });
}

const appMark = '<img class="app-mark" src="assets/mark.svg" alt="" width="60" height="55">';
let registration = storage.get("registration");
let persistent = true;
function openDownload() {
  showPanel(`
    <div class="notice">
      ${appMark}
      <h2 id="modal-title">모음 앱은 출시 준비 중이에요</h2>
      <p class="hint">서울 마포구에서 먼저 만나요.<br>출시 후 App Store와 Google Play에서<br>다운로드할 수 있어요.</p>
      <button class="btn primary" data-open="join">${registration ? "내 사전 등록 확인하기" : "사전 등록하기"} ${icon("arrow")}</button>
      <button class="plain" data-open="dismiss">닫기</button>
    </div>`);
}
function openRegistration() {
  if (registration) return showRegistration();
  showPanel(`
    <div class="register">
      ${appMark}
      <h2 id="modal-title">모음 사전 등록</h2>
      <p class="hint">이웃과 물건을 나누고 싶은 동네를 알려주세요.</p>
      <form id="registration">
        <label for="district">우리 동네</label>
        <div class="select-wrap">
          <select id="district" name="district"><option>서울 마포구</option><option>서울 그 외 지역</option><option>서울 외 지역</option></select>
          ${icon("next")}
        </div>
        <label for="email">이메일 주소</label>
        <input type="email" placeholder="hello@example.com" id="email" name="email" autocomplete="email" required maxlength="100" pattern="[^@ ]+@[^@ ]+[.][^@ ]+" title="이메일 주소를 확인해 주세요.">
        <p class="form-note">사전 등록 체험용 양식이에요. 입력한 정보는 이 브라우저에만 저장되며 실제 알림은 발송되지 않아요.</p>
        <button class="btn primary" type="submit">사전 등록하기</button>
      </form>
    </div>`);
  find("#registration").onsubmit = event => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    registration = {email: fields.get("email").trim(), district: fields.get("district")};
    persistent = storage.put("registration", registration);
    showRegistration(true);
  };
}
function showRegistration(newEntry = false) {
  showPanel(`
    <div class="notice">
      <div class="saved">${icon("check")}</div>
      <h2 id="modal-title">${newEntry ? "사전 등록을 마쳤어요" : "이미 사전 등록하셨어요"}</h2>
      <p class="hint" id="confirmation"></p>
      <p class="form-note">${persistent ? "이 브라우저에만 저장된 체험용 등록 내역이에요." : "브라우저 설정으로 인해 이 페이지를 닫으면 등록 정보가 사라져요."} 실제 알림은 발송되지 않아요.</p>
      <button class="btn primary" data-open="dismiss">확인</button>
      <button class="plain" data-open="cancel">등록 취소 및 정보 삭제</button>
    </div>`);
  find("#confirmation").textContent = registration.district + " · " + registration.email;
}
document.addEventListener("click", event => {
  const trigger = event.target.closest("[data-open]");
  if (!trigger) return;
  switch (trigger.dataset.open) {
    case "app": openDownload(); break;
    case "join": openRegistration(); break;
    case "dismiss": dialog.close(); break;
    case "cancel":
      if (persistent && !storage.put("registration", null)) {
        find(".form-note", content).textContent = "저장 정보를 삭제할 수 없어요. 브라우저의 저장소 설정을 확인해 주세요.";
        break;
      }
      registration = null;
      dialog.close();
      announce("사전 등록을 취소하고 정보를 삭제했어요.");
  }
});
