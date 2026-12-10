/**
 * FixMyFlat - Frontend State Management
 * Persistent reactive store backed by localStorage with event subscription
 */

const STORAGE_KEYS = {
  REQUESTS: "fixmyflat_requests_v1",
  NOTIFICATIONS: "fixmyflat_notifs_v1",
  CURRENT_USER: "fixmyflat_user_v1",
  TECHNICIANS: "fixmyflat_techs_v1"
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

// Default initial state
const DEFAULT_USERS = {
  resident: {
    id: "RES-01",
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
    name: "Rahul Verma",
    role: "Technician",
    roleKey: "technician",
    specialty: "Plumbing",
    phone: "+91 98110 54321",
    activeTasks: 2
  },
  manager: {
    id: "MGR-01",
    name: "Vikram Singh",
    role: "Facility Manager",
    roleKey: "manager",
    department: "Estate Operations",
    phone: "+91 98000 11001",
    email: "manager@greenwoodpalms.org"
  },
  committee: {
    id: "MC-01",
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

  init() {
    // Load or initialize requests safely
    const parsedRequests = this.safeReadStorage(STORAGE_KEYS.REQUESTS);
    if (!Array.isArray(parsedRequests)) {
      this.requests = JSON.parse(JSON.stringify(INITIAL_REQUESTS));
      this.saveRequests();
    } else {
      // Deduplicate by ID and guard against malformed records
      const seenIds = new Set();
      this.requests = parsedRequests.filter(req => {
        if (!req || typeof req !== "object" || !req.id || seenIds.has(req.id)) {
          return false;
        }
        seenIds.add(req.id);
        return true;
      });
    }

    // Ensure all closed requests have complete timeline steps marked done
    this.requests.forEach(req => {
      if (req.status === "Closed" && Array.isArray(req.timeline)) {
        req.timeline.forEach(step => {
          step.done = true;
          step.current = false;
        });
      }
    });

    // Load or initialize technicians safely
    const parsedTechs = this.safeReadStorage(STORAGE_KEYS.TECHNICIANS);
    if (!Array.isArray(parsedTechs) || parsedTechs.length === 0) {
      this.technicians = JSON.parse(JSON.stringify(INITIAL_TECHNICIANS));
    } else {
      this.technicians = parsedTechs.filter(t => t && typeof t === "object" && t.id);
    }
    this.syncTechnicianWorkloads();

    // Load or initialize notifications safely
    const parsedNotifs = this.safeReadStorage(STORAGE_KEYS.NOTIFICATIONS);
    if (!Array.isArray(parsedNotifs)) {
      this.notifications = JSON.parse(JSON.stringify(INITIAL_NOTIFICATIONS));
      this.saveNotifications();
    } else {
      this.notifications = parsedNotifs.filter(n => n && typeof n === "object" && n.id);
    }

    // Load current user if previously authenticated in demo session; otherwise null to show Welcome/Login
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

    this.initCloudSync();
  }

  initCloudSync() {
    if (typeof window === "undefined" || !window.FirebaseBackend || window.FirebaseBackend.initialized) {
      return;
    }

    window.FirebaseBackend.init({
      onAuthProfile: (profile) => {
        if (profile && this.isSupportedRole(profile.roleKey)) {
          const hadUser = Boolean(this.currentUser && this.currentUser.uid === profile.uid);
          this.currentUser = profile;
          this.saveUser();
          if (!hadUser) {
            this.notify("USER_CHANGED", this.currentUser);
          } else {
            this.notify("SYNC_UPDATED", null);
          }
        }
      },
      onAuthCleared: () => {
        if (this.currentUser) {
          this.currentUser = null;
          this.saveUser();
          this.notify("USER_LOGGED_OUT", null);
        }
      },
      onRequests: (cloudRequests) => {
        if (!Array.isArray(cloudRequests)) return;
        this.requests = cloudRequests;
        this.saveRequests();
        this.syncTechnicianWorkloads();
        this.notify("SYNC_UPDATED", { entity: "requests" });
      },
      onTechnicians: (cloudTechs) => {
        if (!Array.isArray(cloudTechs)) return;
        this.technicians = cloudTechs;
        this.syncTechnicianWorkloadsLocalOnly();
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

  syncTechnicianWorkloadsLocalOnly() {
    if (!Array.isArray(this.technicians)) return;
    const activeStatuses = ["Assigned", "Accepted", "In Progress", "Escalated"];
    this.technicians.forEach(tech => {
      const assignedActive = this.requests.filter(
        r => (r.technicianId === tech.id || r.technicianName === tech.name) && activeStatuses.includes(r.status)
      ).length;
      tech.activeTasks = assignedActive;
    });
    this.saveTechnicians();
  }

  syncTechnicianWorkloads() {
    if (!Array.isArray(this.technicians)) return;
    const activeStatuses = ["Assigned", "Accepted", "In Progress", "Escalated"];
    this.technicians.forEach(tech => {
      const assignedActive = this.requests.filter(
        r => (r.technicianId === tech.id || r.technicianName === tech.name) && activeStatuses.includes(r.status)
      ).length;
      tech.activeTasks = assignedActive;
    });
    this.saveTechnicians();
    if (window.FirebaseBackend && window.FirebaseBackend.isCloudEnabled) {
      this.technicians.forEach(t => window.FirebaseBackend.upsertTechnician(t));
    }
  }

  saveRequests() {
    this.safeWriteStorage(STORAGE_KEYS.REQUESTS, this.requests);
  }

  saveTechnicians() {
    this.safeWriteStorage(STORAGE_KEYS.TECHNICIANS, this.technicians);
  }

  saveNotifications() {
    this.safeWriteStorage(STORAGE_KEYS.NOTIFICATIONS, this.notifications);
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
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  notify(event, payload) {
    this.listeners.forEach(cb => {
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
    this.currentUser = profile;
    this.saveUser();
    this.notify("USER_CHANGED", this.currentUser);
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
    if (profile.roleKey === "technician" && !this.technicians.some(t => t.id === profile.id)) {
      this.technicians.push({
        id: profile.id,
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
    this.notify("USER_CHANGED", this.currentUser);
    return this.currentUser;
  }

  logout() {
    if (window.FirebaseBackend) {
      window.FirebaseBackend.signOut().catch(err => console.warn("Sign out error:", err));
    }
    this.currentUser = null;
    this.saveUser();
    this.notify("USER_LOGGED_OUT", null);
  }

  getRequests() {
    return Array.isArray(this.requests) ? this.requests : [];
  }

  getRequestById(id) {
    return this.getRequests().find(r => r.id === id) || null;
  }

  generateUniqueRequestId() {
    let maxNum = 1048;
    this.getRequests().forEach(r => {
      const match = String(r.id || "").match(/^FMF-(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    });
    let nextNum = maxNum + 1;
    let candidate = `FMF-${nextNum}`;
    while (this.requests.some(r => r.id === candidate)) {
      nextNum += 1;
      candidate = `FMF-${nextNum}`;
    }
    return candidate;
  }

  createRequest(newReqData) {
    const title = (newReqData.title || "").trim();
    const description = (newReqData.description || "").trim();
    const category = (newReqData.category || "").trim();

    if (!title || !description || !category) {
      return null;
    }

    const activeUser = this.currentUser || DEFAULT_USERS.resident;
    const flatVal = (newReqData.flat || activeUser.flat || "A-1204").trim();

    // Prevent accidental duplicate submissions within 3 seconds
    const nowTs = Date.now();
    const recentDuplicate = this.requests.find(
      r =>
        r.title === title &&
        r.category === category &&
        r.flat === flatVal &&
        r.description === description &&
        nowTs - (r.createdTimestamp || 0) < 3000
    );
    if (recentDuplicate) {
      return recentDuplicate;
    }

    const id = this.generateUniqueRequestId();
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const priority = newReqData.priority === "Emergency" ? "Emergency" : "Normal";

    const newRequest = {
      id,
      title,
      category,
      priority,
      flat: flatVal,
      tower: (newReqData.tower || activeUser.tower || "Tower A").trim(),
      residentName: activeUser.name || "Vrutti Patil",
      residentPhone: activeUser.phone || "+91 98201 14204",
      description,
      status: "Created",
      technicianId: null,
      technicianName: "Unassigned",
      technicianSpecialty: "",
      createdAt: `Today, ${timeStr}`,
      createdTimestamp: nowTs,
      targetDeadline: priority === "Emergency" ? "4 hours (Emergency Target)" : "Within 2 days",
      emergencyHoursRemaining: priority === "Emergency" ? "03h 59m remaining" : null,
      hasPhoto: Boolean(newReqData.photoUrl),
      photoUrl: newReqData.photoUrl || null,
      photoName: newReqData.photoName || null,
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

    this.requests.unshift(newRequest);
    this.saveRequests();
    if (window.FirebaseBackend) {
      window.FirebaseBackend.upsertRequest(newRequest);
    }

    this.addNotification({
      title: "Request Created",
      message: `Your request #${id} (${title}) has been submitted to township facilities.`,
      requestId: id,
      type: priority === "Emergency" ? "warning" : "info"
    });

    this.notify("REQUEST_CREATED", newRequest);
    return newRequest;
  }

  updateRequestStatus(id, newStatus, extraData = {}) {
    if (!SUPPORTED_STATUSES.includes(newStatus)) {
      return null;
    }

    const req = this.getRequestById(id);
    if (!req) return null;

    const oldStatus = req.status;
    req.status = newStatus;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    if (!Array.isArray(req.timeline)) {
      req.timeline = [
        { status: "Created", title: "Request raised", time: req.createdAt || timeStr, done: true, current: false },
        { status: "Assigned", title: "Awaiting technician", time: "--", done: false },
        { status: "Accepted", title: "Technician accepted", time: "--", done: false },
        { status: "In Progress", title: "Work in progress", time: "--", done: false },
        { status: "Completed", title: "Completed", time: "--", done: false },
        { status: "Closed", title: "Request Closed", time: "--", done: false }
      ];
    }

    // Update timeline progression cleanly
    const stageOrder = ["Created", "Assigned", "Accepted", "In Progress", "Completed", "Closed"];
    const targetIdx = stageOrder.indexOf(newStatus);

    req.timeline.forEach(step => {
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

    if (newStatus === "Assigned" && extraData.technician) {
      req.technicianId = extraData.technician.id;
      req.technicianName = extraData.technician.name;
      req.technicianSpecialty = extraData.technician.specialty;

      const assignStep = req.timeline.find(s => s.status === "Assigned");
      if (assignStep) {
        assignStep.title = `Technician assigned (${extraData.technician.name})`;
        assignStep.done = true;
        assignStep.current = true;
        assignStep.time = timeStr;
      }

      this.addNotification({
        title: "Technician Assigned",
        message: `Request #${req.id} assigned to ${extraData.technician.name} (${extraData.technician.specialty}).`,
        requestId: req.id,
        type: "info"
      });
    }

    if (newStatus === "Accepted") {
      const step = req.timeline.find(s => s.status === "Accepted");
      if (step) {
        step.done = true;
        step.current = true;
        step.time = timeStr;
      }
      this.addNotification({
        title: "Job Accepted",
        message: `${req.technicianName || "Technician"} accepted job for #${req.id}.`,
        requestId: req.id,
        type: "info"
      });
    }

    if (newStatus === "In Progress") {
      const step = req.timeline.find(s => s.status === "In Progress");
      if (step) {
        step.done = true;
        step.current = true;
        step.time = timeStr;
      }
      this.addNotification({
        title: "Work In Progress",
        message: `${req.technicianName || "Technician"} has commenced work on #${req.id}.`,
        requestId: req.id,
        type: "info"
      });
    }

    if (newStatus === "Completed") {
      const step = req.timeline.find(s => s.status === "Completed");
      if (step) {
        step.done = true;
        step.current = true;
        step.time = timeStr;
      }
      this.addNotification({
        title: "Work Completed",
        message: `Technician ${req.technicianName || ""} completed work on #${req.id}. Awaiting Facility Manager closure.`,
        requestId: req.id,
        type: "success"
      });
    }

    if (newStatus === "Closed") {
      const closedStep = req.timeline.find(s => s.status === "Closed");
      if (closedStep) {
        closedStep.done = true;
        closedStep.current = false;
        closedStep.time = timeStr;
      }
      this.addNotification({
        title: "Request Closed",
        message: `Request #${req.id} closed by Facility Manager. Please rate your experience.`,
        requestId: req.id,
        type: "success"
      });
    }

    if (newStatus === "Escalated") {
      this.addNotification({
        title: "Emergency Escalated",
        message: `Request #${req.id} SLA breached and escalated to Facility Manager.`,
        requestId: req.id,
        type: "warning"
      });
    }

    this.saveRequests();
    this.syncTechnicianWorkloads();
    if (window.FirebaseBackend) {
      window.FirebaseBackend.upsertRequest(req);
    }
    this.notify("REQUEST_UPDATED", { request: req, oldStatus, newStatus });
    return req;
  }

  assignTechnician(requestId, technicianId) {
    const tech = this.technicians.find(t => t.id === technicianId);
    if (!tech) return false;
    return this.updateRequestStatus(requestId, "Assigned", { technician: tech });
  }

  submitRating(requestId, rating, feedback) {
    const req = this.getRequestById(requestId);
    if (!req) return false;
    if (req.status !== "Closed") {
      console.warn(`Cannot rate request #${requestId}: status is '${req.status}', must be 'Closed'.`);
      return false;
    }
    req.rating = rating;
    req.feedback = feedback || "";
    if (Array.isArray(req.timeline)) {
      req.timeline.forEach(s => {
        s.done = true;
        s.current = false;
      });
    }
    this.saveRequests();
    if (window.FirebaseBackend) {
      window.FirebaseBackend.upsertRequest(req);
    }
    this.notify("REQUEST_UPDATED", { request: req });
    return true;
  }

  resolveEscalation(requestId) {
    const req = this.getRequestById(requestId);
    if (!req) return false;
    return this.updateRequestStatus(requestId, "In Progress");
  }

  addNotification(notifData) {
    const newNotif = {
      id: `NOTIF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: notifData.title,
      message: notifData.message,
      time: "Just now",
      createdTimestamp: Date.now(),
      read: false,
      requestId: notifData.requestId || null,
      type: notifData.type || "info"
    };
    this.notifications.unshift(newNotif);
    this.saveNotifications();
    if (window.FirebaseBackend) {
      window.FirebaseBackend.addNotification(newNotif);
    }
    this.notify("NOTIFICATION_ADDED", newNotif);
    return newNotif;
  }

  markAllNotificationsRead() {
    this.notifications.forEach(n => (n.read = true));
    this.saveNotifications();
    if (window.FirebaseBackend) {
      window.FirebaseBackend.markAllNotificationsRead(this.notifications);
    }
    this.notify("NOTIFICATIONS_READ", null);
  }

  resetDemoData(preserveCurrentRole = true) {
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
