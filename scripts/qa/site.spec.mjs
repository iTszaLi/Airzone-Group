// Whole-site checks: the one official logo on every page, nothing blocked by the security policy,
// the quote form's questions per service, and what the tracking page says in each situation.
// The enquiry and tracking services are simulated, so no enquiry or email is ever sent.
// Run with: pnpm run qa:site
import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { prepare } from './helpers.mjs';

const routes = JSON.parse(readFileSync(new URL('../../artifacts/airzone-group/dist/server/routes.json', import.meta.url), 'utf8'));
const LOGO = /\/assets\/brand\/airzone-logo-v3-\d+\.webp$/;
const RATIO = 736 / 844;

/** Answers for the site's own API; everything outside the site is refused. */
async function simulate(page, answers = {}) {
  await prepare(page);
  await page.addInitScript(() => {
    window.__blocked = [];
    document.addEventListener('securitypolicyviolation', e => window.__blocked.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  await page.route('**/api/**', route => {
    const url = new URL(route.request().url());
    const hit = Object.entries(answers).find(([path]) => url.pathname.startsWith(path));
    if (hit) return route.fulfill(hit[1](route.request()));
    // Staff data is refused, as it is for anyone who is not signed in.
    return /\/(admin|portal)\//.test(url.pathname) ? route.fulfill({ status: 401, json: { error: 'Unauthorized' } }) : route.fulfill({ json: {} });
  });
}
const json = (status, body) => () => ({ status, json: body });

const CHUNK = 12;
for (let i = 0; i < routes.length; i += CHUNK) {
  const group = routes.slice(i, i + CHUNK);
  test(`one official logo, nothing blocked: pages ${i + 1}-${i + group.length}`, async ({ page }) => {
    await simulate(page);
    const problems = [];
    for (const url of group) {
      const errors = [];
      const onError = e => errors.push(e.message);
      page.on('pageerror', onError);
      await page.goto(url);
      const staff = /\/(admin|sign-in|sign-up)$/.test(url);
      const header = page.locator(staff ? '.brand .brand-logo' : '.az-header .brand-logo').first();
      await header.waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {});
      await page.waitForFunction(() => { const i = document.querySelector('.brand-logo'); return i?.complete && i.naturalWidth > 0; }, null, { timeout: 10_000 }).catch(() => {});
      const seen = await page.evaluate(() => ({
        logos: [...document.querySelectorAll('.brand-logo')].map(img => { const r = img.getBoundingClientRect(); return { src: img.currentSrc || img.src, eager: img.loading !== 'lazy', loaded: img.naturalWidth > 0, w: r.width, h: r.height, y: r.y, alt: img.getAttribute('alt') }; }),
        others: [...document.images].map(img => img.currentSrc || img.src).filter(src => /logo/i.test(src) && !/airzone-logo-v3/.test(src)),
        icons: [...document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"], meta[property="og:image"]')].map(e => e.getAttribute('href') || e.getAttribute('content')),
        blocked: window.__blocked,
      }));
      const add = text => problems.push(`${url}: ${text}`);
      if (!seen.logos.length) add('no logo');
      for (const l of seen.logos) {
        if (!LOGO.test(new URL(l.src).pathname)) add(`unexpected logo file ${l.src}`);
        if (l.eager && !l.loaded) add('logo did not load');
        if (l.w && Math.abs(l.w / l.h - RATIO) > 0.02) add(`logo distorted (${l.w} x ${l.h})`);
      }
      const first = seen.logos[0];
      if (first && (first.w < 50 || first.y > 200)) add(`logo not prominent (${first.w}px wide at ${first.y}px)`);
      if (!staff && seen.logos.length < 2) add('no footer logo');
      if (seen.others.length) add(`other logo: ${seen.others.join(', ')}`);
      if (seen.icons.some(src => !/v3|\/favicon\.ico$/.test(src))) add(`old icon: ${seen.icons.join(', ')}`);
      if (seen.blocked.length) add(`blocked by the security policy: ${seen.blocked.join(', ')}`);
      if (errors.length) add(`script error: ${errors[0]}`);
      page.off('pageerror', onError);
    }
    expect(problems).toEqual([]);
  });
}

test('the bar is white and the logo is never covered while scrolling', async ({ page }) => {
  await simulate(page);
  for (const url of ['/', '/logistics', '/travel', '/ar/', '/contact']) {
    await page.goto(url);
    for (const y of [0, 700, 1600]) {
      await page.evaluate(v => window.scrollTo(0, v), y);
      await page.waitForTimeout(500);
      const r = await page.evaluate(() => {
        const l = document.querySelector('.az-brand-plate').getBoundingClientRect();
        const bar = getComputedStyle(document.querySelector('.az-navbar')).backgroundColor;
        return { bar, top: l.top, inView: l.left >= 0 && l.right <= innerWidth, onTop: !!document.elementFromPoint(l.left + l.width / 2, l.top + l.height / 2)?.closest('.az-brand') };
      });
      expect(r.bar, `${url} bar at ${y}px`).toMatch(/^rgba?\(255, 255, 255/);
      expect(r.inView && r.onTop && r.top >= -1, `${url} logo at ${y}px`).toBe(true);
    }
  }
});

const QUESTIONS = {
  'air-freight': ['packages', 'weight', 'dimensions'],
  'sea-freight': ['loadType', 'containerType', 'weight', 'volume'],
  'gcc-transportation': ['equipment', 'temperature', 'packages', 'weight', 'dimensions'],
  'heavy-transport': ['equipment', 'lifting', 'weight', 'dimensions'],
  warehousing: ['storagePeriod', 'temperature', 'packages', 'volume'],
  'container-destuffing': ['containerType', 'packages', 'weight'],
  'customs-clearance': ['arrival', 'documents', 'weight'],
  'ata-carnet': ['eventName', 'venue', 'eventDates', 'returnTrip', 'weight', 'dimensions'],
};
const COMMON = ['fullName', 'company', 'email', 'mobile', 'service', 'shipmentType', 'origin', 'destination', 'cargoType', 'expectedDate', 'details'];

for (const [locale, prefix] of [['English', ''], ['Arabic', '/ar']]) {
  test(`quote form asks what each service needs (${locale})`, async ({ page }) => {
    await simulate(page);
    const names = () => page.locator('form.az-form :is(input, select, textarea):not([name="website"])').evaluateAll(els => els.map(e => e.name).sort());
    await page.goto(`${prefix}/logistics/request-quote`);
    await expect.poll(names).toEqual([...COMMON].sort());
    for (const [slug, extra] of Object.entries(QUESTIONS)) {
      await page.goto(`${prefix}/logistics/request-quote?service=${slug}`);
      await expect.poll(names, slug).toEqual([...COMMON, ...extra].sort());
    }
  });
}

const fillContact = async page => {
  await page.locator('[name=fullName]').fill('Automated Test');
  await page.locator('[name=email]').fill('test@example.com');
  await page.locator('[name=mobile]').fill('0500000000');
};

test('answers reach the team and links preselect vehicle and city', async ({ page }) => {
  let sent;
  await simulate(page, { '/api/enquiries/logistics': req => { sent = req.postDataJSON(); return { status: 201, json: { reference: 'AZ-TEST', emailed: true } }; } });
  await page.goto('/logistics/request-quote?service=warehousing&city=jeddah');
  await expect(page.locator('[name=destination]')).toHaveValue('Jeddah');
  await page.goto('/logistics/request-quote?service=heavy-transport&equipment=Flatbed%20trailer');
  await expect(page.locator('[name=equipment]')).toHaveValue('Flatbed trailer');

  await fillContact(page);
  await page.locator('[name=origin]').fill('Shanghai');
  await page.locator('[name=service]').selectOption('Sea freight');
  await expect(page.locator('[name=origin]'), 'typed answers survive a change of service').toHaveValue('Shanghai');
  await page.locator('[name=destination]').fill('Jeddah');
  await page.locator('[name=shipmentType]').selectOption('Import');
  await page.locator('[name=loadType]').selectOption('Full container (FCL)');
  await page.locator('[name=containerType]').selectOption('40 ft high cube');
  await page.locator('[name=details]').fill('Automated test');
  await page.locator('button[type=submit]').click();
  await expect(page.locator('.az-sent')).toContainText('AZ-TEST');
  expect(sent).toMatchObject({ service: 'Sea freight', mode: 'Sea', origin: 'Shanghai', destination: 'Jeddah' });
  expect(sent.details).toBe('Sea load type: Full container (FCL)\nContainer type: 40 ft high cube\n\nAutomated test');
});

test('a failed quote request says so, keeps the answers and can be sent again', async ({ page }) => {
  let calls = 0;
  await simulate(page, { '/api/enquiries/logistics': () => (++calls === 1 ? { status: 503, json: { error: 'unavailable' } } : { status: 201, json: { reference: 'AZ-RETRY', emailed: true } }) });
  await page.goto('/logistics/request-quote?service=air-freight');
  await page.locator('button[type=submit]').click();
  await expect(page.locator('.az-form-summary')).toBeFocused();
  expect(calls, 'nothing is sent while required fields are empty').toBe(0);
  await fillContact(page);
  await page.locator('[name=shipmentType]').selectOption('Import');
  await page.locator('[name=origin]').fill('Frankfurt');
  await page.locator('[name=destination]').fill('Riyadh');
  await page.locator('button[type=submit]').click();
  await expect(page.locator('.az-form-failed')).toBeVisible();
  await expect(page.locator('.az-sent')).toHaveCount(0);
  await expect(page.locator('[name=origin]')).toHaveValue('Frankfurt');
  await page.locator('button[type=submit]').click();
  await expect(page.locator('.az-sent')).toContainText('AZ-RETRY');
});

for (const [locale, prefix] of [['English', ''], ['Arabic', '/ar']]) {
  test(`document checker gives a matching list for every choice (${locale})`, async ({ page }) => {
    await simulate(page);
    await page.goto(`${prefix}/logistics/customs-documentation`);
    const form = page.locator('.pk-checker-form');
    await form.locator('[name=origin]').fill('Hamburg');
    await form.locator('[name=destination]').fill('Riyadh');
    await form.locator('[name=hs]').fill('8471.30');
    // Every direction, transport mode and goods type: 4 x 3 x 13.
    const lists = await page.evaluate(async () => {
      const f = document.querySelector('.pk-checker-form');
      const pick = (name, value) => {
        const el = f.querySelector(`[name=${name}]`);
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(el, value);
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };
      const values = name => [...f.querySelector(`[name=${name}]`).options].map(o => o.value);
      const frame = () => new Promise(r => setTimeout(r));
      const all = [];
      for (const direction of values('direction')) {
        pick('direction', direction);
        await frame();
        const carnetAsked = !!f.querySelector('[name=carnet]');
        for (const mode of values('mode')) {
          pick('mode', mode);
          for (const box of f.querySelectorAll('[name=category]')) {
            f.querySelectorAll('[name=category]').forEach(b => { b.checked = b === box; });
            f.requestSubmit();
            await frame();
            const out = document.querySelector('.pk-checker-out');
            all.push({ direction, mode, carnetAsked, category: box.value, label: box.parentElement.innerText.trim(), summary: out.querySelector('.pk-checker-for').innerText, items: out.querySelectorAll('li').length, text: out.innerText, note: !!out.querySelector('.pk-checker-note'), quote: out.querySelector('a.az-btn').getAttribute('href') });
          }
        }
      }
      return all;
    });
    expect(lists).toHaveLength(4 * 3 * 13);
    for (const r of lists) {
      const id = `${r.direction} ${r.mode} ${r.category}`;
      expect(r.items, id).toBeGreaterThanOrEqual(5);
      expect(r.note, `${id} says the list is indicative`).toBe(true);
      expect(r.summary, id).toMatch(/Hamburg.*Riyadh.*8471\.30/);
      expect(r.carnetAsked, `${id} asks about a carnet`).toBe(r.direction === 'temporary');
      expect(r.quote, id).toContain(`direction=${r.direction}`);
      expect(r.text, `${id} has an unfinished text`).not.toMatch(/undefined|null|\$\{/);
      // Goods leaving the Kingdom are not given Saudi import certificates.
      if (['export', 'reexport'].includes(r.direction)) {
        expect(r.text, id).not.toMatch(/SABER|سابر|SFDA|IECEE/);
        expect(r.text, id).toContain(r.label);
      }
    }
    for (const mode of ['road', 'sea', 'air']) expect(new Set(lists.filter(r => r.mode === mode).map(r => r.text)).size, `every ${mode} choice has its own list`).toBe(4 * 13);
    await form.locator('[name=hs]').fill('unknown');
    await form.locator('button[type=submit]').click();
    await expect(page.locator('.pk-checker-for')).not.toContainText('unknown');
  });
}

const shipment = { trackingNumber: 'AZ-1-ABCDEFGH', status: 'In transit', origin: 'Jeddah', destination: 'Riyadh', shipmentType: 'Road freight', currentLocation: 'Taif', estimatedDelivery: '2026-03-05', events: [
  { status: 'In transit', location: 'Taif', note: 'On the road', occurredAt: '2026-03-02T21:30:00.000Z' },
  { status: 'Collected', location: 'Jeddah', note: 'Collected', occurredAt: '2026-03-01T08:00:00.000Z' }] };
const TRACKING = [
  ['found', json(200, shipment), '.az-shipment-updated', /Last updated: 3 Mar 2026, 00:30/, /آخر تحديث: .*2026/],
  ['unknown number', json(404, { error: 'x' }), '.az-track-state.is-error h2', /not found|no shipment|could not find/i, /./],
  ['too many lookups', json(429, { error: 'x' }), '.az-track-state.is-error h2', /Too many lookups/, /عدد كبير/],
  ['service down', json(503, { error: 'x' }), '.az-track-state.is-error h2', /unavailable right now/, /غير متاحة حالياً/],
];
for (const [name, answer, selector, en, ar] of TRACKING) {
  test(`tracking page: ${name}`, async ({ page }) => {
    await simulate(page, { '/api/shipments/': answer });
    const texts = [];
    for (const [prefix, text] of [['', en], ['/ar', ar]]) {
      await page.goto(`${prefix}/track?n=AZ-1-ABCDEFGH`);
      await expect(page.locator(selector)).toHaveText(text);
      texts.push(await page.locator(selector).innerText());
      if (name === 'found') await expect(page.locator('.az-shipment-meta')).toContainText('2026');
      if (name === 'found') await expect(page.locator('.az-shipment-meta')).not.toContainText('2026-03-05');
    }
    expect(texts[0]).not.toBe(texts[1]);
  });
}

const staffRecord = { id: 7, reference: 'AZL-TEST-7', kind: 'logistics', name: 'Automated Test', company: null, email: 'test@example.com', phone: null, department: 'Logistics', status: 'New', priority: 'Normal', leadSource: null, internalNotes: null, createdAt: '2026-12-20T10:00:00.000Z', updatedAt: '2026-12-20T10:00:00.000Z', details: {} };

test('staff area: statuses match the server, changes are sent, refused access is explained', async ({ page }) => {
  // The lists offered to staff must be the ones the API accepts.
  const api = readFileSync(new URL('../../artifacts/api-server/src/routes/admin.ts', import.meta.url), 'utf8');
  const accepted = Object.fromEntries(['logistics', 'travel', 'contact', 'callback'].map(k => [k, [...api.match(new RegExp(`${k}Statuses = \\[([^\\]]+)\\]`))[1].matchAll(/"([^"]+)"/g)].map(m => m[1])]));
  let record = { ...staffRecord };
  const sent = [];
  await simulate(page, {
    '/api/admin/overview': json(200, { logistics: 1, travel: 0, contact: 0, shipments: 0 }),
    '/api/admin/enquiries': req => {
      if (req.method() === 'PATCH') { sent.push(req.postDataJSON()); record = { ...record, ...req.postDataJSON() }; return { json: record }; }
      return { json: [record] };
    },
  });
  await page.goto('/admin');
  const select = page.getByLabel('New status for AZL-TEST-7');
  const save = page.getByRole('button', { name: 'Save status of AZL-TEST-7' });
  await expect(select.locator('option')).toHaveText(accepted.logistics);
  // By keyboard only: moving through the list saves nothing until Save is pressed, and focus stays where it was.
  await select.focus();
  await page.keyboard.press('i'); // jumps to In Progress
  await expect(select).toHaveValue('In Progress');
  expect(sent).toEqual([]);
  await page.keyboard.press('Tab');
  await expect(save).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.status-pill')).toHaveText('In Progress');
  await expect(page.locator('.admin-saved')).toHaveText('AZL-TEST-7 is now “In Progress”.');
  await expect(save).toBeFocused();
  expect(sent).toEqual([{ status: 'In Progress' }]);
  for (const [kind, list] of Object.entries(accepted)) {
    await page.getByLabel('Type', { exact: true }).selectOption(kind);
    await expect(page.getByLabel('Status', { exact: true }).locator('option')).toHaveText(['All statuses', ...list]);
  }
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.getByLabel('Type', { exact: true })).toHaveValue('');

  // Phones: every record is readable without scrolling sideways, and nothing is smaller than 13px.
  await page.setViewportSize({ width: 360, height: 740 });
  const phone = await page.evaluate(() => ({
    over: Math.max(document.documentElement.scrollWidth - innerWidth, document.querySelector('.table-scroll').scrollWidth - document.querySelector('.table-scroll').clientWidth),
    small: [...document.querySelectorAll('.admin-page *')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13).map(e => e.textContent),
    low: [...document.querySelectorAll('.admin-page :is(a, button, select, input)')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.top >= 0 && r.height < 44; }).map(e => e.outerHTML.slice(0, 80)),
  }));
  expect(phone).toEqual({ over: 0, small: [], low: [] });

  await page.unroute('**/api/**');
  await simulate(page); // staff data refused: not signed in
  await page.goto('/admin');
  await expect(page.locator('.admin-error')).toContainText('You are not signed in');
  await expect(page.locator('table')).toHaveCount(0);
});

for (const [locale, prefix] of [['en', ''], ['ar', '/ar']]) {
  test(`homepage: one group, two divisions, one logo (${locale})`, async ({ page }) => {
    await simulate(page);
    await page.goto(prefix || '/');
    const section = page.locator('.az-divisions');
    await section.scrollIntoViewIfNeeded();
    await expect(section.locator('.az-eyebrow')).toHaveText(locale === 'ar' ? 'مجموعة إيرزون' : 'Airzone Group');
    await expect(section.locator('h2')).toHaveText(locale === 'ar' ? 'قسمان متخصصان. مجموعة واحدة.' : 'Two specialist divisions. One group.');
    // The group's name is plain text: no logo in the section, only in the header and footer.
    await expect(section.locator('.brand-logo, img[src*="/brand/"]')).toHaveCount(0);
    const cards = section.locator('article');
    await expect(cards).toHaveCount(2);
    await expect(cards.locator('h3')).toHaveText(locale === 'ar' ? ['إيرزون للخدمات اللوجستية', 'السفر والسياحة'] : ['Airzone Logistics', 'Travel & Tourism']);
    // Two different photos, really loaded.
    for (const n of [0, 1]) { await cards.nth(n).scrollIntoViewIfNeeded(); await expect.poll(() => cards.nth(n).locator('img').evaluate(i => i.complete && i.naturalWidth)).toBeGreaterThan(300); }
    const shots = await cards.locator('img').evaluateAll(l => l.map(i => i.currentSrc.replace(/-\d+\.webp$/, '')));
    expect(new Set(shots).size).toBe(2);
    // Each division's visitors stay with that division.
    for (const [id, own] of [['logistics', /^(\/ar)?(\/logistics|\/contact#logistics-team)/], ['travel', /^(\/ar)?(\/travel|\/contact#travel-team)/]]) {
      const card = section.locator(`[data-division="${id}"]`);
      const hrefs = await card.locator('a[href^="/"]').evaluateAll(l => l.map(a => a.getAttribute('href')));
      expect(hrefs.length).toBeGreaterThanOrEqual(10);
      for (const href of hrefs) expect(href).toMatch(own);
      await card.locator(`a[href$="#${id}-team"]`).click();
      await expect(page.locator(`#${id}-team`)).toBeInViewport();
      await page.goBack();
      await section.locator(`[data-division="${id}"]`).waitFor();
    }
  });
}

test('tracking: newest update marked as latest, dates readable, number kept out of the address', async ({ page }) => {
  for (const [prefix, latest, date] of [['', 'Latest', /\d{1,2} \w{3} \d{4}, \d{2}:\d{2}/], ['/ar', 'الأحدث', /\d{1,2} .+ \d{4}.+\d{1,2}:\d{2}/]]) {
    await simulate(page, { '/api/shipments': json(200, shipment) });
    await page.goto(`${prefix}/track?n=AZ-1-ABCDEFGH`);
    const items = page.locator('.az-shipment-events li');
    await expect(items).toHaveCount(shipment.events.length);
    await expect(page.locator('.az-shipment-events [aria-current]')).toHaveCount(1);
    await expect(items.first()).toHaveAttribute('aria-current', 'step');
    await expect(items.first()).toContainText(latest);
    await expect(items.first()).toContainText(shipment.status);
    for (const text of await items.locator('time').allTextContents()) { expect(text).toMatch(date); expect(text).not.toMatch(/T\d{2}:|Z$|Invalid/); }
    expect(new URL(page.url()).search).toBe('');
    await page.unroute('**/api/**');
  }
});

test('legal pages: the same sections in both languages and no working notes', async ({ page }) => {
  await simulate(page);
  for (const path of ['/privacy', '/terms']) {
    const shape = [];
    for (const prefix of ['', '/ar']) {
      await page.goto(prefix + path);
      const prose = page.locator('.az-prose');
      shape.push(await prose.evaluate(e => [...e.children].filter(x => /^(H2|P)$/.test(x.tagName)).map(x => x.tagName).join(' ')));
      expect(await prose.innerText()).not.toMatch(/TODO|TBC|placeholder|draft|reviewed|LEGAL-REVIEW|lorem|\[[^\]]*\]/i);
      if (prefix) {
        expect(await prose.evaluate(e => getComputedStyle(e).direction)).toBe('rtl');
        expect((await prose.innerText()).replace(/Google Analytics 4/g, '')).not.toMatch(/[A-Za-z]{3,}/);
      }
    }
    expect(shape[1]).toBe(shape[0]);
  }
});

test('phones: floating buttons never cover the main buttons at the top or the links at the end', async ({ page }) => {
  await simulate(page);
  await page.setViewportSize({ width: 390, height: 844 });
  const covered = (selector, y) => page.evaluate(([sel, top]) => {
    window.scrollTo({ top, behavior: 'instant' });
    const floating = [...document.querySelectorAll('.az-call, .az-wa')].map(e => e.getBoundingClientRect()).filter(r => r.width);
    return [...document.querySelectorAll(sel)].filter(e => { const a = e.getBoundingClientRect(); return floating.some(r => a.left < r.right - 2 && a.right > r.left + 2 && a.top < r.bottom - 2 && a.bottom > r.top + 2); }).map(e => e.textContent);
  }, [selector, y]);
  for (const path of ['/', '/ar/', '/logistics', '/logistics/customs-clearance', '/ar/logistics/transportation', '/logistics/request-quote', '/travel', '/ar/travel', '/travel/guides/international-travel-checklist']) {
    await page.goto(path);
    await expect.poll(() => covered(':is(.az-hero, .az-page-hero, .lg-hero) .az-hero-actions .az-btn, .tv-gate .tv-gate-wa', 0), { message: `${path} top` }).toEqual([]);
    await expect.poll(() => covered('.az-footer-bottom :is(a, button)', 1e7), { message: `${path} end` }).toEqual([]);
  }
});

test('homepage: the opening scene never keeps the other pictures waiting', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' }); // the scene is switched off for reduced motion
  const total = page.viewportSize().width > 900 ? 192 : 96;
  let frames = 0;
  let arrive;
  const photo = new Promise(resolve => { arrive = resolve; });
  await page.route(/\/assets\/cinematic\/[dm]\/\d+\.webp$/, async route => { frames++; await new Promise(resolve => setTimeout(resolve, 250)); await route.continue().catch(() => {}); });
  await page.route(/container-ship-green-sunset/, async route => { await photo; await route.continue().catch(() => {}); });
  const scrollTo = y => page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), y);
  const asked = async ms => { await page.waitForTimeout(500); const before = frames; await page.waitForTimeout(ms); return frames - before; };
  await page.goto('/');
  await expect.poll(() => frames, { message: 'the scene starts' }).toBeGreaterThan(0);
  const card = page.locator('.az-div-logistics .az-div-img');
  await scrollTo(await card.evaluate(img => img.getBoundingClientRect().bottom + window.scrollY - window.innerHeight));
  await expect(card).toBeInViewport();
  expect(await asked(1200), 'frames asked for while the card photo is loading').toBe(0);
  expect(frames).toBeLessThan(total);
  arrive();
  await expect.poll(() => card.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  await scrollTo(0);
  const paused = frames;
  await expect.poll(() => frames, { message: 'the scene goes on afterwards' }).toBeGreaterThan(paused + 6);
  await scrollTo(1e7);
  expect(await asked(1000), 'frames asked for when the scene is out of view').toBe(0);
  await page.locator('footer .brand-logo').evaluate(img => img.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect.poll(() => page.locator('footer .brand-logo').evaluate(img => img.complete && img.naturalWidth > 0), { message: 'footer logo' }).toBe(true);
});

for (const [locale, prefix] of [['en', ''], ['ar', '/ar']]) {
  test(`WhatsApp button: a panel with both businesses and their own numbers (${locale})`, async ({ page }) => {
    await simulate(page);
    await page.goto(`${prefix}/travel`);
    const button = page.locator('.az-wa');
    const panel = page.locator('.az-wa-panel');
    await expect(panel).toBeHidden();
    await button.click();
    await expect(panel).toBeVisible();
    for (const [team, chat, call] of [['logistics', '966502260256', 'tel:+966583671739'], ['travel', '966543457665', 'tel:+966593567526']]) {
      const links = await panel.locator(`[data-division="${team}"] a`).evaluateAll(l => l.map(a => a.getAttribute('href')));
      expect(links[0]).toMatch(new RegExp(`^https://wa\\.me/${chat}\\?text=`));
      expect(links[1]).toBe(call);
      expect(links[2]).toMatch(/^mailto:/);
    }
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(button).toBeFocused();
  });

  test(`travel opening: a window fills in the boarding pass, which fills in the enquiry form (${locale})`, async ({ page }) => {
    await simulate(page);
    await page.goto(`${prefix}/travel`);
    await expect(page.locator('h1')).toHaveCount(1);
    const windows = page.locator('.tv-window');
    await expect(windows).toHaveCount(9);
    await windows.nth(4).click();
    await expect(windows.nth(4)).toHaveAttribute('aria-pressed', 'true');
    const pass = page.locator('.tv-pass');
    await expect(pass.locator('[name=destination]')).toHaveValue('Malaysia');
    await pass.locator('[name=departureCity]').fill('Jeddah');
    await pass.locator('[name=travellers]').fill('4');
    await pass.locator('button[type=submit]').click();
    const form = page.locator('#travel-plan form');
    await expect(form.locator('[name=destination]')).toHaveValue('Malaysia');
    await expect(form.locator('[name=departureCity]')).toHaveValue('Jeddah');
    await expect(page.locator('#travel-plan')).toBeInViewport();
  });

  test(`services menus: working links, one picture, no exhibition services (${locale})`, async ({ page, request, isMobile }) => {
    await simulate(page);
    await page.goto(prefix || '/');
    if (isMobile) await page.locator('.az-menu-toggle').click();
    for (const business of ['logistics', 'travel']) {
      const menu = page.locator(`.az-mm-${isMobile ? 'mobile' : 'desktop'}.is-${business}`);
      await menu.locator('.az-mm-trigger').click();
      await expect(menu.locator('.az-mm-cta')).toBeVisible();
      await expect.poll(() => menu.locator('.az-mm-picture > img').evaluate(i => i.naturalWidth)).toBeGreaterThan(300);
      const hrefs = await menu.locator('.az-mm-link').evaluateAll(l => l.map(a => a.getAttribute('href')));
      expect(hrefs.length).toBeGreaterThan(10);
      expect(hrefs.filter(h => /exhibition/.test(h))).toEqual([]);
      for (const h of hrefs) expect((await request.get(h.split('#')[0])).status(), h).toBe(200);
      await page.keyboard.press('Escape');
      await expect(menu.locator('.az-mm-trigger')).toBeFocused();
    }
  });
}

test('WhatsApp button: opens before the page scripts have loaded', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/travel');
  await page.locator('.az-wa').click();
  await expect(page.locator('.az-wa-panel a').first()).toBeVisible();
  await context.close();
});

test('presses and answers given before the page code is ready are kept', async ({ page, isMobile }) => {
  await simulate(page);
  let release;
  let code = new Promise(resolve => { release = resolve; });
  await page.route(/\/assets\/.*\.js$/, async route => { await code; await route.continue().catch(() => {}); });
  const open = async path => {
    code = new Promise(resolve => { release = resolve; });
    const early = page.waitForResponse(/early-clicks\.js/);
    await page.goto(path, { waitUntil: 'commit' });
    await early;
    await page.waitForFunction(() => 'airzoneReady' in window);
  };

  await open('/travel');
  await page.locator('.tv-window').nth(4).click();
  release();
  await expect(page.locator('.tv-pass [name=destination]')).toHaveValue('Malaysia');

  await open('/travel');
  await page.locator('.tv-pass [name=departureCity]').fill('Jeddah');
  await page.locator('.tv-pass [name=destination]').selectOption('Japan');
  await page.locator('.tv-pass button[type=submit]').click();
  release();
  await expect(page.locator('#travel-plan [name=departureCity]')).toHaveValue('Jeddah');
  await expect(page.locator('#travel-plan [name=destination]')).toHaveValue('Japan');
  expect(new URL(page.url()).search).toBe('');

  await open('/');
  const trigger = page.locator(isMobile ? '.az-menu-toggle' : '.az-mm-desktop.is-travel .az-mm-trigger');
  await trigger.click();
  release();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
});

test('the former exhibition page leads to ATA Carnet', async ({ page }) => {
  for (const prefix of ['', '/ar']) {
    await page.goto(`${prefix}/logistics/exhibition-event-logistics`);
    await expect(page).toHaveURL(new RegExp(`${prefix}/logistics/ata-carnet/?$`));
  }
});
