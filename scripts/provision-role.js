#!/usr/bin/env node
/**
 * FixMyFlat — Trusted Admin Bootstrap Script (Firebase Admin SDK)
 *
 * Assigns verified Firebase Authentication custom claims (`role`) and creates/updates
 * the trusted Firestore `users/{uid}` (and `technicians/{techId}` for technicians) record.
 *
 * SECURITY REQUIREMENTS:
 * - Run ONLY on an administrator's trusted machine (never in client browser code).
 * - Provide a Firebase service-account JSON outside the repository via:
 *     export GOOGLE_APPLICATION_CREDENTIALS="/path/outside/repo/service-account.json"
 * - Requires `firebase-admin` (install with `npm install --no-save firebase-admin` when running).
 *
 * USAGE:
 *   GOOGLE_APPLICATION_CREDENTIALS=~/secrets/fixmyflat-admin.json \
 *     node scripts/provision-role.js \
 *       --email manager@greenwoodpalms.org \
 *       --password "StrongTempPassword123!" \
 *       --name "Vikram Singh" \
 *       --role manager
 */

const fs = require("fs");

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i += 2) {
    const key = argv[i];
    const val = argv[i + 1];
    if (key && key.startsWith("--") && val !== undefined) {
      args[key.slice(2)] = val;
    }
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv);
  const email = (args.email || "").trim().toLowerCase();
  const password = args.password || "";
  const name = (args.name || "").trim();
  const roleKey = (args.role || "").trim().toLowerCase();
  const specialty = (args.specialty || "Plumbing").trim();
  const flat = (args.flat || "A-1204").trim();
  const tower = (args.tower || "Tower A").trim();
  const techIdArg = (args.techId || "").trim();

  const allowedRoles = {
    resident: "Resident",
    manager: "Facility Manager",
    technician: "Technician",
    committee: "Managing Committee"
  };

  if (!email || !name || !Object.prototype.hasOwnProperty.call(allowedRoles, roleKey)) {
    console.error(
      "Usage: node scripts/provision-role.js --email <email> --name <fullName> --role <resident|manager|technician|committee> [--password <pwd>] [--specialty <trade>]"
    );
    process.exit(1);
  }

  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!credPath || !fs.existsSync(credPath)) {
    console.error(
      "Missing GOOGLE_APPLICATION_CREDENTIALS pointing to an external Firebase service-account JSON file."
    );
    process.exit(1);
  }

  let initializeApp, cert, getAuth, getFirestore;
  try {
    ({ initializeApp, cert } = require("firebase-admin/app"));
    ({ getAuth } = require("firebase-admin/auth"));
    ({ getFirestore } = require("firebase-admin/firestore"));
  } catch (err) {
    console.error("firebase-admin is not installed. Run: npm install --no-save firebase-admin");
    process.exit(1);
  }

  const serviceAccount = JSON.parse(fs.readFileSync(credPath, "utf8"));
  const app = initializeApp({
    credential: cert(serviceAccount)
  });

  const auth = getAuth(app);
  const db = getFirestore(app);

  let userRecord;
  try {
    userRecord = await auth.getUserByEmail(email);
    const updates = { displayName: name };
    if (password && password.length >= 6) {
      updates.password = password;
    }
    await auth.updateUser(userRecord.uid, updates);
    console.log(`Found existing Firebase Auth user: ${userRecord.uid}`);
  } catch (err) {
    if (err.code === "auth/user-not-found") {
      if (!password || password.length < 6) {
        console.error("User does not exist yet; supply --password with at least 6 characters.");
        process.exit(1);
      }
      userRecord = await auth.createUser({
        email,
        password,
        displayName: name,
        emailVerified: true
      });
      console.log(`Created Firebase Auth user: ${userRecord.uid}`);
    } else {
      throw err;
    }
  }

  // Set trusted server-side custom claim (for resident, clear elevated role claim)
  const claims = roleKey === "resident" ? { role: "resident" } : { role: roleKey };
  await auth.setCustomUserClaims(userRecord.uid, claims);

  const profile = {
    id: roleKey === "technician" ? techIdArg || `TECH-${userRecord.uid.slice(0, 6).toUpperCase()}` : userRecord.uid,
    uid: userRecord.uid,
    name,
    email,
    role: allowedRoles[roleKey],
    roleKey,
    phone: args.phone || "+91 98000 00000",
    provisionedByAdmin: true,
    createdTimestamp: Date.now()
  };

  if (roleKey === "resident") {
    profile.flat = flat;
    profile.tower = tower;
  } else if (roleKey === "technician") {
    profile.specialty = specialty;
  } else if (roleKey === "manager") {
    profile.department = "Estate Operations";
  } else if (roleKey === "committee") {
    profile.designation = "Board of Governors";
  }

  await db.collection("users").doc(userRecord.uid).set(profile, { merge: true });

  if (roleKey === "technician") {
    await db
      .collection("technicians")
      .doc(profile.id)
      .set(
        {
          id: profile.id,
          uid: userRecord.uid,
          name: profile.name,
          specialty,
          phone: profile.phone,
          activeTasks: 0,
          completedTasks: 0,
          rating: 5.0,
          status: "Available"
        },
        { merge: true }
      );
  }

  console.log(`Provisioned role '${roleKey}' for ${email} (uid=${userRecord.uid}, id=${profile.id}).`);
  console.log("Ask the user to sign out and sign back in so the client receives the updated ID token claim.");
}

main().catch((err) => {
  console.error("Provisioning failed:", err);
  process.exit(1);
});
