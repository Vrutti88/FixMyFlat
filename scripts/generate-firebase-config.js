/**
 * Generates js/firebase-config.js from environment variables during Vercel build
 * (or writes safe fallback placeholders if env vars are not set yet),
 * so Firebase API keys never need to be committed to GitHub.
 */

const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const outFile = path.join(rootDir, "js", "firebase-config.js");

const envFile = path.join(rootDir, ".env");
if (fs.existsSync(envFile)) {
  const lines = fs.readFileSync(envFile, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const k = trimmed.slice(0, eqIdx).trim();
    const v = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    if (k && !process.env[k]) {
      process.env[k] = v;
    }
  }
}

const hasCloudEnv = Boolean(
  process.env.FIREBASE_API_KEY &&
    process.env.FIREBASE_AUTH_DOMAIN &&
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_APP_ID
);

if (!process.env.VERCEL && !hasCloudEnv && fs.existsSync(outFile)) {
  console.log("Keeping existing local js/firebase-config.js.");
  process.exit(0);
}

const config = {
  apiKey: process.env.FIREBASE_API_KEY || "YOUR_FIREBASE_API_KEY",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: process.env.FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "YOUR_MESSAGING_SENDER_ID",
  appId: process.env.FIREBASE_APP_ID || "YOUR_APP_ID",
  measurementId: process.env.FIREBASE_MEASUREMENT_ID || ""
};

const content = `/**
 * Auto-generated Firebase Configuration (gitignored)
 */
window.FIREBASE_CONFIG = ${JSON.stringify(config, null, 2)};

window.isFirebaseConfigured = function () {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || typeof firebase === "undefined") return false;
  const required = ["apiKey", "authDomain", "projectId", "appId"];
  return required.every((key) => {
    const val = String(cfg[key] || "").trim();
    return Boolean(val) && !val.startsWith("YOUR_") && !val.includes("YOUR_PROJECT_ID");
  });
};
`;

fs.writeFileSync(outFile, content, "utf8");
console.log(
  hasCloudEnv
    ? `Generated js/firebase-config.js from environment variables for project: ${config.projectId}`
    : "Generated js/firebase-config.js with fallback placeholders (set FIREBASE_* env vars in Vercel for Cloud mode)."
);
