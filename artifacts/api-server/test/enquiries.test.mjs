// API behaviour with each outside service present, missing or failing. Run after a build:
//   pnpm --filter @workspace/api-server run test
// Database cases run only when TEST_DATABASE_URL points at a throwaway database with the tables created.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { generateKeyPairSync, sign } from "node:crypto";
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
    const get = async (path) => { const r = await fetch(`${base}${path}`); return { status: r.status, headers: r.headers, body: await r.json() }; };
    await run({ base, post, get, log: () => log });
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
    const second = { ...contact, message: "Secret cargo message, second enquiry" };
    assert.equal((await post("/enquiries/contact", second)).status, 503);
    mailStatus = 200;
    assert.equal((await post("/enquiries/contact", second)).status, 201, "a failed submission can be sent again");
    noLeaks(log());
  }));

test("sending the same form twice gives one email and one reference", () => withApi(mail(), async ({ post }) => {
  const [a, b] = await Promise.all([post("/enquiries/contact", contact), post("/enquiries/contact", contact)]);
  const later = await post("/enquiries/contact", contact);
  assert.deepEqual([a.status, b.status, later.status], [201, 201, 201]);
  assert.equal(new Set([a.body.reference, b.body.reference, later.body.reference]).size, 1);
  assert.equal(mails.length, 1);
  const other = await post("/enquiries/contact", { ...contact, name: "Another Person" });
  assert.notEqual(other.body.reference, a.body.reference);
  assert.equal(mails.length, 2);
}));

test("answers are never cached and an HTML form from another site is refused", () => withApi(mail(), async ({ base, get }) => {
  assert.equal((await get("/shipments/ABC123")).headers.get("cache-control"), "private, no-store");
  const r = await fetch(`${base}/enquiries/contact`, {
    method: "POST", headers: { origin: "https://other-site.example" }, body: new URLSearchParams(contact),
  });
  assert.equal(r.status, 400);
  assert.equal(r.headers.get("access-control-allow-origin"), null);
  assert.equal(mails.length, 0);
}));

test("tracking lookups are limited per visitor; forms are counted separately", () => withApi(mail(), async ({ post, get }) => {
  const codes = [];
  for (let i = 0; i < 31; i++) codes.push((await get(`/shipments/GUESS-${i}`)).status);
  assert.deepEqual(new Set(codes.slice(0, 30)), new Set([503]));
  assert.equal(codes[30], 429);
  assert.equal((await post("/enquiries/contact", contact)).status, 201);
}));

const made = (prefix, value) => [prefix, "test", value].join("_"); // invented keys: no request leaves this computer
const signInKeys = {
  CLERK_PUBLISHABLE_KEY: made("pk", Buffer.from("example.clerk.accounts.dev$").toString("base64")),
  CLERK_SECRET_KEY: made("sk", "0".repeat(24)),
};

