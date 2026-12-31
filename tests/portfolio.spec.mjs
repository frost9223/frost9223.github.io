import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';

const interactiveCases = ['/work/north-signal.html', '/work/devpilot.html'];
const studioCase = '/work/northfrost-labs.html';
const pages = ['/', ...interactiveCases, studioCase];
const identity = 'https://github.com/frost9223';
const email = 'frost9223@icloud.com';
test.use({ reducedMotion: 'reduce' });

test('keyboard skip link, project navigation and return path', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByText('Skip to content')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  await page.getByRole('link', { name: 'View projects' }).click();
  await expect(page.locator('#projects-title')).toBeInViewport();
  await page.getByRole('link', { name: 'North Signal', exact: true }).click();
  await expect(page).toHaveURL(/work\/north-signal\.html$/);
  await expect(page.getByRole('link', { name: 'View code' })).toHaveAttribute('href', identity + '/Coinbase-paper-agent');
  await page.getByRole('link', { name: 'DevPilot AI', exact: true }).click();
  await expect(page).toHaveURL(/work\/devpilot\.html$/);
  await expect(page.getByRole('link', { name: 'View code' })).toHaveAttribute('href', identity + '/devpilot-ai');
  await page.getByRole('link', { name: 'All projects' }).click();
  await expect(page.locator('#projects-title')).toBeInViewport();
  await page.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page.locator('#about-title')).toBeInViewport();
  await page.getByRole('link', { name: 'Back to top' }).click();
  await expect(page.locator('.masthead')).toBeInViewport();
});

test('studio navigation and evidence links keep personal and organizational work distinct', async ({ page }) => {
  const org = 'https://github.com/NorthFrostLabs';
  await page.goto('/');
  await page.getByRole('link', { name: 'Studio', exact: true }).click();
  await expect(page.locator('#studio-title')).toBeInViewport();
  await expect(page.getByRole('link', { name: 'Studio on GitHub' })).toHaveAttribute('href', org);
  await page.getByRole('link', { name: 'Engineering case study' }).click();
  await expect(page).toHaveURL(/work\/northfrost-labs\.html$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('NorthFrost Labs.');
  await expect(page.getByRole('link', { name: 'View organization' })).toHaveAttribute('href', org);
  await page.getByRole('link', { name: 'Explore the case study' }).click();
  await expect(page.getByRole('row', { name: '$50.00 $0.00 $5.00' })).toBeVisible();
  await expect(page.getByText('Current scope:')).toBeVisible();
  await expect(page.getByText('18 fictional cases', { exact: false })).toBeVisible();
  await expect(page.getByText('The engineering source repositories are private', { exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Read Cedar Cart' })).toHaveAttribute('href', org + '/.github/blob/main/profile/cedar-cart.md');
  await expect(page.getByRole('link', { name: 'Visit NorthFrost Labs' })).toHaveAttribute('href', org);
  await expect(page.getByRole('link', { name: 'View the public roadmap' })).toHaveAttribute('href', org + '/.github/blob/main/ROADMAP.md');
  await expect(page.getByRole('link', { name: 'Try the interactive demo' })).toHaveAttribute('href', 'devpilot.html');
  await page.getByRole('link', { name: 'Back to studio' }).click();
  await expect(page.locator('#studio-title')).toBeInViewport();
});

test('public studio references never point to private engineering repositories', async ({ page }) => {
  const org = 'https://github.com/NorthFrostLabs';
  const allowed = new Set([
    org,
    org + '/.github/blob/main/profile/cedar-cart.md',
    org + '/.github/blob/main/ROADMAP.md',
  ]);
  for (const path of pages) {
    await page.goto(path);
    const links = await page.evaluate(() => [...document.links].map(a => a.href));
    for (const url of links.filter(url => url.toLowerCase().startsWith(org.toLowerCase()))) {
      expect(allowed.has(url), url).toBe(true);
    }
    await expect(page.locator('body')).not.toContainText('Four public repositories');
  }
});

test('contact links go to the right account and inquiry form', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Alex Frost on GitHub' })).toHaveAttribute('href', identity);
  await page.getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(page.locator('#contact-title')).toBeInViewport();
  const emailLinks = page.locator('a[href^="mailto:"]');
  await expect(emailLinks).toHaveCount(2);
  for (const link of await emailLinks.all()) await expect(link).toHaveAttribute('href', 'mailto:' + email);
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.getByRole('status')).toHaveText('Copied!');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(email);
  const link = page.getByRole('link', { name: 'Public project inquiry' });
  const target = new URL(await link.getAttribute('href'));
  expect(target.origin + target.pathname).toBe(identity + '/frost9223.github.io/issues/new');
  expect(target.searchParams.get('template')).toBe('project-inquiry.yml');
  const template = await readFile('.github/ISSUE_TEMPLATE/project-inquiry.yml', 'utf8');
  expect(template).toContain('This is a public GitHub issue');
  expect(template).toContain('mailto:' + email);
  await expect(page.locator('.inquiry p')).toContainText('GitHub issues are public.');
});

test('clipboard denial preserves the visible email and gives a fallback', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    writeText: async () => { throw new Error('Access denied'); },
  }}));
  await page.goto('/');
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.getByRole('status')).toContainText('manually');
  await expect(page.getByRole('link', { name: email })).toHaveAttribute('href', 'mailto:' + email);
});

