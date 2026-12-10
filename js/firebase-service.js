/**
 * FixMyFlat - Firebase Authentication & Cloud Firestore Service
 * Handles real-time scoped database sync, trusted Custom Claims role resolution,
 * safe retries, error propagation, and clean listener lifecycle management.
 */

(function () {
  const LOCAL_ACCOUNTS_KEY = "fixmyflat_local_accounts_v1";
  const ROLE_TITLES = {
    resident: "Resident",
    manager: "Facility Manager",
    technician: "Technician",
    committee: "Managing Committee"
  };

  function sanitizeDoc(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function mapFirebaseError(err) {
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
        return "Email/Password sign-in is disabled in Firebase Console.";
      case "auth/unauthorized-domain":
        return "This domain is not authorized in Firebase Console -> Authentication -> Authorized domains.";
      case "permission-denied":
        return "Permission denied by Firestore security rules. You are not authorized for this action.";
      case "unavailable":
      case "deadline-exceeded":
        return "Cloud Firestore is temporarily unreachable. Please check your connection and retry.";
      default:
        return (err && err.message) || "Cloud operation failed. Please try again.";
    }
  }

  async function withRetry(operation, retries = 2) {
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await operation();
      } catch (err) {
        lastError = err;
        const code = (err && err.code) || "";
        const isTransient = code === "unavailable" || code === "deadline-exceeded";
        if (!isTransient || attempt === retries) {
          throw err;
        }
        await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
      }
    }
    throw lastError;
  }

  const FirebaseBackend = {
    isCloudEnabled: false,
    initialized: false,
    auth: null,
    db: null,
    unsubscribers: [],
    activeListenerUid: null,
    callbacks: {},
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

      if (typeof window !== "undefined") {
        window.addEventListener("online", () => {
          if (typeof this.callbacks.onSyncState === "function") {
            this.callbacks.onSyncState(this.isCloudEnabled ? "cloud" : "fallback");
          }
        });
        window.addEventListener("offline", () => {
          if (typeof this.callbacks.onSyncState === "function") {
            this.callbacks.onSyncState("offline");
          }
        });
      }

      if (!this.isCloudEnabled) {
        this.ensureDefaultLocalAccounts();
        this.initialized = true;
        if (typeof this.callbacks.onSyncState === "function") {
          this.callbacks.onSyncState("fallback");
        }
        console.info("FixMyFlat Backend: Running in Local Demo Fallback Mode.");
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
            this.attachFirestoreListeners(profile);
          } catch (err) {
            console.error("Failed loading user profile from Firestore:", err);
            if (typeof this.callbacks.onError === "function") {
              this.callbacks.onError(mapFirebaseError(err));
            }
          }
        });

        this.initialized = true;
        if (typeof this.callbacks.onSyncState === "function") {
          this.callbacks.onSyncState(navigator.onLine ? "cloud" : "offline");
        }
        console.info("FixMyFlat Backend: Connected to Firebase Auth & Cloud Firestore.");
      } catch (err) {
        console.error("Firebase initialization failed, falling back to local mode:", err);
        this.isCloudEnabled = false;
        this.ensureDefaultLocalAccounts();
        this.initialized = true;
        if (typeof this.callbacks.onSyncState === "function") {
          this.callbacks.onSyncState("fallback");
        }
      }
    },

    detachFirestoreListeners() {
      this.cloudRequestsLoaded = false;
      this.cloudTechsLoaded = false;
      this.activeListenerUid = null;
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

    attachFirestoreListeners(profile) {
      if (!this.db || !profile || !profile.uid) return;
      if (this.unsubscribers.length > 0 && this.activeListenerUid === profile.uid) {
        return;
      }
      this.detachFirestoreListeners();
      this.activeListenerUid = profile.uid;

      const roleKey = profile.roleKey || "resident";
      let reqQuery;
      if (roleKey === "manager" || roleKey === "committee") {
        reqQuery = this.db.collection("requests");
      } else if (roleKey === "technician") {
        reqQuery = this.db.collection("requests").where("technicianUid", "==", profile.uid);
      } else {
        reqQuery = this.db.collection("requests").where("residentUid", "==", profile.uid);
      }

      const handleSnapshotError = (label) => (err) => {
        console.warn(`Firestore ${label} listener error:`, err);
        if (typeof this.callbacks.onSyncState === "function") {
          this.callbacks.onSyncState(navigator.onLine ? "cache" : "offline");
        }
        if (typeof this.callbacks.onError === "function") {
          this.callbacks.onError(mapFirebaseError(err));
        }
      };

      const unsubReq = reqQuery.onSnapshot((snap) => {
        const list = [];
        snap.forEach((doc) => list.push(doc.data()));
        list.sort((a, b) => (b.createdTimestamp || 0) - (a.createdTimestamp || 0));
        this.cloudRequestsLoaded = true;
        window.__fmfCloudReady = this.cloudRequestsLoaded && this.cloudTechsLoaded;
        if (typeof this.callbacks.onSyncState === "function") {
          this.callbacks.onSyncState(snap.metadata && snap.metadata.fromCache ? "cache" : "cloud");
        }
        if (typeof this.callbacks.onRequests === "function") {
          this.callbacks.onRequests(list, snap.metadata && snap.metadata.fromCache ? "cache" : "cloud");
        }
      }, handleSnapshotError("requests"));
      this.unsubscribers.push(unsubReq);

      if (roleKey === "manager" || roleKey === "committee" || roleKey === "technician") {
        const techQuery =
          roleKey === "technician"
            ? this.db.collection("technicians").where("uid", "==", profile.uid)
            : this.db.collection("technicians");

        const unsubTech = techQuery.onSnapshot((snap) => {
          const list = [];
          snap.forEach((doc) => list.push(doc.data()));
          this.cloudTechsLoaded = true;
          window.__fmfCloudReady = this.cloudRequestsLoaded && this.cloudTechsLoaded;
          if (typeof this.callbacks.onTechnicians === "function") {
            this.callbacks.onTechnicians(list);
          }
        }, handleSnapshotError("technicians"));
        this.unsubscribers.push(unsubTech);
      } else {
        this.cloudTechsLoaded = true;
        window.__fmfCloudReady = this.cloudRequestsLoaded && this.cloudTechsLoaded;
      }

      const notifQuery =
        roleKey === "manager"
          ? this.db.collection("notifications").where("recipientRole", "==", "manager")
          : this.db.collection("notifications").where("recipientUid", "==", profile.uid);

      const unsubNotif = notifQuery.onSnapshot((snap) => {
        const list = [];
        snap.forEach((doc) => list.push(doc.data()));
        list.sort((a, b) => (b.createdTimestamp || 0) - (a.createdTimestamp || 0));
        if (typeof this.callbacks.onNotifications === "function") {
          this.callbacks.onNotifications(list.slice(0, 50));
        }
      }, handleSnapshotError("notifications"));
      this.unsubscribers.push(unsubNotif);
    },

    buildProfileFromRole({ uid, name, email, roleKey, flat, tower, specialty }) {
      const safeRole = Object.prototype.hasOwnProperty.call(ROLE_TITLES, roleKey) ? roleKey : "resident";
      const profile = {
        id: safeRole === "technician" ? `TECH-${String(uid || Date.now()).slice(0, 6).toUpperCase()}` : String(uid || `USR-${Date.now()}`),
        uid: String(uid || ""),
        name: (name || "FixMyFlat User").trim(),
        email: (email || "").trim().toLowerCase(),
        role: ROLE_TITLES[safeRole],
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

    async resolveTrustedRole(fbUser) {
      try {
        const tokenResult = await fbUser.getIdTokenResult();
        const claimRole = tokenResult && tokenResult.claims ? String(tokenResult.claims.role || "").toLowerCase() : "";
        if (Object.prototype.hasOwnProperty.call(ROLE_TITLES, claimRole)) {
          return claimRole;
        }
      } catch (err) {
        console.warn("Unable to read custom token claims, defaulting to resident:", err);
      }
      return "resident";
    },

    async fetchOrCreateUserProfile(fbUser) {
      const trustedRole = await this.resolveTrustedRole(fbUser);
      const userRef = this.db.collection("users").doc(fbUser.uid);
      const snap = await withRetry(() => userRef.get());

      if (snap.exists) {
        const stored = snap.data() || {};
        return {
          ...stored,
          uid: fbUser.uid,
          roleKey: trustedRole,
          role: ROLE_TITLES[trustedRole]
        };
      }

      // First-time browser creation only ever writes 'resident' role (never self-escalated)
      const fallbackProfile = this.buildProfileFromRole({
        uid: fbUser.uid,
        name: fbUser.displayName || (fbUser.email ? fbUser.email.split("@")[0] : "Resident User"),
        email: fbUser.email || "",
        roleKey: "resident"
      });
      await withRetry(() => userRef.set(sanitizeDoc({ ...fallbackProfile, createdTimestamp: Date.now() })));
      return {
        ...fallbackProfile,
        roleKey: trustedRole,
        role: ROLE_TITLES[trustedRole]
      };
    },

    async signInWithEmail(email, password) {
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!this.isCloudEnabled) {
        return this.localSignIn(cleanEmail, password);
      }

      try {
        const cred = await this.auth.signInWithEmailAndPassword(cleanEmail, password);
        await cred.user.getIdToken(true);
        const profile = await this.fetchOrCreateUserProfile(cred.user);
        this.attachFirestoreListeners(profile);
        return profile;
      } catch (err) {
        throw new Error(mapFirebaseError(err));
      }
    },

    async signUpWithEmail({ name, email, password, roleKey, flat, tower, specialty }) {
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!this.isCloudEnabled) {
        return this.localSignUp({ name, email: cleanEmail, password, roleKey, flat, tower, specialty });
      }

      // Enforce Spark/security restriction: public browser registration is Resident-only
      if (roleKey && roleKey !== "resident") {
        throw new Error(
          "Elevated roles (Manager, Technician, Committee) cannot be self-registered. Please register as a Resident or contact an administrator."
        );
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
          roleKey: "resident",
          flat,
          tower
        });

        await withRetry(() =>
          this.db
            .collection("users")
            .doc(cred.user.uid)
            .set(sanitizeDoc({ ...profile, createdTimestamp: Date.now() }))
        );

        this.attachFirestoreListeners(profile);
        return profile;
      } catch (err) {
        throw new Error(mapFirebaseError(err));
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

    async createRequestDoc(req) {
      if (!this.isCloudEnabled) return;
      if (!this.db || !this.auth || !this.auth.currentUser || !req || !req.id) {
        throw new Error("You must be signed in to submit a maintenance request.");
      }
      this.trackWriteStart();
      try {
        await withRetry(() =>
          this.db.collection("requests").doc(String(req.id)).set(sanitizeDoc(req))
        );
      } catch (err) {
        throw new Error(mapFirebaseError(err));
      } finally {
        this.trackWriteEnd();
      }
    },

    async updateRequestFields(requestId, updates) {
      if (!this.isCloudEnabled) return;
      if (!this.db || !this.auth || !this.auth.currentUser || !requestId) {
        throw new Error("You must be signed in to update maintenance requests.");
      }
      this.trackWriteStart();
      try {
        await withRetry(() =>
          this.db.collection("requests").doc(String(requestId)).update(sanitizeDoc(updates))
        );
      } catch (err) {
        throw new Error(mapFirebaseError(err));
      } finally {
        this.trackWriteEnd();
      }
    },

    async upsertTechnician(tech) {
      if (!this.isCloudEnabled) return;
      if (!this.db || !this.auth || !this.auth.currentUser || !tech || !tech.id) return;
      this.trackWriteStart();
      try {
        await withRetry(() =>
          this.db.collection("technicians").doc(String(tech.id)).set(sanitizeDoc(tech), { merge: true })
        );
      } catch (err) {
        console.warn("Firestore upsertTechnician skipped/denied:", mapFirebaseError(err));
      } finally {
        this.trackWriteEnd();
      }
    },

    async addNotification(notif) {
      if (!this.isCloudEnabled) return;
      if (!this.db || !this.auth || !this.auth.currentUser || !notif || !notif.id) return;
      this.trackWriteStart();
      try {
        const payload = sanitizeDoc({
          createdTimestamp: Date.now(),
          ...notif
        });
        await withRetry(() =>
          this.db.collection("notifications").doc(String(notif.id)).set(payload)
        );
      } catch (err) {
        console.warn("Firestore addNotification failed:", mapFirebaseError(err));
      } finally {
        this.trackWriteEnd();
      }
    },

    async markAllNotificationsRead(notifs) {
      if (!this.isCloudEnabled) return;
      if (!this.db || !this.auth || !this.auth.currentUser || !Array.isArray(notifs)) return;
      const unread = notifs.filter((n) => n && n.id && !n.read);
      if (unread.length === 0) return;

      this.trackWriteStart();
      try {
        const batch = this.db.batch();
        unread.forEach((n) => {
          const ref = this.db.collection("notifications").doc(String(n.id));
          batch.update(ref, { read: true });
        });
        await withRetry(() => batch.commit());
      } catch (err) {
        throw new Error(mapFirebaseError(err));
      } finally {
        this.trackWriteEnd();
      }
    },

    // --- Local Fallback Account Storage (used ONLY when Firebase config is placeholders) ---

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
