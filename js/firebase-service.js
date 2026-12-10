/**
 * FixMyFlat - Firebase Authentication & Cloud Firestore Service
 * Handles real-time database sync + Auth when Firebase is configured,
 * with a clean localStorage account fallback when API keys are placeholders.
 */

(function () {
  const LOCAL_ACCOUNTS_KEY = "fixmyflat_local_accounts_v1";

  function sanitizeDoc(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function mapAuthError(err) {
    const code = (err && err.code) || "";
    switch (code) {
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/user-disabled":
        return "This account has been disabled. Contact the estate administrator.";
      case "auth/user-not-found":
      case "auth/wrong-password":
      case "auth/invalid-credential":
        return "Invalid email or password. Please check your credentials and try again.";
      case "auth/email-already-in-use":
        return "An account with this email already exists. Please sign in instead.";
      case "auth/weak-password":
        return "Password must be at least 6 characters long.";
      case "auth/too-many-requests":
        return "Too many failed sign-in attempts. Please wait a moment and try again.";
      case "auth/network-request-failed":
        return "Network error while contacting Firebase. Check your internet connection.";
      case "auth/operation-not-allowed":
        return "Email/Password sign-in is disabled. Enable Email/Password in Firebase Console -> Authentication -> Sign-in method.";
      case "auth/unauthorized-domain":
        return "This domain is not authorized. Add your app domain in Firebase Console -> Authentication -> Settings -> Authorized domains.";
      case "permission-denied":
        return "Firestore permission denied. Verify your Cloud Firestore security rules.";
      default:
        return (err && err.message) || "Authentication failed. Please try again.";
    }
  }

  const FirebaseBackend = {
    isCloudEnabled: false,
    initialized: false,
    auth: null,
    db: null,
    unsubscribers: [],
    callbacks: {},
    seedingCollections: new Set(),
    isSigningUp: false,
    cloudRequestsLoaded: false,
    cloudTechsLoaded: false,

    trackWriteStart() {
      window.__fmfPendingWrites = (window.__fmfPendingWrites || 0) + 1;
    },

    trackWriteEnd() {
      window.__fmfPendingWrites = Math.max(0, (window.__fmfPendingWrites || 1) - 1);
    },

    init(callbacks = {}) {
      if (this.initialized) return;
      this.callbacks = callbacks;
      this.isCloudEnabled = typeof window.isFirebaseConfigured === "function" && window.isFirebaseConfigured();

      if (!this.isCloudEnabled) {
        this.ensureDefaultLocalAccounts();
        this.initialized = true;
        console.info("FixMyFlat Backend: Running in Local Demo Fallback Mode (set credentials in js/firebase-config.js for Firebase Cloud).");
        return;
      }

      try {
        if (!firebase.apps.length) {
          firebase.initializeApp(window.FIREBASE_CONFIG);
        }
        try {
          if (window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.measurementId && typeof firebase.analytics === "function") {
            firebase.analytics();
          }
        } catch (analyticsErr) {
          console.warn("Firebase Analytics skipped:", analyticsErr);
        }
        this.auth = firebase.auth();
        this.db = firebase.firestore();

        this.auth.onAuthStateChanged(async (fbUser) => {
          if (!fbUser) {
            this.detachFirestoreListeners();
            if (typeof this.callbacks.onAuthCleared === "function") {
              this.callbacks.onAuthCleared();
            }
            return;
          }

          if (this.isSigningUp) {
            return;
          }

          try {
            const profile = await this.fetchOrCreateUserProfile(fbUser);
            if (typeof this.callbacks.onAuthProfile === "function") {
              this.callbacks.onAuthProfile(profile);
            }
            this.attachFirestoreListeners();
          } catch (err) {
            console.error("Failed loading user profile from Firestore:", err);
            if (typeof this.callbacks.onError === "function") {
              this.callbacks.onError(mapAuthError(err));
            }
          }
        });

        this.initialized = true;
        console.info("FixMyFlat Backend: Connected to Firebase Auth & Cloud Firestore.");
      } catch (err) {
        console.error("Firebase initialization failed, falling back to local mode:", err);
        this.isCloudEnabled = false;
        this.ensureDefaultLocalAccounts();
        this.initialized = true;
      }
    },

    detachFirestoreListeners() {
      this.cloudRequestsLoaded = false;
      this.cloudTechsLoaded = false;
      window.__fmfCloudReady = false;
      this.unsubscribers.forEach((unsub) => {
        try {
          if (typeof unsub === "function") unsub();
        } catch (e) {
          // Ignore unsubscribe errors
        }
      });
      this.unsubscribers = [];
    },

    attachFirestoreListeners() {
      if (!this.db || this.unsubscribers.length > 0) return;

      const unsubReq = this.db
        .collection("requests")
        .orderBy("createdTimestamp", "desc")
        .onSnapshot(
          (snap) => {
            if (snap.empty && !this.seedingCollections.has("requests")) {
              this.seedCollection("requests", INITIAL_REQUESTS);
              return;
            }
            const list = [];
            snap.forEach((doc) => list.push(doc.data()));
            this.cloudRequestsLoaded = true;
            window.__fmfCloudReady = this.cloudRequestsLoaded && this.cloudTechsLoaded;
            if (typeof this.callbacks.onRequests === "function") {
              this.callbacks.onRequests(list);
            }
          },
          (err) => console.warn("Firestore requests listener error:", err)
        );

      const unsubTech = this.db.collection("technicians").onSnapshot(
        (snap) => {
          if (snap.empty && !this.seedingCollections.has("technicians")) {
            this.seedCollection("technicians", INITIAL_TECHNICIANS);
            return;
          }
          const list = [];
          snap.forEach((doc) => list.push(doc.data()));
          this.cloudTechsLoaded = true;
          window.__fmfCloudReady = this.cloudRequestsLoaded && this.cloudTechsLoaded;
          if (typeof this.callbacks.onTechnicians === "function") {
            this.callbacks.onTechnicians(list);
          }
        },
        (err) => console.warn("Firestore technicians listener error:", err)
      );

      const unsubNotif = this.db
        .collection("notifications")
        .orderBy("createdTimestamp", "desc")
        .limit(50)
        .onSnapshot(
          (snap) => {
            if (snap.empty && !this.seedingCollections.has("notifications")) {
              const seededNotifs = (INITIAL_NOTIFICATIONS || []).map((n, idx) => ({
                ...n,
                createdTimestamp: Date.now() - idx * 60000
              }));
              this.seedCollection("notifications", seededNotifs);
              return;
            }
            const list = [];
            snap.forEach((doc) => list.push(doc.data()));
            if (typeof this.callbacks.onNotifications === "function") {
              this.callbacks.onNotifications(list);
            }
          },
          (err) => console.warn("Firestore notifications listener error:", err)
        );

      this.unsubscribers.push(unsubReq, unsubTech, unsubNotif);
    },

    async seedCollection(collectionName, items) {
      if (!this.db || !Array.isArray(items) || items.length === 0) return;
      this.seedingCollections.add(collectionName);
      try {
        const batch = this.db.batch();
        items.forEach((item) => {
          if (item && item.id) {
            const ref = this.db.collection(collectionName).doc(String(item.id));
            batch.set(ref, sanitizeDoc(item));
          }
        });
        await batch.commit();
      } catch (err) {
        console.warn(`Unable to seed ${collectionName} in Firestore:`, err);
      }
    },

    buildProfileFromRole({ uid, name, email, roleKey, flat, tower, specialty }) {
      const safeRole = ["resident", "manager", "technician", "committee"].includes(roleKey)
        ? roleKey
        : "resident";

      const roleTitles = {
        resident: "Resident",
        manager: "Facility Manager",
        technician: "Technician",
        committee: "Managing Committee"
      };

      const profile = {
        id: safeRole === "technician" ? `TECH-${String(uid || Date.now()).slice(0, 6).toUpperCase()}` : String(uid || `USR-${Date.now()}`),
        uid: String(uid || ""),
        name: (name || "FixMyFlat User").trim(),
        email: (email || "").trim().toLowerCase(),
        role: roleTitles[safeRole],
        roleKey: safeRole,
        phone: "+91 98201 14204"
      };

      if (safeRole === "resident") {
        profile.flat = (flat || "A-1204").trim();
        profile.tower = (tower || "Tower A").trim();
      } else if (safeRole === "technician") {
        profile.specialty = (specialty || "General Maintenance").trim();
      } else if (safeRole === "manager") {
        profile.department = "Estate Operations";
      } else if (safeRole === "committee") {
        profile.designation = "Board of Governors";
      }

      return profile;
    },

    async fetchOrCreateUserProfile(fbUser) {
      const userRef = this.db.collection("users").doc(fbUser.uid);
      const snap = await userRef.get();
      if (snap.exists) {
        return snap.data();
      }
      const fallbackProfile = this.buildProfileFromRole({
        uid: fbUser.uid,
        name: fbUser.displayName || (fbUser.email ? fbUser.email.split("@")[0] : "Resident User"),
        email: fbUser.email || "",
        roleKey: "resident"
      });
      await userRef.set(sanitizeDoc({ ...fallbackProfile, createdTimestamp: Date.now() }));
      return fallbackProfile;
    },

    async signInWithEmail(email, password) {
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!this.isCloudEnabled) {
        return this.localSignIn(cleanEmail, password);
      }

      try {
        const cred = await this.auth.signInWithEmailAndPassword(cleanEmail, password);
        const profile = await this.fetchOrCreateUserProfile(cred.user);
        this.attachFirestoreListeners();
        return profile;
      } catch (err) {
        throw new Error(mapAuthError(err));
      }
    },

    async signUpWithEmail({ name, email, password, roleKey, flat, tower, specialty }) {
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!this.isCloudEnabled) {
        return this.localSignUp({ name, email: cleanEmail, password, roleKey, flat, tower, specialty });
      }

      this.isSigningUp = true;
      try {
        const cred = await this.auth.createUserWithEmailAndPassword(cleanEmail, password);
        if (cred.user && name) {
          await cred.user.updateProfile({ displayName: name.trim() });
        }

        const profile = this.buildProfileFromRole({
          uid: cred.user.uid,
          name,
          email: cleanEmail,
          roleKey,
          flat,
          tower,
          specialty
        });

        await this.db
          .collection("users")
          .doc(cred.user.uid)
          .set(sanitizeDoc({ ...profile, createdTimestamp: Date.now() }));

        if (profile.roleKey === "technician") {
          const techRecord = {
            id: profile.id,
            name: profile.name,
            specialty: profile.specialty || "General Maintenance",
            phone: profile.phone,
            activeTasks: 0,
            completedTasks: 0,
            rating: 5.0,
            status: "Available"
          };
          await this.upsertTechnician(techRecord);
        }

        this.attachFirestoreListeners();
        return profile;
      } catch (err) {
        throw new Error(mapAuthError(err));
      } finally {
        this.isSigningUp = false;
      }
    },

    async signOut() {
      this.detachFirestoreListeners();
      if (this.isCloudEnabled && this.auth) {
        await this.auth.signOut();
      }
    },

    async upsertRequest(req) {
      if (!this.isCloudEnabled || !this.db || !this.auth || !this.auth.currentUser || !req || !req.id) return;
      this.trackWriteStart();
      try {
        await this.db.collection("requests").doc(String(req.id)).set(sanitizeDoc(req), { merge: true });
      } catch (err) {
        console.warn("Firestore upsertRequest failed:", err);
      } finally {
        this.trackWriteEnd();
      }
    },

    async upsertTechnician(tech) {
      if (!this.isCloudEnabled || !this.db || !this.auth || !this.auth.currentUser || !tech || !tech.id) return;
      this.trackWriteStart();
      try {
        await this.db.collection("technicians").doc(String(tech.id)).set(sanitizeDoc(tech), { merge: true });
      } catch (err) {
        console.warn("Firestore upsertTechnician failed:", err);
      } finally {
        this.trackWriteEnd();
      }
    },

    async addNotification(notif) {
      if (!this.isCloudEnabled || !this.db || !this.auth || !this.auth.currentUser || !notif || !notif.id) return;
      this.trackWriteStart();
      try {
        const payload = sanitizeDoc({
          createdTimestamp: Date.now(),
          ...notif
        });
        await this.db.collection("notifications").doc(String(notif.id)).set(payload);
      } catch (err) {
        console.warn("Firestore addNotification failed:", err);
      } finally {
        this.trackWriteEnd();
      }
    },

    async markAllNotificationsRead(notifs) {
      if (!this.isCloudEnabled || !this.db || !this.auth || !this.auth.currentUser || !Array.isArray(notifs)) return;
      this.trackWriteStart();
      try {
        const batch = this.db.batch();
        notifs.forEach((n) => {
          if (n && n.id) {
            const ref = this.db.collection("notifications").doc(String(n.id));
            batch.set(ref, { read: true }, { merge: true });
          }
        });
        await batch.commit();
      } catch (err) {
        console.warn("Firestore markAllNotificationsRead failed:", err);
      } finally {
        this.trackWriteEnd();
      }
    },

    // --- Local Fallback Account Storage (used only until Firebase keys are configured) ---

    readLocalAccounts() {
      try {
        const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    },

    writeLocalAccounts(accounts) {
      try {
        localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
      } catch (e) {
        console.warn("Unable to persist local accounts:", e);
      }
    },

    ensureDefaultLocalAccounts() {
      const existing = this.readLocalAccounts();
      if (existing.length > 0) return;

      const defaults = [
        {
          id: "RES-01",
          uid: "local-res-01",
          name: "Vrutti Patil",
          email: "vrutti.patil@greenwoodpalms.org",
          password: "demo1234",
          role: "Resident",
          roleKey: "resident",
          flat: "A-1204",
          tower: "Tower A",
          phone: "+91 98201 14204"
        },
        {
          id: "MGR-01",
          uid: "local-mgr-01",
          name: "Vikram Singh",
          email: "manager@greenwoodpalms.org",
          password: "demo1234",
          role: "Facility Manager",
          roleKey: "manager",
          department: "Estate Operations",
          phone: "+91 98000 11001"
        },
        {
          id: "TECH-1",
          uid: "local-tech-01",
          name: "Rahul Verma",
          email: "rahul.verma@greenwoodpalms.org",
          password: "demo1234",
          role: "Technician",
          roleKey: "technician",
          specialty: "Plumbing",
          phone: "+91 98110 54321"
        },
        {
          id: "MC-01",
          uid: "local-mc-01",
          name: "Priya Sharma",
          email: "secretary@greenwoodpalms.org",
          password: "demo1234",
          role: "Managing Committee",
          roleKey: "committee",
          designation: "General Secretary, Board of Governors",
          phone: "+91 98777 22002"
        }
      ];
      this.writeLocalAccounts(defaults);
    },

    localSignIn(email, password) {
      this.ensureDefaultLocalAccounts();
      const accounts = this.readLocalAccounts();
      const match = accounts.find((a) => String(a.email).toLowerCase() === email);
      if (!match || match.password !== password) {
        throw new Error("Invalid email or password. (In Demo Fallback Mode, default password is 'demo1234'.)");
      }
      const { password: _omitted, ...profile } = match;
      return profile;
    },

    localSignUp({ name, email, password, roleKey, flat, tower, specialty }) {
      this.ensureDefaultLocalAccounts();
      const accounts = this.readLocalAccounts();
      if (accounts.some((a) => String(a.email).toLowerCase() === email)) {
        throw new Error("An account with this email already exists. Please sign in instead.");
      }

      const profile = this.buildProfileFromRole({
        uid: `local-${Date.now()}`,
        name,
        email,
        roleKey,
        flat,
        tower,
        specialty
      });

      accounts.push({ ...profile, password });
      this.writeLocalAccounts(accounts);
      return profile;
    }
  };

  window.FirebaseBackend = FirebaseBackend;
})();