test('changing one cent keeps both trades and updates the detailed check', async ({ page }) => {
  await page.goto(pages[1]);
  const sell = page.getByRole('row', { name: /Sell/ }).getByRole('cell');
  const buy = page.getByRole('row', { name: /Buy/ }).getByRole('cell');
  await page.getByRole('radio', { name: 'As saved' }).check();
  await expect(sell).toHaveText(['$115.00', '$115.00']);
  await expect(page.locator('[data-record]')).toHaveText('Both trades match');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Change one price' })).toBeChecked();
  await expect(buy).toHaveText(['$100.00', '$100.00']);
  await expect(sell).toHaveText(['$115.00', '$115.01']);
  await expect(page.locator('[data-count]')).toHaveText('Count matches · 2 trades');
  await expect(page.locator('[data-record]')).toHaveText('Sell price differs by 1¢');
  await page.keyboard.press('ArrowLeft');
  await expect(sell).toHaveText(['$115.00', '$115.00']);
});

test('shipping example updates both fees and the full-range result', async ({ page }) => {
  await page.goto(pages[2]);
  for (const [amount, original, fixed] of [
    ['$49.99', '$5.00', '$5.00'], ['$50.00', '$5.00', '$0.00'], ['$50.01', '$0.00', '$0.00'],
  ]) {
    await page.getByRole('radio', { name: amount }).check();
    await expect(page.locator('[data-original]')).toHaveText(original);
    await expect(page.locator('[data-fixed]')).toHaveText(fixed);
  }
  await page.getByRole('button', { name: 'Check all 10,001 subtotals' }).click();
  await expect(page.locator('[data-results]')).toHaveText('10,001 subtotals checked. Only $50.00 changed. Every new fee matches the rule.');
  await expect(page.getByRole('radio', { name: '$50.01' })).toBeChecked();
});

test('real thumbnails open the matching case on touch screens', async ({ browser, baseURL }) => {
  const mobile = await browser.newPage({ baseURL, viewport: {width: 375, height: 812}, hasTouch: true, isMobile: true });
  try {
    for (const [index, target] of interactiveCases.entries()) {
      await mobile.goto('/#projects');
      const thumbnail = mobile.locator('.cover').nth(index);
      await thumbnail.scrollIntoViewIfNeeded();
      const box = await thumbnail.boundingBox();
      await mobile.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await expect(mobile).toHaveURL(baseURL + target);
      await expect(mobile.locator('[data-demo]')).toBeVisible();
    }
  } finally {
    await mobile.close();
  }
});

