/**
 * FixMyFlat - Resident Experience
 * Dashboard, Maintenance Request Form, Request Tracking, My Requests, Rating, Profile
 */

const ResidentModule = {
  getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  },

  renderHome(container) {
    const user = FixMyFlatState.currentUser;
    const allRequests = FixMyFlatState.getRequests();

    const residentRequests = allRequests.filter((r) =>
      r.residentUid ? r.residentUid === user.uid : (r.flat === user.flat || r.residentName === user.name)
    );

    const totalCount = residentRequests.length;
    const pendingCount = residentRequests.filter((r) =>
      ["Created", "Assigned", "Accepted"].includes(r.status)
    ).length;
    const inProgressCount = residentRequests.filter((r) =>
      ["In Progress", "Escalated"].includes(r.status)
    ).length;
    const completedCount = residentRequests.filter((r) =>
      ["Completed", "Closed"].includes(r.status)
    ).length;

    const activeRequests = residentRequests.filter((r) => r.status !== "Closed");
    const closedRequests = residentRequests.filter((r) => r.status === "Closed");
    const recentNotifs = FixMyFlatState.notifications.slice(0, 4);

    container.innerHTML = `
      <section class="resident-home-section animate-fade-in" data-testid="resident-dashboard">
        <!-- Personalized Welcome Header -->
        <header class="dashboard-header-row">
          <div>
            <div class="greeting-badge">Flat ${escapeHtml(user.flat)} · ${escapeHtml(user.tower)}</div>
            <h1 class="resident-title">${this.getGreeting()}, ${escapeHtml(user.name.split(" ")[0])}</h1>
            <p class="resident-subtitle">Manage your apartment maintenance requests and track service updates.</p>
          </div>
          <button type="button" class="btn btn-primary" id="btn-open-raise-request" data-testid="new-request-btn">
            ${ICONS.plus}
            <span>New Maintenance Request</span>
          </button>
        </header>

        <!-- Resident KPI Summary Cards -->
        <div class="metrics-grid mt-4" data-testid="resident-stats-grid">
          <div class="metric-card">
            <span class="metric-value" id="stat-resident-total" data-testid="resident-stat-total">${totalCount}</span>
            <span class="metric-label">Total Requests</span>
            <span class="metric-sub text-muted">Logged for Flat ${escapeHtml(user.flat)}</span>
          </div>

          <div class="metric-card">
            <span class="metric-value text-navy" id="stat-resident-pending" data-testid="resident-stat-pending">${pendingCount}</span>
            <span class="metric-label">Pending</span>
            <span class="metric-sub text-muted">Awaiting start or dispatch</span>
          </div>

          <div class="metric-card">
            <span class="metric-value text-accent" id="stat-resident-inprogress" data-testid="resident-stat-inprogress">${inProgressCount}</span>
            <span class="metric-label">In Progress</span>
            <span class="metric-sub text-muted">Active technician work</span>
          </div>

          <div class="metric-card">
            <span class="metric-value text-success" id="stat-resident-completed" data-testid="resident-stat-completed">${completedCount}</span>
            <span class="metric-label">Completed</span>
            <span class="metric-sub text-muted">Resolved &amp; closed</span>
          </div>
        </div>

        <!-- Township Quick SLA Info -->
        <div class="sla-info-strip">
          <div class="sla-item">
            <span class="sla-dot normal"></span>
            <span>Standard SLA: <strong>Within 2 days (48 hrs)</strong></span>
          </div>
          <div class="sla-divider"></div>
          <div class="sla-item">
            <span class="sla-dot emergency"></span>
            <span>Emergency SLA: <strong>Within 4 hours</strong></span>
          </div>
        </div>

        <!-- Active Requests Section -->
        <section class="home-requests-group">
          <div class="section-title-row">
            <div class="section-title-left">
              <h2 class="section-heading">Active Maintenance Requests</h2>
              <span class="count-pill">${activeRequests.length}</span>
            </div>
            <button type="button" class="btn-link" id="btn-see-all-requests" data-testid="view-all-requests-btn">View all requests</button>
          </div>

          <div class="requests-list" id="resident-active-list" data-testid="resident-active-list">
            ${
              activeRequests.length > 0
                ? activeRequests.map((r) => renderRequestCard(r)).join("")
                : `
                <div class="empty-state-card" data-testid="resident-empty-active">
                  <div class="empty-icon">${ICONS.check}</div>
                  <h3 class="empty-title">No active maintenance requests</h3>
                  <p class="empty-text">Everything is up to date in Flat ${escapeHtml(user.flat)}. Need something fixed?</p>
                  <button type="button" class="btn btn-primary btn-sm" id="btn-empty-raise">Create Request</button>
                </div>
              `
            }
          </div>
        </section>

        <!-- Recent Maintenance Activity & Closed Requests -->
        <div class="resident-two-col mt-6">
          <section class="activity-panel">
            <div class="section-title-row">
              <h2 class="section-heading">Recent Maintenance Activity</h2>
              <button type="button" class="btn-link" id="btn-view-all-notifs">All alerts</button>
            </div>
            <div class="notifs-list" id="resident-recent-activity" data-testid="resident-recent-activity">
              ${
                recentNotifs.length > 0
                  ? recentNotifs
                      .map(
                        (n) => `
                  <div class="notification-item ${n.read ? "read" : "unread"}" data-request-id="${escapeHtml(n.requestId || "")}">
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
                  : `<div class="empty-state-card"><p class="empty-text">No recent maintenance activity recorded.</p></div>`
              }
            </div>
          </section>

          <section class="closed-panel">
            <div class="section-title-row">
              <h2 class="section-heading">Recently Closed</h2>
              <span class="count-pill">${closedRequests.length}</span>
            </div>
            <div class="requests-list">
              ${
                closedRequests.length > 0
                  ? closedRequests.slice(0, 3).map((r) => renderRequestCard(r)).join("")
                  : `
                  <div class="empty-state-card">
                    <div class="empty-icon">${ICONS.requests}</div>
                    <h3 class="empty-title">No closed requests yet</h3>
                    <p class="empty-text">Completed and verified requests will appear here.</p>
                  </div>
                `
              }
            </div>
          </section>
        </div>
      </section>
    `;

    const ctaBtn = container.querySelector("#btn-open-raise-request");
    if (ctaBtn) {
      ctaBtn.addEventListener("click", () => AppNavigation.navigateTo("resident-raise"));
    }

    const emptyRaiseBtn = container.querySelector("#btn-empty-raise");
    if (emptyRaiseBtn) {
      emptyRaiseBtn.addEventListener("click", () => AppNavigation.navigateTo("resident-raise"));
    }

    const seeAllBtn = container.querySelector("#btn-see-all-requests");
    if (seeAllBtn) {
      seeAllBtn.addEventListener("click", () => AppNavigation.navigateTo("resident-requests"));
    }

    const allNotifsBtn = container.querySelector("#btn-view-all-notifs");
    if (allNotifsBtn) {
      allNotifsBtn.addEventListener("click", () => AppNavigation.navigateTo("resident-notifs"));
    }

    container.querySelectorAll(".request-card").forEach((card) => {
      card.addEventListener("click", () => {
        const reqId = card.getAttribute("data-request-id");
        AppNavigation.navigateTo("resident-details", { requestId: reqId });
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const reqId = card.getAttribute("data-request-id");
          AppNavigation.navigateTo("resident-details", { requestId: reqId });
        }
      });
    });

    container.querySelectorAll("#resident-recent-activity .notification-item[data-request-id]").forEach((item) => {
      const reqId = item.getAttribute("data-request-id");
      if (reqId) {
        item.addEventListener("click", () => {
          AppNavigation.navigateTo("resident-details", { requestId: reqId });
        });
      }
    });
  },

  /**
   * Unified, Accessible Maintenance Request Form
   */
  renderRaiseRequest(container) {
    const user = FixMyFlatState.currentUser;
    let photoUrl = null;
    let photoName = null;

    const categories = [
      { id: "Plumbing", name: "Plumbing", desc: "Taps, leakages, geysers, flush", icon: ICONS.droplet },
      { id: "Electrical", name: "Electrical", desc: "Switches, MCB tripping, fan, lights", icon: ICONS.zap },
      { id: "Lifts", name: "Lifts", desc: "Lift door, elevator car, intercom", icon: ICONS.elevator },
      { id: "Housekeeping", name: "Housekeeping", desc: "Corridor cleaning, chute, pest control", icon: ICONS.sparkle }
    ];

    container.innerHTML = `
      <section class="form-page-container animate-fade-in" data-testid="raise-request-page">
        <div class="details-top-bar">
          <button type="button" class="btn btn-ghost btn-sm" id="btn-form-back">
            ${ICONS.arrowLeft}
            <span>Back to Dashboard</span>
          </button>
          <span class="step-badge">Maintenance Request</span>
        </div>

        <div class="form-card">
          <header class="form-card-header">
            <h1 class="screen-title">Submit Maintenance Request</h1>
            <p class="screen-subtitle">Provide accurate details so the facility team can dispatch the right specialist.</p>
          </header>

          <form id="maintenance-request-form" data-testid="maintenance-request-form" class="mt-4" novalidate>
            <!-- Category Quick Selection + Accessible Select -->
            <div class="form-group">
              <label for="req-category" class="form-label">Maintenance Category <span class="text-danger" aria-hidden="true">*</span></label>
              <div class="category-selection-grid mb-3" role="group" aria-label="Category quick select">
                ${categories
                  .map(
                    (cat) => `
                  <button type="button" class="category-card" data-cat-id="${cat.id}" data-testid="category-card-${cat.id.toLowerCase()}">
                    <div class="category-card-icon">${cat.icon}</div>
                    <div class="category-card-info">
                      <span class="category-card-title">${cat.name}</span>
                      <span class="category-card-desc">${cat.desc}</span>
                    </div>
                    <div class="category-check">${ICONS.check}</div>
                  </button>
                `
                  )
                  .join("")}
              </div>

              <select id="req-category" data-testid="req-category-select" class="filter-select" aria-required="true" aria-describedby="req-category-error" required>
                <option value="">-- Select a Category --</option>
                ${categories.map((cat) => `<option value="${cat.id}">${cat.name}</option>`).join("")}
              </select>
              <div id="req-category-error" data-testid="req-category-error" class="form-error-msg hidden" role="alert"></div>
            </div>

            <!-- Two-column Row: Issue Title + Apartment Location -->
            <div class="form-grid-two">
              <div class="form-group">
                <label for="req-title" class="form-label">Issue Title <span class="text-danger" aria-hidden="true">*</span></label>
                <input
                  type="text"
                  id="req-title"
                  data-testid="req-title-input"
                  class="form-input"
                  placeholder="e.g., Kitchen sink tap leaking"
                  required
                  aria-required="true"
                  aria-describedby="req-title-error"
                />
                <div id="req-title-error" data-testid="req-title-error" class="form-error-msg hidden" role="alert"></div>
              </div>

              <div class="form-group">
                <label for="req-location" class="form-label">Apartment / Location <span class="text-danger" aria-hidden="true">*</span></label>
                <input
                  type="text"
                  id="req-location"
                  data-testid="req-location-input"
                  class="form-input"
                  value="${escapeHtml(user.flat)}"
                  placeholder="e.g., A-1204"
                  required
                  aria-required="true"
                  aria-describedby="req-location-error"
                />
                <div id="req-location-error" data-testid="req-location-error" class="form-error-msg hidden" role="alert"></div>
              </div>
            </div>

            <!-- Detailed Description -->
            <div class="form-group">
              <label for="req-desc" class="form-label">Detailed Description <span class="text-danger" aria-hidden="true">*</span></label>
              <textarea
                id="req-desc"
                data-testid="req-desc-input"
                class="form-textarea"
                rows="4"
                placeholder="Describe the issue, exact location inside the apartment, and any helpful access instructions..."
                required
                aria-required="true"
                aria-describedby="req-desc-error"
              ></textarea>
              <div id="req-desc-error" data-testid="req-desc-error" class="form-error-msg hidden" role="alert"></div>
            </div>

            <!-- Priority Selection -->
            <div class="form-group">
              <label class="form-label">Priority Level</label>
              <div class="priority-selector">
                <label class="priority-option selected" data-testid="priority-normal">
                  <input type="radio" name="priority" value="Normal" checked />
                  <div class="priority-option-content">
                    <div class="priority-header-row">
                      <span class="priority-radio-dot"></span>
                      <strong class="priority-label">Normal Priority</strong>
                    </div>
                    <span class="priority-sla">Standard resolution target: Within 2 days (48 hours)</span>
                  </div>
                </label>

                <label class="priority-option priority-emergency-option" data-testid="priority-emergency">
                  <input type="radio" name="priority" value="Emergency" />
                  <div class="priority-option-content">
                    <div class="priority-header-row">
                      <span class="priority-radio-dot"></span>
                      <strong class="priority-label">Emergency</strong>
                    </div>
                    <span class="priority-sla">4-hour critical SLA (Water burst, electrical hazard, lift fault)</span>
                  </div>
                </label>
              </div>
            </div>

            <!-- Photo Attachment (Disabled on Free Spark Plan) -->
            <div class="form-group">
              <label class="form-label">Photo Attachment (Unavailable)</label>
              <div class="photo-upload-zone photo-upload-disabled" id="photo-dropzone" data-testid="photo-upload-unavailable">
                <div class="upload-placeholder" id="upload-placeholder-view">
                  <div class="upload-icon">${ICONS.camera}</div>
                  <p class="upload-text"><strong>Photo uploads are currently unavailable.</strong></p>
                  <span class="upload-subtext">Maintenance requests can still be submitted without an image (cloud storage is disabled on the free Spark plan).</span>
                  <input type="file" id="file-photo-input" accept="image/*" class="file-hidden-input" disabled aria-disabled="true" />
                </div>
              </div>
            </div>

            <div id="request-submit-error" data-testid="request-submit-error" class="auth-error-alert hidden" role="alert"></div>

            <!-- Form Actions -->
            <div class="form-actions-bar">
              <button type="button" class="btn btn-secondary" id="btn-cancel-request" data-testid="cancel-request-btn">
                Cancel
              </button>
              <button type="submit" class="btn btn-primary btn-lg" id="btn-submit-request" data-testid="submit-request-btn">
                Submit Request
              </button>
            </div>
          </form>
        </div>
      </section>
    `;

    const formEl = container.querySelector("#maintenance-request-form");
    const categorySelect = container.querySelector("#req-category");
    const categoryCards = container.querySelectorAll(".category-card");
    const categoryError = container.querySelector("#req-category-error");
    const titleInput = container.querySelector("#req-title");
    const titleError = container.querySelector("#req-title-error");
    const locationInput = container.querySelector("#req-location");
    const locationError = container.querySelector("#req-location-error");
    const descInput = container.querySelector("#req-desc");
    const descError = container.querySelector("#req-desc-error");

    const syncCategoryCards = (catVal) => {
      categoryCards.forEach((c) => {
        c.classList.toggle("selected", c.getAttribute("data-cat-id") === catVal);
      });
      if (catVal) {
        categorySelect.classList.remove("is-invalid");
        categorySelect.removeAttribute("aria-invalid");
        if (categoryError) categoryError.classList.add("hidden");
      }
    };

    categoryCards.forEach((card) => {
      card.addEventListener("click", () => {
        const val = card.getAttribute("data-cat-id");
        categorySelect.value = val;
        syncCategoryCards(val);
      });
    });

    categorySelect.addEventListener("change", () => {
      syncCategoryCards(categorySelect.value);
    });

    const clearFieldError = (input, errorEl) => {
      if (!input) return;
      input.addEventListener("input", () => {
        input.classList.remove("is-invalid");
        input.removeAttribute("aria-invalid");
        if (errorEl) errorEl.classList.add("hidden");
      });
    };

    clearFieldError(titleInput, titleError);
    clearFieldError(locationInput, locationError);
    clearFieldError(descInput, descError);

    container.querySelectorAll("input[name='priority']").forEach((input) => {
      input.addEventListener("change", () => {
        container.querySelectorAll(".priority-option").forEach((po) => po.classList.remove("selected"));
        input.closest(".priority-option").classList.add("selected");
      });
    });

    // Persistent photo uploads are intentionally disabled on the Spark plan (never store Base64 in Firestore)
    const dropzone = container.querySelector("#photo-dropzone");
    if (dropzone) {
      dropzone.addEventListener("click", () => {
        showToast("Photo uploads are currently unavailable. Maintenance requests can still be submitted without an image.", "info");
      });
    }

    // Cancel and Back buttons
    const goBack = () => AppNavigation.navigateTo("resident-home");
    const backBtn = container.querySelector("#btn-form-back");
    const cancelBtn = container.querySelector("#btn-cancel-request");
    if (backBtn) backBtn.addEventListener("click", goBack);
    if (cancelBtn) cancelBtn.addEventListener("click", goBack);

    // Form submit with inline validation and strict async Cloud Firestore confirmation
    if (formEl) {
      let isSubmitting = false;
      formEl.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        const submitErrorBanner = container.querySelector("#request-submit-error");
        const submitBtn = container.querySelector("#btn-submit-request");
        if (submitErrorBanner) {
          submitErrorBanner.textContent = "";
          submitErrorBanner.classList.add("hidden");
        }

        let isValid = true;
        let firstInvalidEl = null;

        const categoryVal = categorySelect ? categorySelect.value.trim() : "";
        const titleVal = titleInput ? titleInput.value.trim() : "";
        const locationVal = locationInput ? locationInput.value.trim() : "";
        const descVal = descInput ? descInput.value.trim() : "";
        const priorityRadio = container.querySelector("input[name='priority']:checked");
        const priorityVal = priorityRadio ? priorityRadio.value : "Normal";

        if (!categoryVal) {
          categorySelect.classList.add("is-invalid");
          categorySelect.setAttribute("aria-invalid", "true");
          if (categoryError) {
            categoryError.textContent = "Please select a maintenance category.";
            categoryError.classList.remove("hidden");
          }
          if (!firstInvalidEl) firstInvalidEl = categorySelect;
          isValid = false;
        }

        if (!titleVal) {
          titleInput.classList.add("is-invalid");
          titleInput.setAttribute("aria-invalid", "true");
          if (titleError) {
            titleError.textContent = "Please enter an issue title (e.g., Kitchen tap leaking).";
            titleError.classList.remove("hidden");
          }
          if (!firstInvalidEl) firstInvalidEl = titleInput;
          isValid = false;
        }

        if (!locationVal) {
          locationInput.classList.add("is-invalid");
          locationInput.setAttribute("aria-invalid", "true");
          if (locationError) {
            locationError.textContent = "Please enter your apartment number or location.";
            locationError.classList.remove("hidden");
          }
          if (!firstInvalidEl) firstInvalidEl = locationInput;
          isValid = false;
        }

        if (!descVal) {
          descInput.classList.add("is-invalid");
          descInput.setAttribute("aria-invalid", "true");
          if (descError) {
            descError.textContent = "Please provide a detailed description of the issue.";
            descError.classList.remove("hidden");
          }
          if (!firstInvalidEl) firstInvalidEl = descInput;
          isValid = false;
        }

        if (!isValid) {
          if (firstInvalidEl) firstInvalidEl.focus();
          showToast("Please complete all required fields before submitting.", "warning");
          return;
        }

        isSubmitting = true;
        const originalBtnText = submitBtn ? submitBtn.textContent : "Submit Request";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Submitting...";
        }

        try {
          const createdReq = await FixMyFlatState.createRequest({
            title: titleVal,
            category: categoryVal,
            description: descVal,
            priority: priorityVal,
            flat: locationVal,
            tower: user.tower || "Tower A"
          });

          if (createdReq) {
            showToast(`Request #${createdReq.id} submitted successfully`, "success");
            this.renderSuccessCard(container, createdReq);
          }
        } catch (err) {
          const errMsg = (err && err.message) || "Unable to save maintenance request. Please try again.";
          if (submitErrorBanner) {
            submitErrorBanner.textContent = errMsg;
            submitErrorBanner.classList.remove("hidden");
          }
          showToast(errMsg, "error");
        } finally {
          isSubmitting = false;
          if (submitBtn && document.body.contains(submitBtn)) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }
        }
      });
    }
  },

  renderSuccessCard(container, createdReq) {
    container.innerHTML = `
      <div class="submission-success-card animate-fade-in" data-testid="request-success-card">
        <div class="success-checkmark-circle">
          <svg class="checkmark-svg" viewBox="0 0 52 52">
            <circle class="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
            <path class="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
          </svg>
        </div>

        <h2 class="success-title">Maintenance Request Submitted</h2>
        <div class="success-id-pill" data-testid="created-request-id">#${escapeHtml(createdReq.id)}</div>
        <p class="success-message">
          Your request has been logged and routed to the Greenwood Palms facility dispatch desk.
        </p>

        <div class="success-details-box">
          <div class="box-row">
            <span class="box-label">Issue Title</span>
            <span class="box-val font-semibold">${escapeHtml(createdReq.title)}</span>
          </div>
          <div class="box-row">
            <span class="box-label">Category</span>
            <span class="box-val">${escapeHtml(createdReq.category)}</span>
          </div>
          <div class="box-row">
            <span class="box-label">Location</span>
            <span class="box-val">${escapeHtml(createdReq.flat)}</span>
          </div>
          <div class="box-row">
            <span class="box-label">Status</span>
            <span class="box-val">${renderStatusBadge(createdReq.status)}</span>
          </div>
          <div class="box-row">
            <span class="box-label">Target SLA</span>
            <span class="box-val font-semibold">${escapeHtml(createdReq.targetDeadline)}</span>
          </div>
        </div>

        <div class="success-actions">
          <button type="button" class="btn btn-primary btn-block" id="btn-view-created-request" data-testid="view-created-request-btn">
            View Request Tracking
          </button>
          <button type="button" class="btn btn-secondary btn-block mt-3" id="btn-return-home" data-testid="return-dashboard-btn">
            Return to Dashboard
          </button>
        </div>
      </div>
    `;

    const viewBtn = container.querySelector("#btn-view-created-request");
    if (viewBtn) {
      viewBtn.addEventListener("click", () => {
        AppNavigation.navigateTo("resident-details", { requestId: createdReq.id });
      });
    }

    const homeBtn = container.querySelector("#btn-return-home");
    if (homeBtn) {
      homeBtn.addEventListener("click", () => {
        AppNavigation.navigateTo("resident-home");
      });
    }
  },

  /**
   * Request Tracking & Details Screen
   */
  renderDetails(container, requestId) {
    const req = FixMyFlatState.getRequestById(requestId);
    if (!req) {
      container.innerHTML = `
        <div class="empty-state-card">
          <p>Request not found.</p>
          <button type="button" class="btn btn-secondary" id="btn-notfound-home">Return to Dashboard</button>
        </div>
      `;
      const nfBtn = container.querySelector("#btn-notfound-home");
      if (nfBtn) nfBtn.addEventListener("click", () => AppNavigation.navigateTo("resident-home"));
      return;
    }

    const isEmergency = req.priority === "Emergency";
    const isCompleted = req.status === "Completed";
    const isClosed = req.status === "Closed";

    container.innerHTML = `
      <div class="details-screen animate-fade-in" data-testid="resident-request-details">
        <div class="details-top-bar">
          <button type="button" class="btn btn-ghost btn-sm" id="btn-details-back" aria-label="Go back">
            ${ICONS.arrowLeft}
            <span>Back</span>
          </button>
          <div class="details-header-title">
            <span class="details-id">#${escapeHtml(req.id)}</span>
          </div>
          <div class="details-status-badge">
            ${renderStatusBadge(req.status)}
          </div>
        </div>

        ${
          isEmergency
            ? `
          <div class="emergency-banner-strip">
            <span class="banner-icon">${ICONS.alertTriangle}</span>
            <div class="banner-text">
              <strong>Emergency Request</strong>
              <span class="banner-sub">${escapeHtml(req.emergencyHoursRemaining || "4-Hour Priority SLA")}</span>
            </div>
          </div>
        `
            : ""
        }

        <div class="details-card">
          <div class="details-meta-line">
            <span class="cat-pill">${getCategoryIcon(req.category)} ${escapeHtml(req.category)}</span>
            <span class="priority-pill ${isEmergency ? "pill-emergency" : "pill-normal"}">${escapeHtml(req.priority)}</span>
            <span class="text-xs text-secondary">Flat ${escapeHtml(req.flat)}</span>
          </div>
          <h1 class="details-title">${escapeHtml(req.title)}</h1>
          <p class="details-desc">${escapeHtml(req.description || "No additional notes provided.")}</p>

          ${
            req.photoUrl
              ? `
            <div class="details-photo-box">
              <span class="photo-box-label">Attached Photo:</span>
              <img src="${req.photoUrl}" alt="Attached issue photo" class="details-photo-img" />
            </div>
          `
              : ""
          }

          <div class="details-timestamp-info">
            <span>Raised: ${escapeHtml(req.createdAt)}</span>
            <span>Target: ${escapeHtml(req.targetDeadline)}</span>
          </div>
        </div>

        <div class="details-card">
          <h3 class="card-section-label">Assigned Technician</h3>
          ${
            req.technicianName && req.technicianName !== "Unassigned"
              ? `
            <div class="tech-info-row">
              <div class="tech-avatar">${escapeHtml(req.technicianName.charAt(0))}</div>
              <div class="tech-details">
                <strong class="tech-name">${escapeHtml(req.technicianName)}</strong>
                <span class="tech-role">${escapeHtml(req.technicianSpecialty || req.category)} Specialist</span>
              </div>
              <a href="tel:+919811054321" class="btn btn-secondary btn-sm tech-call-btn">
                ${ICONS.phone}
                <span>Call</span>
              </a>
            </div>
          `
              : `
            <div class="tech-unassigned-notice">
              <div class="unassigned-icon">${ICONS.clock}</div>
              <p>Technician assignment in progress by facility supervisor.</p>
            </div>
          `
          }
        </div>

        <div class="details-card">
          <h3 class="card-section-label">Request Timeline</h3>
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

        <div class="details-actions-area">
          ${
            isCompleted
              ? `
            <div class="awaiting-closure-card">
              <div class="prompt-icon">${ICONS.clock}</div>
              <div class="prompt-text">
                <strong>Work Completed</strong>
                <p>The technician has completed the work. Your request is awaiting Facility Manager closure.</p>
              </div>
            </div>
          `
              : ""
          }

          ${
            isClosed && !req.rating
              ? `
            <div class="rate-prompt-card">
              <div class="prompt-icon">${ICONS.star}</div>
              <div class="prompt-text">
                <strong>Request Closed</strong>
                <p>The Facility Manager has closed this request. Please rate your experience.</p>
              </div>
              <button type="button" class="btn btn-primary" id="btn-open-rating">
                Rate Service
              </button>
            </div>
          `
              : ""
          }

          ${
            isClosed && req.rating
              ? `
            <div class="completed-rating-card">
              <div class="rating-header">
                <strong>Your Rating &amp; Review</strong>
                <div class="rated-stars">${renderStarRating(req.rating, false)}</div>
              </div>
              ${req.feedback ? `<p class="rated-feedback">"${escapeHtml(req.feedback)}"</p>` : ""}
            </div>
          `
              : ""
          }
        </div>
      </div>
    `;

    const backBtn = container.querySelector("#btn-details-back");
    if (backBtn) {
      backBtn.addEventListener("click", () => AppNavigation.navigateTo("resident-requests"));
    }

    const rateBtn = container.querySelector("#btn-open-rating");
    if (rateBtn) {
      rateBtn.addEventListener("click", () => {
        this.openRatingModal(req);
      });
    }
  },

  /**
   * My Requests Tab Screen
   */
  renderRequestsList(container) {
    const user = FixMyFlatState.currentUser;
    const allRequests = FixMyFlatState.getRequests();
    const residentRequests = allRequests.filter((r) =>
      r.residentUid ? r.residentUid === user.uid : (r.flat === user.flat || r.residentName === user.name)
    );

    container.innerHTML = `
      <section class="my-requests-screen animate-fade-in" data-testid="resident-requests-page">
        <header class="screen-header-row">
          <div>
            <h1 class="screen-title">My Requests</h1>
            <p class="screen-subtitle">Track and review all maintenance for Flat ${escapeHtml(user.flat)}</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-new-req-top">
            ${ICONS.plus}
            <span>New Request</span>
          </button>
        </header>

        <div class="filter-bar-inline mt-4">
          <div class="tabs-segmented" role="tablist">
            <button type="button" class="tab-item active" data-filter="all" role="tab">All (${residentRequests.length})</button>
            <button type="button" class="tab-item" data-filter="active" role="tab">Active (${residentRequests.filter((r) => r.status !== "Closed").length})</button>
            <button type="button" class="tab-item" data-filter="closed" role="tab">Closed (${residentRequests.filter((r) => r.status === "Closed").length})</button>
          </div>

          <div class="search-input-wrap search-inline-sm">
            <span class="search-icon">${ICONS.search}</span>
            <input type="text" id="resident-search-input" class="search-input" placeholder="Search requests..." />
          </div>
        </div>

        <div class="requests-list mt-4" id="filtered-requests-container"></div>
      </section>
    `;

    const containerList = container.querySelector("#filtered-requests-container");
    const tabs = container.querySelectorAll(".tab-item");
    const searchInput = container.querySelector("#resident-search-input");
    let currentTab = "all";

    const updateFilter = () => {
      const q = searchInput ? searchInput.value.toLowerCase().trim() : "";
      let filtered = residentRequests;
      if (currentTab === "active") filtered = filtered.filter((r) => r.status !== "Closed");
      if (currentTab === "closed") filtered = filtered.filter((r) => r.status === "Closed");
      if (q) {
        filtered = filtered.filter(
          (r) =>
            (r.id || "").toLowerCase().includes(q) ||
            (r.title || "").toLowerCase().includes(q) ||
            (r.category || "").toLowerCase().includes(q)
        );
      }

      if (filtered.length === 0) {
        containerList.innerHTML = `
          <div class="empty-state-card">
            <div class="empty-icon">${ICONS.requests}</div>
            <h3 class="empty-title">No matching requests</h3>
            <p class="empty-text">There are no maintenance requests matching your current filter.</p>
          </div>
        `;
      } else {
        containerList.innerHTML = filtered.map((r) => renderRequestCard(r)).join("");
        containerList.querySelectorAll(".request-card").forEach((card) => {
          card.addEventListener("click", () => {
            const reqId = card.getAttribute("data-request-id");
            AppNavigation.navigateTo("resident-details", { requestId: reqId });
          });
        });
      }
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        currentTab = tab.getAttribute("data-filter");
        updateFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", updateFilter);
    }

    const newReqBtn = container.querySelector("#btn-new-req-top");
    if (newReqBtn) {
      newReqBtn.addEventListener("click", () => AppNavigation.navigateTo("resident-raise"));
    }

    updateFilter();
  },

  /**
   * Rating Modal Flow
   */
  openRatingModal(req) {
    let selectedRating = 5;

    const modalContent = `
      <div class="rating-modal-content">
        <div class="rating-check-badge">${ICONS.check}</div>
        <h3 class="rating-modal-title">Request Closed</h3>
        <p class="rating-modal-sub">How was the service for "${escapeHtml(req.title)}"?</p>

        <div id="modal-star-container" class="mt-4">
          ${renderStarRating(5, true)}
        </div>

        <div class="rating-feedback-area mt-4">
          <label for="rating-comment" class="form-label">Optional comments / feedback</label>
          <textarea id="rating-comment" class="form-textarea" rows="3" placeholder="Share feedback about the technician and repair quality..."></textarea>
        </div>
      </div>
    `;

    openModal({
      title: "Rate Service",
      contentHtml: modalContent,
      onRender: (modalEl) => {
        const starContainer = modalEl.querySelector("#modal-star-container");
        initStarRatingEvents(starContainer, (val) => {
          selectedRating = val;
        });
      },
      buttons: [
        { label: "Cancel", className: "btn-secondary" },
        {
          label: "Submit Rating",
          className: "btn-primary",
          id: "btn-submit-rating",
          onClick: async () => {
            const commentInput = document.getElementById("rating-comment");
            const feedback = commentInput ? commentInput.value.trim() : "";

            try {
              await FixMyFlatState.submitRating(req.id, selectedRating, feedback);
              showToast("Thank you! Your rating has been recorded.", "success");

              const appContent = document.getElementById("main-app-content");
              if (appContent) this.renderDetails(appContent, req.id);
              return true;
            } catch (err) {
              showToast((err && err.message) || "Failed to save rating.", "error");
              return false;
            }
          }
        }
      ]
    });
  },

  /**
   * Profile Screen
   */
  renderProfile(container) {
    const user = FixMyFlatState.currentUser;
    container.innerHTML = `
      <section class="profile-screen animate-fade-in">
        <header class="screen-header">
          <h1 class="screen-title">Resident Profile</h1>
          <p class="screen-subtitle">Apartment details and township contacts</p>
        </header>

        <div class="profile-card mt-4">
          <div class="profile-avatar-row">
            <div class="profile-avatar">${escapeHtml(user.name.charAt(0))}</div>
            <div>
              <h2 class="profile-name">${escapeHtml(user.name)}</h2>
              <span class="badge-assigned status-badge">${escapeHtml(user.role)}</span>
            </div>
          </div>

          <div class="profile-details-list">
            <div class="profile-row">
              <span class="p-label">Flat Number</span>
              <span class="p-val font-semibold">${escapeHtml(user.flat)}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Tower</span>
              <span class="p-val">${escapeHtml(user.tower)}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Registered Phone</span>
              <span class="p-val">${escapeHtml(user.phone)}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Email</span>
              <span class="p-val">${escapeHtml(user.email)}</span>
            </div>
          </div>
        </div>

        <div class="profile-card mt-4">
          <h3 class="card-section-label">Township Emergency Helpdesk</h3>
          <p class="text-secondary text-sm mb-3">For major water pipeline burst, gas leak, or electrical fire hazard:</p>
          <div class="emergency-contact-box">
            <div>
              <strong>Central Control Room</strong>
              <div class="text-sm text-secondary">Available 24x7</div>
            </div>
            <a href="tel:0222849100" class="btn btn-secondary btn-sm">Call Ext 100</a>
          </div>
        </div>

        ${
          !(window.FirebaseBackend && window.FirebaseBackend.isCloudEnabled)
            ? `
        <div class="profile-card mt-4">
          <h3 class="card-section-label">Demo Controls</h3>
          <p class="text-secondary text-sm mb-3">Restore requests, technicians, and notifications back to the default demo state.</p>
          <button type="button" class="btn btn-secondary btn-block text-danger" id="btn-reset-demo">
            Reset Demo Data
          </button>
        </div>
        `
            : ""
        }
      </section>
    `;

    const resetBtn = container.querySelector("#btn-reset-demo");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        FixMyFlatState.resetDemoData(true);
        showToast("Demo data restored to initial state", "info");
      });
    }
  },

  /**
   * Notifications Screen
   */
  renderNotifications(container) {
    const notifs = FixMyFlatState.notifications;

    container.innerHTML = `
      <section class="notifications-screen animate-fade-in">
        <header class="screen-header-row">
          <div>
            <h1 class="screen-title">Notifications</h1>
            <p class="screen-subtitle">Service updates and maintenance alerts</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-mark-all-read">
            Mark all read
          </button>
        </header>

        <div class="notifs-list mt-4">
          ${
            notifs.length > 0
              ? notifs
                  .map(
                    (n) => `
            <div class="notification-item ${n.read ? "read" : "unread"}" data-request-id="${escapeHtml(n.requestId || "")}">
              <div class="notif-dot-wrap">
                <span class="notif-dot ${escapeHtml(n.type)}"></span>
              </div>
              <div class="notif-content">
                <div class="notif-header">
                  <h3 class="notif-title">${escapeHtml(n.title)}</h3>
                  <span class="notif-time">${escapeHtml(n.time)}</span>
                </div>
                <p class="notif-body">${escapeHtml(n.message)}</p>
                ${n.requestId ? `<span class="notif-link">View Request #${escapeHtml(n.requestId)} →</span>` : ""}
              </div>
            </div>
          `
                  )
                  .join("")
              : `
            <div class="empty-state-card">
              <p>No notifications at this time.</p>
            </div>
          `
          }
        </div>
      </section>
    `;

    const markReadBtn = container.querySelector("#btn-mark-all-read");
    if (markReadBtn) {
      markReadBtn.addEventListener("click", async () => {
        markReadBtn.disabled = true;
        try {
          await FixMyFlatState.markAllNotificationsRead();
          showToast("All notifications marked as read", "info");
          this.renderNotifications(container);
        } catch (err) {
          showToast((err && err.message) || "Unable to update notifications.", "error");
          markReadBtn.disabled = false;
        }
      });
    }

    container.querySelectorAll(".notification-item").forEach((item) => {
      item.addEventListener("click", () => {
        const reqId = item.getAttribute("data-request-id");
        if (reqId) {
          AppNavigation.navigateTo("resident-details", { requestId: reqId });
        }
      });
    });
  }
};
