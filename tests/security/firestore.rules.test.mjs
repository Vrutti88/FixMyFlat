import test, { before, after, beforeEach } from "node:test";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails
} = require("@firebase/rules-unit-testing");
const {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  query,
  where
} = require("firebase/firestore");

const RULES_PATH = path.resolve(process.cwd(), "../../firestore.rules");
const PROJECT_ID = "fixmyflat-76a9a";

let testEnv;

before(async () => {
  const rules = fs.readFileSync(RULES_PATH, "utf8");
  const [host, portStr] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080").split(":");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host,
      port: Number(portStr)
    }
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "users", "res-1"), {
      id: "res-1",
      uid: "res-1",
      name: "Resident One",
      email: "res1@example.com",
      roleKey: "resident",
      role: "Resident",
      flat: "A-101"
    });
    await setDoc(doc(db, "users", "res-2"), {
      id: "res-2",
      uid: "res-2",
      name: "Resident Two",
      email: "res2@example.com",
      roleKey: "resident",
      role: "Resident",
      flat: "B-202"
    });
    await setDoc(doc(db, "technicians", "TECH-1"), {
      id: "TECH-1",
      uid: "tech-1",
      name: "Rahul Verma",
      specialty: "Plumbing",
      activeTasks: 1
    });
    await setDoc(doc(db, "requests", "FMF-2001"), {
      id: "FMF-2001",
      title: "Sink Leak",
      category: "Plumbing",
      description: "Leaking valve",
      status: "Assigned",
      residentUid: "res-1",
      technicianId: "TECH-1",
      technicianUid: "tech-1",
      technicianName: "Rahul Verma",
      hasPhoto: false,
      photoUrl: null,
      photoName: null,
      createdTimestamp: 1000
    });
    await setDoc(doc(db, "requests", "FMF-2002"), {
      id: "FMF-2002",
      title: "Closed Issue",
      category: "Electrical",
      description: "Fixed bulb",
      status: "Closed",
      residentUid: "res-1",
      technicianId: "TECH-1",
      technicianUid: "tech-1",
      technicianName: "Rahul Verma",
      hasPhoto: false,
      photoUrl: null,
      photoName: null,
      createdTimestamp: 2000
    });
    await setDoc(doc(db, "notifications", "N-1"), {
      id: "N-1",
      title: "Update",
      message: "Hello Resident 1",
      senderUid: "mgr-1",
      recipientUid: "res-1",
      recipientRole: "resident",
      read: false,
      createdTimestamp: 1000
    });
  });
});

test("1. Unauthenticated users cannot read or write any collection", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(unauthDb, "requests", "FMF-2001")));
  await assertFails(getDoc(doc(unauthDb, "users", "res-1")));
  await assertFails(getDoc(doc(unauthDb, "technicians", "TECH-1")));
  await assertFails(getDoc(doc(unauthDb, "notifications", "N-1")));
  await assertFails(setDoc(doc(unauthDb, "requests", "FMF-9999"), { id: "FMF-9999" }));
});

test("2. Resident cannot self-escalate role on create or update", async () => {
  const res3Db = testEnv.authenticatedContext("res-3").firestore();
  await assertFails(
    setDoc(doc(res3Db, "users", "res-3"), {
      id: "res-3",
      uid: "res-3",
      name: "Attacker",
      email: "atk@example.com",
      roleKey: "manager",
      role: "Facility Manager"
    })
  );
  await assertSucceeds(
    setDoc(doc(res3Db, "users", "res-3"), {
      id: "res-3",
      uid: "res-3",
      name: "Normal Resident",
      email: "norm@example.com",
      roleKey: "resident",
      role: "Resident"
    })
  );

  const res1Db = testEnv.authenticatedContext("res-1").firestore();
  await assertFails(updateDoc(doc(res1Db, "users", "res-1"), { roleKey: "manager", role: "Facility Manager" }));
  await assertSucceeds(updateDoc(doc(res1Db, "users", "res-1"), { phone: "+91 99999 00000" }));
});

