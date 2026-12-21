// From Firebase: Project settings > Your apps > Web app.
// These values are meant to be public. firestore.rules decides what they allow.
export const firebaseConfig = {
  apiKey: "AIzaSyDN17GUVY9xVaOxvlz_JA3xweKlN44uTFs",
  authDomain: "house-chores-f59ef.firebaseapp.com",
  projectId: "house-chores-f59ef",
  appId: "1:419269184151:web:a056cabec6e0f0dc5cf7d2",
};

// Public half of the notification key, from Firebase: Project settings > Cloud Messaging > Web Push certificates.
// The private half goes in the GitHub secret VAPID_PRIVATE_KEY and nowhere else.
export const pushKey = "BKtayHFn4eAfZp1TJVxotB_3yCQmi-e39mBeXgFEvsey3jWNrJI10IQapwKMFjNvigx3jxKVpHQz6YQijydsHq0";
