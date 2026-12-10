/**
 * FixMyFlat - Main Application Controller
 * Initializes layout bindings, fast role switching, notifications modal, and demo reset
 */

const App = {
  init() {
    this.bindHeaderActions();
    AppNavigation.init();
    this.checkForEmergencyAlerts();
  },

  bindHeaderActions() {
    const roleSwitcherButtons = document.querySelectorAll(".btn-switch-role");
    roleSwitcherButtons.forEach((btn) => {
      btn.addEventListener("click", () => this.openRoleSwitcherModal());
    });

    const notifButtons = document.querySelectorAll(".btn-open-notifications");
    notifButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const user = FixMyFlatState.currentUser;
        if (user && user.roleKey === "resident") {
          AppNavigation.navigateTo("resident-notifs");
        } else {
          this.openNotificationsModal();
        }
      });
    });

    const logoutButtons = document.querySelectorAll(".btn-logout");
    logoutButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        openModal({
          title: "Sign Out",
          contentHtml: `<p>Return to the FixMyFlat welcome and role-selection screen?</p>`,
          buttons: [
            { label: "Cancel", className: "btn-secondary", id: "btn-cancel-logout" },
            {
              label: "Sign Out",
              className: "btn-primary",
              id: "btn-confirm-logout",
              testId: "confirm-logout-btn",
              onClick: () => {
                FixMyFlatState.logout();
                showToast("Signed out successfully", "info");
                return true;
              }
            }
          ]
        });
      });
    });
  },

  openRoleSwitcherModal() {
    const isCloud = Boolean(window.FirebaseBackend && window.FirebaseBackend.isCloudEnabled);
    const activeUser = FixMyFlatState.currentUser;

    if (isCloud) {
      openModal({
        title: "Account & Role",
        contentHtml: `
          <div class="role-switcher-modal">
            <p class="text-sm text-secondary mb-3">
              You are signed in via Firebase Authentication as
              <strong>${escapeHtml(activeUser ? activeUser.name : "User")}</strong>
              (<strong>${escapeHtml(activeUser ? activeUser.role : "")}</strong> · ${escapeHtml(activeUser ? activeUser.email || "" : "")}).
            </p>
            <p class="text-sm text-secondary">
              To switch to a different role, sign out and log in with another Resident, Manager, Technician, or Committee account.
            </p>
          </div>
        `,
        buttons: [
          { label: "Stay Signed In", className: "btn-secondary" },
          {
            label: "Sign Out & Switch Account",
            className: "btn-primary",
            onClick: () => {
              FixMyFlatState.logout();
              showToast("Signed out. Sign in with another account.", "info");
              return true;
            }
          }
        ]
      });
      return;
    }

    const cur = activeUser ? activeUser.roleKey : "resident";

    const roles = [
      {
        key: "resident",
        title: "Resident",
        sub: "Vrutti Patil · Flat A-1204",
        icon: ICONS.home
      },
      {
        key: "manager",
        title: "Facility Manager",
        sub: "Vikram Singh · Dispatch & Ops",
        icon: ICONS.building
      },
      {
        key: "technician",
        title: "Technician",
        sub: "Rahul Verma · Plumbing Specialist",
        icon: ICONS.wrench
      },
      {
        key: "committee",
        title: "Managing Committee",
        sub: "Priya Sharma · Board Oversight",
        icon: ICONS.shield
      }
    ];

    const contentHtml = `
      <div class="role-switcher-modal">
        <p class="text-sm text-secondary mb-3">Switch role to inspect FixMyFlat from any operational perspective:</p>
        <div class="role-quick-grid">
          ${roles
            .map(
              (r) => `
            <button type="button" class="role-quick-card ${cur === r.key ? "active" : ""}" data-switch-role="${r.key}" data-testid="switch-role-${r.key}">
              <div class="role-icon-box">${r.icon}</div>
              <div class="role-text-box">
                <strong class="r-title">${escapeHtml(r.title)}</strong>
                <span class="r-sub">${escapeHtml(r.sub)}</span>
              </div>
              ${cur === r.key ? '<span class="active-badge">Active</span>' : ""}
            </button>
          `
            )
            .join("")}
        </div>
      </div>
    `;

    openModal({
      title: "Switch Demo Role",
      contentHtml,
      buttons: [{ label: "Close", className: "btn-secondary" }],
      onRender: (modalEl) => {
        modalEl.querySelectorAll("[data-switch-role]").forEach((card) => {
          card.addEventListener("click", () => {
            const role = card.getAttribute("data-switch-role");
            if (FixMyFlatState.setCurrentUser(role)) {
              closeModal();
              showToast(`Switched view to ${FixMyFlatState.currentUser.name} (${FixMyFlatState.currentUser.role})`, "info");
            }
          });
        });
      }
    });
  },

  openNotificationsModal() {
    const notifs = FixMyFlatState.notifications;
    const contentHtml = `
      <div class="notifs-list-modal">
        ${
          notifs.length > 0
            ? notifs
                .map(
                  (n) => `
          <div class="notification-item ${n.read ? "read" : "unread"}">
            <div class="notif-dot-wrap"><span class="notif-dot ${escapeHtml(n.type)}"></span></div>
            <div class="notif-content">
              <div class="notif-header">
                <strong class="notif-title">${escapeHtml(n.title)}</strong>
                <span class="notif-time">${escapeHtml(n.time)}</span>
              </div>
              <p class="notif-body">${escapeHtml(n.message)}</p>
            </div>
          </div>
        `
                )
                .join("")
            : `<p class="text-secondary p-4 text-center">No notifications at this time.</p>`
        }
      </div>
    `;

    openModal({
      title: "Township Notifications",
      contentHtml,
      buttons: [
        {
          label: "Mark All Read",
          className: "btn-secondary",
          onClick: async () => {
            try {
              await FixMyFlatState.markAllNotificationsRead();
              showToast("Notifications marked as read", "info");
              return true;
            } catch (err) {
              showToast((err && err.message) || "Unable to update notifications.", "error");
              return false;
            }
          }
        },
        { label: "Close", className: "btn-primary" }
      ]
    });
  },

  checkForEmergencyAlerts() {
    const requests = FixMyFlatState.getRequests();
    const activeEmergency = requests.find((r) => r.priority === "Emergency" && r.status !== "Closed");
    if (activeEmergency) {
      console.info(`Active township emergency tracked: #${activeEmergency.id}`);
    }
  }
};

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
