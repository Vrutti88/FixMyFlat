/**
 * FixMyFlat - Navigation & Routing System
 * Manages screen changes, desktop sidebar, mobile bottom navigation, and role switcher
 */

const AppNavigation = {
  currentRoute: "login",
  currentParams: {},

  init() {
    // Listen for state changes (e.g., user changed or demo reset)
    FixMyFlatState.subscribe((event, data) => {
      if (event === "USER_CHANGED" || event === "RESET_DEMO_DATA") {
        this.updateNavigationUI();
        this.routeToDefaultRoleScreen();
      }
      if (event === "NOTIFICATION_ADDED" || event === "NOTIFICATIONS_READ") {
        this.updateNotificationBadges();
      }
    });

    // Handle hash or default load
    const user = FixMyFlatState.currentUser;
    if (user) {
      this.routeToDefaultRoleScreen();
    } else {
      this.navigateTo("login");
    }
  },

  routeToDefaultRoleScreen() {
    const roleKey = FixMyFlatState.currentUser ? FixMyFlatState.currentUser.roleKey : "resident";
    switch (roleKey) {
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
        this.navigateTo("resident-home");
    }
  },

  navigateTo(route, params = {}) {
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

    // Otherwise show main application shell
    if (loginScreen) loginScreen.classList.add("hidden");
    if (mainApp) mainApp.classList.remove("hidden");

    this.updateNavigationUI();
    this.renderCurrentView(appContent);

    // Scroll to top of view smoothly
    window.scrollTo({ top: 0, behavior: 'instant' });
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

    // Update Desktop Nav Links
    const desktopNavLinks = document.getElementById("desktop-nav-links");
    if (desktopNavLinks) {
      desktopNavLinks.innerHTML = this.getDesktopNavItems(roleKey);
      this.attachNavClicks(desktopNavLinks);
    }

    // Update Mobile Bottom Nav
    const mobileBottomNav = document.getElementById("mobile-bottom-nav");
    if (mobileBottomNav) {
      mobileBottomNav.innerHTML = this.getMobileNavItems(roleKey);
      this.attachNavClicks(mobileBottomNav);
    }

    // Update User Profile Pills and Badges
    const userDisplayElements = document.querySelectorAll(".current-user-name");
    userDisplayElements.forEach(el => el.textContent = user ? user.name : "Guest");

    const userRoleElements = document.querySelectorAll(".current-user-role");
    userRoleElements.forEach(el => el.textContent = user ? user.role : "");

    const userFlatElements = document.querySelectorAll(".current-user-flat");
    userFlatElements.forEach(el => el.textContent = user && user.flat ? `Flat ${user.flat}` : "");

    this.updateNotificationBadges();
  },

  getDesktopNavItems(roleKey) {
    const cur = this.currentRoute;

    if (roleKey === "resident") {
      return `
        <button type="button" class="nav-link ${cur === 'resident-home' ? 'active' : ''}" data-route="resident-home">
          <span class="nav-icon">${ICONS.home}</span>
          <span class="nav-text">Home</span>
        </button>
        <button type="button" class="nav-link ${cur === 'resident-requests' ? 'active' : ''}" data-route="resident-requests">
          <span class="nav-icon">${ICONS.requests}</span>
          <span class="nav-text">My Requests</span>
        </button>
        <button type="button" class="nav-link nav-link-highlight ${cur === 'resident-raise' ? 'active' : ''}" data-route="resident-raise">
          <span class="nav-icon">${ICONS.plus}</span>
          <span class="nav-text">Report Issue</span>
        </button>
        <button type="button" class="nav-link ${cur === 'resident-notifs' ? 'active' : ''}" data-route="resident-notifs">
          <span class="nav-icon">${ICONS.bell}</span>
          <span class="nav-text">Notifications</span>
          <span class="nav-badge notif-count-badge hidden">0</span>
        </button>
        <button type="button" class="nav-link ${cur === 'resident-profile' ? 'active' : ''}" data-route="resident-profile">
          <span class="nav-icon">${ICONS.profile}</span>
          <span class="nav-text">Profile</span>
        </button>
      `;
    }

    if (roleKey === "technician") {
      return `
        <button type="button" class="nav-link ${cur === 'tech-home' ? 'active' : ''}" data-route="tech-home">
          <span class="nav-icon">${ICONS.home}</span>
          <span class="nav-text">Today's Work</span>
        </button>
        <button type="button" class="nav-link ${cur === 'tech-assigned' ? 'active' : ''}" data-route="tech-assigned">
          <span class="nav-icon">${ICONS.requests}</span>
          <span class="nav-text">Assigned Jobs</span>
        </button>
        <button type="button" class="nav-link ${cur === 'tech-history' ? 'active' : ''}" data-route="tech-history">
          <span class="nav-icon">${ICONS.check}</span>
          <span class="nav-text">Work History</span>
        </button>
        <button type="button" class="nav-link ${cur === 'tech-profile' ? 'active' : ''}" data-route="tech-profile">
          <span class="nav-icon">${ICONS.profile}</span>
          <span class="nav-text">Profile</span>
        </button>
      `;
    }

    if (roleKey === "manager") {
      return `
        <button type="button" class="nav-link ${cur === 'manager-home' ? 'active' : ''}" data-route="manager-home">
          <span class="nav-icon">${ICONS.home}</span>
          <span class="nav-text">Dashboard</span>
        </button>
        <button type="button" class="nav-link ${cur === 'manager-requests' ? 'active' : ''}" data-route="manager-requests">
          <span class="nav-icon">${ICONS.requests}</span>
          <span class="nav-text">All Requests</span>
        </button>
        <button type="button" class="nav-link ${cur === 'manager-escalations' ? 'active' : ''}" data-route="manager-escalations">
          <span class="nav-icon">${ICONS.alertTriangle}</span>
          <span class="nav-text">Escalations</span>
        </button>
        <button type="button" class="nav-link ${cur === 'manager-reports' ? 'active' : ''}" data-route="manager-reports">
          <span class="nav-icon">${ICONS.reports}</span>
          <span class="nav-text">Reports</span>
        </button>
        <button type="button" class="nav-link ${cur === 'manager-profile' ? 'active' : ''}" data-route="manager-profile">
          <span class="nav-icon">${ICONS.profile}</span>
          <span class="nav-text">Profile</span>
        </button>
      `;
    }

    if (roleKey === "committee") {
      return `
        <button type="button" class="nav-link ${cur === 'committee-home' ? 'active' : ''}" data-route="committee-home">
          <span class="nav-icon">${ICONS.home}</span>
          <span class="nav-text">Overview</span>
        </button>
        <button type="button" class="nav-link ${cur === 'committee-report' ? 'active' : ''}" data-route="committee-report">
          <span class="nav-icon">${ICONS.reports}</span>
          <span class="nav-text">Monthly Report</span>
        </button>
        <button type="button" class="nav-link ${cur === 'committee-profile' ? 'active' : ''}" data-route="committee-profile">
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
        <button type="button" class="mobile-nav-btn ${cur === 'resident-home' ? 'active' : ''}" data-route="resident-home" aria-label="Home">
          <span class="mob-icon">${ICONS.home}</span>
          <span class="mob-label">Home</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === 'resident-requests' ? 'active' : ''}" data-route="resident-requests" aria-label="Requests">
          <span class="mob-icon">${ICONS.requests}</span>
          <span class="mob-label">Requests</span>
        </button>
        <button type="button" class="mobile-nav-btn mob-btn-raise ${cur === 'resident-raise' ? 'active' : ''}" data-route="resident-raise" aria-label="Report an issue">
          <div class="raise-circle">
            ${ICONS.plus}
          </div>
          <span class="mob-label">Report</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === 'resident-notifs' ? 'active' : ''}" data-route="resident-notifs" aria-label="Notifications">
          <span class="mob-icon notif-icon-wrap">
            ${ICONS.bell}
            <span class="mobile-notif-dot notif-count-badge hidden"></span>
          </span>
          <span class="mob-label">Alerts</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === 'resident-profile' ? 'active' : ''}" data-route="resident-profile" aria-label="Profile">
          <span class="mob-icon">${ICONS.profile}</span>
          <span class="mob-label">Profile</span>
        </button>
      `;
    }

    if (roleKey === "technician") {
      return `
        <button type="button" class="mobile-nav-btn ${cur === 'tech-home' ? 'active' : ''}" data-route="tech-home" aria-label="Today">
          <span class="mob-icon">${ICONS.home}</span>
          <span class="mob-label">Today</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === 'tech-assigned' ? 'active' : ''}" data-route="tech-assigned" aria-label="Assigned">
          <span class="mob-icon">${ICONS.requests}</span>
          <span class="mob-label">Assigned</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === 'tech-history' ? 'active' : ''}" data-route="tech-history" aria-label="History">
          <span class="mob-icon">${ICONS.check}</span>
          <span class="mob-label">History</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === 'tech-profile' ? 'active' : ''}" data-route="tech-profile" aria-label="Profile">
          <span class="mob-icon">${ICONS.profile}</span>
          <span class="mob-label">Profile</span>
        </button>
      `;
    }

    if (roleKey === "manager") {
      return `
        <button type="button" class="mobile-nav-btn ${cur === 'manager-home' ? 'active' : ''}" data-route="manager-home" aria-label="Dashboard">
          <span class="mob-icon">${ICONS.home}</span>
          <span class="mob-label">Dashboard</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === 'manager-requests' ? 'active' : ''}" data-route="manager-requests" aria-label="Requests">
          <span class="mob-icon">${ICONS.requests}</span>
          <span class="mob-label">Requests</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === 'manager-escalations' ? 'active' : ''}" data-route="manager-escalations" aria-label="Escalations">
          <span class="mob-icon">${ICONS.alertTriangle}</span>
          <span class="mob-label">Escalated</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === 'manager-reports' ? 'active' : ''}" data-route="manager-reports" aria-label="Reports">
          <span class="mob-icon">${ICONS.reports}</span>
          <span class="mob-label">Reports</span>
        </button>
      `;
    }

    if (roleKey === "committee") {
      return `
        <button type="button" class="mobile-nav-btn ${cur === 'committee-home' ? 'active' : ''}" data-route="committee-home" aria-label="Overview">
          <span class="mob-icon">${ICONS.home}</span>
          <span class="mob-label">Overview</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === 'committee-report' ? 'active' : ''}" data-route="committee-report" aria-label="Report">
          <span class="mob-icon">${ICONS.reports}</span>
          <span class="mob-label">Audit</span>
        </button>
        <button type="button" class="mobile-nav-btn ${cur === 'committee-profile' ? 'active' : ''}" data-route="committee-profile" aria-label="Profile">
          <span class="mob-icon">${ICONS.profile}</span>
          <span class="mob-label">Profile</span>
        </button>
      `;
    }

    return "";
  },

  attachNavClicks(container) {
    if (!container) return;
    const buttons = container.querySelectorAll("[data-route]");
    buttons.forEach(btn => {
      btn.addEventListener("click", () => {
        const route = btn.getAttribute("data-route");
        if (route) this.navigateTo(route);
      });
    });
  },

  updateNotificationBadges() {
    const unreadCount = FixMyFlatState.notifications.filter(n => !n.read).length;
    const badges = document.querySelectorAll(".notif-count-badge");
    badges.forEach(b => {
      if (unreadCount > 0) {
        b.textContent = unreadCount;
        b.classList.remove("hidden");
      } else {
        b.classList.add("hidden");
      }
    });
  },

  /**
   * Minimal, Beautiful Login & Role Switching Screen
   */
  renderLoginScreen(container) {
    container.innerHTML = `
      <div class="login-wrapper animate-fade-in">
        <div class="login-card">
          <!-- Logo & Brand Header -->
          <div class="login-brand">
            <div class="brand-logo-mark">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#26332B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z"/>
                <path d="M9 12h6"/>
              </svg>
            </div>
            <h1 class="login-title">FixMyFlat</h1>
            <p class="login-tagline">Maintenance made simple.</p>
          </div>

          <form id="login-demo-form" class="login-form mt-6" onsubmit="return false;">
            <!-- Mobile/Email input demo -->
            <div class="form-group">
              <label for="login-contact" class="form-label">Email / Mobile Number</label>
              <input type="text" id="login-contact" class="form-input" value="vrutti.patil@greenwoodpalms.org" placeholder="Enter mobile or email" />
            </div>

            <!-- Role Selector -->
            <div class="form-group">
              <label class="form-label">Select Demo Role</label>
              <div class="login-role-selector">
                <label class="role-pill-option selected" data-role="resident">
                  <input type="radio" name="demo_role" value="resident" checked />
                  <div class="role-pill-content">
                    <strong>Resident</strong>
                    <span>Vrutti · Flat A-1204</span>
                  </div>
                </label>

                <label class="role-pill-option" data-role="technician">
                  <input type="radio" name="demo_role" value="technician" />
                  <div class="role-pill-content">
                    <strong>Technician</strong>
                    <span>Rahul · Plumbing Specialist</span>
                  </div>
                </label>

                <label class="role-pill-option" data-role="manager">
                  <input type="radio" name="demo_role" value="manager" />
                  <div class="role-pill-content">
                    <strong>Facility Manager</strong>
                    <span>Vikram Singh · Ops Head</span>
                  </div>
                </label>

                <label class="role-pill-option" data-role="committee">
                  <input type="radio" name="demo_role" value="committee" />
                  <div class="role-pill-content">
                    <strong>Managing Committee</strong>
                    <span>Priya Sharma · General Secretary</span>
                  </div>
                </label>
              </div>
            </div>

            <button type="button" class="btn btn-primary btn-block btn-lg mt-4" id="btn-login-submit">
              Continue to Dashboard
            </button>

            <div class="login-footer-notice">
              <span>Demo mode — frontend-only prototype</span>
              <p class="text-xs text-muted mt-1">Greenwood Palms Estate · 3,600 Apartments</p>
            </div>
          </form>
        </div>
      </div>
    `;

    // Radio change styling
    const roleOptions = container.querySelectorAll(".role-pill-option");
    roleOptions.forEach(opt => {
      opt.addEventListener("click", () => {
        roleOptions.forEach(o => o.classList.remove("selected"));
        opt.classList.add("selected");
      });
    });

    const submitBtn = container.querySelector("#btn-login-submit");
    if (submitBtn) {
      submitBtn.addEventListener("click", () => {
        const selectedRadio = container.querySelector("input[name='demo_role']:checked");
        const roleKey = selectedRadio ? selectedRadio.value : "resident";
        FixMyFlatState.setCurrentUser(roleKey);
        showToast(`Logged in as ${FixMyFlatState.currentUser.name} (${FixMyFlatState.currentUser.role})`, "success");
        this.routeToDefaultRoleScreen();
      });
    }
  }
};
