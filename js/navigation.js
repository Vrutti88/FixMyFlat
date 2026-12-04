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
    FixMyFlatState.subscribe((event) => {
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
   * Professional Welcome, Demo Login & Role Selection Screen
   */
  renderLoginScreen(container) {
    const roles = [
      {
        key: "resident",
        title: "Resident",
        person: "Vrutti Patil · Flat A-1204",
        desc: "Submit maintenance requests, track repair status, and rate completed service.",
        icon: ICONS.home
      },
      {
        key: "manager",
        title: "Facility Manager",
        person: "Vikram Singh · Estate Operations",
        desc: "Review incoming requests, assign technicians, monitor SLAs, and close tickets.",
        icon: ICONS.building
      },
      {
        key: "technician",
        title: "Technician",
        person: "Rahul Verma · Plumbing Specialist",
        desc: "View assigned work orders, inspect flat details, and update repair progress.",
        icon: ICONS.wrench
      },
      {
        key: "committee",
        title: "Managing Committee",
        person: "Priya Sharma · Board Oversight",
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
              <span class="hero-kicker">Society Maintenance Platform</span>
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
                <span>Dedicated workspaces for Residents, Managers, and Technicians</span>
              </li>
              <li>
                <span class="highlight-check">${ICONS.check}</span>
                <span>48-hour standard SLA and 4-hour emergency escalation alerts</span>
              </li>
            </ul>

            <div class="login-hero-footer">
              <span>Demo Environment · Client-Side LocalStorage Persistence</span>
            </div>
          </div>

          <!-- Right Login & Role Selection Card -->
          <div class="login-card">
            <div class="login-card-header">
              <h2 class="login-title">Sign in to Workspace</h2>
              <p class="login-tagline">Select a demo role and verify your contact identifier to enter.</p>
            </div>

            <form id="login-demo-form" class="login-form" onsubmit="return false;" novalidate>
              <div class="form-group">
                <label for="login-contact" class="form-label">Demo Email or Mobile Number <span class="text-danger" aria-hidden="true">*</span></label>
                <input
                  type="text"
                  id="login-contact"
                  data-testid="login-contact-input"
                  class="form-input"
                  value="${ROLE_DEMO_CONTACTS.resident}"
                  placeholder="e.g., vrutti.patil@greenwoodpalms.org or +91 98201 14204"
                  aria-describedby="login-contact-error"
                  required
                />
                <div id="login-contact-error" data-testid="login-contact-error" class="form-error-msg hidden" role="alert"></div>
              </div>

              <div class="form-group">
                <label class="form-label" id="role-group-label">Select Demo Role <span class="text-danger" aria-hidden="true">*</span></label>
                <div class="login-role-selector" role="radiogroup" aria-labelledby="role-group-label">
                  ${roles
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
                        name="demo_role"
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
                <div id="login-role-error" data-testid="login-role-error" class="form-error-msg hidden" role="alert"></div>
              </div>

              <button type="submit" class="btn btn-primary btn-block btn-lg" id="btn-login-submit" data-testid="login-submit-btn">
                Continue to Dashboard
              </button>

              <p class="login-footer-notice">
                Demo mode — select any role to explore the application without external credentials.
              </p>
            </form>
          </div>
        </div>
      </div>
    `;

    const contactInput = container.querySelector("#login-contact");
    const contactError = container.querySelector("#login-contact-error");
    const roleError = container.querySelector("#login-role-error");
    const roleOptions = container.querySelectorAll(".role-pill-option");
    const formEl = container.querySelector("#login-demo-form");

    const clearErrors = () => {
      if (contactInput) {
        contactInput.classList.remove("is-invalid");
        contactInput.removeAttribute("aria-invalid");
      }
      if (contactError) contactError.classList.add("hidden");
      if (roleError) roleError.classList.add("hidden");
    };

    const syncSelectedRoleUI = (selectedKey) => {
      roleOptions.forEach((opt) => {
        const key = opt.getAttribute("data-role");
        const isMatch = key === selectedKey;
        opt.classList.toggle("selected", isMatch);
        const rad = opt.querySelector("input[name='demo_role']");
        if (rad) rad.checked = isMatch;
      });
      if (roleError) roleError.classList.add("hidden");

      // Update demo email if field is empty or still holds a default demo email
      if (contactInput) {
        const currentVal = contactInput.value.trim();
        const defaultValues = Object.values(ROLE_DEMO_CONTACTS);
        if (!currentVal || defaultValues.includes(currentVal)) {
          if (ROLE_DEMO_CONTACTS[selectedKey]) {
            contactInput.value = ROLE_DEMO_CONTACTS[selectedKey];
            contactInput.classList.remove("is-invalid");
            contactInput.removeAttribute("aria-invalid");
            if (contactError) contactError.classList.add("hidden");
          }
        }
      }
    };

    roleOptions.forEach((opt) => {
      const radio = opt.querySelector("input[name='demo_role']");
      opt.addEventListener("click", () => {
        const key = opt.getAttribute("data-role");
        syncSelectedRoleUI(key);
      });
      if (radio) {
        radio.addEventListener("change", () => {
          if (radio.checked) {
            syncSelectedRoleUI(radio.value);
          }
        });
      }
    });

    if (contactInput) {
      contactInput.addEventListener("input", () => {
        contactInput.classList.remove("is-invalid");
        contactInput.removeAttribute("aria-invalid");
        if (contactError) contactError.classList.add("hidden");
      });
    }

    const handleLoginSubmit = () => {
      clearErrors();
      let isValid = true;

      const contactVal = contactInput ? contactInput.value.trim() : "";
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactVal);
      const digitsOnly = contactVal.replace(/\D/g, "");
      const isPhone = digitsOnly.length >= 7 && /^[+\d\s()-]+$/.test(contactVal);

      if (!contactVal || (!isEmail && !isPhone)) {
        if (contactInput) {
          contactInput.classList.add("is-invalid");
          contactInput.setAttribute("aria-invalid", "true");
          contactInput.focus();
        }
        if (contactError) {
          contactError.textContent = "Please enter a valid email address or mobile number (at least 7 digits).";
          contactError.classList.remove("hidden");
        }
        isValid = false;
      }

      const selectedRadio = container.querySelector("input[name='demo_role']:checked");
      const roleKey = selectedRadio ? selectedRadio.value : "";

      if (!FixMyFlatState.isSupportedRole(roleKey)) {
        if (roleError) {
          roleError.textContent = "Invalid or unsupported role selected. Please choose Resident, Manager, Technician, or Committee.";
          roleError.classList.remove("hidden");
        }
        isValid = false;
      }

      if (!isValid) return;

      const loggedIn = FixMyFlatState.setCurrentUser(roleKey, contactVal);
      if (loggedIn) {
        showToast(`Signed in as ${FixMyFlatState.currentUser.name} (${FixMyFlatState.currentUser.role})`, "success");
      } else if (roleError) {
        roleError.textContent = "Unable to access selected role. Please choose a valid role.";
        roleError.classList.remove("hidden");
      }
    };

    if (formEl) {
      formEl.addEventListener("submit", (e) => {
        e.preventDefault();
        handleLoginSubmit();
      });
    }
  }
};
