// 강화 아이콘 6종(48×48). 선은 currentColor를 따르고, class="s"인 도형은 속을 채웁니다.

const bullet = (x, y) => `<path class="s" d="M${x} ${y}h13c5 0 9 2 10.5 4-1.5 2-5.5 4-10.5 4h-13z"/>`;

const PATHS = {
  fireRate: bullet(5, 7) + bullet(18, 20) + bullet(5, 33),
  speed:
    '<path d="M22 15h14a9 9 0 010 18H22a9 9 0 010-18z"/><circle class="s" cx="22" cy="24" r="3"/><circle class="s" cx="36" cy="24" r="3"/><path d="M8 17H3M7 24H1M8 31H3"/>',
  pierce: '<path d="M26 4v12M26 32v12M4 24h38M34 15.5L42.5 24 34 32.5"/>',
  heal: '<path d="M14 11h20a3 3 0 013 3v26a3 3 0 01-3 3H14a3 3 0 01-3-3V14a3 3 0 013-3zM19 6h10M24 19.5v15M16.5 27h15"/>',
  dash: '<path d="M41 24a17 17 0 11-5.5-12.5M37 4v8.5h-8.5M17 17l7 7-7 7M26 17l7 7-7 7"/>',
  split: '<path d="M4 24h11l12-11h14M15 24l12 11h14M34.5 6l7 7-7 7M34.5 28l7 7-7 7"/>',
};

export const icon = (id) => `<svg class="icon" viewBox="0 0 48 48" aria-hidden="true">${PATHS[id]}</svg>`;
