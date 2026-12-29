import type { Input } from '../core/input.ts';
import type { Sim } from '../sim/sim.ts';
import type { SimEvent } from '../sim/types.ts';
import { Hud } from './hud.ts';
import type { Projector } from './hud.ts';
import { Screens } from './screens.ts';
import type { ScreenName } from './screens.ts';

export type UiAction = 'start' | 'resume' | 'restart' | 'title' | 'pause' | 'mute' | 'shake' | 'skip' | 'dash';

export interface UiHandlers {
  act(action: UiAction): void;
  pick(index: number): void;
  hover(): void;
}

/** DOM 화면 전체. 게임 규칙은 모르고, 상태를 읽어 보여 주고 버튼 입력만 돌려준다 */
export class Ui {
  readonly hud: Hud;
  readonly screens: Screens;
  private readonly root: HTMLElement;

  constructor(root: HTMLElement, handlers: UiHandlers) {
    this.root = root;
    this.hud = new Hud(root);
    this.screens = new Screens(root);

    root.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'pick') handlers.pick(Number(b.dataset.index));
      else if (act !== 'dash') handlers.act(act as UiAction);
    });
    // 대시 버튼은 손가락이 닿는 순간 바로 반응해야 한다
    root.addEventListener('pointerdown', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-act="dash"]');
      if (!b) return;
      e.preventDefault();
      handlers.act('dash');
    });
    root.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return;
      const b = (e.target as HTMLElement).closest<HTMLElement>('.btn, .card, .icon-btn');
      if (b && !b.contains(e.relatedTarget as Node | null)) handlers.hover();
    });
  }

  setTouch(touch: boolean): void {
    document.body.classList.toggle('touch', touch);
    this.hud.touch = touch;
  }

  setPlaying(playing: boolean): void {
    document.body.classList.toggle('playing', playing);
  }

  showHud(on: boolean): void {
    this.hud.root.classList.toggle('on', on);
    this.hud.root.inert = !on;
  }

  show(name: ScreenName | null, focus = false): void {
    this.screens.show(name, focus);
  }

  resize(width: number, height: number): void {
    this.hud.resize(width, height);
    this.root.style.setProperty('--vw', `${width / 100}px`);
    this.root.style.setProperty('--vh', `${height / 100}px`);
  }

  onEvent(e: SimEvent, sim: Sim, project: Projector): void {
    this.hud.onEvent(e, sim, project);
  }

  update(sim: Sim, input: Input, project: Projector, dt: number): void {
    this.hud.update(sim, input, project, dt);
    this.screens.tick(dt);
  }
}
