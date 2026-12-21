// Turns notifications on or off for this phone. notify/notify.mjs sends them.
import { pushKey } from "./config.js";

const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isApp = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;

function state() {
  if (pushKey === "PASTE_ME") return "setup";
  if (isApple && !isApp) return "install";
  if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) return "none";
  if (Notification.permission === "denied") return "blocked";
  return Notification.permission === "granted" && get("chore-push") ? "on" : "off";
}

const keyBytes = () => Uint8Array.from(atob(pushKey.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function save(who, db) {
  await navigator.serviceWorker.register("sw.js");
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription())
    || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes() }));
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sub.endpoint));
  const id = "push_" + [...new Uint8Array(hash)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
  if (get("chore-push") !== id + " " + who) {
    await db.doc("settings/" + id).set({ who, sub: JSON.stringify(sub), at: Date.now() });
    put("chore-push", id + " " + who);
  }
  return reg;
}

async function on(who, db) {
  if ((await Notification.requestPermission()) !== "granted") throw new Error("denied");
  const reg = await save(who, db);
  reg.showNotification("Reminders are on", { body: "You'll only hear about your own chores.", icon: "icon-192.png" }).catch(() => {});
}

async function off(who, db) {
  const [id] = (get("chore-push") || "").split(" ");
  if (id) await db.doc("settings/" + id).set({ who, off: true });
  put("chore-push", null);
  const reg = await navigator.serviceWorker.getRegistration();
  await (await reg?.pushManager.getSubscription())?.unsubscribe();
}

// Keeps the saved address and name up to date when the site opens.
const sync = (who, db) => (state() === "on" ? save(who, db).catch(() => {}) : Promise.resolve());

window.housePush = { state, on, off, sync };
dispatchEvent(new Event("house-push"));
