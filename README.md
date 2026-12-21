# House chores

A shared chore tracker for six housemates. It's a static site on GitHub Pages, with Firebase for the login and shared data.

## 1. Set up Firebase

In the [Firebase console](https://console.firebase.google.com):

1. Create a project. You can turn Google Analytics off.
2. **Firestore Database** > Create database > production mode.
3. In Firestore, open **Rules**, replace everything with the contents of `firestore.rules`, and publish.
4. **Authentication** > Sign-in method > turn on **Email/Password**.
5. **Authentication** > Users > Add user. Email: `house@example.com`. Password: your house code (at least 6 characters, and hard to guess).
6. **Project settings** > Your apps > add a **Web** app, then copy its config values into `config.js`.

The config values are meant to be public. The house code is not, so never commit it.

## 2. Put it online

1. Push these files to a GitHub repository.
2. In the repository, go to **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.

GitHub shows the site's address on that page once it's live.

## 3. Install it on iPhone

1. Open the address in Safari and enter the house code.
2. Tap Share > **Add to Home Screen** > Add.
3. Open it from the new icon. It may ask for the house code once more.

## Changing things

- **When week 1 starts:** `START` near the top of the script in `index.html`. It must be a Monday.
- **Chores and guides:** the `J`, `BATH`, `G` and `H` lists in `index.html`.
- **House code:** change the password for the shared user. In Authentication > Users, delete the user and add it again with the new code.
