import type { Page } from '@playwright/test';

export type Diagnostics = ThreeGameDiagnostics;
export type GameState = 'title' | 'playing' | 'paused' | 'over';

/** 콘솔 오류·경고, 예외, 실패한 요청을 모두 모은다. 테스트 끝에 비어 있어야 한다. */
export function collectProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') problems.push(`${message.type()}: ${message.text()}`);
  });
  page.on('pageerror', (error) => problems.push(`예외: ${error.message}`));
  page.on('requestfailed', (request) => problems.push(`요청 실패: ${request.url()}`));
  page.on('response', (response) => {
    if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
  });
  return problems;
}

export async function open(page: Page, query = '?qa=1'): Promise<void> {
  await page.goto(`/${query}`);
  await page.waitForFunction(() => document.getElementById('stage')?.dataset.screen === 'title', null, { timeout: 30_000 });
  // 검사용 값은 첫 프레임을 그린 뒤에 채워진다.
  if (query.includes('qa')) await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__ !== undefined);
}

export const read = (page: Page): Promise<Diagnostics> =>
  page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__ as Diagnostics);

export const screen = (page: Page): Promise<string | undefined> => page.evaluate(() => document.getElementById('stage')?.dataset.screen);

export async function waitForState(page: Page, state: GameState, timeout = 60_000): Promise<Diagnostics> {
  await page.waitForFunction((wanted) => window.__THREE_GAME_DIAGNOSTICS__?.state === wanted, state, { timeout });
  return read(page);
}
