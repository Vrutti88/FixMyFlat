/**
 * FixMyFlat - Navigation & Routing System
 * Manages login screen, role-based routing, desktop sidebar, and mobile bottom navigation
 */

const ROLE_DEMO_CONTACTS = {
  resident: "vrutti.patil@greenwoodpalms.org",
  manager: "manager@greenwoodpalms.org",
  technician: "rahul.verma@greenwoodpalms.org",
  committee: "secretary@greenwoodpalms.org"
};

const AppNavigation = {
  currentRoute: "login",
  currentParams: {},

  init() {
    FixMyFlatState.subscribe((event, payload) => {
      if (event === "USER_CHANGED" || event === "RESET_DEMO_DATA") {
        this.updateNavigationUI();
        this.routeToDefaultRoleScreen();
      }
      if (event === "USER_LOGGED_OUT") {
        this.navigateTo("login");
      }
      if (event === "NOTIFICATION_ADDED" || event === "NOTIFICATIONS_READ") {
        this.updateNotificationBadges();
      }
      if (event === "SYNC_STATUS_CHANGED") {
        this.updateSyncStatusIndicator();
      }
      if (event === "CLOUD_ERROR" && payload) {
        showToast(payload, "error");
      }
      if (event === "SYNC_UPDATED" && this.currentRoute !== "login") {
        const activeTag = document.activeElement ? document.activeElement.tagName : "";
        const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(activeTag);
        const modalOpen = Boolean(document.querySelector(".modal-backdrop"));
        const inRaiseFlow =
          this.currentRoute === "resident-raise" ||
          Boolean(document.querySelector("[data-testid='request-success-card'], [data-testid='maintenance-request-form']"));
        if (!isTyping && !modalOpen && !inRaiseFlow) {
          const appContent = document.getElementById("main-app-content");
          this.updateNavigationUI();
          this.renderCurrentView(appContent);
        }
      }
    });

    const user = FixMyFlatState.currentUser;
    if (user && FixMyFlatState.isSupportedRole(user.roleKey)) {
      this.routeToDefaultRoleScreen();
    } else {
      this.navigateTo("login");
    }
  },

  routeToDefaultRoleScreen() {
    const user = FixMyFlatState.currentUser;
    if (!user || !FixMyFlatState.isSupportedRole(user.roleKey)) {
      this.navigateTo("login");
      return;
    }

    switch (user.roleKey) {
      case "resident":
        this.navigateTo("resident-home");
        break;
      case "technician":
        this.navigateTo("tech-home");
        break;
      case "manager":
        this.navigateTo("manager-home");
        break;
      case "committee":
        this.navigateTo("committee-home");
        break;
      default:
        this.navigateTo("login");
    }
  },

  isRouteAllowedForRole(route, roleKey) {
    if (route === "login") return true;
    if (roleKey === "resident") return route.startsWith("resident-");
    if (roleKey === "technician") return route.startsWith("tech-");
    if (roleKey === "manager") return route.startsWith("manager-");
    if (roleKey === "committee") return route.startsWith("committee-");
    return false;
  },

  navigateTo(route, params = {}) {
    const user = FixMyFlatState.currentUser;
    if (route !== "login" && (!user || !FixMyFlatState.isSupportedRole(user.roleKey))) {
      route = "login";
    } else if (route !== "login" && user && !this.isRouteAllowedForRole(route, user.roleKey)) {
      this.routeToDefaultRoleScreen();
      return;
    }

    this.currentRoute = route;
    this.currentParams = params;

    const mainApp = document.getElementById("app-main-layout");
    const loginScreen = document.getElementById("login-screen-view");
    const appContent = document.getElementById("main-app-content");

    if (route === "login") {
      if (mainApp) mainApp.classList.add("hidden");
      if (loginScreen) {
        loginScreen.classList.remove("hidden");
        this.renderLoginScreen(loginScreen);
      }
      return;
    }

    if (loginScreen) loginScreen.classList.add("hidden");
    if (mainApp) mainApp.classList.remove("hidden");

    this.updateNavigationUI();
    this.renderCurrentView(appContent);

    window.scrollTo({ top: 0, behavior: "instant" });
  },

  renderCurrentView(container) {
    if (!container) return;

    switch (this.currentRoute) {
      // Resident Routes
      case "resident-home":
        ResidentModule.renderHome(container);
        break;
      case "resident-raise":
        ResidentModule.renderRaiseRequest(container);
        break;
      case "resident-requests":
        ResidentModule.renderRequestsList(container);
        break;
      case "resident-details":
        ResidentModule.renderDetails(container, this.currentParams.requestId);
        break;
      case "resident-notifs":
        ResidentModule.renderNotifications(container);
        break;
      case "resident-profile":
        ResidentModule.renderProfile(container);
        break;

      // Technician Routes
      case "tech-home":
        TechnicianModule.renderDashboard(container);
        break;
      case "tech-assigned":
        TechnicianModule.renderAssigned(container);
        break;
      case "tech-details":
        TechnicianModule.renderDetails(container, this.currentParams.requestId);
        break;
      case "tech-history":
        TechnicianModule.renderHistory(container);
        break;
      case "tech-profile":
        TechnicianModule.renderProfile(container);
        break;

      // Manager Routes
      case "manager-home":
        ManagerModule.renderDashboard(container);
        break;
      case "manager-requests":
        ManagerModule.renderRequests(container);
        break;
      case "manager-escalations":
        ManagerModule.renderEscalations(container);
        break;
      case "manager-reports":
        ManagerModule.renderReports(container);
        break;
      case "manager-profile":
        ManagerModule.renderProfile(container);
        break;

      // Committee Routes
      case "committee-home":
        CommitteeModule.renderDashboard(container);
        break;
      case "committee-report":
        CommitteeModule.renderReport(container);
        break;
      case "committee-profile":
        CommitteeModule.renderProfile(container);
        break;

      default:
        container.innerHTML = `<div class="empty-state-card"><p>Screen not found.</p></div>`;
    }
  },

  updateNavigationUI() {
    const user = FixMyFlatState.currentUser;
    const roleKey = user ? user.roleKey : "resident";

    const desktopNavLinks = document.getElementById("desktop-nav-links");
    if (desktopNavLinks) {
      desktopNavLinks.innerHTML = this.getDesktopNavItems(roleKey);
      this.attachNavClicks(desktopNavLinks);
    }

    const mobileBottomNav = document.getElementById("mobile-bottom-nav");
    if (mobileBottomNav) {
      mobileBottomNav.innerHTML = this.getMobileNavItems(roleKey);
      this.attachNavClicks(mobileBottomNav);
    }

    document.querySelectorAll(".current-user-initial").forEach((el) => {
      el.textContent = user && user.name ? user.name.charAt(0).toUpperCase() : "G";
    });

    document.querySelectorAll(".current-user-name").forEach((el) => {
      el.textContent = user ? user.name : "Guest";
    });

    document.querySelectorAll(".current-user-role").forEach((el) => {
      el.textContent = user ? user.role : "";
    });

    document.querySelectorAll(".current-user-flat").forEach((el) => {
      if (!user) {
        el.textContent = "";
      } else if (user.flat) {
        el.textContent = `· Flat ${user.flat}`;
      } else if (user.specialty) {
        el.textContent = `· ${user.specialty}`;
      } else if (user.department) {
        el.textContent = `· ${user.department}`;
      } else {
        el.textContent = "";
      }
    });

    this.updateNotificationBadges();
    this.updateSyncStatusIndicator();
  },

  updateSyncStatusIndicator() {
    const pill = document.getElementById("sync-status-pill");
    if (!pill) return;
    const mode = FixMyFlatState.syncSource || "cloud";
    pill.classList.remove("cloud", "cache", "offline", "fallback");
    if (mode === "offline") {
      pill.textContent = "Offline · Showing Cached Data";
      pill.classList.add("offline");
    } else if (mode === "cache") {
      pill.textContent = "Cached · Syncing Cloud...";
      pill.classList.add("cache");
    } else if (mode === "fallback") {
      pill.textContent = "Local Fallback Mode";
      pill.classList.add("fallback");
    } else {
      pill.textContent = "Cloud Firestore Synced";
      pill.classList.add("cloud");
    }
  },

  getDesktopNavItems(roleKey) {
    const cur = this.currentRoute;

    if (roleKey === "resident") {
      return `
        <button type="button" id="nav-resident-home" data-testid="nav-resident-home" class="nav-link ${cur === "resident-home" ? "active" : ""}" data-route="resident-home">
          <span class="nav-icon">${ICONS.home}</span>
          <span class="nav-text">Dashboard</span>
        </button>
        <button type="button" id="nav-resident-requests" data-testid="nav-resident-requests" class="nav-link ${cur === "resident-requests" || cur === "resident-details" ? "active" : ""}" data-route="resident-requests">
          <span class="nav-icon">${ICONS.requests}</span>
          <span class="nav-text">My Requests</span>
        </button>
        <button type="button" id="nav-resident-raise" data-testid="nav-resident-raise" class="nav-link nav-link-highlight ${cur === "resident-raise" ? "active" : ""}" data-route="resident-raise">
          <span class="nav-icon">${ICONS.plus}</span>
          <span class="nav-text">New Request</span>
        </button>
        <button type="button" id="nav-resident-notifs" data-testid="nav-resident-notifs" class="nav-link ${cur === "resident-notifs" ? "active" : ""}" data-route="resident-notifs">
          <span class="nav-icon">${ICONS.bell}</span>
          <span class="nav-text">Notifications</span>
          <span class="nav-badge notif-count-badge hidden">0</span>
        </button>
        <button type="button" id="nav-resident-profile" data-testid="nav-resident-profile" class="nav-link ${cur === "resident-profile" ? "active" : ""}" data-route="resident-profile">
          <span class="nav-icon">${ICONS.profile}</span>
          <span class="nav-text">Profile</span>
        </button>
      `;
    }

    if (roleKey === "technician") {
      return `
        <button type="button" id="nav-tech-home" data-testid="nav-tech-home" class="nav-link ${cur === "tech-home" ? "active" : ""}" data-route="tech-home">
          <span class="nav-icon">${ICONS.home}</span>
          <span class="nav-text">Workspace</span>
        </button>
        <button type="button" id="nav-tech-assigned" data-testid="nav-tech-assigned" class="nav-link ${cur === "tech-assigned" || cur === "tech-details" ? "active" : ""}" data-route="tech-assigned">
          <span class="nav-icon">${ICONS.requests}</span>
          <span class="nav-text">Assigned Jobs</span>
        </button>
        <button type="button" id="nav-tech-history" data-testid="nav-tech-history" class="nav-link ${cur === "tech-history" ? "active" : ""}" data-route="tech-history">
          <span class="nav-icon">${ICONS.check}</span>
          <span class="nav-text">Work History</span>
        </button>
        <button type="button" id="nav-tech-profile" data-testid="nav-tech-profile" class="nav-link ${cur === "tech-profile" ? "active" : ""}" data-route="tech-profile">
          <span class="nav-icon">${ICONS.profile}</span>
          <span class="nav-text">Profile</span>
        </button>
      `;
    }

    if (roleKey === "manager") {
      return `
        <button type="button" id="nav-manager-home" data-testid="nav-manager-home" class="nav-link ${cur === "manager-home" ? "active" : ""}" data-route="manager-home">
          <span class="nav-icon">${ICONS.home}</span>
          <span class="nav-text">Dashboard</span>
        </button>
        <button type="button" id="nav-manager-requests" data-testid="nav-manager-requests" class="nav-link ${cur === "manager-requests" ? "active" : ""}" data-route="manager-requests">
          <span class="nav-icon">${ICONS.requests}</span>
          <span class="nav-text">All Requests</span>
        </button>
        <button type="button" id="nav-manager-escalations" data-testid="nav-manager-escalations" class="nav-link ${cur === "manager-escalations" ? "active" : ""}" data-route="manager-escalations">
          <span class="nav-icon">${ICONS.alertTriangle}</span>
          <span class="nav-text">Escalations</span>
        </button>
        <button type="button" id="nav-manager-reports" data-testid="nav-manager-reports" class="nav-link ${cur === "manager-reports" ? "active" : ""}" data-route="manager-reports">
          <span class="nav-icon">${ICONS.reports}</span>
          <span class="nav-text">Reports</span>
        </button>
        <button type="button" id="nav-manager-profile" data-testid="nav-manager-profile" class="nav-link ${cur === "manager-profile" ? "active" : ""}" data-route="manager-profile">
          <span class="nav-icon">${ICONS.profile}</span>
          <span class="nav-text">Profile</span>
        </button>
      `;
    }

    if (roleKey === "committee") {
      return `
        <button type="button" id="nav-committee-home" data-testid="nav-committee-home" class="nav-link ${cur === "committee-home" ? "active" : ""}" data-route="committee-home">
          <span class="nav-icon">${ICONS.home}</span>
          <span class="nav-text">Overview</span>
        </button>
        <button type="button" id="nav-committee-report" data-testid="nav-committee-report" class="nav-link ${cur === "committee-report" ? "active" : ""}" data-route="committee-report">
          <span class="nav-icon">${ICONS.reports}</span>
          <span class="nav-text">Monthly Report</span>
        </button>
        <button type="button" id="nav-committee-profile" data-testid="nav-committee-profile" class="nav-link ${cur === "committee-profile" ? "active" : ""}" data-route="committee-profile">
          <span class="nav-icon">${ICONS.profile}</span>
          <span class="nav-text">Profile</span>
        </button>
      `;
    }

    return "";
  },

  getMobileNavItems(roleKey) {
    const cur = this.currentRoute;

    if (roleKey === "resident") {
      return `
        <button type="button" class="mobile-nav-btn ${cur === "resident-home" ? "active" : ""}" data-route="resident-home" aria-label="Dashboard">
          <span class="mob-icon">${ICONS.home}</span>
          <span class="mob-label">Home</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === "resident-requests" ? "active" : ""}" data-route="resident-requests" aria-label="Requests">
          <span class="mob-icon">${ICONS.requests}</span>
          <span class="mob-label">Requests</span>
        </button>
        <button type="button" class="mobile-nav-btn mob-btn-raise ${cur === "resident-raise" ? "active" : ""}" data-route="resident-raise" aria-label="New Request">
          <div class="raise-circle">
            ${ICONS.plus}
          </div>
          <span class="mob-label">New</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === "resident-notifs" ? "active" : ""}" data-route="resident-notifs" aria-label="Notifications">
          <span class="mob-icon notif-icon-wrap">
            ${ICONS.bell}
            <span class="mobile-notif-dot notif-count-badge hidden"></span>
          </span>
          <span class="mob-label">Alerts</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === "resident-profile" ? "active" : ""}" data-route="resident-profile" aria-label="Profile">
          <span class="mob-icon">${ICONS.profile}</span>
          <span class="mob-label">Profile</span>
        </button>
      `;
    }

    if (roleKey === "technician") {
      return `
        <button type="button" class="mobile-nav-btn ${cur === "tech-home" ? "active" : ""}" data-route="tech-home" aria-label="Workspace">
          <span class="mob-icon">${ICONS.home}</span>
          <span class="mob-label">Workspace</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === "tech-assigned" ? "active" : ""}" data-route="tech-assigned" aria-label="Assigned">
          <span class="mob-icon">${ICONS.requests}</span>
          <span class="mob-label">Assigned</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === "tech-history" ? "active" : ""}" data-route="tech-history" aria-label="History">
          <span class="mob-icon">${ICONS.check}</span>
          <span class="mob-label">History</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === "tech-profile" ? "active" : ""}" data-route="tech-profile" aria-label="Profile">
          <span class="mob-icon">${ICONS.profile}</span>
          <span class="mob-label">Profile</span>
        </button>
      `;
    }

    if (roleKey === "manager") {
      return `
        <button type="button" class="mobile-nav-btn ${cur === "manager-home" ? "active" : ""}" data-route="manager-home" aria-label="Dashboard">
          <span class="mob-icon">${ICONS.home}</span>
          <span class="mob-label">Dashboard</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === "manager-requests" ? "active" : ""}" data-route="manager-requests" aria-label="Requests">
          <span class="mob-icon">${ICONS.requests}</span>
          <span class="mob-label">Requests</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === "manager-escalations" ? "active" : ""}" data-route="manager-escalations" aria-label="Escalations">
          <span class="mob-icon">${ICONS.alertTriangle}</span>
          <span class="mob-label">Escalated</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === "manager-reports" ? "active" : ""}" data-route="manager-reports" aria-label="Reports">
          <span class="mob-icon">${ICONS.reports}</span>
          <span class="mob-label">Reports</span>
        </button>
      `;
    }

    if (roleKey === "committee") {
      return `
        <button type="button" class="mobile-nav-btn ${cur === "committee-home" ? "active" : ""}" data-route="committee-home" aria-label="Overview">
          <span class="mob-icon">${ICONS.home}</span>
          <span class="mob-label">Overview</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === "committee-report" ? "active" : ""}" data-route="committee-report" aria-label="Report">
          <span class="mob-icon">${ICONS.reports}</span>
          <span class="mob-label">Audit</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === "committee-profile" ? "active" : ""}" data-route="committee-profile" aria-label="Profile">
          <span class="mob-icon">${ICONS.profile}</span>
          <span class="mob-label">Profile</span>
        </button>
      `;
    }

    return "";
  },

  attachNavClicks(container) {
    if (!container) return;
    container.querySelectorAll("[data-route]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const route = btn.getAttribute("data-route");
        if (route) this.navigateTo(route);
      });
    });
  },

  updateNotificationBadges() {
    const unreadCount = FixMyFlatState.notifications.filter((n) => !n.read).length;
    document.querySelectorAll(".notif-count-badge").forEach((b) => {
      if (unreadCount > 0) {
        b.textContent = unreadCount;
        b.classList.remove("hidden");
      } else {
        b.classList.add("hidden");
      }
    });
  },

  /**
   * Full-Stack Authentication Screen (Sign In / Create Account with Firebase Auth + Firestore)
   */
  renderLoginScreen(container) {
    const isCloud = Boolean(window.FirebaseBackend && window.FirebaseBackend.isCloudEnabled);

    const roles = [
      {
        key: "resident",
        title: "Resident",
        person: "Apartment Owner / Tenant",
        desc: "Submit maintenance requests, track repair status, and rate completed service.",
        icon: ICONS.home
      },
      {
        key: "manager",
        title: "Facility Manager",
        person: "Estate Operations",
        desc: "Review incoming requests, assign technicians, monitor SLAs, and close tickets.",
        icon: ICONS.building
      },
      {
        key: "technician",
        title: "Technician",
        person: "Maintenance Staff",
        desc: "View assigned work orders, inspect flat details, and update repair progress.",
        icon: ICONS.wrench
      },
      {
        key: "committee",
        title: "Managing Committee",
        person: "Board Oversight",
        desc: "Audit monthly SLA performance, category volume, and resolution benchmarks.",
        icon: ICONS.shield
      }
    ];

    container.innerHTML = `
      <div class="login-wrapper">
        <div class="login-shell">
          <!-- Left Welcome & Brand Panel -->
          <div class="login-hero-panel">
            <div class="login-hero-top">
              <div class="brand-emblem" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z"/>
                  <path d="M9 12h6"/>
                </svg>
              </div>
              <div>
                <span class="login-brand-name">FixMyFlat</span>
                <span class="login-brand-sub">Greenwood Palms Residential Estate</span>
              </div>
            </div>

            <div class="login-hero-copy">
              <span class="hero-kicker">Full-Stack Society Platform</span>
              <h1 class="hero-heading">Streamlined apartment maintenance from request to resolution.</h1>
              <p class="hero-lead">
                Centralized issue reporting, structured technician dispatching, and real-time SLA tracking across 3,600 apartments.
              </p>
            </div>

            <ul class="hero-highlights">
              <li>
                <span class="highlight-check">${ICONS.check}</span>
                <span>End-to-end 6-stage tracking from submission to closure</span>
              </li>
              <li>
                <span class="highlight-check">${ICONS.check}</span>
                <span>Role-based workspaces synced via Firebase Cloud Firestore</span>
              </li>
              <li>
                <span class="highlight-check">${ICONS.check}</span>
                <span>48-hour standard SLA and 4-hour emergency escalation alerts</span>
              </li>
            </ul>

            <div class="login-hero-footer">
              <span>${isCloud ? "Connected · Firebase Auth & Cloud Firestore" : "Fallback Mode · Add Firebase API Key in js/firebase-config.js"}</span>
            </div>
          </div>

          <!-- Right Authentication Card -->
          <div class="login-card">
            <div class="login-card-header">
              <h2 class="login-title" id="auth-card-title">Sign in to Workspace</h2>
              <p class="login-tagline" id="auth-card-tagline">Enter your registered email and password to access your estate dashboard.</p>
            </div>

            <div class="auth-backend-banner ${isCloud ? "cloud" : "fallback"}" data-testid="auth-backend-banner">
              <span>${
                isCloud
                  ? "Firebase Cloud Connected — Auth & Firestore live sync active."
                  : "Demo Fallback Mode — Add your Firebase credentials in js/firebase-config.js to connect Cloud Firestore."
              }</span>
            </div>

            <div class="auth-mode-tabs" role="tablist" aria-label="Authentication Mode">
              <button type="button" class="auth-tab-btn active" id="tab-signin" data-testid="tab-signin" role="tab" aria-selected="true">Sign In</button>
              <button type="button" class="auth-tab-btn" id="tab-signup" data-testid="tab-signup" role="tab" aria-selected="false">Create Account</button>
            </div>

            <div id="auth-server-error" data-testid="auth-server-error" class="auth-error-alert hidden" role="alert"></div>

            <!-- SIGN IN FORM -->
            <form id="login-auth-form" class="login-form" onsubmit="return false;" novalidate>
              <div class="form-group">
                <label for="login-email" class="form-label">Email Address <span class="text-danger" aria-hidden="true">*</span></label>
                <input
                  type="email"
                  id="login-email"
                  data-testid="login-email-input"
                  class="form-input"
                  placeholder="name@greenwoodpalms.org"
                  autocomplete="email"
                  required
                />
                <div id="login-email-error" class="form-error-msg hidden" role="alert"></div>
              </div>

              <div class="form-group">
                <label for="login-password" class="form-label">Password <span class="text-danger" aria-hidden="true">*</span></label>
                <div class="password-input-wrap">
                  <input
                    type="password"
                    id="login-password"
                    data-testid="login-password-input"
                    class="form-input"
                    placeholder="Enter your password"
                    autocomplete="current-password"
                    required
                  />
                  <button type="button" class="btn-toggle-password" data-target="login-password">Show</button>
                </div>
                <div id="login-password-error" class="form-error-msg hidden" role="alert"></div>
              </div>

              <button type="submit" class="btn btn-primary btn-block btn-lg" id="btn-login-submit" data-testid="login-submit-btn">
                Sign In to Dashboard
              </button>

              ${
                !isCloud
                  ? `
                <div class="demo-quick-fill">
                  <div class="demo-quick-fill-title">Fallback Starter Accounts (Password: <code>demo1234</code>):</div>
                  <div class="demo-quick-fill-grid">
                    <button type="button" class="btn-demo-account" data-demo-email="vrutti.patil@greenwoodpalms.org">Resident (Vrutti)</button>
                    <button type="button" class="btn-demo-account" data-demo-email="manager@greenwoodpalms.org">Manager (Vikram)</button>
                    <button type="button" class="btn-demo-account" data-demo-email="rahul.verma@greenwoodpalms.org">Technician (Rahul)</button>
                    <button type="button" class="btn-demo-account" data-demo-email="secretary@greenwoodpalms.org">Committee (Priya)</button>
                  </div>
                </div>
              `
                  : ""
              }
            </form>

            <!-- SIGN UP FORM -->
            <form id="signup-auth-form" class="login-form hidden" onsubmit="return false;" novalidate>
              <div class="form-group">
                <label for="signup-name" class="form-label">Full Name <span class="text-danger" aria-hidden="true">*</span></label>
                <input
                  type="text"
                  id="signup-name"
                  data-testid="signup-name-input"
                  class="form-input"
                  placeholder="e.g., Vrutti Patil"
                  required
                />
                <div id="signup-name-error" class="form-error-msg hidden" role="alert"></div>
              </div>

              <div class="form-group">
                <label for="signup-email" class="form-label">Email Address <span class="text-danger" aria-hidden="true">*</span></label>
                <input
                  type="email"
                  id="signup-email"
                  data-testid="signup-email-input"
                  class="form-input"
                  placeholder="name@example.com"
                  autocomplete="email"
                  required
                />
                <div id="signup-email-error" class="form-error-msg hidden" role="alert"></div>
              </div>

              <div class="form-group">
                <label for="signup-password" class="form-label">Password (min 6 characters) <span class="text-danger" aria-hidden="true">*</span></label>
                <div class="password-input-wrap">
                  <input
                    type="password"
                    id="signup-password"
                    data-testid="signup-password-input"
                    class="form-input"
                    placeholder="Create a password"
                    autocomplete="new-password"
                    required
                  />
                  <button type="button" class="btn-toggle-password" data-target="signup-password">Show</button>
                </div>
                <div id="signup-password-error" class="form-error-msg hidden" role="alert"></div>
              </div>

              <div class="form-group">
                <label class="form-label" id="signup-role-label">Account Role <span class="text-danger" aria-hidden="true">*</span></label>
                <div class="login-role-selector" role="radiogroup" aria-labelledby="signup-role-label">
                  ${(isCloud ? [roles[0]] : roles)
                    .map(
                      (r, idx) => `
                    <label
                      class="role-pill-option ${idx === 0 ? "selected" : ""}"
                      id="role-option-${r.key}"
                      data-role="${r.key}"
                      data-testid="role-card-${r.key}"
                    >
                      <input
                        type="radio"
                        name="signup_role"
                        id="radio-role-${r.key}"
                        data-testid="role-radio-${r.key}"
                        value="${r.key}"
                        ${idx === 0 ? "checked" : ""}
                      />
                      <span class="role-card-icon" aria-hidden="true">${r.icon}</span>
                      <div class="role-pill-content">
                        <div class="role-pill-top">
                          <strong>${escapeHtml(r.title)}</strong>
                          <span class="role-person-tag">${escapeHtml(r.person)}</span>
                        </div>
                        <span class="role-desc-text">${escapeHtml(r.desc)}</span>
                      </div>
                      <span class="role-select-indicator" aria-hidden="true">${ICONS.check}</span>
                    </label>
                  `
                    )
                    .join("")}
                </div>
                ${
                  isCloud
                    ? `<p class="text-xs text-muted mt-2" id="signup-role-policy" data-testid="signup-role-policy">Public sign-up creates Resident accounts only. Facility Manager, Technician, and Committee roles are provisioned by an Estate Administrator via Firebase Custom Claims.</p>`
                    : ""
                }
              </div>

              <div id="signup-resident-fields" class="signup-extra-row form-group">
                <div>
                  <label for="signup-flat" class="form-label">Apartment / Flat</label>
                  <input type="text" id="signup-flat" class="form-input" value="A-1204" placeholder="e.g., A-1204" />
                </div>
                <div>
                  <label for="signup-tower" class="form-label">Tower / Block</label>
                  <input type="text" id="signup-tower" class="form-input" value="Tower A" placeholder="e.g., Tower A" />
                </div>
              </div>

              <div id="signup-tech-fields" class="form-group hidden">
                <label for="signup-specialty" class="form-label">Maintenance Specialty</label>
                <select id="signup-specialty" class="form-input">
                  <option value="Plumbing">Plumbing</option>
                  <option value="Electrical">Electrical</option>
                  <option value="Lifts">Lifts</option>
                  <option value="Housekeeping">Housekeeping</option>
                  <option value="Carpentry">Carpentry</option>
                </select>
              </div>

              <button type="submit" class="btn btn-primary btn-block btn-lg" id="btn-signup-submit" data-testid="signup-submit-btn">
                Create Account &amp; Enter
              </button>
            </form>
          </div>
        </div>
      </div>
    `;

    const tabSignIn = container.querySelector("#tab-signin");
    const tabSignUp = container.querySelector("#tab-signup");
    const signInForm = container.querySelector("#login-auth-form");
    const signUpForm = container.querySelector("#signup-auth-form");
    const cardTitle = container.querySelector("#auth-card-title");
    const cardTagline = container.querySelector("#auth-card-tagline");
    const serverError = container.querySelector("#auth-server-error");

    const showServerError = (msg) => {
      if (!serverError) return;
      if (msg) {
        serverError.textContent = msg;
        serverError.classList.remove("hidden");
      } else {
        serverError.textContent = "";
        serverError.classList.add("hidden");
      }
    };

    const switchAuthMode = (mode) => {
      showServerError("");
      const isSignIn = mode === "signin";
      tabSignIn.classList.toggle("active", isSignIn);
      tabSignUp.classList.toggle("active", !isSignIn);
      tabSignIn.setAttribute("aria-selected", String(isSignIn));
      tabSignUp.setAttribute("aria-selected", String(!isSignIn));
      signInForm.classList.toggle("hidden", !isSignIn);
      signUpForm.classList.toggle("hidden", isSignIn);
      cardTitle.textContent = isSignIn ? "Sign in to Workspace" : "Create FixMyFlat Account";
      cardTagline.textContent = isSignIn
        ? "Enter your registered email and password to access your estate dashboard."
        : "Register with your role to save requests and updates in Cloud Firestore.";
    };

    tabSignIn.addEventListener("click", () => switchAuthMode("signin"));
    tabSignUp.addEventListener("click", () => switchAuthMode("signup"));

    container.querySelectorAll(".btn-toggle-password").forEach((btn) => {
      btn.addEventListener("click", () => {
        const input = container.querySelector(`#${btn.getAttribute("data-target")}`);
        if (!input) return;
        const showing = input.type === "text";
        input.type = showing ? "password" : "text";
        btn.textContent = showing ? "Show" : "Hide";
      });
    });

    container.querySelectorAll(".btn-demo-account").forEach((btn) => {
      btn.addEventListener("click", () => {
        const emailEl = container.querySelector("#login-email");
        const passEl = container.querySelector("#login-password");
        if (emailEl) emailEl.value = btn.getAttribute("data-demo-email") || "";
        if (passEl) passEl.value = "demo1234";
        showServerError("");
      });
    });

    const roleOptions = container.querySelectorAll("#signup-auth-form .role-pill-option");
    const residentFields = container.querySelector("#signup-resident-fields");
    const techFields = container.querySelector("#signup-tech-fields");

    const syncRoleSelection = (roleKey) => {
      roleOptions.forEach((opt) => {
        const match = opt.getAttribute("data-role") === roleKey;
        opt.classList.toggle("selected", match);
        const radio = opt.querySelector("input[name='signup_role']");
        if (radio) radio.checked = match;
      });
      if (residentFields) residentFields.classList.toggle("hidden", roleKey !== "resident");
      if (techFields) techFields.classList.toggle("hidden", roleKey !== "technician");
    };

    roleOptions.forEach((opt) => {
      opt.addEventListener("click", () => syncRoleSelection(opt.getAttribute("data-role")));
    });

    const setFieldError = (inputEl, errorEl, message) => {
      if (inputEl) {
        inputEl.classList.toggle("is-invalid", Boolean(message));
        if (message) inputEl.setAttribute("aria-invalid", "true");
        else inputEl.removeAttribute("aria-invalid");
      }
      if (errorEl) {
        errorEl.textContent = message || "";
        errorEl.classList.toggle("hidden", !message);
      }
    };

    signInForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      showServerError("");

      const emailEl = container.querySelector("#login-email");
      const passEl = container.querySelector("#login-password");
      const emailErr = container.querySelector("#login-email-error");
      const passErr = container.querySelector("#login-password-error");
      const submitBtn = container.querySelector("#btn-login-submit");

      const email = emailEl ? emailEl.value.trim() : "";
      const password = passEl ? passEl.value : "";

      let valid = true;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError(emailEl, emailErr, "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError(emailEl, emailErr, "");
      }

      if (!password) {
        setFieldError(passEl, passErr, "Please enter your password.");
        valid = false;
      } else {
        setFieldError(passEl, passErr, "");
      }

      if (!valid) return;

      submitBtn.disabled = true;
      submitBtn.textContent = "Signing in...";
      try {
        const user = await FixMyFlatState.signInWithEmail(email, password);
        showToast(`Signed in as ${user.name} (${user.role})`, "success");
      } catch (err) {
        showServerError(err.message || "Unable to sign in.");
        submitBtn.disabled = false;
        submitBtn.textContent = "Sign In to Dashboard";
      }
    });

    signUpForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      showServerError("");

      const nameEl = container.querySelector("#signup-name");
      const emailEl = container.querySelector("#signup-email");
      const passEl = container.querySelector("#signup-password");
      const nameErr = container.querySelector("#signup-name-error");
      const emailErr = container.querySelector("#signup-email-error");
      const passErr = container.querySelector("#signup-password-error");
      const submitBtn = container.querySelector("#btn-signup-submit");

      const name = nameEl ? nameEl.value.trim() : "";
      const email = emailEl ? emailEl.value.trim() : "";
      const password = passEl ? passEl.value : "";
      const selectedRole = container.querySelector("input[name='signup_role']:checked");
      const roleKey = selectedRole ? selectedRole.value : "resident";
      const flat = (container.querySelector("#signup-flat")?.value || "A-1204").trim();
      const tower = (container.querySelector("#signup-tower")?.value || "Tower A").trim();
      const specialty = (container.querySelector("#signup-specialty")?.value || "Plumbing").trim();

      let valid = true;
      if (name.length < 2) {
        setFieldError(nameEl, nameErr, "Please enter your full name.");
        valid = false;
      } else {
        setFieldError(nameEl, nameErr, "");
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError(emailEl, emailErr, "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError(emailEl, emailErr, "");
      }

      if (password.length < 6) {
        setFieldError(passEl, passErr, "Password must be at least 6 characters.");
        valid = false;
      } else {
        setFieldError(passEl, passErr, "");
      }

      if (!valid) return;

      submitBtn.disabled = true;
      submitBtn.textContent = "Creating account...";
      try {
        const user = await FixMyFlatState.signUpWithEmail({
          name,
          email,
          password,
          roleKey,
          flat,
          tower,
          specialty
        });
        showToast(`Welcome ${user.name}! Account created as ${user.role}.`, "success");
      } catch (err) {
        showServerError(err.message || "Unable to create account.");
        submitBtn.disabled = false;
        submitBtn.textContent = "Create Account & Enter";
      }
    });
  }
};
