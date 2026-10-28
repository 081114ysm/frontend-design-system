/* 선택적 브라우저 검증. Playwright와 실행할 Chromium 브라우저가 필요하다. */
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

const option = (name) => {
  const index = process.argv.indexOf(name);
  return index < 0 ? undefined : process.argv[index + 1];
};
const previewPath = option('--preview');
const artifactPath = option('--artifacts');
if (!previewPath || !artifactPath) {
  console.error('사용법: node scripts/verify_design_preview.cjs --preview 렌더된_HTML --artifacts 결과_폴더');
  process.exit(1);
}

let chromium;
try {
  ({ chromium } = require(process.env.DS_PLAYWRIGHT_MODULE || 'playwright'));
} catch {
  console.error('Playwright 런타임이 필요합니다. 설치된 playwright 또는 DS_PLAYWRIGHT_MODULE 경로를 확인해 주세요.');
  process.exit(1);
}
const root = path.resolve(__dirname, '..');
const artifacts = path.resolve(artifactPath);
const pictographs = /[\u{1f000}-\u{1faff}\u2190-\u21ff\u2300-\u23ff\u25a0-\u27ff\ufe0f\u200d]/u;
let browser;

(async () => {
  fs.mkdirSync(artifacts, { recursive: true });
  browser = await chromium.launch({ headless: true, ...(process.env.DS_BROWSER_PATH ? { executablePath: process.env.DS_BROWSER_PATH } : {}) });
  const context = await browser.newContext({ viewport: { width: 1080, height: 1100 }, colorScheme: 'light' });
  await context.route(/^https?:/, (route) => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(pathToFileURL(path.resolve(previewPath)).href, { waitUntil: 'domcontentloaded' });
  const frame = page.frames().find((candidate) => candidate !== page.mainFrame());
  assert.ok(frame, 'iframe으로 렌더된 미리보기를 입력해 주세요.');
  await frame.waitForSelector('#uds-preview .uds-table tbody tr');
  const preview = frame.locator('#uds-preview');
  const work = frame.locator('[data-layout="work"]');
  const reading = frame.locator('[data-layout="reading"]');
  const noIcons = async () => {
    assert.equal(await preview.locator('svg,img,canvas,i,[role="img"],[data-lucide],[data-icon],input[type="image"]').count(), 0);
    assert.equal(pictographs.test(await preview.innerText()), false, '보이는 글자에 그림 문자 후보가 있습니다.');
    const pseudo = await preview.evaluate((element) => [...element.querySelectorAll('*')].some((node) => ['::before', '::after'].some((position) => !['none', 'normal', '""'].includes(getComputedStyle(node, position).content))));
    assert.equal(pseudo, false, 'CSS 생성 문자가 있습니다.');
  };
  await noIcons();
  assert.equal(await work.locator('tbody tr').count(), 5);
  const initial = work.getByRole('checkbox', { name: '브랜드와 상태 색상 토큰의 역할 분리 완료 표시', exact: true });
  const hiddenStyle = await initial.evaluate((element) => ({ clip: getComputedStyle(element).clipPath, width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height }));
  assert.equal(hiddenStyle.clip, 'inset(50%)');
  assert.equal(hiddenStyle.width, 1);
  assert.equal(hiddenStyle.height, 1);
  await initial.focus();
  await initial.press('Space');
  assert.equal(await initial.isChecked(), true);
  const focusStyle = await initial.evaluate((element) => ({ active: element === document.activeElement, outline: getComputedStyle(element.closest('label')).outlineStyle }));
  assert.equal(focusStyle.active, true);
  assert.equal(focusStyle.outline, 'solid');
  await initial.press('Space');
  await work.getByRole('button', { name: '할 일', exact: true }).click();
  assert.equal(await work.locator('tbody tr').count(), 4);
  const first = work.getByRole('checkbox', { name: '회원가입 입력 오류와 안내 문구 정리 완료 표시', exact: true });
  await first.focus(); await first.press('Space');
  assert.equal(await work.locator('tbody tr').count(), 3);
  assert.equal(await work.getByRole('button', { name: '할 일', exact: true }).evaluate((element) => element === document.activeElement), true);
  await work.getByRole('button', { name: '완료', exact: true }).click();
  while (await work.locator('tbody tr').count()) {
    const item = work.getByRole('checkbox').first();
    await item.focus(); await item.press('Space');
  }
  assert.equal(await work.locator('[data-empty]').isVisible(), true);
  await work.getByRole('button', { name: '전체', exact: true }).click();
  await work.getByRole('button', { name: '작업 추가', exact: true }).click();
  await work.getByRole('button', { name: '추가', exact: true }).click();
  const title = work.getByRole('textbox', { name: '작업 제목', exact: true });
  assert.equal(await title.getAttribute('aria-invalid'), 'true');
  assert.equal(await work.getByRole('alert').innerText(), '작업 제목을 입력해 주세요.');
  assert.equal(await title.getAttribute('aria-describedby'), 'uds-work-error');
  await work.screenshot({ path: path.join(artifacts, 'input-error-desktop.png') });
  await title.fill('텍스트 선택 상태를 모바일과 키보드에서 확인');
  await title.dispatchEvent('keydown', { key: 'Enter', code: 'Enter', isComposing: true });
  assert.equal(await work.locator('tbody tr').count(), 5);
  await title.press('Enter');
  assert.equal(await work.locator('tbody tr').count(), 6);
  assert.equal(await work.getByRole('button', { name: '작업 추가', exact: true }).getAttribute('aria-expanded'), 'false');
  await noIcons();
  await work.screenshot({ path: path.join(artifacts, 'work-desktop.png') });
  await preview.getByRole('button', { name: '읽기 중심', exact: true }).click();
  assert.equal(await reading.isVisible(), true);
  assert.equal(await reading.locator('.uds-entry').count(), 6);
  await frame.evaluate(() => window.dispatchEvent(new CustomEvent('openai:set_globals', { detail: { globals: { widgetState: { modelContent: { designSystem: 'draft-v2-text', brand: 'forest', mode: 'dark', density: 'comfortable', layout: 'reading' } } } } })));
  assert.equal(await reading.getAttribute('data-brand'), 'forest');
  assert.equal(await reading.getAttribute('data-theme'), 'dark');
  await reading.screenshot({ path: path.join(artifacts, 'reading-dark-desktop.png') });

  const layouts = [];
  const outerInset = await page.locator('iframe').first().evaluate((element) => window.innerWidth - element.clientWidth);
  for (const width of [1048, 736, 358, 320]) {
    await page.setViewportSize({ width: width + outerInset, height: 1400 });
    await frame.waitForFunction((expected) => window.innerWidth === expected, width);
    for (const layout of ['reading', 'work']) {
      await preview.getByRole('button', { name: layout === 'work' ? '작업 중심' : '읽기 중심', exact: true }).click();
      const product = frame.locator(`[data-layout="${layout}"]`);
      await product.waitFor({ state: 'visible' });
      const metrics = await product.evaluate((element) => ({ client: element.clientWidth, scroll: element.scrollWidth }));
      assert.equal(metrics.client, width);
      assert.ok(metrics.scroll <= metrics.client + 1, `${layout}의 가로 넘침: ${JSON.stringify(metrics)}`);
      await noIcons(); layouts.push({ width: metrics.client, layout, overflow: false });
    }
  }
  await work.screenshot({ path: path.join(artifacts, 'work-mobile.png') });
  await preview.getByRole('button', { name: '읽기 중심', exact: true }).click();
  await reading.screenshot({ path: path.join(artifacts, 'reading-mobile.png') });
  await reading.getByRole('button', { name: '작업 추가', exact: true }).click();
  await reading.getByRole('textbox', { name: '작업 제목', exact: true }).fill('문자 그대로 표시 <img src=x onerror=alert(1)>');
  await reading.getByRole('button', { name: '추가', exact: true }).click();
  assert.equal(await reading.locator('.uds-entry').count(), 7);
  await noIcons();
  assert.deepEqual(errors, []);

  const css = fs.readFileSync(path.join(root, 'design/system/tokens.reference.css'), 'utf8');
  const tokenPage = await context.newPage();
  await tokenPage.setContent('<html><head></head><body><div data-ds-root data-theme="light" data-brand="ink"><div id="nested" data-ds-root data-theme="dark" data-brand="forest"></div></div></body></html>');
  await tokenPage.addStyleTag({ content: css });
  const luminance = (hex) => {
    const channels = hex.slice(1).match(/../g).map((part) => parseInt(part, 16) / 255).map((part) => part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4);
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  const contrast = (first, second) => {
    const a = luminance(first); const b = luminance(second);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };
  const pairs = [
    ['text-primary', 'surface-default', 4.5], ['text-primary', 'surface-canvas', 4.5], ['text-primary', 'surface-muted', 4.5],
    ['text-secondary', 'surface-default', 4.5], ['text-secondary', 'surface-canvas', 4.5], ['text-secondary', 'surface-muted', 4.5],
    ['action-on-primary', 'action-primary', 4.5], ['action-on-primary', 'action-primary-hover', 4.5],
    ['action-on-danger', 'action-danger', 4.5], ['action-on-danger', 'action-danger-hover', 4.5],
    ['selected-text', 'selected-bg', 4.5], ['success-text', 'success-bg', 4.5], ['warning-text', 'warning-bg', 4.5],
    ['danger-text', 'danger-bg', 4.5], ['info-text', 'info-bg', 4.5], ['border-control', 'surface-default', 3], ['focus', 'surface-default', 3],
  ];
  const checks = [];
  for (const brand of ['ink', 'forest']) for (const mode of ['light', 'dark', 'system-light', 'system-dark']) {
    await tokenPage.emulateMedia({ colorScheme: mode.endsWith('dark') ? 'dark' : 'light' });
    const colors = await tokenPage.evaluate(({ brand, mode }) => {
      document.documentElement.dataset.brand = brand; document.documentElement.dataset.theme = mode.startsWith('system') ? 'system' : mode;
      const style = getComputedStyle(document.documentElement);
      return Object.fromEntries([...style].filter((name) => name.startsWith('--ds-color-')).map((name) => [name.slice(11), style.getPropertyValue(name).trim()]));
    }, { brand, mode });
    for (const [text, background, minimum] of pairs) {
      assert.match(colors[text], /^#[a-f0-9]{6}$/i); assert.match(colors[background], /^#[a-f0-9]{6}$/i);
      const ratio = contrast(colors[text], colors[background]); assert.ok(ratio >= minimum, `${brand}/${mode}: ${text}/${background}=${ratio}`);
      checks.push({ brand, mode, pair: `${text}/${background}`, ratio: Number(ratio.toFixed(2)), minimum });
    }
  }
  const nested = await tokenPage.locator('#nested').evaluate((element) => ({ action: getComputedStyle(element).getPropertyValue('--ds-color-action-primary').trim(), canvas: getComputedStyle(element).getPropertyValue('--ds-color-surface-canvas').trim() }));
  assert.deepEqual(nested, { action: '#a6d8bb', canvas: '#15181d' });
  await tokenPage.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await tokenPage.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ds-duration-fast').trim()), '0ms');

  const touchContext = await browser.newContext({ viewport: { width: 352, height: 1200 }, hasTouch: true, isMobile: true, colorScheme: 'light' });
  await touchContext.route(/^https?:/, (route) => route.abort());
  const touchPage = await touchContext.newPage();
  await touchPage.goto(pathToFileURL(path.resolve(previewPath)).href, { waitUntil: 'domcontentloaded' });
  const touchFrame = touchPage.frames().find((candidate) => candidate !== touchPage.mainFrame());
  await touchFrame.waitForSelector('#uds-preview .uds-completion');
  assert.equal(await touchFrame.evaluate(() => matchMedia('(pointer: coarse)').matches), true);
  const target = await touchFrame.locator('[data-layout="work"] .uds-completion').first().boundingBox();
  assert.ok(target.width >= 44 && target.height >= 44);

  const result = { status: 'passed', version: 'draft-v2-text', browser: await browser.version(), iconElements: 0, contrastChecks: checks.length, minimumTextRatio: Math.min(...checks.filter((item) => item.minimum === 4.5).map((item) => item.ratio)), layouts, checks, nested, touchTarget: target, scope: '참조 CSS와 HTML 비교 화면. React, 소비 앱, 실제 모바일 기기와 전체 WCAG 검증은 제외.' };
  fs.writeFileSync(path.join(artifacts, 'verification.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify({ status: result.status, version: result.version, browser: result.browser, iconElements: 0, contrastChecks: checks.length, minimumTextRatio: result.minimumTextRatio, layouts, touchTarget: { width: target.width, height: target.height }, artifacts }, null, 2));
  await browser.close();
})().catch(async (error) => { console.error(error); if (browser) await browser.close(); process.exitCode = 1; });
