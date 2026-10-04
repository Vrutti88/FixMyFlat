/**
 * FixMyFlat - Main Application Controller
 * Initializes layout bindings, fast role switching, notifications drawer, and demo reset
 */

const App = {
  init() {
    // Bind Top Bar & Header Controls
    this.bindHeaderActions();

    // Initialize Navigation Router
    AppNavigation.init();

    // Check emergency alerts for subtle sound or toast on init
    this.checkForEmergencyAlerts();
  },

  bindHeaderActions() {
    // Quick Role Switcher Button in Header & Sidebar
    const roleSwitcherButtons = document.querySelectorAll(".btn-switch-role");
    roleSwitcherButtons.forEach(btn => {
      btn.addEventListener("click", () => this.openRoleSwitcherModal());
    });

    // Top Bar Notification Bell Click
    const notifButtons = document.querySelectorAll(".btn-open-notifications");
    notifButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const user = FixMyFlatState.currentUser;
        if (user.roleKey === "resident") {
          AppNavigation.navigateTo("resident-notifs");
        } else {
          // Open notifications modal for other roles
          this.openNotificationsModal();
        }
      });
    });

    // Logout Buttons
    const logoutButtons = document.querySelectorAll(".btn-logout");
    logoutButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        openModal({
          title: "Sign Out",
          contentHtml: `
            <p>Switch back to the role selection screen?</p>
          `,
          buttons: [
            { label: "Cancel", className: "btn-secondary" },
            {
              label: "Sign Out",
              className: "btn-primary",
              onClick: () => {
                AppNavigation.navigateTo("login");
                showToast("Signed out of demo session", "info");
                return true;
              }
            }
          ]
        });
      });
    });

    // Global reset button in profile or footer
    const resetButtons = document.querySelectorAll(".btn-reset-demo-all");
    resetButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        openModal({
          title: "Reset Township Prototype Data",
          contentHtml: `
            <p>This will restore all 1,300 monthly mock records, active requests, and initial technician statuses to the default township state.</p>
          `,
          buttons: [
            { label: "Cancel", className: "btn-secondary" },
            {
              label: "Reset Data",
              className: "btn-primary text-danger",
              onClick: () => {
                FixMyFlatState.resetDemoData();
                showToast("Data restored to factory demo state", "info");
                return true;
              }
            }
          ]
        });
      });
    });
  },

  openRoleSwitcherModal() {
    const cur = FixMyFlatState.currentUser ? FixMyFlatState.currentUser.roleKey : "resident";

    const contentHtml = `
      <div class="role-switcher-modal">
        <p class="text-sm text-secondary mb-3">Instantly switch role to test FixMyFlat from any perspective:</p>

        <div class="role-quick-grid">
          <button type="button" class="role-quick-card ${cur === 'resident' ? 'active' : ''}" data-switch-role="resident">
            <div class="role-icon-box">🏡</div>
            <div class="role-text-box">
              <strong class="r-title">Resident</strong>
              <span class="r-sub">Vrutti Patil · Flat A-1204</span>
            </div>
            ${cur === 'resident' ? '<span class="active-badge">Active</span>' : ''}
          </button>

          <button type="button" class="role-quick-card ${cur === 'technician' ? 'active' : ''}" data-switch-role="technician">
            <div class="role-icon-box">🔧</div>
            <div class="role-text-box">
              <strong class="r-title">Technician</strong>
              <span class="r-sub">Rahul Verma · Plumbing Specialist</span>
            </div>
            ${cur === 'technician' ? '<span class="active-badge">Active</span>' : ''}
          </button>

          <button type="button" class="role-quick-card ${cur === 'manager' ? 'active' : ''}" data-switch-role="manager">
            <div class="role-icon-box">🏢</div>
            <div class="role-text-box">
              <strong class="r-title">Facility Manager</strong>
              <span class="r-sub">Vikram Singh · Dispatch & Ops</span>
            </div>
            ${cur === 'manager' ? '<span class="active-badge">Active</span>' : ''}
          </button>

          <button type="button" class="role-quick-card ${cur === 'committee' ? 'active' : ''}" data-switch-role="committee">
            <div class="role-icon-box">📜</div>
            <div class="role-text-box">
              <strong class="r-title">Managing Committee</strong>
              <span class="r-sub">Priya Sharma · Board Oversight</span>
            </div>
            ${cur === 'committee' ? '<span class="active-badge">Active</span>' : ''}
          </button>
        </div>
      </div>
    `;

    openModal({
      title: "Switch User Role",
      contentHtml,
      buttons: [
        { label: "Close", className: "btn-secondary" }
      ]
    });

    const cards = document.querySelectorAll("[data-switch-role]");
    cards.forEach(card => {
      card.addEventListener("click", () => {
        const role = card.getAttribute("data-switch-role");
        FixMyFlatState.setCurrentUser(role);
        closeModal();
        showToast(`Switched view to ${FixMyFlatState.currentUser.name} (${FixMyFlatState.currentUser.role})`, "info");
      });
    });
  },

  openNotificationsModal() {
    const notifs = FixMyFlatState.notifications;
    const contentHtml = `
      <div class="notifs-list-modal">
        ${notifs.length > 0 ? notifs.map(n => `
          <div class="notification-item ${n.read ? 'read' : 'unread'}">
            <div class="notif-dot-wrap"><span class="notif-dot ${n.type}"></span></div>
            <div class="notif-content">
              <div class="notif-header">
                <strong class="notif-title">${n.title}</strong>
                <span class="notif-time">${n.time}</span>
              </div>
              <p class="notif-body">${n.message}</p>
            </div>
          </div>
        `).join("") : `<p class="text-secondary p-4 text-center">No notifications at this time.</p>`}
      </div>
    `;

    openModal({
      title: "Township Notifications",
      contentHtml,
      buttons: [
        {
          label: "Mark All Read",
          className: "btn-secondary",
          onClick: () => {
            FixMyFlatState.markAllNotificationsRead();
            showToast("Notifications marked as read", "info");
            return true;
          }
        },
        { label: "Close", className: "btn-primary" }
      ]
    });
  },

  checkForEmergencyAlerts() {
    const requests = FixMyFlatState.getRequests();
    const activeEmergency = requests.find(r => r.priority === "Emergency" && r.status !== "Closed");
    if (activeEmergency) {
      console.log(`Active township emergency tracked: #${activeEmergency.id}`);
    }
  }
};

// Start application when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