test("staff and customer records need a sign-in", () => {
  return withApi(signInKeys, async ({ base, get, post }) => {
    for (const path of ["/admin/overview", "/admin/enquiries", "/admin/shipments", "/portal/enquiries"]) assert.equal((await get(path)).status, 401, path);
    assert.equal((await post("/admin/shipments", { trackingNumber: "AZL-1", status: "Booked", origin: "Riyadh", destination: "Dubai", shipmentType: "GCC" })).status, 401);
    for (const path of ["/admin/enquiries/1", "/admin/shipments/AZL-1", "/admin/settings"]) {
      const r = await fetch(`${base}${path}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: "{}" });
      assert.ok([401, 404].includes(r.status), `${path}: ${r.status}`);
    }
  });
});

test("tracking numbers cannot be guessed from the staff reference", async () => {
  const { secureTrackingNumber } = await import("../src/lib/tracking-number.ts");
  const made = Array.from({ length: 2000 }, () => secureTrackingNumber(" azl 1024 "));
  assert.ok(made.every((n) => /^AZL-1024-[2-9A-HJKMNP-Z]{8}$/.test(n)), made[0]);
  assert.equal(new Set(made).size, made.length);
  assert.equal(secureTrackingNumber("X".repeat(31)).length, 40);
  assert.equal(secureTrackingNumber("X".repeat(32)), null);
});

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

/** Stand-in for the sign-in service: its own key pair, and accounts that exist only in this test. */
async function withSignIn(run) {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const account = (id, email, role, verified = true) => ({
    id, object: "user", public_metadata: role ? { airzoneRole: role } : {}, private_metadata: {}, unsafe_metadata: {},
    primary_email_address_id: `mail_${id}`, phone_numbers: [], web3_wallets: [], external_accounts: [], saml_accounts: [],
    email_addresses: [{ id: `mail_${id}`, object: "email_address", email_address: email, linked_to: [], verification: { status: verified ? "verified" : "unverified", strategy: "email_code" } }],
  });
  const accounts = Object.fromEntries([
    account("user_super", "super@example.com", "super_admin"), account("user_logistics", "l@example.com", "logistics_admin"),
    account("user_travel", "t@example.com", "travel_admin"), account("user_content", "c@example.com", "content_admin"),
    account("user_invented", "i@example.com", "owner"), account("user_customer", "zebra@example.com"),
    account("user_unverified", "zebra@example.com", undefined, false), account("user_other", "other@example.com"),
  ].map((a) => [a.id, a]));
  const server = http.createServer((req, res) => {
    const found = accounts[req.url.split("?")[0].split("/").pop()];
    res.writeHead(found ? 200 : 404, { "content-type": "application/json" }).end(JSON.stringify(found ?? { errors: [{ code: "resource_not_found", message: "not found" }] }));
  }).listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const part = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const token = (user, { key = privateKey, expires = 300 } = {}) => {
    const now = Math.floor(Date.now() / 1000);
    const body = `${part({ alg: "RS256", typ: "JWT", kid: "test" })}.${part({ iss: "https://example.clerk.accounts.dev", sub: user, sid: `sess_${user}`, iat: now - 10, nbf: now - 10, exp: now + expires })}`;
    return `${body}.${sign("RSA-SHA256", Buffer.from(body), key).toString("base64url")}`;
  };
  const env = { ...signInKeys, CLERK_JWT_KEY: publicKey.export({ type: "spki", format: "pem" }), CLERK_API_URL: `http://127.0.0.1:${server.address().port}`, CLERK_TELEMETRY_DISABLED: "1" };
  try { await run(env, token, () => generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey); } finally { server.close(); }
}

test("signed in: staff roles, shipment history, change log and customer records", { skip: !testDb }, () => withSignIn((env, token, otherKey) =>
  withApi({ ...env, DATABASE_URL: testDb }, async ({ base, post, get, log }) => {
    const as = (user, options) => async (method, path, body) => {
      const r = await fetch(`${base}${path}`, { method, headers: { authorization: `Bearer ${token(user, options)}`, ...(body ? { "content-type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
      return { status: r.status, headers: r.headers, body: await r.json() };
    };
    const boss = as("user_super"), logistics = as("user_logistics"), travel = as("user_travel"), content = as("user_content");

    // A sign-in that is expired or signed by someone else is refused, and so is an account without an Airzone role.
    assert.equal((await as("user_super", { expires: -60 })("GET", "/admin/overview")).status, 401);
    assert.equal((await as("user_super", { key: otherKey() })("GET", "/admin/overview")).status, 401);
    for (const user of ["user_customer", "user_invented"]) assert.equal((await as(user)("GET", "/admin/enquiries")).status, 403, user);
    assert.equal((await boss("GET", "/admin/overview")).status, 200);

    // Shipments: only the logistics side may create or change them.
    const shipment = { trackingNumber: `T ${Date.now().toString(36)}`, status: "Booked", origin: "Riyadh", destination: "Dubai", shipmentType: "GCC" };
    for (const user of [travel, content]) {
      assert.equal((await user("POST", "/admin/shipments", shipment)).status, 403);
      assert.equal((await user("GET", "/admin/shipments")).status, 403);
    }
    const created = await logistics("POST", "/admin/shipments", shipment);
    assert.equal(created.status, 201, JSON.stringify(created.body));
    const number = created.body.trackingNumber;
    for (const [status, currentLocation] of [["Collected", "Riyadh"], ["In transit", "Al Batha"], ["Delivered", "Dubai"]]) {
      assert.equal((await logistics("PATCH", `/admin/shipments/${number}`, { status, currentLocation, eventNote: `Note ${status}` })).status, 200);
    }
    assert.equal((await travel("PATCH", `/admin/shipments/${number}`, { status: "Lost" })).status, 403);

    // What a visitor with the number sees: the newest update first, the same status on top, and nothing internal.
    const seen = await get(`/shipments/${number.toLowerCase()}`);
    assert.equal(seen.status, 200);
    assert.equal(seen.headers.get("cache-control"), "private, no-store");
    assert.deepEqual(seen.body.events.map((e) => e.status), ["Delivered", "In transit", "Collected", "Booked"]);
    assert.equal(seen.body.status, seen.body.events[0].status);
    assert.equal(seen.body.currentLocation, "Dubai");
    const times = seen.body.events.map((e) => Date.parse(e.occurredAt));
    assert.deepEqual(times, [...times].sort((a, b) => b - a));
    assert.deepEqual(Object.keys(seen.body).sort(), ["currentLocation", "destination", "estimatedDelivery", "events", "origin", "shipmentType", "status", "trackingNumber"]);
    assert.equal((await get(`/shipments/${number.slice(0, -9)}`)).status, 404, "the staff reference alone finds nothing");
    assert.equal((await logistics("GET", "/admin/shipments")).body.find((s) => s.trackingNumber === number).events[0].status, "Delivered");

    // Enquiries: each side sees and changes its own.
    const sent = await post("/enquiries/logistics", { fullName: "Zebra Person", email: "Zebra@Example.com", mobile: "0500000000", shipmentType: "GCC", origin: "Riyadh", destination: "Dubai", service: "Road freight", company: number });
    assert.equal(sent.status, 201, JSON.stringify(sent.body));
    const record = (await logistics("GET", `/admin/enquiries?search=${sent.body.reference}`)).body[0];
    assert.equal(record.reference, sent.body.reference);
    assert.equal((await travel("GET", "/admin/enquiries?kind=logistics")).status, 403);
    assert.equal((await travel("PATCH", `/admin/enquiries/${record.id}`, { status: "Contacted" })).status, 403);
    assert.equal((await logistics("PATCH", `/admin/enquiries/${record.id}`, { status: "Itinerary Prepared" })).status, 400);
    assert.equal((await logistics("PATCH", `/admin/enquiries/${record.id}`, { status: "Contacted", internalNotes: "Secret cargo note" })).body.status, "Contacted");
    assert.equal((await logistics("GET", "/admin/enquiries?search=%25%27%3B--")).status, 200, "odd characters in a search are only text");

    // Customer portal: own enquiries only, whatever the capitals in the address, and no staff notes.
    const mine = await as("user_customer")("GET", "/portal/enquiries");
    assert.equal(mine.status, 200);
    const own = mine.body.find((e) => e.reference === sent.body.reference);
    assert.equal(own?.status, "Contacted");
    assert.doesNotMatch(JSON.stringify(mine.body), /Secret cargo note|internalNotes|0500000000/);
    assert.deepEqual((await as("user_other")("GET", "/portal/enquiries")).body, []);
    assert.equal((await as("user_unverified")("GET", "/portal/enquiries")).status, 403);

    // Every staff change leaves one line saying who and what, without customer details or the tracking number.
    const audits = log().split("\n").filter((l) => l.includes("Admin change")).map((l) => JSON.parse(l).audit);
    assert.deepEqual(audits.map((a) => a.action), ["shipment.create", "shipment.update", "shipment.update", "shipment.update", "enquiry.update"]);
    assert.ok(audits.every((a) => a.userId === "user_logistics" && a.role === "logistics_admin" && a.target && a.fields.length));
    noLeaks(log());
    assert.ok(!log().toUpperCase().includes(number), "the tracking number is not in the log");
  })));
