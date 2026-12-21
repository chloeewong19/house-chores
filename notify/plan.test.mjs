import test from "node:test";
import assert from "node:assert/strict";
import { local, plan, slotFor, weekOf } from "./plan.mjs";

const db = (x = {}) => ({ settings: { main: { start: "2027-01-18", pickup: 3 } }, ...x });
const of = (list, who) => list.find((m) => m.who === who);

test("nothing before the start date, or without one", () => {
  assert.deepEqual(plan(db(), "2027-01-17", "evening"), []);
  assert.deepEqual(plan({ settings: {} }, "2027-01-20", "evening"), []);
});
test("Monday morning tells everyone their job", () => {
  const m = plan(db(), "2027-01-18", "morning");
  assert.equal(m.length, 6);
  assert.equal(of(m, "chloe").title, "This week: Living room clean");
  assert.match(of(m, "chloe").body, /wheel the bins in on Thursday/);
  assert.match(of(m, "ridz").body, /wheel the bins out on Wednesday night/);
  assert.match(of(m, "navya").body, /Scrub bathtub/);
  assert.deepEqual(plan(db(), "2027-01-19", "morning"), []);
});
test("bathtub is left out on off weeks", () => {
  const m = plan(db(), "2027-01-25", "morning");
  assert.equal(of(m, "emily").title, "This week: Upstairs bathroom");
  assert.doesNotMatch(of(m, "emily").body, /bathtub|Mop/);
});
test("bins: out on Wednesday, in on Thursday, quiet once ticked", () => {
  assert.equal(of(plan(db(), "2027-01-20", "evening"), "ridz").title, "Bins go out tonight");
  assert.equal(of(plan(db(), "2027-01-21", "evening"), "chloe").title, "Bring the bins in");
  const t = db({ ticks: { "2027-01-18_w": { t: { out: "ridz" } } } });
  assert.equal(of(plan(t, "2027-01-20", "evening"), "ridz"), undefined);
});
test("daily chores only nag the person who hasn't done today's", () => {
  const m = plan(db(), "2027-01-19", "evening");
  assert.deepEqual(m.map((x) => x.who).sort(), ["emily", "tiara"]);
  const t = db({ ticks: { "2027-01-18_4": { t: { "0_1": "tiara" } } } });
  assert.deepEqual(plan(t, "2027-01-19", "evening").map((x) => x.who), ["emily"]);
});
test("a swap moves the reminder", () => {
  const t = db({ swaps: { "2027-01-18": { order: ["navya", "chloe", "ridz", "alea", "tiara", "emily"] } } });
  assert.equal(of(plan(t, "2027-01-20", "evening"), "emily").title, "Bins go out tonight");
});
test("New York time, summer and winter", () => {
  assert.deepEqual(local(new Date("2027-01-21T00:13:00Z")), { date: "2027-01-20", hour: 19 });
  assert.deepEqual(local(new Date("2027-07-15T23:13:00Z")), { date: "2027-07-15", hour: 19 });
  assert.equal(slotFor(local(new Date("2027-01-20T23:13:00Z")).hour), null);
  assert.equal(slotFor(local(new Date("2027-01-18T13:13:00Z")).hour), "morning");
  assert.equal(weekOf("2027-01-18", "2027-03-15").w, 8);
});
