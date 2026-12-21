// Shows a reminder when one arrives, and opens the site when it's tapped.
self.addEventListener("push", (event) => {
  let m = {};
  try { m = event.data.json(); } catch {}
  event.waitUntil(self.registration.showNotification(m.title || "House chores", {
    body: m.body || "Open the app to see your chores.", icon: "icon-192.png", tag: m.tag,
  }));
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.matchAll({ type: "window" }).then((open) => (open[0] ? open[0].focus() : clients.openWindow("./"))));
});
