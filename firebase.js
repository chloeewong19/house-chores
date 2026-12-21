// Connects the page to Firebase: the house code login and the shared data.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, connectAuthEmulator } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator, collection, doc, query, where, onSnapshot, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { firebaseConfig, HOUSE_EMAIL } from "./config.js";

const $ = (id) => document.getElementById(id);
const why = (text) => { $("why").textContent = text; };

if (firebaseConfig.apiKey === "PASTE_ME") {
  $("gate").hidden = false;
  $("in").disabled = true;
  why("Not set up yet: paste your Firebase config into config.js.");
} else {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const store = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  if (location.search === "?emulator") {
    connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
    connectFirestoreEmulator(store, "localhost", 8080);
  }

  const wrapDoc = (ref) => ({
    set: (data) => setDoc(ref, data),
    // Merging keeps other people's ticks in the same document.
    update: (data) => setDoc(ref, data, { merge: true }),
    delete: () => deleteDoc(ref),
  });
  const wrapQuery = (name, filters = []) => ({
    where: (...f) => wrapQuery(name, [...filters, where(...f)]),
    doc: () => wrapDoc(doc(collection(store, name))),
    onSnapshot: (next, error) => onSnapshot(query(collection(store, name), ...filters), { includeMetadataChanges: true }, next, error),
  });
  const db = { collection: (name) => wrapQuery(name), doc: (path) => wrapDoc(doc(store, path)) };

  onAuthStateChanged(auth, (user) => {
    $("gate").hidden = !!user;
    if (user) window.house.ok({ db });
    else $("code").focus();
  });

  $("enter").addEventListener("submit", async (event) => {
    event.preventDefault();
    $("in").disabled = true;
    why("");
    try {
      await signInWithEmailAndPassword(auth, HOUSE_EMAIL, $("code").value);
      $("code").value = "";
    } catch (e) {
      why(e.code === "auth/network-request-failed" ? "No connection. Try again."
        : e.code === "auth/too-many-requests" ? "Too many tries. Wait a few minutes."
        : /credential|password|user-not-found/.test(e.code) ? "That code isn't right. Try again."
        : "Couldn't sign in (" + e.code + ").");
    }
    $("in").disabled = false;
  });
}
