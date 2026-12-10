/**
 * FixMyFlat - Full-Stack State Management
 * Primary persistence via Firebase Auth & Cloud Firestore (when configured),
 * with UID-scoped offline/boot caching and LocalStorage fallback when unconfigured.
 */

const STORAGE_KEYS = {
  REQUESTS: "fixmyflat_requests_v1",
  NOTIFICATIONS: "fixmyflat_notifs_v1",
  CURRENT_USER: "fixmyflat_user_v1",
  TECHNICIANS: "fixmyflat_techs_v1",
  CACHE_PREFIX: "fixmyflat_cloud_cache_"
};

const SUPPORTED_STATUSES = [
  "Created",
  "Assigned",
  "Accepted",
  "In Progress",
  "Completed",
  "Closed",
  "Escalated"
];

// Default fallback profiles (used ONLY in unconfigured Local Demo Fallback mode)
const DEFAULT_USERS = {
  resident: {
    id: "RES-01",
    uid: "local-res-01",
    name: "Vrutti Patil",
    role: "Resident",
    roleKey: "resident",
    flat: "A-1204",
    tower: "Tower A",
    phone: "+91 98201 14204",
    email: "vrutti.patil@greenwoodpalms.org"
  },
  technician: {
    id: "TECH-1",
    uid: "local-tech-01",
    name: "Rahul Verma",
    role: "Technician",
    roleKey: "technician",
    specialty: "Plumbing",
    phone: "+91 98110 54321",
    activeTasks: 2
  },
  manager: {
    id: "MGR-01",
    uid: "local-mgr-01",
    name: "Vikram Singh",
    role: "Facility Manager",
    roleKey: "manager",
    department: "Estate Operations",
    phone: "+91 98000 11001",
    email: "manager@greenwoodpalms.org"
  },
  committee: {
    id: "MC-01",
    uid: "local-mc-01",
    name: "Priya Sharma",
    role: "Managing Committee",
    roleKey: "committee",
    designation: "General Secretary, Board of Governors",
    phone: "+91 98777 22002",
    email: "secretary@greenwoodpalms.org"
  }
};

class StateManager {
  constructor() {
    this.listeners = [];
    this.syncSource = "cache";
    this.lastCloudError = "";
    this.isSavingRequest = false;
    this.init();
  }

