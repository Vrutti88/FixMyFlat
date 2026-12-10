/**
 * FixMyFlat - Technician Experience
 * Technician Workspace, Assigned Jobs, Request Details & Supported Status Updates, Work History, Profile
 */

const TechnicianModule = {
  activeStatusFilter: "all",

  getTechnicianRequests(user) {
    const allRequests = FixMyFlatState.getRequests();
    return allRequests.filter(
      (r) => r.technicianId === user.id || r.technicianName === user.name
    );
  },

  renderDashboard(container) {
    const user = FixMyFlatState.currentUser;
    const techRecord = FixMyFlatState.technicians.find((t) => t.id === user.id) || {};
    const myRequests = this.getTechnicianRequests(user);

    const openRequests = myRequests.filter((r) => r.status !== "Closed");
    const assignedOnlyCount = openRequests.filter((r) => ["Assigned", "Accepted"].includes(r.status)).length;
    const inProgressCount = openRequests.filter((r) => ["In Progress", "Escalated"].includes(r.status)).length;
    const completedCount = myRequests.filter((r) => ["Completed", "Closed"].includes(r.status)).length;
    const emergencyCount = openRequests.filter((r) => r.priority === "Emergency").length;
    const ratingVal = techRecord.rating || "4.8";

    container.innerHTML = `
      <section class="technician-dashboard animate-fade-in" data-testid="technician-dashboard">
        <header class="dashboard-header-row">
          <div>
            <div class="tech-role-badge">Specialist · ${escapeHtml(user.specialty || "Maintenance")}</div>
            <h1 class="tech-title">Technician Workspace — ${escapeHtml(user.name)}</h1>
            <p class="tech-subtitle">Manage your assigned work orders and update job statuses in real time.</p>
          </div>
        </header>

        <!-- Dynamic Workload KPIs -->
        <div class="metrics-grid mt-4" data-testid="tech-stats-grid">
          <div class="metric-card">
            <span class="metric-value text-navy" id="stat-tech-assigned" data-testid="tech-stat-assigned">${assignedOnlyCount}</span>
            <span class="metric-label">Assigned / Pending</span>
            <span class="metric-sub text-muted">Ready to accept or start</span>
          </div>

          <div class="metric-card">
            <span class="metric-value text-accent" id="stat-tech-inprogress" data-testid="tech-stat-inprogress">${inProgressCount}</span>
            <span class="metric-label">In Progress</span>
            <span class="metric-sub text-muted">Active site repairs</span>
          </div>

          <div class="metric-card">
            <span class="metric-value text-success" id="stat-tech-completed" data-testid="tech-stat-completed">${completedCount}</span>
            <span class="metric-label">Completed</span>
            <span class="metric-sub text-muted">Finished &amp; closed jobs</span>
          </div>

          <div class="metric-card ${emergencyCount > 0 ? "metric-card-emergency" : ""}">
            <span class="metric-value ${emergencyCount > 0 ? "text-emergency" : ""}">${emergencyCount}</span>
            <span class="metric-label">Emergency SLA</span>
            <span class="metric-sub text-muted">Rating: ★ ${escapeHtml(ratingVal)} / 5</span>
          </div>
        </div>

        <!-- Emergency Alert Banner -->
        ${
          emergencyCount > 0
            ? `
          <div class="emergency-alert-card">
            <div class="alert-icon-badge">${ICONS.alertTriangle}</div>
            <div class="alert-content">
              <strong>${emergencyCount} Emergency ${emergencyCount === 1 ? "Task Requires" : "Tasks Require"} Immediate Attention</strong>
              <p>4-hour Emergency SLA active. Prioritize site inspection before threshold.</p>
            </div>
          </div>
        `
            : ""
        }

        <!-- Assigned Requests Queue with Quick Filter -->
        <section class="tech-tasks-section mt-6">
          <div class="section-title-row">
            <div class="section-title-left">
              <h2 class="section-heading">Assigned Maintenance Requests</h2>
              <span class="count-pill">${openRequests.length} open</span>
            </div>
            <div class="tabs-segmented" role="tablist" aria-label="Filter assigned jobs">
              <button type="button" class="tab-item ${this.activeStatusFilter === "all" ? "active" : ""}" data-tech-filter="all">All (${openRequests.length})</button>
              <button type="button" class="tab-item ${this.activeStatusFilter === "Assigned" ? "active" : ""}" data-tech-filter="Assigned">Assigned</button>
              <button type="button" class="tab-item ${this.activeStatusFilter === "In Progress" ? "active" : ""}" data-tech-filter="In Progress">In Progress</button>
              <button type="button" class="tab-item ${this.activeStatusFilter === "Completed" ? "active" : ""}" data-tech-filter="Completed">Completed</button>
            </div>
          </div>

          <div class="requests-list" id="tech-requests-list" data-testid="tech-requests-list">
            <!-- Rendered below -->
          </div>
        </section>
      </section>
    `;

    const listEl = container.querySelector("#tech-requests-list");
    const renderFilteredList = () => {
      let filtered = openRequests;
      if (this.activeStatusFilter === "Assigned") {
        filtered = openRequests.filter((r) => r.status === "Assigned" || r.status === "Accepted");
      } else if (this.activeStatusFilter === "In Progress") {
        filtered = openRequests.filter((r) => r.status === "In Progress" || r.status === "Escalated");
      } else if (this.activeStatusFilter === "Completed") {
        filtered = myRequests.filter((r) => r.status === "Completed" || r.status === "Closed");
      }

      if (!listEl) return;
      if (filtered.length === 0) {
        listEl.innerHTML = `
          <div class="empty-state-card" data-testid="tech-empty-list">
            <div class="empty-icon">${ICONS.check}</div>
            <h3 class="empty-title">No matching tasks</h3>
            <p class="empty-text">There are currently no maintenance requests in this status filter.</p>
          </div>
        `;
      } else {
        listEl.innerHTML = filtered.map((r) => this.renderTechRequestCard(r)).join("");
        this.bindTechCardEvents(listEl);
      }
    };

    container.querySelectorAll("[data-tech-filter]").forEach((tab) => {
      tab.addEventListener("click", () => {
        container.querySelectorAll("[data-tech-filter]").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        this.activeStatusFilter = tab.getAttribute("data-tech-filter");
        renderFilteredList();
      });
    });

    renderFilteredList();
  },

  bindTechCardEvents(scope) {
    if (!scope) return;

    scope.querySelectorAll(".tech-card-action").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const reqId = btn.getAttribute("data-request-id");
        AppNavigation.navigateTo("tech-details", { requestId: reqId });
      });
    });

    scope.querySelectorAll(".request-card").forEach((card) => {
      card.addEventListener("click", () => {
        const reqId = card.getAttribute("data-request-id");
        AppNavigation.navigateTo("tech-details", { requestId: reqId });
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const reqId = card.getAttribute("data-request-id");
          AppNavigation.navigateTo("tech-details", { requestId: reqId });
        }
      });
    });
  },

  renderTechRequestCard(req) {
    const isEmergency = req.priority === "Emergency";
    const icon = getCategoryIcon(req.category);

    let nextActionLabel = "Open Details";
    if (req.status === "Assigned") nextActionLabel = "Accept Job";
    else if (req.status === "Accepted") nextActionLabel = "Start Work";
    else if (req.status === "In Progress" || req.status === "Escalated") nextActionLabel = "Update Status";

    return `
      <article class="request-card ${isEmergency ? "is-emergency" : ""}" data-request-id="${escapeHtml(req.id)}" data-testid="tech-card-${escapeHtml(req.id)}" tabindex="0" role="button" aria-label="Open request ${escapeHtml(req.title)}">
        ${
          isEmergency
            ? `
          <div class="card-emergency-badge">
            <span class="emergency-icon" aria-hidden="true">${ICONS.alertTriangle}</span>
            <span class="emergency-text">Emergency · ${escapeHtml(req.emergencyHoursRemaining || "4h target")}</span>
          </div>
        `
            : ""
        }

        <div class="card-header-row">
          <div class="card-title-group">
            <div class="card-category-icon" aria-hidden="true">${icon}</div>
            <div>
              <h3 class="card-title">${escapeHtml(req.title)}</h3>
              <p class="card-meta">Flat ${escapeHtml(req.flat)} · ${escapeHtml(req.tower)} · ${escapeHtml(req.residentName)}</p>
              <p class="tech-card-desc">${escapeHtml(req.description || "")}</p>
            </div>
          </div>
          <div class="card-id-tag">#${escapeHtml(req.id)}</div>
        </div>

        <div class="card-bottom-row mt-3">
          <div class="card-status-tech">
            ${renderStatusBadge(req.status)}
            <span class="priority-pill ${isEmergency ? "pill-emergency" : "pill-normal"}">${escapeHtml(req.priority)}</span>
            <span class="text-xs text-secondary">Target: ${escapeHtml(req.targetDeadline)}</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm tech-card-action" data-request-id="${escapeHtml(req.id)}" data-testid="tech-open-${escapeHtml(req.id)}">
            ${nextActionLabel} →
          </button>
        </div>
      </article>
    `;
  },

  /**
   * Technician Request Detail Screen with Supported Status Transitions:
   * Assigned -> Accepted -> In Progress -> Completed
   * (Escalated -> Completed)
   */
  renderDetails(container, requestId) {
    const req = FixMyFlatState.getRequestById(requestId);
    if (!req) {
      container.innerHTML = `
        <div class="empty-state-card">
          <p>Request not found.</p>
          <button type="button" class="btn btn-secondary" id="btn-tech-notfound">Return to Workspace</button>
        </div>
      `;
      const nf = container.querySelector("#btn-tech-notfound");
      if (nf) nf.addEventListener("click", () => AppNavigation.navigateTo("tech-home"));
      return;
    }

    const isEmergency = req.priority === "Emergency";

    let actionButtonHtml = "";
    if (req.status === "Assigned") {
      actionButtonHtml = `
        <button type="button" class="btn btn-primary btn-block btn-lg" id="btn-tech-accept" data-testid="tech-accept-btn">
          Accept Request
        </button>
      `;
    } else if (req.status === "Accepted") {
      actionButtonHtml = `
        <button type="button" class="btn btn-primary btn-block btn-lg" id="btn-tech-start" data-testid="tech-start-btn">
          Start Work
        </button>
      `;
    } else if (req.status === "In Progress" || req.status === "Escalated") {
      actionButtonHtml = `
        <button type="button" class="btn btn-primary btn-block btn-lg" id="btn-tech-complete" data-testid="tech-complete-btn">
          Mark Completed
        </button>
      `;
    } else if (req.status === "Completed") {
      actionButtonHtml = `
        <div class="status-callout-completed" data-testid="tech-completed-callout">
          <div class="callout-icon">${ICONS.check}</div>
          <div>
            <strong>Marked as Completed</strong>
            <p class="text-sm text-secondary">Work finished and logged. Awaiting official Facility Manager closure.</p>
          </div>
        </div>
      `;
    } else if (req.status === "Closed") {
      actionButtonHtml = `
        <div class="status-callout-closed" data-testid="tech-closed-callout">
          <strong>Request Closed</strong>
          ${req.rating ? `<p class="mt-1">Resident rating received: ★ ${req.rating}/5</p>` : `<p class="text-sm text-secondary mt-1">Officially verified and closed by Facility Manager.</p>`}
        </div>
      `;
    } else {
      actionButtonHtml = `
        <div class="status-callout-closed">
          <strong>Status: ${escapeHtml(req.status)}</strong>
          <p class="text-sm text-secondary mt-1">No technician actions available in the current state.</p>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="tech-details-screen animate-fade-in" data-testid="tech-request-details">
        <div class="details-top-bar">
          <button type="button" class="btn btn-ghost btn-sm" id="btn-tech-back" aria-label="Go back">
            ${ICONS.arrowLeft}
            <span>Back to Workspace</span>
          </button>
          <div class="details-header-title">
            <span class="details-id">#${escapeHtml(req.id)}</span>
          </div>
          <div data-testid="tech-detail-status">
            ${renderStatusBadge(req.status)}
          </div>
        </div>

        ${
          isEmergency
            ? `
          <div class="emergency-banner-strip">
            <span class="banner-icon">${ICONS.alertTriangle}</span>
            <div class="banner-text">
              <strong>Emergency Work Order</strong>
              <span class="banner-sub">${escapeHtml(req.emergencyHoursRemaining || "4-Hour Target SLA")}</span>
            </div>
          </div>
        `
            : ""
        }

        <div class="details-card">
          <span class="card-section-label">Apartment &amp; Resident Location</span>
          <div class="resident-contact-row">
            <div>
              <h2 class="tech-flat-num">Flat ${escapeHtml(req.flat)}</h2>
              <p class="text-secondary">${escapeHtml(req.tower)} · ${escapeHtml(req.residentName)}</p>
            </div>
            <a href="tel:${escapeHtml(req.residentPhone || "+919820114204")}" class="btn btn-secondary btn-sm">
              ${ICONS.phone}
              <span>Call Resident</span>
            </a>
          </div>
        </div>

        <div class="details-card">
          <div class="details-meta-line">
            <span class="cat-pill">${getCategoryIcon(req.category)} ${escapeHtml(req.category)}</span>
            <span class="priority-pill ${isEmergency ? "pill-emergency" : "pill-normal"}">${escapeHtml(req.priority)}</span>
          </div>
          <h1 class="details-title">${escapeHtml(req.title)}</h1>
          <p class="details-desc">${escapeHtml(req.description || "No description provided.")}</p>

          ${
            req.photoUrl
              ? `
            <div class="details-photo-box">
              <span class="photo-box-label">Resident Attached Photo:</span>
              <img src="${req.photoUrl}" alt="Resident attachment" class="details-photo-img" />
            </div>
          `
              : ""
          }

          <div class="details-timestamp-info">
            <span>Reported: ${escapeHtml(req.createdAt)}</span>
            <span>Target: ${escapeHtml(req.targetDeadline)}</span>
          </div>
        </div>

        <div class="details-card">
          <h3 class="card-section-label">Job Timeline</h3>
          <div class="timeline-container">
            ${req.timeline
              .map((step, idx) => {
                const isStepDone = Boolean(step.done || req.status === "Closed");
                const isStepCurrent = Boolean(step.current && req.status !== "Closed");
                return `
                <div class="timeline-step ${isStepDone ? "step-done" : ""} ${isStepCurrent ? "step-current" : ""}">
                  <div class="timeline-marker">
                    <div class="marker-circle">
                      ${isStepDone ? ICONS.check : isStepCurrent ? '<span class="pulse-dot"></span>' : ""}
                    </div>
                    ${idx < req.timeline.length - 1 ? '<div class="timeline-line"></div>' : ""}
                  </div>
                  <div class="timeline-content">
                    <strong class="timeline-step-title">${escapeHtml(step.title)}</strong>
                    <span class="timeline-step-time">${escapeHtml(step.time || "Pending")}</span>
                  </div>
                </div>
              `;
              })
              .join("")}
          </div>
        </div>

        <div class="details-card tech-action-card">
          <h3 class="card-section-label">Status Controls</h3>
          <div class="tech-action-footer">
            ${actionButtonHtml}
          </div>
        </div>
      </div>
    `;

    const backBtn = container.querySelector("#btn-tech-back");
    if (backBtn) {
      backBtn.addEventListener("click", () => AppNavigation.navigateTo("tech-home"));
    }

    const acceptBtn = container.querySelector("#btn-tech-accept");
    if (acceptBtn) {
      acceptBtn.addEventListener("click", async () => {
        const original = acceptBtn.textContent;
        acceptBtn.disabled = true;
        acceptBtn.textContent = "Updating...";
        try {
          await FixMyFlatState.updateRequestStatus(req.id, "Accepted");
          showToast(`Request #${req.id} accepted`, "success");
          this.renderDetails(container, req.id);
        } catch (err) {
          showToast((err && err.message) || "Unable to accept request.", "error");
          acceptBtn.disabled = false;
          acceptBtn.textContent = original;
        }
      });
    }

    const startBtn = container.querySelector("#btn-tech-start");
    if (startBtn) {
      startBtn.addEventListener("click", async () => {
        const original = startBtn.textContent;
        startBtn.disabled = true;
        startBtn.textContent = "Updating...";
        try {
          await FixMyFlatState.updateRequestStatus(req.id, "In Progress");
          showToast(`Work started on #${req.id} (In Progress)`, "success");
          this.renderDetails(container, req.id);
        } catch (err) {
          showToast((err && err.message) || "Unable to start work.", "error");
          startBtn.disabled = false;
          startBtn.textContent = original;
        }
      });
    }

    const completeBtn = container.querySelector("#btn-tech-complete");
    if (completeBtn) {
      completeBtn.addEventListener("click", () => {
        openModal({
          title: "Complete Maintenance Job",
          contentHtml: `
            <p>Confirm that work for <strong>#${escapeHtml(req.id)} (${escapeHtml(req.title)})</strong> in <strong>Flat ${escapeHtml(req.flat)}</strong> is completed and verified?</p>
            <p class="text-secondary mt-2">The request status will update to <strong>Completed</strong> and await Facility Manager closure.</p>
          `,
          buttons: [
            { label: "Cancel", className: "btn-secondary", id: "btn-cancel-complete" },
            {
              label: "Mark as Completed",
              className: "btn-primary",
              id: "btn-confirm-complete",
              testId: "confirm-complete-btn",
              onClick: async () => {
                try {
                  await FixMyFlatState.updateRequestStatus(req.id, "Completed");
                  showToast(`Request #${req.id} marked as Completed`, "success");
                  this.renderDetails(container, req.id);
                  return true;
                } catch (err) {
                  showToast((err && err.message) || "Unable to mark completed.", "error");
                  return false;
                }
              }
            }
          ]
        });
      });
    }
  },

  /**
   * Assigned Requests Screen
   */
  renderAssigned(container) {
    const user = FixMyFlatState.currentUser;
    const assigned = this.getTechnicianRequests(user).filter((r) => r.status !== "Closed");

    container.innerHTML = `
      <section class="tech-assigned-screen animate-fade-in">
        <header class="screen-header">
          <h1 class="screen-title">Assigned Jobs</h1>
          <p class="screen-subtitle">Active maintenance work orders assigned to your queue</p>
        </header>

        <div class="requests-list mt-4">
          ${
            assigned.length > 0
              ? assigned.map((r) => this.renderTechRequestCard(r)).join("")
              : `
              <div class="empty-state-card">
                <div class="empty-icon">${ICONS.check}</div>
                <h3 class="empty-title">No assigned requests</h3>
                <p class="empty-text">Your work queue is currently clear.</p>
              </div>
            `
          }
        </div>
      </section>
    `;

    this.bindTechCardEvents(container);
  },

  /**
   * History Screen (Completed and closed jobs)
   */
  renderHistory(container) {
    const user = FixMyFlatState.currentUser;
    const history = this.getTechnicianRequests(user).filter(
      (r) => r.status === "Completed" || r.status === "Closed"
    );

    container.innerHTML = `
      <section class="tech-history-screen animate-fade-in">
        <header class="screen-header">
          <h1 class="screen-title">Work History</h1>
          <p class="screen-subtitle">Completed repairs and resident feedback</p>
        </header>

        <div class="requests-list mt-4">
          ${
            history.length > 0
              ? history
                  .map(
                    (r) => `
            <div class="history-item-card request-card" data-request-id="${escapeHtml(r.id)}" tabindex="0" role="button">
              <div class="card-header-row">
                <div>
                  <h3 class="card-title">${escapeHtml(r.title)}</h3>
                  <p class="card-meta">Flat ${escapeHtml(r.flat)} · #${escapeHtml(r.id)}</p>
                </div>
                ${renderStatusBadge(r.status)}
              </div>
              ${
                r.rating
                  ? `
                <div class="history-rating-row mt-2">
                  <div class="stars-static">${renderStarRating(r.rating, false)}</div>
                  ${r.feedback ? `<p class="history-feedback-quote">"${escapeHtml(r.feedback)}"</p>` : ""}
                </div>
              `
                  : ""
              }
            </div>
          `
                  )
                  .join("")
              : `
            <div class="empty-state-card">
              <div class="empty-icon">${ICONS.requests}</div>
              <h3 class="empty-title">No completed jobs yet</h3>
              <p class="empty-text">Completed maintenance tasks will appear here.</p>
            </div>
          `
          }
        </div>
      </section>
    `;

    this.bindTechCardEvents(container);
  },

  /**
   * Technician Profile
   */
  renderProfile(container) {
    const user = FixMyFlatState.currentUser;
    const techRecord = FixMyFlatState.technicians.find((t) => t.id === user.id) || {};
    container.innerHTML = `
      <section class="tech-profile-screen animate-fade-in">
        <header class="screen-header">
          <h1 class="screen-title">Technician Profile</h1>
          <p class="screen-subtitle">Duty roster and technician credentials</p>
        </header>

        <div class="profile-card mt-4">
          <div class="profile-avatar-row">
            <div class="profile-avatar">${escapeHtml(user.name.charAt(0))}</div>
            <div>
              <h2 class="profile-name">${escapeHtml(user.name)}</h2>
              <span class="badge-assigned status-badge">${escapeHtml(user.specialty)} Specialist</span>
            </div>
          </div>

          <div class="profile-details-list">
            <div class="profile-row">
              <span class="p-label">Technician ID</span>
              <span class="p-val font-semibold">${escapeHtml(user.id)}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Duty Shift</span>
              <span class="p-val">General Shift (08:00 AM – 05:00 PM)</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Direct Contact</span>
              <span class="p-val">${escapeHtml(user.phone)}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Average Rating</span>
              <span class="p-val text-warning font-semibold">★ ${escapeHtml(techRecord.rating || "4.8")} / 5.0</span>
            </div>
          </div>
        </div>

        <div class="profile-card mt-4">
          <h3 class="card-section-label">Supervisor Escalation Desk</h3>
          <p class="text-sm text-secondary mb-3">Facility Operations Control Desk for parts or escalations:</p>
          <div class="emergency-contact-box">
            <div>
              <strong>Facility Central Desk</strong>
              <div class="text-sm text-secondary">Vikram Singh (Facility Manager)</div>
            </div>
            <a href="tel:0222849101" class="btn btn-secondary btn-sm">Call Ops</a>
          </div>
        </div>
      </section>
    `;
  }
};
