/**
 * FixMyFlat - Technician Experience
 * Dashboard (Today's Work), Assigned Requests, Interactive Request Detail & Status Updates, History, Profile
 */

const TechnicianModule = {
  renderDashboard(container) {
    const user = FixMyFlatState.currentUser;
    const allRequests = FixMyFlatState.getRequests();

    // Requests assigned to this technician or unassigned matching specialty
    const assignedRequests = allRequests.filter(r => 
      (r.technicianId === user.id || r.technicianName === user.name) && 
      r.status !== "Closed"
    );

    const emergencyCount = assignedRequests.filter(r => r.priority === "Emergency").length;
    const activeCount = assignedRequests.length;

    container.innerHTML = `
      <section class="technician-dashboard animate-fade-in">
        <header class="tech-header">
          <div class="tech-role-badge">Specialist · ${user.specialty || 'Maintenance'}</div>
          <h1 class="tech-title">Good morning, ${user.name.split(" ")[0]}</h1>
          <p class="tech-subtitle">Here is your scheduled workload for today.</p>
        </header>

        <!-- Workload Summary Counter Bar -->
        <div class="tech-work-summary">
          <div class="summary-col">
            <span class="summary-num">${activeCount}</span>
            <span class="summary-label">Assigned today</span>
          </div>
          <div class="summary-divider"></div>
          <div class="summary-col">
            <span class="summary-num text-emergency">${emergencyCount}</span>
            <span class="summary-label">Emergency SLA</span>
          </div>
          <div class="summary-divider"></div>
          <div class="summary-col">
            <span class="summary-num text-success">★ 4.8</span>
            <span class="summary-label">Resident rating</span>
          </div>
        </div>

        <!-- Priority Alerts -->
        ${emergencyCount > 0 ? `
          <div class="emergency-alert-card">
            <div class="alert-icon">🚨</div>
            <div class="alert-content">
              <strong>Emergency task needs prompt attention</strong>
              <p>4-hour SLA active. Complete site inspection before threshold.</p>
            </div>
          </div>
        ` : ''}

        <!-- Assigned Requests List -->
        <section class="tech-tasks-section">
          <div class="section-title-row">
            <h2 class="section-heading">Today's Work</h2>
            <span class="count-pill">${assignedRequests.length} active</span>
          </div>

          <div class="requests-list" id="tech-requests-list">
            ${assignedRequests.length > 0 
              ? assignedRequests.map(r => this.renderTechRequestCard(r)).join("")
              : `
                <div class="empty-state-card">
                  <div class="empty-icon">${ICONS.check}</div>
                  <h3 class="empty-title">All caught up!</h3>
                  <p class="empty-text">No active tasks assigned to your queue at the moment.</p>
                </div>
              `
            }
          </div>
        </section>
      </section>
    `;

    // Attach click events to cards
    container.querySelectorAll(".tech-card-action").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const reqId = btn.getAttribute("data-request-id");
        AppNavigation.navigateTo("tech-details", { requestId: reqId });
      });
    });

    container.querySelectorAll(".request-card").forEach(card => {
      card.addEventListener("click", () => {
        const reqId = card.getAttribute("data-request-id");
        AppNavigation.navigateTo("tech-details", { requestId: reqId });
      });
    });
  },

  renderTechRequestCard(req) {
    const isEmergency = req.priority === "Emergency";
    const icon = getCategoryIcon(req.category);

    let nextActionLabel = "View Details";
    if (req.status === "Assigned") nextActionLabel = "Accept Job";
    else if (req.status === "Accepted") nextActionLabel = "Start Work";
    else if (req.status === "In Progress") nextActionLabel = "Update / Complete";

    return `
      <article class="request-card ${isEmergency ? 'is-emergency' : ''}" data-request-id="${req.id}">
        ${isEmergency ? `
          <div class="card-emergency-badge">
            <span class="emergency-icon">🚨</span>
            <span class="emergency-text">Emergency · ${req.emergencyHoursRemaining || '4h target'}</span>
          </div>
        ` : ''}

        <div class="card-header-row">
          <div class="card-title-group">
            <div class="card-category-icon">${icon}</div>
            <div>
              <h3 class="card-title">${req.title}</h3>
              <p class="card-meta">Flat ${req.flat} · ${req.tower} · ${req.residentName}</p>
            </div>
          </div>
          <div class="card-id-tag">#${req.id}</div>
        </div>

        <div class="card-bottom-row mt-3">
          <div class="card-status-tech">
            ${renderStatusBadge(req.status)}
            <span class="text-xs text-secondary">Target: ${req.targetDeadline}</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm tech-card-action" data-request-id="${req.id}">
            ${nextActionLabel} →
          </button>
        </div>
      </article>
    `;
  },

  /**
   * Technician Request Detail Screen with Interactive State Transitions:
   * Assigned -> [ Accept Request ]
   * Accepted -> [ Start Work ]
   * In Progress -> [ Mark Completed ]
   */
  renderDetails(container, requestId) {
    const req = FixMyFlatState.getRequestById(requestId);
    if (!req) {
      container.innerHTML = `
        <div class="empty-state-card">
          <p>Request not found.</p>
          <button type="button" class="btn btn-secondary" onclick="AppNavigation.navigateTo('tech-home')">Return</button>
        </div>
      `;
      return;
    }

    const isEmergency = req.priority === "Emergency";

    // Dynamic Action Button based on status
    let actionButtonHtml = "";
    if (req.status === "Assigned") {
      actionButtonHtml = `
        <button type="button" class="btn btn-primary btn-block btn-lg" id="btn-tech-accept">
          Accept Request
        </button>
      `;
    } else if (req.status === "Accepted") {
      actionButtonHtml = `
        <button type="button" class="btn btn-primary btn-block btn-lg" id="btn-tech-start">
          Start Work
        </button>
      `;
    } else if (req.status === "In Progress" || req.status === "Escalated") {
      actionButtonHtml = `
        <div class="btn-group-stacked">
          <button type="button" class="btn btn-primary btn-block btn-lg" id="btn-tech-complete">
            Mark Completed ✓
          </button>
        </div>
      `;
    } else if (req.status === "Completed") {
      actionButtonHtml = `
        <div class="status-callout-completed">
          <div class="callout-icon">${ICONS.check}</div>
          <div>
            <strong>Marked as Completed</strong>
            <p class="text-sm">Awaiting Facility Manager closure.</p>
          </div>
        </div>
      `;
    } else if (req.status === "Closed") {
      actionButtonHtml = `
        <div class="status-callout-closed">
          <strong>Request Closed</strong>
          ${req.rating ? `<p class="mt-1">Resident rating received: ★ ${req.rating}/5</p>` : ''}
        </div>
      `;
    }

    container.innerHTML = `
      <div class="tech-details-screen animate-fade-in">
        <div class="details-top-bar">
          <button type="button" class="btn-icon" id="btn-tech-back" aria-label="Go back">
            ${ICONS.arrowLeft}
          </button>
          <div class="details-header-title">
            <span class="details-id">#${req.id}</span>
          </div>
          <div>
            ${renderStatusBadge(req.status)}
          </div>
        </div>

        ${isEmergency ? `
          <div class="emergency-banner-strip">
            <span class="banner-icon">🚨</span>
            <div class="banner-text">
              <strong>Emergency Work Order</strong>
              <span class="banner-sub">${req.emergencyHoursRemaining || '4-Hour Target SLA'}</span>
            </div>
          </div>
        ` : ''}

        <!-- Resident Location & Contact -->
        <div class="details-card">
          <span class="card-section-label">Apartment & Resident</span>
          <div class="resident-contact-row">
            <div>
              <h2 class="tech-flat-num">Flat ${req.flat}</h2>
              <p class="text-secondary">${req.tower} · ${req.residentName}</p>
            </div>
            <a href="tel:${req.residentPhone || '+919820114204'}" class="btn btn-secondary btn-sm">
              Call Resident
            </a>
          </div>
        </div>

        <!-- Issue Details -->
        <div class="details-card">
          <div class="details-meta-line">
            <span class="cat-pill">${getCategoryIcon(req.category)} ${req.category}</span>
            <span class="priority-pill ${isEmergency ? 'pill-emergency' : 'pill-normal'}">${req.priority}</span>
          </div>
          <h1 class="details-title">${req.title}</h1>
          <p class="details-desc">${req.description || 'No description provided.'}</p>

          ${req.photoUrl ? `
            <div class="details-photo-box">
              <span class="photo-box-label">Resident Attached Photo:</span>
              <img src="${req.photoUrl}" alt="Photo" class="details-photo-img" />
            </div>
          ` : ''}

          <div class="details-timestamp-info">
            <span>Reported: ${req.createdAt}</span>
            <span>Target: ${req.targetDeadline}</span>
          </div>
        </div>

        <!-- Timeline Progress -->
        <div class="details-card">
          <h3 class="card-section-label">Job Timeline</h3>
          <div class="timeline-container">
            ${req.timeline.map((step, idx) => {
              const isStepDone = Boolean(step.done || req.status === "Closed");
              const isStepCurrent = Boolean(step.current && req.status !== "Closed");
              return `
                <div class="timeline-step ${isStepDone ? 'step-done' : ''} ${isStepCurrent ? 'step-current' : ''}">
                  <div class="timeline-marker">
                    <div class="marker-circle">
                      ${isStepDone ? ICONS.check : (isStepCurrent ? '<span class="pulse-dot"></span>' : '')}
                    </div>
                    ${idx < req.timeline.length - 1 ? '<div class="timeline-line"></div>' : ''}
                  </div>
                  <div class="timeline-content">
                    <strong class="timeline-step-title">${step.title}</strong>
                    <span class="timeline-step-time">${step.time || 'Pending'}</span>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <!-- Interactive Technician Action Controls -->
        <div class="tech-action-footer">
          ${actionButtonHtml}
        </div>
      </div>
    `;

    // Back button
    const backBtn = container.querySelector("#btn-tech-back");
    if (backBtn) {
      backBtn.addEventListener("click", () => AppNavigation.navigateTo("tech-home"));
    }

    // Accept Request Button
    const acceptBtn = container.querySelector("#btn-tech-accept");
    if (acceptBtn) {
      acceptBtn.addEventListener("click", () => {
        FixMyFlatState.updateRequestStatus(req.id, "Accepted");
        showToast("Request accepted", "info");
        this.renderDetails(container, req.id);
      });
    }

    // Start Work Button
    const startBtn = container.querySelector("#btn-tech-start");
    if (startBtn) {
      startBtn.addEventListener("click", () => {
        FixMyFlatState.updateRequestStatus(req.id, "In Progress");
        showToast("Work started on site", "info");
        this.renderDetails(container, req.id);
      });
    }

    // Complete Work Button
    const completeBtn = container.querySelector("#btn-tech-complete");
    if (completeBtn) {
      completeBtn.addEventListener("click", () => {
        openModal({
          title: "Complete Maintenance Job",
          contentHtml: `
            <p>Confirm that work for <strong>#${req.id} (${req.title})</strong> in <strong>Flat ${req.flat}</strong> is completed and tested?</p>
            <p class="text-secondary mt-2">The request is now awaiting Facility Manager closure. The resident can rate the service after official closure.</p>
          `,
          buttons: [
            { label: "Cancel", className: "btn-secondary" },
            {
              label: "Mark as Completed",
              className: "btn-primary",
              onClick: () => {
                FixMyFlatState.updateRequestStatus(req.id, "Completed");
                showToast("Job marked as completed ✓", "success");
                this.renderDetails(container, req.id);
                return true;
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
    const allRequests = FixMyFlatState.getRequests();
    const assigned = allRequests.filter(r => 
      (r.technicianId === user.id || r.technicianName === user.name) && 
      r.status !== "Closed"
    );

    container.innerHTML = `
      <section class="tech-assigned-screen animate-fade-in">
        <header class="screen-header">
          <h1 class="screen-title">Assigned Requests</h1>
          <p class="screen-subtitle">Active maintenance jobs assigned to your queue</p>
        </header>

        <div class="requests-list mt-4">
          ${assigned.length > 0 
            ? assigned.map(r => this.renderTechRequestCard(r)).join("")
            : `
              <div class="empty-state-card">
                <div class="empty-icon">${ICONS.check}</div>
                <h3 class="empty-title">No assigned requests</h3>
                <p class="empty-text">Your queue is currently clear.</p>
              </div>
            `
          }
        </div>
      </section>
    `;

    container.querySelectorAll(".request-card").forEach(card => {
      card.addEventListener("click", () => {
        const reqId = card.getAttribute("data-request-id");
        AppNavigation.navigateTo("tech-details", { requestId: reqId });
      });
    });
  },

  /**
   * History Screen (Completed and closed jobs)
   */
  renderHistory(container) {
    const user = FixMyFlatState.currentUser;
    const allRequests = FixMyFlatState.getRequests();
    const history = allRequests.filter(r => 
      (r.technicianId === user.id || r.technicianName === user.name) && 
      (r.status === "Completed" || r.status === "Closed")
    );

    container.innerHTML = `
      <section class="tech-history-screen animate-fade-in">
        <header class="screen-header">
          <h1 class="screen-title">Work History</h1>
          <p class="screen-subtitle">Past completed repairs and resident reviews</p>
        </header>

        <div class="requests-list mt-4">
          ${history.length > 0 ? history.map(r => `
            <div class="history-item-card" data-request-id="${r.id}">
              <div class="card-header-row">
                <div>
                  <h3 class="card-title">${r.title}</h3>
                  <p class="card-meta">Flat ${r.flat} · Completed</p>
                </div>
                ${renderStatusBadge(r.status)}
              </div>
              ${r.rating ? `
                <div class="history-rating-row mt-2">
                  <div class="stars-static">${renderStarRating(r.rating, false)}</div>
                  ${r.feedback ? `<p class="history-feedback-quote">"${r.feedback}"</p>` : ''}
                </div>
              ` : ''}
            </div>
          `).join("") : `
            <div class="empty-state-card">
              <p>No completed jobs logged yet.</p>
            </div>
          `}
        </div>
      </section>
    `;

    container.querySelectorAll(".history-item-card").forEach(card => {
      card.addEventListener("click", () => {
        const reqId = card.getAttribute("data-request-id");
        AppNavigation.navigateTo("tech-details", { requestId: reqId });
      });
    });
  },

  /**
   * Technician Profile
   */
  renderProfile(container) {
    const user = FixMyFlatState.currentUser;
    container.innerHTML = `
      <section class="tech-profile-screen animate-fade-in">
        <header class="screen-header">
          <h1 class="screen-title">Technician Profile</h1>
          <p class="screen-subtitle">Duty roster and technician credentials</p>
        </header>

        <div class="profile-card">
          <div class="profile-avatar-row">
            <div class="profile-avatar">${user.name.charAt(0)}</div>
            <div>
              <h2 class="profile-name">${user.name}</h2>
              <span class="badge-assigned">${user.specialty} Specialist</span>
            </div>
          </div>

          <div class="profile-details-list">
            <div class="profile-row">
              <span class="p-label">Technician ID</span>
              <span class="p-val font-semibold">${user.id}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Duty Shift</span>
              <span class="p-val">General Shift (08:00 AM – 05:00 PM)</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Direct Contact</span>
              <span class="p-val">${user.phone}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Average Rating</span>
              <span class="p-val text-warning font-semibold">★ 4.8 / 5.0 (142 ratings)</span>
            </div>
          </div>
        </div>

        <div class="profile-card mt-4">
          <h3 class="card-section-label">Supervisor Escalation Desk</h3>
          <p class="text-sm text-secondary mb-3">Facility Operations Control Desk for tool requisitions or parts:</p>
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