test('pages load their own assets, anchor targets and social images', async ({ page, request, baseURL }) => {
  const problems = [];
  page.on('pageerror', error => problems.push(error.message));
  page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
  page.on('request', req => { if (new URL(req.url()).origin !== baseURL) problems.push(req.url()); });
  page.on('response', response => { if (!response.ok()) problems.push(response.url()); });
  for (const path of pages) {
    await page.goto(path);
    const links = await page.evaluate(() => Array.from(document.links, a => a.href));
    for (const href of new Set(links)) {
      const link = new URL(href);
      if (link.origin !== baseURL) continue;
      const response = await request.get(link.pathname);
      expect(response.ok(), href).toBeTruthy();
      if (link.hash) expect(await response.text()).toContain('id="' + link.hash.slice(1) + '"');
    }
    const social = new URL(await page.locator('meta[property="og:image"]').getAttribute('content'));
    expect((await request.get(social.pathname)).ok(), social.pathname).toBeTruthy();
    expect(await page.evaluate(() => [...document.images].every(img => img.naturalWidth > 0))).toBe(true);
    expect(await page.evaluate(() => [...document.querySelectorAll('svg.icon use')].every(icon =>
      icon.closest('[hidden]') || getComputedStyle(icon.parentElement).display === 'none' || icon.getBBox().width > 0
    ))).toBe(true);
  }
  expect(problems).toEqual([]);
});

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test('layout fits at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const path of pages) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const measurements = await page.evaluate(() => {
        const all = [...document.querySelectorAll('h1, h2, button, nav a, .button, .screen, .demo, .choices span')];
        return {
          width: document.documentElement.scrollWidth,
          outside: all.filter(el => {
            const box = el.getBoundingClientRect();
            return box.left < -1 || box.right > window.innerWidth + 1;
          }).map(el => el.textContent.trim()),
        };
      });
      expect(measurements, path).toEqual({ width, outside: [] });
    }
  });
}

for (const width of [375, 1366]) {
  test('accessibility scan at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const path of [...pages, '/does-not-exist']) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const findings = results.violations.map(v => [v.id, v.nodes.map(n => [n.target, n.failureSummary])]);
      expect.soft(findings, path).toEqual([]);
    }
  });
}

test('without JavaScript visitors can still see examples and contact links', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await page.goto('/');
    await expect(page.getByRole('link', { name: email })).toBeVisible();
    await expect(page.locator('.copy')).toBeHidden();
    await page.getByRole('link', { name: 'North Signal', exact: true }).click();
    await expect(page.locator('noscript .demo')).toContainText('$115.01');
    await page.getByRole('link', { name: 'DevPilot AI', exact: true }).click();
    await expect(page.locator('noscript .demo')).toContainText('10,001');
    await page.getByRole('link', { name: 'NorthFrost Labs' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('NorthFrost Labs.');
    await expect(page.getByRole('link', { name: 'Read Cedar Cart' })).toBeVisible();
  } finally {
    await page.close();
  }
});

test('missing paths serve a recovery page and the local preview omits tooling', async ({ page, request }) => {
  const response = await page.goto('/lost/path');
  expect(response.status()).toBe(404);
  await page.getByRole('link', { name: 'Back to the portfolio' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Alex Frost.');
  for (const path of ['/.git/config', '/package.json', '/tests/serve.mjs']) {
    expect((await request.get(path)).status()).toBe(404);
  }
});

test('the sitemap lists exactly the public canonical pages and the 404 stays out', async ({ page, request }) => {
  const site = 'https://frost9223.github.io';
  const robots = await request.get('/robots.txt');
  expect(await robots.text()).toContain('Sitemap: ' + site + '/sitemap.xml');
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBeTruthy();
  const locations = await page.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    return Array.from(doc.querySelectorAll('urlset url loc'), el => el.textContent);
  }, await sitemap.text());
  expect(locations.sort()).toEqual(pages.map(path => site + path).sort());
  for (const path of pages) {
    await page.goto(path);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', site + path);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', site + path);
  }
  await page.goto('/not-found');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
});
