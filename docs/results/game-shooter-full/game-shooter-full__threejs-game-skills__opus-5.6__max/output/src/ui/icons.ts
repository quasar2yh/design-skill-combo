import type { UpgradeId } from '../sim/types.ts';
import type { EnemyName } from './text.ts';

const svg = (size: number, body: string): string =>
  `<svg viewBox="0 0 ${size} ${size}" fill="currentColor" aria-hidden="true" focusable="false">${body}</svg>`;

const line = (d: string, w = 4): string =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="square" stroke-linejoin="miter"/>`;

const bullet = (x: number, y: number): string => `<path d="M${x} ${y}h11l8 4-8 4h-11z"/>`;

/** 강화 카드 아이콘(48×48). 모두 같은 굵기와 각진 끝으로 맞췄다 */
export const UPGRADE_ICON: Record<UpgradeId, string> = {
  fireRate: svg(48, `${bullet(20, 5)}${bullet(27, 20)}${bullet(17, 35)}<g opacity=".45">${line('M6 9h9M10 24h11M3 39h9', 3)}</g>`),
  moveSpeed: svg(48, `${line('M21 15h15l8 9-8 9H21l-7-9z')}<circle cx="24" cy="24" r="3.4"/><circle cx="34" cy="24" r="3.4"/><g opacity=".45">${line('M4 15h9M2 24h7M4 33h9', 3)}</g>`),
  pierce: svg(48, `<path d="M20 3h9v14h-9zM20 31h9v14h-9z" opacity=".5"/>${line('M3 24h30')}<path d="M31 14l15 10-15 10z"/>`),
  heal: svg(48, '<path d="M18 5h12v13h13v12H30v13H18V30H5V18h13z"/>'),
  dashCooldown: svg(48, `${line('M39.5 27A16 16 0 1 1 33 11')}<path d="M29 3l13 6-10 10z"/><path d="M26 14l-9 13h6l-2 9 10-13h-6z"/>`),
  split: svg(48, `${line('M3 24h13L31 11M16 24l15 13')}<path d="M27 4h16v14zM27 44h16V30z"/>`),
};

/** 위에서 내려다본 드론 실루엣(24×24) */
export const ENEMY_ICON: Record<EnemyName | 'boss', string> = {
  rusher: svg(24, '<path d="M12 1l8 16-4.4 5L12 18.6 8.4 22 4 17z"/>'),
  sniper: svg(24, '<path d="M10.7 0h2.6v10h2.5l2.4 5.6L12 23l-6.2-7.4L8.2 10h2.5z"/><circle cx="3.2" cy="13" r="2.4"/><circle cx="20.8" cy="13" r="2.4"/>'),
  splitter: svg(24, '<path d="M10.4 3v18L6 22l-4-5V7l4-5zM13.6 3v18l4.4 1 4-5V7l-4-5z"/>'),
  boss: svg(24, '<path fill-rule="evenodd" d="M12 0l10.4 6v12L12 24 1.600 18V6zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/>'),
};

export const DASH_ICON = svg(48, `<path d="M21 7h10l14 17-14 17H21l14-17z"/><g opacity=".6">${line('M8 14h10M3 24h17M8 34h10', 4)}</g>`);

export const SOUND_ON = svg(24, `<path d="M3 9h4.500L13 4v16l-5.500-5H3z"/>${line('M16.500 8.500a5 5 0 0 1 0 7M19.300 5.700a9 9 0 0 1 0 12.600', 2)}`);
export const SOUND_OFF = svg(24, `<path d="M3 9h4.500L13 4v16l-5.500-5H3z"/>${line('M16.500 9l5 6M21.500 9l-5 6', 2)}`);
export const PAUSE = svg(24, '<path d="M6 4h4.500v16H6zM13.500 4H18v16h-4.500z"/>');
export const MOUSE_LEFT = svg(24, `${line('M6 9.500a6 6 0 0 1 12 0v5a6 6 0 0 1-12 0z', 1.800)}<path d="M11 4v7H6V9.500A6 6 0 0 1 11 4z"/>`);
export const MOUSE_MOVE = svg(24, `${line('M6 9.500a6 6 0 0 1 12 0v5a6 6 0 0 1-12 0zM12 6v4', 1.800)}`);
export const ARROW = svg(24, '<path d="M12 2l9 18-9-4.500L3 20z"/>');
