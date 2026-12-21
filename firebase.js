// Connects the page to the shared Firestore data.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, query, where, onSnapshot, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { firebaseConfig } from "./config.js";

const store = initializeFirestore(initializeApp(firebaseConfig), {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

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

window.house.ok({ db });
