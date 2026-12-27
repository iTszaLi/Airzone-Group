// API behaviour with each outside service present, missing or failing. Run after a build:
//   pnpm --filter @workspace/api-server run test
// Database cases run only when TEST_DATABASE_URL points at a throwaway database with the tables created.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const entry = fileURLToPath(new URL("../dist/index.mjs", import.meta.url));
const testDb = process.env.TEST_DATABASE_URL;
let mails = [], mailStatus = 200, mailServer, mailUrl, nextPort = 18080;

before(async () => {
  mailServer = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c)).on("end", () => {
      if (mailStatus === 200) mails.push(JSON.parse(body));
      res.writeHead(mailStatus, { "content-type": "application/json" }).end(JSON.stringify({ id: "test-mail" }));
    });
  }).listen(0);
  await new Promise((r) => mailServer.once("listening", r));
  mailUrl = `http://127.0.0.1:${mailServer.address().port}/emails`;
});
after(() => mailServer.close());

async function withApi(env, run) {
  const port = nextPort++;
  let log = "";
  const { PATH } = process.env;
  const child = spawn(process.execPath, [entry], { env: { PATH, NODE_ENV: "production", PORT: String(port), ...env } });
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  const base = `http://127.0.0.1:${port}/api`;
  try {
    for (let i = 0; ; i++) {
      try { await fetch(`${base}/healthz`); break; } catch { if (i > 60) throw new Error(`API did not start: ${log}`); await new Promise((r) => setTimeout(r, 100)); }
    }
    mails = []; mailStatus = 200;
    const post = async (path, body) => {
      const r = await fetch(`${base}${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body) });
      return { status: r.status, body: await r.json() };
    };
    const get = async (path) => { const r = await fetch(`${base}${path}`); return { status: r.status, body: await r.json() }; };
    await run({ post, get, log: () => log });
  } finally { child.kill(); }
}

const mail = () => ({ RESEND_API_KEY: "test", EMAIL_FROM: "Test <test@example.com>", EMAIL_API_URL: mailUrl });
const contact = { name: "Zebra Person", email: "zebra@example.com", phone: "0500000000", department: "Logistics", message: "Secret cargo message" };
const callback = { name: "Zebra Person", mobile: "0500000000", department: "Travel & Tourism", preferredTime: "Sunday 9 am", urgency: "Normal" };
const noLeaks = (log) => assert.doesNotMatch(log, /Zebra|zebra@|0500000000|Secret cargo/);

test("nothing configured: API runs, visitors are told honestly", () => withApi({}, async ({ post, get, log }) => {
  assert.equal((await get("/healthz")).status, 200);
  assert.equal((await get("/site/settings")).status, 200);
  assert.equal((await get("/shipments/ABC123")).status, 503);
  assert.equal((await get("/admin/overview")).status, 503);
  assert.equal((await get("/portal/enquiries")).status, 503);
  assert.equal((await post("/enquiries/contact", contact)).status, 503);
  assert.equal((await post("/enquiries/contact", { name: "x" })).status, 400);
  assert.equal((await post("/enquiries/contact", "{bad json")).status, 400);
  noLeaks(log());
}));

test("email only: enquiries reach the right team, marked as the only copy", () => withApi(mail(), async ({ post, log }) => {
  const r = await post("/enquiries/contact", contact);
  assert.equal(r.status, 201);
  assert.equal(r.body.emailed, true);
  assert.match(r.body.reference, /^AZC-/);
  assert.deepEqual(mails[0].to, ["info@airzonelogistics.net"]);
  assert.equal(mails[0].reply_to, contact.email);
  assert.match(mails[0].text, /NOT saved[\s\S]*Secret cargo message/);
  assert.match(mails[0].html, /NOT saved/);
  assert.doesNotMatch(mails[0].html, /also stored/);
  assert.equal((await post("/enquiries/callback", callback)).status, 201);
  assert.deepEqual(mails[1].to, ["Ticketing@airzonetravel.net"]);
  noLeaks(log());
}));

test("email only: quote, travel and vehicle forms", () => withApi(mail(), async ({ post }) => {
  const who = { email: "zebra@example.com", mobile: "0500000000", phone: "0500000000", fullName: "Zebra Person", name: "Zebra Person" };
  const forms = [
    ["/enquiries/logistics", { ...who, shipmentType: "GCC", origin: "Riyadh", destination: "Dubai", service: "Road freight" }, "info@airzonelogistics.net"],
    ["/enquiries/travel", { ...who, departureCity: "Riyadh", destination: "Paris", travelType: "Holiday" }, "Ticketing@airzonetravel.net"],
    ["/enquiries/fleet", { ...who, vehicle: "Box truck", pickup: "Riyadh", destination: "Dammam", cargo: "Pallets" }, "info@airzonelogistics.net"],
  ];
  for (const [i, [path, body, to]] of forms.entries()) {
    const r = await post(path, body);
    assert.equal(r.status, 201, `${path}: ${JSON.stringify(r.body)}`);
    assert.equal(r.body.emailed, true);
    assert.deepEqual(mails[i].to, [to]);
  }
}));

test("database unreachable: email still goes out; both failing is reported", () =>
  withApi({ ...mail(), DATABASE_URL: "postgres://u:p@127.0.0.1:1/none" }, async ({ post, get, log }) => {
    const r = await post("/enquiries/contact", contact);
    assert.equal(r.status, 201);
    assert.equal(mails.length, 1);
    assert.equal((await get("/shipments/ABC123")).status, 500);
    mailStatus = 500;
    assert.equal((await post("/enquiries/contact", contact)).status, 503);
    noLeaks(log());
  }));

test("database working: stored with or without email", { skip: !testDb }, async () => {
  await withApi({ ...mail(), DATABASE_URL: testDb }, async ({ post, get, log }) => {
    const r = await post("/enquiries/contact", contact);
    assert.equal(r.status, 201);
    assert.ok(r.body.id > 0);
    assert.doesNotMatch(mails[0].text, /NOT saved/);
    assert.equal((await get("/shipments/UNKNOWN1")).status, 404);
    noLeaks(log());
  });
  await withApi({ DATABASE_URL: testDb }, async ({ post }) => {
    const r = await post("/enquiries/contact", contact);
    assert.equal(r.status, 201);
    assert.equal(r.body.emailed, false);
  });
});
