# House chores

A shared chore tracker for six housemates. It's a static site on GitHub Pages, with Firebase for the shared data. People tap their name to start; there is no password, so anyone with the link can open it.

## 1. Set up Firebase

In the [Firebase console](https://console.firebase.google.com):

1. Create a project. You can turn Google Analytics off.
2. **Firestore Database** > Create database > production mode.
3. In Firestore, open **Rules**, replace everything with the contents of `firestore.rules`, and publish.
4. **Project settings** > Your apps > add a **Web** app, then copy its config values into `config.js`.

The config values are meant to be public.

## 2. Put it online

1. Push these files to a GitHub repository.
2. In the repository, go to **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.

GitHub shows the site's address on that page once it's live.

## 3. Install it on iPhone

1. Open the address (or your personal link) in Safari.
2. Tap Share > **Add to Home Screen** > Add.
3. Open it from the new icon. It may ask who you are once more.

## 4. Turn on notifications (optional)

1. In Firebase, open **Project settings > Cloud Messaging > Web configuration > Web Push certificates** and click **Generate key pair**.
2. Copy the public key into `pushKey` in `config.js`.
3. Open the key's menu, choose **Show private key** and copy it. In this repository, go to **Settings > Secrets and variables > Actions > New repository secret**, name it `VAPID_PRIVATE_KEY` and paste it there. Never put it in a file.
4. On each phone, open the site from its Home Screen icon and turn on notifications in Settings.
5. To test, go to **Actions > Chore reminders > Run workflow** and pick a name.

`.github/workflows/notify.yml` runs on a schedule and `notify/plan.mjs` decides who gets what. Nothing is sent until a start date is set. GitHub pauses schedules after 60 days without a commit; the Actions tab has a button to resume them.

## Changing things

- **When week 1 starts:** pick a Monday under Settings > Manage. Until then the site runs in practice mode.
- **Personal links:** copy them from Settings > Manage. `?me=navya` opens the site as Navya. Adding a housemate also needs a `manifest-name.webmanifest` file.
- **Chores and guides:** `chores.js` for the jobs, and the `G` (group clean) and `H` (guides) lists in `index.html`.
- **Who sees Manage:** `ADMIN` in `index.html`.
