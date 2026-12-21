// Runs on GitHub's schedule: reads the chores and sends each person their reminder.
import { readFileSync } from "node:fs";
import webpush from "web-push";
import { local, plan, slotFor } from "./plan.mjs";

const config = readFileSync(new URL("../config.js", import.meta.url), "utf8");
const value = (name) => config.match(new RegExp(name + '\\s*[:=]\\s*"([^"]+)"'))?.[1];
const pushKey = value("pushKey");
const secret = (process.env.VAPID_PRIVATE_KEY || "").trim();
const url = `${process.env.FIRESTORE_URL || "https://firestore.googleapis.com"}/v1/projects/${value("projectId")}/databases/(default)/documents`;
const key = "key=" + value("apiKey");

if (!pushKey || pushKey === "PASTE_ME" || !secret) {
  console.log("Notifications aren't set up yet. See the README.");
  process.exit(0);
}
webpush.setVapidDetails("https://chloeewong19.github.io/house-chores/", pushKey, secret);

const read = (v) => "mapValue" in v ? fields(v.mapValue.fields) : "arrayValue" in v ? (v.arrayValue.values || []).map(read)
  : "integerValue" in v ? Number(v.integerValue) : "nullValue" in v ? null : Object.values(v)[0];
const fields = (f = {}) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, read(v)]));

async function list(name) {
  const docs = {};
  for (let page = ""; ;) {
    const r = await fetch(`${url}/${name}?pageSize=300&${key}${page && "&pageToken=" + page}`);
    if (!r.ok) throw new Error(`Couldn't read ${name} (${r.status}). Check that the latest firestore.rules are published.`);
    const j = await r.json();
    for (const d of j.documents || []) docs[d.name.split("/").pop()] = fields(d.fields);
    if (!(page = j.nextPageToken || "")) return docs;
  }
}
async function write(path, data) {
  const r = await fetch(`${url}/${path}?${key}`, {
    method: "PATCH", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, typeof v === "boolean" ? { booleanValue: v } : { stringValue: v }])) }),
  });
  if (!r.ok) console.log(`Couldn't save ${path} (${r.status}).`);
}

const db = {};
for (const name of ["settings", "swaps", "ticks", "trash"]) db[name] = await list(name);

const test = process.env.TEST_WHO;
const { date, hour } = local(new Date());
const slot = slotFor(hour);
const sent = db.settings.sent || {};
if (!test && (!slot || sent[slot] === date)) {
  console.log(slot ? `The ${slot} reminders already went out.` : "Nothing is due at this hour.");
  process.exit(0);
}

const messages = test ? [{ who: test, title: "Test reminder", body: "Notifications are working.", tag: "test" }] : plan(db, date, slot);
const phones = Object.entries(db.settings).filter(([id, d]) => id.startsWith("push_") && d.sub && !d.off);
let ok = 0, failed = 0;
for (const m of messages) {
  for (const [id, phone] of phones.filter(([, d]) => d.who === m.who)) {
    try {
      const sub = JSON.parse(phone.sub);
      if (!/^https:\/\/([\w-]+\.)*(push\.apple\.com|googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)\//.test(sub.endpoint)) throw new Error("unknown push service");
      await webpush.sendNotification(sub, JSON.stringify({ title: m.title, body: m.body, tag: m.tag }), { TTL: 6 * 3600 });
      ok++;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) await write("settings/" + id, { who: phone.who, off: true });
      else { failed++; console.log(`Couldn't reach one of ${m.who}'s phones (${e.statusCode || e.message}).`); }
    }
  }
}
console.log(`${messages.length} reminders due, ${ok} sent, ${failed} failed.`);
if (test && !ok) { console.log(`No phone has notifications on for ${test}.`); process.exit(1); }
if (failed && !ok) process.exit(1);
if (!test) await write("settings/sent", { ...sent, [slot]: date });