test("3. Resident can create valid requests without photos, read own, and rate Closed only", async () => {
  const res1Db = testEnv.authenticatedContext("res-1").firestore();
  const res2Db = testEnv.authenticatedContext("res-2").firestore();

  // Valid request without photo succeeds
  await assertSucceeds(
    setDoc(doc(res1Db, "requests", "FMF-2003"), {
      id: "FMF-2003",
      title: "Tap Drip",
      category: "Plumbing",
      description: "Bathroom tap dripping",
      status: "Created",
      residentUid: "res-1",
      technicianId: null,
      technicianUid: null,
      technicianName: "Unassigned",
      hasPhoto: false,
      photoUrl: null,
      photoName: null,
      createdTimestamp: 3000
    })
  );

  // Base64 photo in request is rejected by rules
  await assertFails(
    setDoc(doc(res1Db, "requests", "FMF-2004"), {
      id: "FMF-2004",
      title: "With Photo",
      category: "Plumbing",
      description: "Should fail",
      status: "Created",
      residentUid: "res-1",
      technicianId: null,
      technicianUid: null,
      technicianName: "Unassigned",
      hasPhoto: true,
      photoUrl: "data:image/png;base64,AAA",
      photoName: "bad.png",
      createdTimestamp: 3001
    })
  );

  // Resident cannot spoof another residentUid, assign technician, or read cross-user request
  await assertFails(
    setDoc(doc(res1Db, "requests", "FMF-2005"), {
      id: "FMF-2005",
      title: "Spoof",
      category: "Plumbing",
      description: "Wrong owner",
      status: "Created",
      residentUid: "res-2",
      technicianName: "Unassigned",
      createdTimestamp: 3002
    })
  );
  await assertSucceeds(getDocs(query(collection(res1Db, "requests"), where("residentUid", "==", "res-1"))));
  await assertFails(getDoc(doc(res2Db, "requests", "FMF-2001")));
  await assertFails(updateDoc(doc(res1Db, "requests", "FMF-2001"), { status: "Completed" }));
  await assertSucceeds(updateDoc(doc(res1Db, "requests", "FMF-2002"), { rating: 5, feedback: "Great!", timeline: [] }));
});

test("4. Technician can only read assigned requests and perform permitted transitions", async () => {
  const tech1Db = testEnv.authenticatedContext("tech-1", { role: "technician" }).firestore();
  const tech2Db = testEnv.authenticatedContext("tech-2", { role: "technician" }).firestore();

  await assertSucceeds(getDoc(doc(tech1Db, "requests", "FMF-2001")));
  await assertFails(getDoc(doc(tech2Db, "requests", "FMF-2001")));

  // Skipping straight to Completed from Assigned is denied
  await assertFails(updateDoc(doc(tech1Db, "requests", "FMF-2001"), { status: "Completed", timeline: [] }));
  // Valid transition Assigned -> Accepted -> In Progress -> Completed succeeds
  await assertSucceeds(updateDoc(doc(tech1Db, "requests", "FMF-2001"), { status: "Accepted", timeline: [] }));
  await assertSucceeds(updateDoc(doc(tech1Db, "requests", "FMF-2001"), { status: "In Progress", timeline: [] }));
  await assertSucceeds(updateDoc(doc(tech1Db, "requests", "FMF-2001"), { status: "Completed", timeline: [] }));

  // Technician cannot modify technicians directory
  await assertFails(updateDoc(doc(tech1Db, "technicians", "TECH-1"), { activeTasks: 99 }));
});

test("5. Manager can assign technicians, manage technicians collection, and close requests", async () => {
  const mgrDb = testEnv.authenticatedContext("mgr-1", { role: "manager" }).firestore();
  await assertSucceeds(getDoc(doc(mgrDb, "requests", "FMF-2001")));
  await assertSucceeds(
    updateDoc(doc(mgrDb, "requests", "FMF-2001"), {
      status: "Assigned",
      technicianId: "TECH-1",
      technicianUid: "tech-1",
      technicianName: "Rahul Verma",
      technicianSpecialty: "Plumbing",
      timeline: []
    })
  );
  await assertSucceeds(updateDoc(doc(mgrDb, "technicians", "TECH-1"), { activeTasks: 3 }));
  await assertFails(deleteDoc(doc(mgrDb, "requests", "FMF-2001")));
});

test("6. Notifications restrict cross-user reading, spoofing, and field tampering", async () => {
  const res1Db = testEnv.authenticatedContext("res-1").firestore();
  const res2Db = testEnv.authenticatedContext("res-2").firestore();

  await assertSucceeds(getDoc(doc(res1Db, "notifications", "N-1")));
  await assertFails(getDoc(doc(res2Db, "notifications", "N-1")));
  await assertFails(
    setDoc(doc(res1Db, "notifications", "N-2"), {
      id: "N-2",
      title: "Fake",
      message: "Pretend manager",
      senderUid: "mgr-1",
      recipientUid: "res-2",
      read: false,
      createdTimestamp: 2000
    })
  );
  await assertSucceeds(updateDoc(doc(res1Db, "notifications", "N-1"), { read: true }));
  await assertFails(updateDoc(doc(res1Db, "notifications", "N-1"), { message: "Tampered" }));
});
