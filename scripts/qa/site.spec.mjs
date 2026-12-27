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
  'exhibition-event-logistics': ['eventName', 'venue', 'eventDates', 'returnTrip', 'weight', 'dimensions'],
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
  const select = page.getByLabel('Status of AZL-TEST-7');
  await expect(select.locator('option')).toHaveText(accepted.logistics);
  await select.selectOption('In Progress');
  await expect(page.locator('.status-pill')).toHaveText('In Progress');
  expect(sent).toEqual([{ status: 'In Progress' }]);
  for (const [kind, list] of Object.entries(accepted)) {
    await page.getByLabel('Filter by type').selectOption(kind);
    await expect(page.getByLabel('Filter by status').locator('option')).toHaveText(['All statuses', ...list]);
  }

  await page.unroute('**/api/**');
  await simulate(page); // staff data refused: not signed in
  await page.goto('/admin');
  await expect(page.locator('.admin-error')).toContainText('You are not signed in');
  await expect(page.locator('table')).toHaveCount(0);
});
