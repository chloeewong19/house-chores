// Decides who gets which reminder. No network access here, so it is easy to test.
import "../chores.js";
const { P, J, CREW, altOn, base, okOrder, job } = globalThis.CHORES;

const DAY = 864e5;
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const mod = (a, b) => ((a % b) + b) % b;
const utc = (s) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
const iso = (t) => new Date(t).toISOString().slice(0, 10);

// The house's own date and hour, whatever the server's clock is set to.
export function local(now, timeZone = "America/New_York") {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" })
    .formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}

export const slotFor = (hour) => (hour >= 8 && hour <= 12 ? "morning" : hour >= 19 ? "evening" : null);

export function weekOf(start, date) {
  if (!/^20\d\d-\d\d-\d\d$/.test(start || "") || new Date(utc(start)).getUTCDay() !== 1) return null;
  const days = Math.round((utc(date) - utc(start)) / DAY);
  return days < 0 ? null : { w: Math.floor(days / 7), day: days % 7, key: iso(utc(start) + Math.floor(days / 7) * 7 * DAY) };
}

// db holds the shared data as { collection: { id: fields } }.
export function plan(db, date, slot) {
  const main = db.settings?.main || {};
  const week = weekOf(main.start, date);
  if (!week || !slot) return [];
  const { w, day, key } = week;
  const swap = db.swaps?.[key]?.order;
  const order = okOrder(swap) ? swap : base(w);
  const pickup = main.pickup === null ? null : Number.isInteger(main.pickup) && main.pickup >= 0 && main.pickup < 7 ? main.pickup : 3;
  const done = (id, box) => P.some((p) => p.id === db.ticks?.[key + "_" + id]?.t?.[box]);
  const out = [];

  P.forEach((p) => {
    const s = order.indexOf(p.id);
    const wheel = CREW.find((c) => c[0] === s)?.[2];
    if (slot === "morning") {
      if (day !== 0) return;
      const when = pickup === null || !wheel ? "" : ` You also wheel the bins ${wheel} on ${wheel === "out" ? DAYS[mod(pickup - 1, 7)] + " night" : DAYS[pickup]}.`;
      const tasks = J[s].t.filter((t) => altOn(t[1], w)).map((t) => t[0]);
      out.push({ who: p.id, title: "This week: " + job(w, s), body: tasks.join(", ") + "." + when, tag: "week" });
      return;
    }
    const left = [];
    J[s].t.forEach(([label, n], i) => {
      if (!altOn(n, w)) return;
      if (n === 7) { if (!done(s, i + "_" + day)) left.push(label); }
      else if (n === 2) { if ((day === 3 && !done(s, i + "_0")) || (day === 6 && !(done(s, i + "_0") && done(s, i + "_1")))) left.push(label); }
      else if (day === 6 && !done(s, i + "_0")) left.push(label);
    });
    const did = Object.values(db.trash || {}).filter((r) => r.week === key && r.by === p.id);
    if (day === 3 && !did.some((r) => r.kind === "ran" || r.kind === "unloaded")) left.push("Take a dishwasher turn");
    const bins = pickup === null || !wheel || done("w", wheel) ? "" 
      : wheel === "out" && day === mod(pickup - 1, 7) ? "Bins go out tonight"
      : wheel === "in" && day === pickup ? "Bring the bins in" : "";
    if (!bins && !left.length) return;
    const todo = left.join(", ") + ".";
    out.push(bins
      ? { who: p.id, title: bins, body: left.length ? "Also still to do: " + todo : "Tick it off in the app when you're done.", tag: "day" }
      : { who: p.id, title: "Still to do today", body: todo, tag: "day" });
  });
  return out;
}
