#!/usr/bin/env node
/**
 * FixMyFlat — Firestore Mock Data Seed Script (Firebase Admin SDK)
 *
 * Populates Cloud Firestore collections (`users`, `technicians`, `requests`, `notifications`)
 * from `js/mock-data.js` and provisions Firebase Authentication Custom Claims (`role`)
 * so Resident, Facility Manager, Technician, and Managing Committee dashboards display
 * rich Greenwood Palms sample data immediately upon sign-in.
 *
 * PREREQUISITES:
 *   1. Download a Firebase Service Account JSON from Firebase Console (store OUTSIDE repo).
 *   2. Install firebase-admin temporarily if needed: `npm install --no-save firebase-admin`
 *   3. Run with GOOGLE_APPLICATION_CREDENTIALS and --seed-password (or FMF_SEED_PASSWORD):
 *
 *      GOOGLE_APPLICATION_CREDENTIALS=~/fixmyflat-admin.json \
 *        node scripts/seed-mock-data.js --seed-password "<DEFAULT_PASSWORD>"
 *
 *   Optional per-role password overrides:
 *      --resident-password "..." --manager-password "..." --tech-password "..." --committee-password "..."
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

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

function loadMockData() {
  const mockPath = path.resolve(__dirname, "../js/mock-data.js");
  const code = fs.readFileSync(mockPath, "utf8");
  const sandbox = { Date };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return {
    residents: sandbox.INITIAL_RESIDENTS || [],
    technicians: sandbox.INITIAL_TECHNICIANS || [],
    categories: sandbox.INITIAL_CATEGORIES || [],
    requests: sandbox.INITIAL_REQUESTS || [],
    notifications: sandbox.INITIAL_NOTIFICATIONS || [],
    townshipReport: sandbox.TOWNSHIP_REPORT_DATA || null
  };
}

async function ensureUserWithRole(auth, db, seedPassword, spec) {
  const email = spec.email.trim().toLowerCase();
  let userRecord;
  try {
    userRecord = await auth.getUserByEmail(email);
    const updates = { displayName: spec.name };
    if (seedPassword && seedPassword.length >= 6) {
      updates.password = seedPassword;
    }
    await auth.updateUser(userRecord.uid, updates);
  } catch (err) {
    if (err.code === "auth/user-not-found") {
      if (!seedPassword || seedPassword.length < 6) {
        throw new Error(
          `Auth user ${email} does not exist yet. Provide --seed-password (min 6 chars) or FMF_SEED_PASSWORD.`
        );
      }
      userRecord = await auth.createUser({
        email,
        password: seedPassword,
        displayName: spec.name,
        emailVerified: true
      });
    } else {
      throw err;
    }
  }

  await auth.setCustomUserClaims(userRecord.uid, { role: spec.roleKey });

  const profile = {
    id: spec.docId || userRecord.uid,
    uid: userRecord.uid,
    name: spec.name,
    email,
    role: spec.role,
    roleKey: spec.roleKey,
    phone: spec.phone || "+91 98000 00000",
    provisionedByAdmin: true,
    createdTimestamp: Date.now()
  };

  if (spec.flat) profile.flat = spec.flat;
  if (spec.tower) profile.tower = spec.tower;
  if (spec.floor) profile.floor = spec.floor;
  if (spec.since) profile.since = spec.since;
  if (spec.residentCode) profile.residentCode = spec.residentCode;
  if (spec.specialty) profile.specialty = spec.specialty;
  if (spec.department) profile.department = spec.department;
  if (spec.designation) profile.designation = spec.designation;

  await db.collection("users").doc(userRecord.uid).set(profile, { merge: true });
  return profile;
}

async function main() {
  const args = parseArgs(process.argv);
  const defaultPassword = (args["seed-password"] || process.env.FMF_SEED_PASSWORD || "").trim();
  const rolePasswords = {
    resident: (args["resident-password"] || process.env.FMF_RESIDENT_PASSWORD || defaultPassword).trim(),
    manager: (args["manager-password"] || process.env.FMF_MANAGER_PASSWORD || defaultPassword).trim(),
    technician: (args["tech-password"] || process.env.FMF_TECH_PASSWORD || defaultPassword).trim(),
    committee: (args["committee-password"] || process.env.FMF_COMMITTEE_PASSWORD || defaultPassword).trim()
  };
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
  const mock = loadMockData();

  console.log("1/5 Provisioning Resident, Manager, Technician, and Committee accounts...");
  const residentByName = {};
  for (const res of mock.residents) {
    const profile = await ensureUserWithRole(auth, db, rolePasswords.resident, {
      email: res.email,
      name: res.name,
      role: "Resident",
      roleKey: "resident",
      phone: res.phone,
      flat: res.flat,
      tower: res.tower,
      floor: res.floor,
      since: res.since,
      residentCode: res.id
    });
    residentByName[res.name] = profile.uid;
  }

  const primaryResidentUid = residentByName["Vrutti Patil"] || Object.values(residentByName)[0];

  const managerProfile = await ensureUserWithRole(auth, db, rolePasswords.manager, {
    email: "manager@greenwoodpalms.org",
    name: "Vikram Singh",
    role: "Facility Manager",
    roleKey: "manager",
    phone: "+91 98200 10001",
    department: "Estate Operations"
  });

  await ensureUserWithRole(auth, db, rolePasswords.committee, {
    email: "secretary@greenwoodpalms.org",
    name: "Meera Nair",
    role: "Managing Committee",
    roleKey: "committee",
    phone: "+91 98200 10002",
    designation: "Board of Governors"
  });

  const techEmailMap = {
    "TECH-1": "rahul.verma@greenwoodpalms.org",
    "TECH-2": "amit.kumar@greenwoodpalms.org",
    "TECH-3": "sameer.khan@greenwoodpalms.org",
    "TECH-4": "sunita.rao@greenwoodpalms.org",
    "TECH-5": "deepak.joshi@greenwoodpalms.org"
  };

  console.log("2/5 Seeding Technicians collection & Technician Auth accounts...");
  const techUidById = {};
  for (const tech of mock.technicians) {
    const email = techEmailMap[tech.id] || `${tech.id.toLowerCase()}@greenwoodpalms.org`;
    const techProfile = await ensureUserWithRole(auth, db, rolePasswords.technician, {
      docId: tech.id,
      email,
      name: tech.name,
      role: "Technician",
      roleKey: "technician",
      phone: tech.phone,
      specialty: tech.specialty
    });
    techUidById[tech.id] = techProfile.uid;

    await db
      .collection("technicians")
      .doc(tech.id)
      .set(
        {
          ...tech,
          uid: techProfile.uid,
          email
        },
        { merge: true }
      );
  }

  console.log("3/5 Seeding Maintenance Requests collection (Spark-compliant, no Base64 photos)...");
  for (const req of mock.requests) {
    const residentUid = residentByName[req.residentName] || primaryResidentUid;
    const technicianUid = req.technicianId ? techUidById[req.technicianId] || null : null;
    const payload = {
      ...req,
      residentUid,
      technicianUid,
      hasPhoto: false,
      photoData: null,
      photoUrl: null,
      photoName: null
    };
    await db.collection("requests").doc(req.id).set(payload, { merge: true });
  }

  console.log("4/5 Seeding Notifications collection...");
  for (let i = 0; i < mock.notifications.length; i += 1) {
    const notif = mock.notifications[i];
    await db
      .collection("notifications")
      .doc(notif.id)
      .set(
        {
          ...notif,
          senderUid: managerProfile.uid,
          recipientUid: primaryResidentUid,
          recipientRole: "resident",
          createdTimestamp: Date.now() - (i + 1) * 600000
        },
        { merge: true }
      );
  }

  console.log("5/5 Seeding Categories & Township Report collections...");
  for (const cat of mock.categories) {
    await db.collection("categories").doc(cat.id).set(cat, { merge: true });
  }
  if (mock.townshipReport) {
    await db.collection("analytics").doc("township_oct_2026").set(mock.townshipReport, { merge: true });
  }

  console.log("\nMock data seeded successfully into Cloud Firestore!");
  console.log(`- Residents provisioned : ${mock.residents.length} (e.g., vrutti.patil@greenwoodpalms.org)`);
  console.log(`- Manager provisioned   : manager@greenwoodpalms.org`);
  console.log(`- Technicians seeded    : ${mock.technicians.length} (e.g., rahul.verma@greenwoodpalms.org)`);
  console.log(`- Categories seeded     : ${mock.categories.length}`);
  console.log(`- Requests seeded       : ${mock.requests.length} (FMF-1032 to FMF-1048)`);
  console.log(`- Notifications seeded  : ${mock.notifications.length}`);
  console.log(`- Township report       : ${mock.townshipReport ? "analytics/township_oct_2026" : "skipped"}`);
}

main().catch((err) => {
  console.error("Seeding failed:", err.message || err);
  process.exit(1);
});
