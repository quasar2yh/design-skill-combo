const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

const chrome = path.join(process.env.ProgramFiles, 'Google', 'Chrome', 'Application', 'chrome.exe');
const profile = fs.mkdtempSync(path.resolve('.chart-cdp-'));
const browser = spawn(chrome, [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
  '--disable-extensions', '--disable-background-networking', '--disable-gpu', '--no-sandbox', 'about:blank',
], { stdio: ['ignore', 'ignore', 'ignore'], windowsHide: true });
const pending = new Map();
let messageId = 0;
let sessionId;
let connection;

function receive(event) {
    const response = JSON.parse(event.data);
    if (response.id && pending.has(response.id)) {
      const { resolve, reject } = pending.get(response.id);
      pending.delete(response.id);
      if (response.error) reject(Error(JSON.stringify(response.error)));
      else resolve(response.result);
    }
}

function send(method, params = {}, session) {
  const id = ++messageId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    connection.send(JSON.stringify({ id, method, params, sessionId: session }));
  });
}
function page(method, params) { return send(method, params, sessionId); }
async function evaluate(expression) {
  const { result, exceptionDetails } = await page('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (exceptionDetails) throw Error(JSON.stringify(exceptionDetails));
  return result.value;
}

async function run() {
  const portFile = path.join(profile, 'DevToolsActivePort');
  while (!fs.existsSync(portFile)) await new Promise(resolve => setTimeout(resolve, 50));
  const [port, route] = fs.readFileSync(portFile, 'utf-8').trim().split(/\r?\n/);
  connection = new WebSocket(`ws://127.0.0.1:${port}${route}`);
  connection.addEventListener('message', receive);
  await new Promise((resolve, reject) => {
    connection.addEventListener('open', resolve, { once: true });
    connection.addEventListener('error', reject, { once: true });
  });
  const { targetInfos } = await send('Target.getTargets');
  ({ sessionId } = await send('Target.attachToTarget', { targetId: targetInfos.find(target => target.type === 'page').targetId, flatten: true }));
  await page('Page.enable');
  await page('Emulation.setFocusEmulationEnabled', { enabled: true });
  await page('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1080, deviceScaleFactor: 1, mobile: false });
  await page('Page.navigate', { url: pathToFileURL(path.resolve('index.html')).href });
  await evaluate(`new Promise(resolve => {
    const timer = setInterval(() => {
      if (document.getElementById('region-total')?.textContent) { clearInterval(timer); resolve(true); }
    }, 40);
  })`);

  const verified = await evaluate(`(() => {
    const elements = [...document.querySelectorAll('.ribbon')];
    const edges = elements.map(element => {
      const [start, startY, control1, controlY1, control2, controlY2, end, endY, bottomY] = element.getAttribute('d').match(/[\\d.]+/g).map(Number);
      return { label: element.getAttribute('aria-label'), thickness: bottomY - endY };
    });
    return {
      amounts, edges, regionTotals: [...document.querySelectorAll('#region-bars li')].map(row => [row.children[0].textContent, row.children[2].textContent]),
      total: document.getElementById('region-total').textContent,
      comparator: document.getElementById('match-symbol').textContent,
      delta: document.getElementById('region-delta').textContent,
      bodyWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
      height: document.documentElement.scrollHeight,
      regionTop: document.querySelector('.region-panel').getBoundingClientRect().top,
      labels: [...chart.querySelectorAll('text')].map(label => ({ text: label.textContent, right: label.getBBox().x + label.getBBox().width })),
    };
  })()`);

  assert.deepEqual(Object.values(verified.amounts), [520, 420, 100, 357, 63, 85, 15, 78, 16, 29, 18, 15]);
  assert.deepEqual(verified.regionTotals, [['마포', '14.2'], ['강남', '12.8'], ['송파', '9.6'], ['성동', '8.1'], ['관악', '7.3']]);
  assert.deepEqual([verified.total, verified.comparator, verified.delta], ['52.0', '=', '0.0억 원']);
  assert.equal(verified.edges.length, 12);
  for (const edge of verified.edges) {
    const value = Number(edge.label.match(/([\d.]+)억 원$/)[1]);
    assert.ok(Math.abs(edge.thickness - value * 4.2) < 0.00001, edge.label);
  }
  assert.equal(verified.bodyWidth, verified.viewportWidth);
  console.log(JSON.stringify(verified, null, 2));

  const desktop = await page('Page.captureScreenshot', { captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1440, height: verified.height, scale: 1 } });
  fs.writeFileSync('.chart-desktop.png', Buffer.from(desktop.data, 'base64'));
  const tooltip = await evaluate(`(() => {
    document.querySelector('.ribbon').focus();
    const hint = document.getElementById('flow-tooltip');
    const result = [hint.hidden, hint.textContent, document.activeElement.tagName];
    document.activeElement.blur();
    return result;
  })()`);
  assert.deepEqual(tooltip, [false, '고객 결제 총액 → 음식값 · 42.0억 원', 'path']);

  await page('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  const mobile = await evaluate(`(() => {
    const scrollArea = document.querySelector('.flow-canvas');
    scrollArea.scrollLeft = scrollArea.scrollWidth;
    const maxScroll = scrollArea.scrollLeft;
    scrollArea.scrollLeft = 0;
    return { width: innerWidth, bodyWidth: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, maxScroll };
  })()`);
  assert.equal(mobile.width, 390);
  assert.equal(mobile.bodyWidth, mobile.width);
  assert.ok(mobile.maxScroll > 500);
  const mobileScreen = await page('Page.captureScreenshot', { captureBeyondViewport: true, clip: { x: 0, y: 0, width: mobile.width, height: mobile.height, scale: 1 } });
  fs.writeFileSync('.chart-mobile.png', Buffer.from(mobileScreen.data, 'base64'));
  console.log(JSON.stringify(mobile));
}

const timeout = setTimeout(() => {
  console.error('Headless verification timed out');
  browser.kill();
  process.exit(1);
}, 25000);
run().catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => {
  if (connection?.readyState === WebSocket.OPEN) {
    connection.send(JSON.stringify({ id: ++messageId, method: 'Browser.close' }));
    connection.close();
  } else {
    browser.kill();
  }
  clearTimeout(timeout);
});
