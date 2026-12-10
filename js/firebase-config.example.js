/**
 * FixMyFlat - Firebase Configuration Template
 * Copy this file to js/firebase-config.js for local development and Firebase Hosting deploy (gitignored).
 * In CI/CD, js/firebase-config.js can also be generated via scripts/generate-firebase-config.js.
 */

window.FIREBASE_CONFIG = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: ""
};

window.isFirebaseConfigured = function () {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || typeof firebase === "undefined") return false;
  const required = ["apiKey", "authDomain", "projectId", "appId"];
  return required.every((key) => {
    const val = String(cfg[key] || "").trim();
    return Boolean(val) && !val.startsWith("YOUR_") && !val.includes("YOUR_PROJECT_ID");
  });
};