  safeReadStorage(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  safeWriteStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn("Unable to write to localStorage:", e);
    }
  }

  isCloudMode() {
    return Boolean(window.FirebaseBackend && window.FirebaseBackend.isCloudEnabled);
  }

  getCloudCacheKey(uid) {
    return `${STORAGE_KEYS.CACHE_PREFIX}${uid || "anon"}`;
  }

  init() {
    const cloudConfigured = typeof window.isFirebaseConfigured === "function" && window.isFirebaseConfigured();

    // Load cached current user if valid
    const parsedUser = this.safeReadStorage(STORAGE_KEYS.CURRENT_USER);
    if (
      parsedUser &&
      typeof parsedUser === "object" &&
      parsedUser.roleKey &&
      Object.prototype.hasOwnProperty.call(DEFAULT_USERS, parsedUser.roleKey)
    ) {
      this.currentUser = parsedUser;
    } else {
      this.currentUser = null;
      try {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      } catch (e) {
        // Ignore storage errors
      }
    }

    if (cloudConfigured) {
      // In Cloud mode, only hydrate from UID-scoped cache until Cloud Firestore snapshot delivers authoritative data
      const cached = this.currentUser && this.currentUser.uid
        ? this.safeReadStorage(this.getCloudCacheKey(this.currentUser.uid))
        : null;

      this.requests = cached && Array.isArray(cached.requests) ? cached.requests : [];
      this.technicians = cached && Array.isArray(cached.technicians) ? cached.technicians : [];
      this.notifications = cached && Array.isArray(cached.notifications) ? cached.notifications : [];
      this.syncSource = cached ? "cache" : "cloud";
      this.syncTechnicianWorkloadsLocalOnly();
    } else {
      this.syncSource = "fallback";
      this.initFallbackDemoData();
    }

    this.initCloudSync();
  }

  initFallbackDemoData() {
    const parsedRequests = this.safeReadStorage(STORAGE_KEYS.REQUESTS);
    if (!Array.isArray(parsedRequests)) {
      this.requests = JSON.parse(JSON.stringify(INITIAL_REQUESTS));
      this.saveRequests();
    } else {
      const seenIds = new Set();
      this.requests = parsedRequests.filter((req) => {
        if (!req || typeof req !== "object" || !req.id || seenIds.has(req.id)) return false;
        seenIds.add(req.id);
        return true;
      });
    }

    this.requests.forEach((req) => {
      if (req.status === "Closed" && Array.isArray(req.timeline)) {
        req.timeline.forEach((step) => {
          step.done = true;
          step.current = false;
        });
      }
    });

    const parsedTechs = this.safeReadStorage(STORAGE_KEYS.TECHNICIANS);
    if (!Array.isArray(parsedTechs) || parsedTechs.length === 0) {
      this.technicians = JSON.parse(JSON.stringify(INITIAL_TECHNICIANS));
    } else {
      this.technicians = parsedTechs.filter((t) => t && typeof t === "object" && t.id);
    }
    this.syncTechnicianWorkloadsLocalOnly();

    const parsedNotifs = this.safeReadStorage(STORAGE_KEYS.NOTIFICATIONS);
    if (!Array.isArray(parsedNotifs)) {
      this.notifications = JSON.parse(JSON.stringify(INITIAL_NOTIFICATIONS));
      this.saveNotifications();
    } else {
      this.notifications = parsedNotifs.filter((n) => n && typeof n === "object" && n.id);
    }
  }

  initCloudSync() {
    if (typeof window === "undefined" || !window.FirebaseBackend || window.FirebaseBackend.initialized) {
      return;
    }

    window.FirebaseBackend.init({
      onSyncState: (mode) => {
        this.syncSource = mode || "cloud";
        window.__fmfSyncSource = this.syncSource;
        this.notify("SYNC_STATUS_CHANGED", this.syncSource);
      },
      onError: (msg) => {
        this.lastCloudError = msg || "Cloud sync error.";
        this.notify("CLOUD_ERROR", this.lastCloudError);
      },
      onAuthProfile: (profile) => {
        if (profile && this.isSupportedRole(profile.roleKey)) {
          const sameUser = Boolean(
            this.currentUser &&
              this.currentUser.uid === profile.uid &&
              this.currentUser.roleKey === profile.roleKey
          );
          if (!this.currentUser || this.currentUser.uid !== profile.uid) {
            this.requests = [];
            this.technicians = [];
            this.notifications = [];
          }
          this.currentUser = profile;
          this.saveUser();
          if (!sameUser) {
            this.notify("USER_CHANGED", this.currentUser);
          } else {
            this.notify("SYNC_UPDATED", null);
          }
        }
      },
      onAuthCleared: () => {
        if (this.currentUser) {
          this.currentUser = null;
          this.requests = [];
          this.technicians = [];
          this.notifications = [];
          this.saveUser();
          this.notify("USER_LOGGED_OUT", null);
        }
      },
      onRequests: (cloudRequests, source) => {
        if (!Array.isArray(cloudRequests)) return;
        this.requests = cloudRequests;
        this.syncSource = source || "cloud";
        this.syncTechnicianWorkloadsLocalOnly();
        this.saveRequests();
        this.notify("SYNC_UPDATED", { entity: "requests", source: this.syncSource });
      },
      onTechnicians: (cloudTechs) => {
        if (!Array.isArray(cloudTechs)) return;
        this.technicians = cloudTechs;
        this.syncTechnicianWorkloadsLocalOnly();
        this.saveTechnicians();
        this.notify("SYNC_UPDATED", { entity: "technicians" });
      },
      onNotifications: (cloudNotifs) => {
        if (!Array.isArray(cloudNotifs)) return;
        this.notifications = cloudNotifs;
        this.saveNotifications();
        this.notify("NOTIFICATION_ADDED", null);
        this.notify("SYNC_UPDATED", { entity: "notifications" });
      }
    });
  }

  saveCloudCache() {
    if (!this.isCloudMode() || !this.currentUser || !this.currentUser.uid) return;
    this.safeWriteStorage(this.getCloudCacheKey(this.currentUser.uid), {
      requests: this.requests,
      technicians: this.technicians,
      notifications: this.notifications,
      cachedAt: Date.now()
    });
  }

  syncTechnicianWorkloadsLocalOnly() {
    if (!Array.isArray(this.technicians)) return;
    const activeStatuses = ["Assigned", "Accepted", "In Progress", "Escalated"];
    this.technicians.forEach((tech) => {
      const assignedActive = this.requests.filter(
        (r) => (r.technicianId === tech.id || r.technicianName === tech.name) && activeStatuses.includes(r.status)
      ).length;
      tech.activeTasks = assignedActive;
    });
    this.saveTechnicians();
  }

  syncTechnicianWorkloads() {
    this.syncTechnicianWorkloadsLocalOnly();
    if (this.isCloudMode() && this.currentUser && this.currentUser.roleKey === "manager") {
      this.technicians.forEach((t) => window.FirebaseBackend.upsertTechnician(t));
    }
  }

  saveRequests() {
    if (this.isCloudMode()) {
      this.saveCloudCache();
    } else {
      this.safeWriteStorage(STORAGE_KEYS.REQUESTS, this.requests);
    }
  }

  saveTechnicians() {
    if (this.isCloudMode()) {
      this.saveCloudCache();
    } else {
      this.safeWriteStorage(STORAGE_KEYS.TECHNICIANS, this.technicians);
    }
  }

  saveNotifications() {
    if (this.isCloudMode()) {
      this.saveCloudCache();
    } else {
      this.safeWriteStorage(STORAGE_KEYS.NOTIFICATIONS, this.notifications);
    }
  }

  saveUser() {
    if (this.currentUser) {
      this.safeWriteStorage(STORAGE_KEYS.CURRENT_USER, this.currentUser);
    } else {
      try {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      } catch (e) {
        // Ignore storage errors
      }
    }
  }

  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  notify(event, payload) {
    this.listeners.forEach((cb) => {
      try {
        cb(event, payload);
      } catch (err) {
        console.error("State listener error:", err);
      }
    });
  }

  isSupportedRole(roleKey) {
    return Boolean(roleKey && Object.prototype.hasOwnProperty.call(DEFAULT_USERS, roleKey));
  }

  setCurrentUser(roleKey, contactValue = "") {
    if (this.isCloudMode()) {
      return false;
    }
    if (!this.isSupportedRole(roleKey)) {
      return false;
    }
    this.currentUser = { ...DEFAULT_USERS[roleKey] };
    if (contactValue && contactValue.trim()) {
      this.currentUser.loginContact = contactValue.trim();
    }
    this.saveUser();
    this.notify("USER_CHANGED", this.currentUser);
    return true;
  }

  async signInWithEmail(email, password) {
    if (!window.FirebaseBackend) {
      throw new Error("Authentication service is not initialized.");
    }
    const profile = await window.FirebaseBackend.signInWithEmail(email, password);
    if (!profile || !this.isSupportedRole(profile.roleKey)) {
      throw new Error("Account role is missing or unsupported.");
    }
    const sameUser = Boolean(
      this.currentUser &&
        this.currentUser.uid === profile.uid &&
        this.currentUser.roleKey === profile.roleKey
    );
    if (!this.currentUser || this.currentUser.uid !== profile.uid) {
      if (this.isCloudMode()) {
        this.requests = [];
        this.technicians = [];
        this.notifications = [];
      }
    }
    this.currentUser = profile;
    this.saveUser();
    if (!sameUser) {
      this.notify("USER_CHANGED", this.currentUser);
    }
    return this.currentUser;
  }

  async signUpWithEmail(payload) {
    if (!window.FirebaseBackend) {
      throw new Error("Authentication service is not initialized.");
    }
    const profile = await window.FirebaseBackend.signUpWithEmail(payload);
    if (!profile || !this.isSupportedRole(profile.roleKey)) {
      throw new Error("Unable to create account with selected role.");
    }
    const sameUser = Boolean(
      this.currentUser &&
        this.currentUser.uid === profile.uid &&
        this.currentUser.roleKey === profile.roleKey
    );
    if (this.isCloudMode()) {
      this.requests = [];
      this.technicians = [];
      this.notifications = [];
    }
    if (profile.roleKey === "technician" && !this.technicians.some((t) => t.id === profile.id)) {
      this.technicians.push({
        id: profile.id,
        uid: profile.uid,
        name: profile.name,
        specialty: profile.specialty || "General Maintenance",
        phone: profile.phone || "+91 98201 14204",
        activeTasks: 0,
        completedTasks: 0,
        rating: 5.0,
        status: "Available"
      });
      this.saveTechnicians();
    }
    this.currentUser = profile;
    this.saveUser();
    if (!sameUser) {
      this.notify("USER_CHANGED", this.currentUser);
    }
    return this.currentUser;
  }

  logout() {
    if (window.FirebaseBackend) {
      window.FirebaseBackend.signOut().catch((err) => console.warn("Sign out error:", err));
    }
    if (this.isCloudMode()) {
      this.requests = [];
      this.technicians = [];
      this.notifications = [];
    }
    this.currentUser = null;
    this.saveUser();
    this.notify("USER_LOGGED_OUT", null);
  }

  getRequests() {
    return Array.isArray(this.requests) ? this.requests : [];
  }

  getRequestById(id) {
    return this.getRequests().find((r) => r.id === id) || null;
  }

  generateUniqueRequestId() {
    let maxNum = 1048;
    this.getRequests().forEach((r) => {
      const match = String(r.id || "").match(/^FMF-(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    });
    let nextNum = maxNum + 1;
    let candidate = `FMF-${nextNum}`;
    while (this.requests.some((r) => r.id === candidate)) {
      nextNum += 1;
      candidate = `FMF-${nextNum}`;
    }
    // Add short random suffix only in Cloud mode so concurrent users never overwrite each other's doc ID
    if (this.isCloudMode()) {
      const randSuffix = Math.floor(10 + Math.random() * 90);
      return `FMF-${nextNum}${randSuffix}`;
    }
    return candidate;
  }

  async createRequest(newReqData) {
    if (this.isSavingRequest) {
      throw new Error("A maintenance request submission is already in progress. Please wait.");
    }

    const title = (newReqData.title || "").trim();
    const description = (newReqData.description || "").trim();
    const category = (newReqData.category || "").trim();

    if (!title || !description || !category) {
      throw new Error("Category, issue title, and description are required.");
    }

    const activeUser = this.currentUser || DEFAULT_USERS.resident;
    const flatVal = (newReqData.flat || activeUser.flat || "A-1204").trim();

    // Prevent accidental duplicate submissions within 5 seconds
    const nowTs = Date.now();
    const recentDuplicate = this.requests.find(
      (r) =>
        r.title === title &&
        r.category === category &&
        r.flat === flatVal &&
        r.description === description &&
        nowTs - (r.createdTimestamp || 0) < 5000
    );
    if (recentDuplicate) {
      throw new Error(`Duplicate submission prevented: request #${recentDuplicate.id} was just submitted.`);
    }

    this.isSavingRequest = true;
    try {
      const id = this.generateUniqueRequestId();
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const priority = newReqData.priority === "Emergency" ? "Emergency" : "Normal";

      // Spark restriction: never store Base64 or cloud photo URLs in Firestore
      const newRequest = {
        id,
        title,
        category,
        priority,
        flat: flatVal,
        tower: (newReqData.tower || activeUser.tower || "Tower A").trim(),
        residentName: activeUser.name || "Resident",
        residentPhone: activeUser.phone || "+91 98201 14204",
        residentUid: activeUser.uid || activeUser.id || "",
        description,
        status: "Created",
        technicianId: null,
        technicianUid: null,
        technicianName: "Unassigned",
        technicianSpecialty: "",
        createdAt: `Today, ${timeStr}`,
        createdTimestamp: nowTs,
        targetDeadline: priority === "Emergency" ? "4 hours (Emergency Target)" : "Within 2 days",
        emergencyHoursRemaining: priority === "Emergency" ? "03h 59m remaining" : null,
        hasPhoto: false,
        photoUrl: null,
        photoName: null,
        timeline: [
          { status: "Created", title: "Request raised", time: timeStr, current: true, done: true },
          { status: "Assigned", title: "Awaiting technician", time: "--", done: false },
          { status: "Accepted", title: "Technician accepted", time: "--", done: false },
          { status: "In Progress", title: "Work in progress", time: "--", done: false },
          { status: "Completed", title: "Completed", time: "--", done: false },
          { status: "Closed", title: "Request Closed", time: "--", done: false }
        ],
        rating: null,
        feedback: null
      };

      if (this.isCloudMode()) {
        await window.FirebaseBackend.createRequestDoc(newRequest);
      }

      if (!this.requests.some((r) => r.id === newRequest.id)) {
        this.requests.unshift(newRequest);
      }
      this.saveRequests();

      await this.addNotification({
        title: "Request Created",
        message: `Your request #${id} (${title}) has been saved.`,
        requestId: id,
        recipientUid: activeUser.uid || activeUser.id || "",
        recipientRole: "resident",
        type: priority === "Emergency" ? "warning" : "info"
      });

      this.notify("REQUEST_CREATED", newRequest);
      return newRequest;
    } finally {
      this.isSavingRequest = false;
    }
  }

  async updateRequestStatus(id, newStatus, extraData = {}) {
    if (!SUPPORTED_STATUSES.includes(newStatus)) {
      throw new Error(`Unsupported status transition: ${newStatus}`);
    }

    const req = this.getRequestById(id);
    if (!req) {
      throw new Error(`Request #${id} could not be found.`);
    }

    const oldStatus = req.status;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const baseTimeline = Array.isArray(req.timeline)
      ? JSON.parse(JSON.stringify(req.timeline))
      : [
          { status: "Created", title: "Request raised", time: req.createdAt || timeStr, done: true, current: false },
          { status: "Assigned", title: "Awaiting technician", time: "--", done: false },
          { status: "Accepted", title: "Technician accepted", time: "--", done: false },
          { status: "In Progress", title: "Work in progress", time: "--", done: false },
          { status: "Completed", title: "Completed", time: "--", done: false },
          { status: "Closed", title: "Request Closed", time: "--", done: false }
        ];

    const stageOrder = ["Created", "Assigned", "Accepted", "In Progress", "Completed", "Closed"];
    const targetIdx = stageOrder.indexOf(newStatus);

    baseTimeline.forEach((step) => {
      step.current = false;
      const stepIdx = stageOrder.indexOf(step.status);
      if (newStatus === "Closed") {
        step.done = true;
        step.current = false;
      } else if (targetIdx !== -1 && stepIdx !== -1) {
        if (stepIdx < targetIdx) {
          step.done = true;
        } else if (stepIdx === targetIdx) {
          step.done = true;
          step.current = true;
          step.time = timeStr;
        }
      } else if (step.status === newStatus) {
        step.done = true;
        step.current = true;
        step.time = timeStr;
      }
    });

    const updates = {
      status: newStatus,
      timeline: baseTimeline
    };

    let notifPayload = null;
    const residentTargetUid = req.residentUid || (this.currentUser ? this.currentUser.uid : "");

    if (newStatus === "Assigned" && extraData.technician) {
      updates.technicianId = extraData.technician.id;
      updates.technicianUid = extraData.technician.uid || null;
      updates.technicianName = extraData.technician.name;
      updates.technicianSpecialty = extraData.technician.specialty || "";

      const assignStep = baseTimeline.find((s) => s.status === "Assigned");
      if (assignStep) {
        assignStep.title = `Technician assigned (${extraData.technician.name})`;
        assignStep.done = true;
        assignStep.current = true;
        assignStep.time = timeStr;
      }

      notifPayload = {
        title: "Technician Assigned",
        message: `Request #${req.id} assigned to ${extraData.technician.name}.`,
        requestId: req.id,
        recipientUid: extraData.technician.uid || residentTargetUid,
        recipientRole: "technician",
        type: "info"
      };
    } else if (newStatus === "Accepted") {
      notifPayload = {
        title: "Job Accepted",
        message: `${req.technicianName || "Technician"} accepted job for #${req.id}.`,
        requestId: req.id,
        recipientUid: residentTargetUid,
        recipientRole: "resident",
        type: "info"
      };
    } else if (newStatus === "In Progress") {
      notifPayload = {
        title: "Work In Progress",
        message: `${req.technicianName || "Technician"} has commenced work on #${req.id}.`,
        requestId: req.id,
        recipientUid: residentTargetUid,
        recipientRole: "resident",
        type: "info"
      };
    } else if (newStatus === "Completed") {
      notifPayload = {
        title: "Work Completed",
        message: `Technician ${req.technicianName || ""} completed work on #${req.id}. Awaiting Manager closure.`,
        requestId: req.id,
        recipientUid: residentTargetUid,
        recipientRole: "resident",
        type: "success"
      };
    } else if (newStatus === "Closed") {
      const closedStep = baseTimeline.find((s) => s.status === "Closed");
      if (closedStep) {
        closedStep.done = true;
        closedStep.current = false;
        closedStep.time = timeStr;
      }
      notifPayload = {
        title: "Request Closed",
        message: `Request #${req.id} closed by Facility Manager. Please rate your experience.`,
        requestId: req.id,
        recipientUid: residentTargetUid,
        recipientRole: "resident",
        type: "success"
      };
    } else if (newStatus === "Escalated") {
      notifPayload = {
        title: "Emergency Escalated",
        message: `Request #${req.id} SLA breached and escalated to Facility Manager.`,
        requestId: req.id,
        recipientUid: residentTargetUid,
        recipientRole: "manager",
        type: "warning"
      };
    }

    // Strict Cloud-first persistence: abort without local mutation if Firestore rejects
    if (this.isCloudMode()) {
      await window.FirebaseBackend.updateRequestFields(req.id, updates);
    }

    Object.assign(req, updates);
    this.saveRequests();
    this.syncTechnicianWorkloads();

    if (notifPayload) {
      await this.addNotification(notifPayload);
    }

    this.notify("REQUEST_UPDATED", { request: req, oldStatus, newStatus });
    return req;
  }

  async assignTechnician(requestId, technicianId) {
    const tech = this.technicians.find((t) => t.id === technicianId);
    if (!tech) {
      throw new Error("Selected technician record could not be found.");
    }
    return await this.updateRequestStatus(requestId, "Assigned", { technician: tech });
  }

  async submitRating(requestId, rating, feedback) {
    const req = this.getRequestById(requestId);
    if (!req) {
      throw new Error(`Request #${requestId} not found.`);
    }
    if (req.status !== "Closed") {
      throw new Error(`Cannot rate request #${requestId} until it is Closed.`);
    }

    const updatedTimeline = Array.isArray(req.timeline)
      ? JSON.parse(JSON.stringify(req.timeline)).map((s) => ({ ...s, done: true, current: false }))
      : [];

    const updates = {
      rating,
      feedback: feedback || "",
      timeline: updatedTimeline
    };

    if (this.isCloudMode()) {
      await window.FirebaseBackend.updateRequestFields(requestId, updates);
    }

    req.rating = rating;
    req.feedback = updates.feedback;
    req.timeline = updatedTimeline;
    this.saveRequests();
    this.notify("REQUEST_UPDATED", { request: req });
    return true;
  }

  async resolveEscalation(requestId) {
    const req = this.getRequestById(requestId);
    if (!req) {
      throw new Error(`Request #${requestId} not found.`);
    }
    return await this.updateRequestStatus(requestId, "In Progress");
  }

  async addNotification(notifData) {
    const activeUid = this.currentUser ? this.currentUser.uid || this.currentUser.id || "" : "";
    const newNotif = {
      id: `NOTIF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: notifData.title,
      message: notifData.message,
      time: "Just now",
      createdTimestamp: Date.now(),
      read: false,
      requestId: notifData.requestId || null,
      senderUid: activeUid,
      recipientUid: notifData.recipientUid || activeUid,
      recipientRole: notifData.recipientRole || "resident",
      type: notifData.type || "info"
    };

    if (this.isCloudMode()) {
      await window.FirebaseBackend.addNotification(newNotif);
    }

    if (!this.notifications.some((n) => n.id === newNotif.id)) {
      this.notifications.unshift(newNotif);
    }
    this.saveNotifications();
    this.notify("NOTIFICATION_ADDED", newNotif);
    return newNotif;
  }

  async markAllNotificationsRead() {
    if (this.isCloudMode()) {
      await window.FirebaseBackend.markAllNotificationsRead(this.notifications);
    }
    this.notifications.forEach((n) => (n.read = true));
    this.saveNotifications();
    this.notify("NOTIFICATIONS_READ", null);
  }

  resetDemoData(preserveCurrentRole = true) {
    if (this.isCloudMode()) {
      return;
    }
    const activeRoleKey = preserveCurrentRole && this.currentUser ? this.currentUser.roleKey : null;
    try {
      localStorage.removeItem(STORAGE_KEYS.REQUESTS);
      localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      localStorage.removeItem(STORAGE_KEYS.TECHNICIANS);
    } catch (e) {
      // Ignore storage errors
    }
    this.init();
    if (activeRoleKey && this.isSupportedRole(activeRoleKey)) {
      this.currentUser = { ...DEFAULT_USERS[activeRoleKey] };
      this.saveUser();
    }
    this.notify("RESET_DEMO_DATA", null);
  }
}

// Global App State Instance
window.FixMyFlatState = new StateManager();
