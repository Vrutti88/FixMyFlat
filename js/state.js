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
    activeTasks: 3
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

  init() {
    // Load or initialize requests
    const savedRequests = localStorage.getItem(STORAGE_KEYS.REQUESTS);
    if (!savedRequests) {
      this.requests = JSON.parse(JSON.stringify(INITIAL_REQUESTS));
      this.saveRequests();
    } else {
      try {
        this.requests = JSON.parse(savedRequests);
      } catch (e) {
        this.requests = JSON.parse(JSON.stringify(INITIAL_REQUESTS));
        this.saveRequests();
      }
    }

    // Ensure all closed requests have complete timeline steps marked done
    if (Array.isArray(this.requests)) {
      this.requests.forEach(req => {
        if (req && req.status === "Closed" && Array.isArray(req.timeline)) {
          req.timeline.forEach(step => {
            step.done = true;
            step.current = false;
          });
        }
      });
    }

    // Load or initialize technicians
    const savedTechs = localStorage.getItem(STORAGE_KEYS.TECHNICIANS);
    if (!savedTechs) {
      this.technicians = JSON.parse(JSON.stringify(INITIAL_TECHNICIANS));
      this.saveTechnicians();
    } else {
      try {
        this.technicians = JSON.parse(savedTechs);
      } catch (e) {
        this.technicians = JSON.parse(JSON.stringify(INITIAL_TECHNICIANS));
        this.saveTechnicians();
      }
    }

    // Load or initialize notifications
    const savedNotifs = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (!savedNotifs) {
      this.notifications = JSON.parse(JSON.stringify(INITIAL_NOTIFICATIONS));
      this.saveNotifications();
    } else {
      try {
        this.notifications = JSON.parse(savedNotifs);
      } catch (e) {
        this.notifications = JSON.parse(JSON.stringify(INITIAL_NOTIFICATIONS));
        this.saveNotifications();
      }
    }

    // Load or initialize current user
    const savedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (!savedUser) {
      this.currentUser = DEFAULT_USERS.resident;
      this.saveUser();
    } else {
      try {
        this.currentUser = JSON.parse(savedUser);
      } catch (e) {
        this.currentUser = DEFAULT_USERS.resident;
        this.saveUser();
      }
    }
  }

  saveRequests() {
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(this.requests));
  }

  saveTechnicians() {
    localStorage.setItem(STORAGE_KEYS.TECHNICIANS, JSON.stringify(this.technicians));
  }

  saveNotifications() {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(this.notifications));
  }

  saveUser() {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(this.currentUser));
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

  setCurrentUser(roleKey) {
    if (DEFAULT_USERS[roleKey]) {
      this.currentUser = { ...DEFAULT_USERS[roleKey] };
      this.saveUser();
      this.notify("USER_CHANGED", this.currentUser);
    }
  }

  getRequests() {
    return this.requests;
  }

  getRequestById(id) {
    return this.requests.find(r => r.id === id) || null;
  }

  createRequest(newReqData) {
    const nextNum = 1049 + Math.floor(Math.random() * 100);
    const id = `FMF-${nextNum}`;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newRequest = {
      id,
      title: newReqData.title || `${newReqData.category} maintenance issue`,
      category: newReqData.category,
      priority: newReqData.priority || "Normal",
      flat: this.currentUser.flat || "A-1204",
      tower: this.currentUser.tower || "Tower A",
      residentName: this.currentUser.name || "Vrutti Patil",
      residentPhone: this.currentUser.phone || "+91 98201 14204",
      description: newReqData.description || "",
      status: "Created",
      technicianId: null,
      technicianName: "Unassigned",
      technicianSpecialty: "",
      createdAt: `Today, ${timeStr}`,
      createdTimestamp: Date.now(),
      targetDeadline: newReqData.priority === "Emergency" ? "4 hours (Emergency Target)" : "Within 2 days",
      emergencyHoursRemaining: newReqData.priority === "Emergency" ? "03h 59m remaining" : null,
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

    // Add notification
    this.addNotification({
      title: "Request Created",
      message: `Your request #${id} has been submitted to township facilities.`,
      requestId: id,
      type: "info"
    });

    this.notify("REQUEST_CREATED", newRequest);
    return newRequest;
  }

  updateRequestStatus(id, newStatus, extraData = {}) {
    const req = this.getRequestById(id);
    if (!req) return null;

    const oldStatus = req.status;
    req.status = newStatus;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Update timeline
    let foundCurrent = false;
    req.timeline.forEach(step => {
      step.current = false;
      if (step.status === newStatus) {
        step.done = true;
        step.current = true;
        step.time = timeStr;
        foundCurrent = true;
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
        message: `${req.technicianName || 'Technician'} accepted job for #${req.id}.`,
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
        message: `${req.technicianName || 'Technician'} has commenced work on #${req.id}.`,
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
        message: `Technician ${req.technicianName || ''} completed work on #${req.id}. Awaiting Facility Manager closure.`,
        requestId: req.id,
        type: "info"
      });
    }

    if (newStatus === "Closed") {
      if (Array.isArray(req.timeline)) {
        req.timeline.forEach(s => {
          s.done = true;
          s.current = false;
        });
        const closedStep = req.timeline.find(s => s.status === "Closed");
        if (closedStep) {
          closedStep.done = true;
          closedStep.current = false;
          closedStep.time = timeStr;
        }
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
    // Rating is only permitted after official closure by Facility Manager
    if (req.status !== "Closed") {
      console.warn(`Cannot rate request #${requestId}: status is '${req.status}', must be 'Closed'.`);
      return false;
    }
    req.rating = rating;
    req.feedback = feedback || "";
    // Ensure all timeline steps remain done and finished
    if (Array.isArray(req.timeline)) {
      req.timeline.forEach(s => {
        s.done = true;
        s.current = false;
      });
    }
    // Status strictly remains Closed
    this.saveRequests();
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
      id: `NOTIF-${Date.now()}`,
      title: notifData.title,
      message: notifData.message,
      time: "Just now",
      read: false,
      requestId: notifData.requestId || null,
      type: notifData.type || "info"
    };
    this.notifications.unshift(newNotif);
    this.saveNotifications();
    this.notify("NOTIFICATION_ADDED", newNotif);
    return newNotif;
  }

  markAllNotificationsRead() {
    this.notifications.forEach(n => n.read = true);
    this.saveNotifications();
    this.notify("NOTIFICATIONS_READ", null);
  }

  resetDemoData() {
    localStorage.removeItem(STORAGE_KEYS.REQUESTS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.TECHNICIANS);
    this.init();
    this.notify("RESET_DEMO_DATA", null);
  }
}

// Global App State Instance
window.FixMyFlatState = new StateManager();
