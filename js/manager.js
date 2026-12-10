/**
 * FixMyFlat - Facility Manager Experience
 * Operations Dashboard, Request Management Table & Filters,
 * Technician Assignment Interface, Escalations Monitor, Reports, Profile
 */

const ManagerModule = {
  filters: {
    search: "",
    status: "All",
    priority: "All",
    category: "All"
  },

  /**
   * Shared helper to render the request management table (desktop) and cards (mobile)
   */
  renderRequestsTableHtml(requests, emptyMessage = "No requests available.") {
    if (!requests || requests.length === 0) {
      return `
        <div class="empty-state-card" data-testid="manager-empty-requests">
          <div class="empty-icon">${ICONS.requests}</div>
          <h3 class="empty-title">No matching requests found</h3>
          <p class="empty-text">${escapeHtml(emptyMessage)}</p>
        </div>
      `;
    }

    return `
      <table class="clean-table desktop-only" data-testid="requests-table">
        <thead>
          <tr>
            <th>Request ID</th>
            <th>Issue Summary</th>
            <th>Apartment</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Technician</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${requests
            .map((req) => {
              const isUnassigned = !req.technicianId || req.technicianName === "Unassigned" || req.status === "Created";
              const actionLabel = req.status === "Completed" ? "Close" : isUnassigned ? "Assign" : "Manage";
              return `
                <tr data-request-id="${escapeHtml(req.id)}" data-testid="manager-row-${escapeHtml(req.id)}">
                  <td class="font-mono font-semibold">#${escapeHtml(req.id)}</td>
                  <td class="td-title-cell">
                    <span class="cell-title">${escapeHtml(req.title)}</span>
                    <span class="cell-sub">${escapeHtml(req.createdAt)}</span>
                  </td>
                  <td><strong>${escapeHtml(req.flat)}</strong></td>
                  <td>
                    <span class="td-category">${getCategoryIcon(req.category)} ${escapeHtml(req.category)}</span>
                  </td>
                  <td>
                    <span class="priority-pill ${req.priority === "Emergency" ? "pill-emergency" : "pill-normal"}">
                      ${escapeHtml(req.priority)}
                    </span>
                  </td>
                  <td data-testid="row-tech-${escapeHtml(req.id)}">
                    ${
                      req.technicianName && req.technicianName !== "Unassigned"
                        ? `<span class="td-tech">${escapeHtml(req.technicianName)}</span>`
                        : `<span class="td-unassigned">Unassigned</span>`
                    }
                  </td>
                  <td>${renderStatusBadge(req.status)}</td>
                  <td>
                    <button
                      type="button"
                      class="btn ${isUnassigned ? "btn-primary" : "btn-secondary"} btn-xs btn-table-action"
                      data-request-id="${escapeHtml(req.id)}"
                      data-testid="manage-request-${escapeHtml(req.id)}"
                    >
                      ${actionLabel}
                    </button>
                  </td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>

      <div class="mobile-only-list mobile-only">
        ${requests.map((req) => renderRequestCard(req)).join("")}
      </div>
    `;
  },

  bindTableActions(scope) {
    if (!scope) return;

    scope.querySelectorAll("tbody tr[data-request-id]").forEach((tr) => {
      tr.addEventListener("click", () => {
        const id = tr.getAttribute("data-request-id");
        if (id) this.openRequestActionModal(id);
      });
    });

    scope.querySelectorAll(".btn-table-action").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.getAttribute("data-request-id");
        if (id) this.openRequestActionModal(id);
      });
    });

    scope.querySelectorAll(".request-card").forEach((card) => {
      card.addEventListener("click", () => {
        const id = card.getAttribute("data-request-id");
        if (id) this.openRequestActionModal(id);
      });
    });
  },

  renderDashboard(container) {
    const allRequests = FixMyFlatState.getRequests();
    const totalCount = allRequests.length;
    const pendingCount = allRequests.filter((r) => r.status === "Created").length;
    const assignedCount = allRequests.filter((r) =>
      ["Assigned", "Accepted", "In Progress", "Escalated"].includes(r.status)
    ).length;
    const completedCount = allRequests.filter((r) =>
      ["Completed", "Closed"].includes(r.status)
    ).length;

    const escalations = allRequests.filter((r) => r.status === "Escalated");
    const recentNotifs = FixMyFlatState.notifications.slice(0, 5);

    container.innerHTML = `
      <section class="manager-dashboard animate-fade-in" data-testid="manager-dashboard">
        <header class="dashboard-header-row">
          <div>
            <div class="mgr-badge">Operations &amp; Estate Management</div>
            <h1 class="mgr-title">Facility Manager Dashboard</h1>
            <p class="mgr-subtitle">Greenwood Palms Estate · Dispatch, SLA monitoring &amp; closure control</p>
          </div>
          <button type="button" class="btn btn-primary" id="btn-mgr-manage-all" data-testid="manager-all-requests-btn">
            ${ICONS.requests}
            <span>All Requests</span>
          </button>
        </header>

        <!-- Dynamic Operational KPIs -->
        <div class="metrics-grid mt-4" data-testid="manager-stats-grid">
          <div class="metric-card">
            <span class="metric-value" id="stat-manager-total" data-testid="manager-stat-total">${totalCount}</span>
            <span class="metric-label">Total Requests</span>
            <span class="metric-sub text-muted">Active registry</span>
          </div>

          <div class="metric-card">
            <span class="metric-value text-warning" id="stat-manager-pending" data-testid="manager-stat-pending">${pendingCount}</span>
            <span class="metric-label">Pending Assignment</span>
            <span class="metric-sub text-muted">Awaiting technician dispatch</span>
          </div>

          <div class="metric-card">
            <span class="metric-value text-navy" id="stat-manager-assigned" data-testid="manager-stat-assigned">${assignedCount}</span>
            <span class="metric-label">Assigned &amp; Active</span>
            <span class="metric-sub text-muted">In technician workflow</span>
          </div>

          <div class="metric-card">
            <span class="metric-value text-success" id="stat-manager-completed" data-testid="manager-stat-completed">${completedCount}</span>
            <span class="metric-label">Completed &amp; Closed</span>
            <span class="metric-sub text-muted">Verified resolutions</span>
          </div>
        </div>

        <!-- Escalated Notice Alert -->
        ${
          escalations.length > 0
            ? `
          <div class="escalation-alert-banner">
            <div class="alert-banner-left">
              <span class="alert-icon-badge">${ICONS.alertTriangle}</span>
              <div>
                <strong>${escalations.length} Escalated Maintenance ${escalations.length === 1 ? "Request" : "Requests"}</strong>
                <p>Emergency 4-hour SLA threshold exceeded or priority supervisor intervention required.</p>
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-view-escalations">
              Review Escalations
            </button>
          </div>
        `
            : ""
        }

        <!-- Request Management Table Section -->
        <section class="mgr-section mt-6">
          <div class="section-title-row">
            <div class="section-title-left">
              <h2 class="section-heading">Request Management Queue</h2>
              <span class="count-pill">${allRequests.length}</span>
            </div>
            <button type="button" class="btn-link" id="btn-mgr-view-all">Open advanced filters →</button>
          </div>

          <div id="mgr-dashboard-table" class="table-responsive" data-testid="manager-request-table">
            ${this.renderRequestsTableHtml(allRequests, "No maintenance requests have been logged yet.")}
          </div>
        </section>

        <!-- Available Technicians & Recent Activity -->
        <div class="resident-two-col mt-6">
          <section class="mgr-section">
            <div class="section-title-row">
              <h2 class="section-heading">Technician Availability</h2>
              <span class="count-pill">${FixMyFlatState.technicians.length} staff</span>
            </div>
            <div class="tech-duty-grid tech-duty-grid-compact" id="mgr-technicians-grid" data-testid="manager-technicians-list">
              ${FixMyFlatState.technicians
                .map(
                  (t) => `
                <div class="tech-duty-card">
                  <div class="duty-avatar">${escapeHtml(t.name.charAt(0))}</div>
                  <div class="duty-info">
                    <div class="duty-top-row">
                      <strong class="duty-name">${escapeHtml(t.name)}</strong>
                      <span class="availability-pill ${t.status === "Available" ? "avail-open" : "avail-busy"}">${escapeHtml(t.status || "Available")}</span>
                    </div>
                    <span class="duty-trade">${escapeHtml(t.specialty)} · ★ ${escapeHtml(t.rating || "4.8")}</span>
                    <div class="duty-load mt-1">
                      <span class="load-badge ${t.activeTasks >= 3 ? "load-heavy" : "load-normal"}">
                        ${t.activeTasks} active ${t.activeTasks === 1 ? "job" : "jobs"}
                      </span>
                    </div>
                  </div>
                </div>
              `
                )
                .join("")}
            </div>
          </section>

          <section class="mgr-section">
            <div class="section-title-row">
              <h2 class="section-heading">Recent Activity</h2>
            </div>
            <div class="notifs-list" id="mgr-recent-activity" data-testid="manager-recent-activity">
              ${
                recentNotifs.length > 0
                  ? recentNotifs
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
                  : `<div class="empty-state-card"><p class="empty-text">No recent activity logged.</p></div>`
              }
            </div>
          </section>
        </div>
      </section>
    `;

    const viewEscBtn = container.querySelector("#btn-view-escalations");
    if (viewEscBtn) {
      viewEscBtn.addEventListener("click", () => AppNavigation.navigateTo("manager-escalations"));
    }

    const viewAllBtn = container.querySelector("#btn-mgr-view-all");
    if (viewAllBtn) {
      viewAllBtn.addEventListener("click", () => AppNavigation.navigateTo("manager-requests"));
    }

    const manageAllBtn = container.querySelector("#btn-mgr-manage-all");
    if (manageAllBtn) {
      manageAllBtn.addEventListener("click", () => AppNavigation.navigateTo("manager-requests"));
    }

    this.bindTableActions(container.querySelector("#mgr-dashboard-table"));
  },

  /**
   * Request Management Table & Filters Screen
   */
  renderRequests(container) {
    container.innerHTML = `
      <section class="manager-requests-screen animate-fade-in" data-testid="manager-requests-page">
        <header class="screen-header-row">
          <div>
            <h1 class="screen-title">Request Management</h1>
            <p class="screen-subtitle">Search, filter, assign technicians, and close completed work orders</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-clear-filters">Reset Filters</button>
        </header>

        <div class="mgr-filter-toolbar">
          <div class="search-input-wrap">
            <span class="search-icon">${ICONS.search}</span>
            <input type="text" id="mgr-search-input" data-testid="mgr-search-input" class="search-input" placeholder="Search by Request ID, Flat, Issue Title, Category, or Technician..." value="${escapeHtml(this.filters.search)}" />
          </div>

          <div class="filter-dropdowns-row">
            <div class="filter-select-wrap">
              <label for="filter-status" class="filter-label">Status</label>
              <select id="filter-status" class="filter-select">
                <option value="All">All Statuses</option>
                <option value="Created">Created</option>
                <option value="Assigned">Assigned</option>
                <option value="Accepted">Accepted</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Closed">Closed</option>
                <option value="Escalated">Escalated</option>
              </select>
            </div>

            <div class="filter-select-wrap">
              <label for="filter-priority" class="filter-label">Priority</label>
              <select id="filter-priority" class="filter-select">
                <option value="All">All Priorities</option>
                <option value="Normal">Normal (2 Days)</option>
                <option value="Emergency">Emergency (4 Hours)</option>
              </select>
            </div>

            <div class="filter-select-wrap">
              <label for="filter-category" class="filter-label">Category</label>
              <select id="filter-category" class="filter-select">
                <option value="All">All Categories</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Electrical">Electrical</option>
                <option value="Lifts">Lifts</option>
                <option value="Housekeeping">Housekeeping</option>
              </select>
            </div>
          </div>
        </div>

        <div class="mgr-table-container mt-4">
          <div class="table-results-header">
            <span id="results-count-text" class="text-sm text-secondary">Loading requests...</span>
          </div>

          <div id="mgr-table-content" class="table-responsive" data-testid="manager-filtered-table"></div>
        </div>
      </section>
    `;

    const searchInput = container.querySelector("#mgr-search-input");
    const statusSelect = container.querySelector("#filter-status");
    const prioritySelect = container.querySelector("#filter-priority");
    const categorySelect = container.querySelector("#filter-category");
    const clearBtn = container.querySelector("#btn-clear-filters");

    statusSelect.value = this.filters.status;
    prioritySelect.value = this.filters.priority;
    categorySelect.value = this.filters.category;

    const applyFilters = () => {
      this.filters.search = searchInput.value.toLowerCase().trim();
      this.filters.status = statusSelect.value;
      this.filters.priority = prioritySelect.value;
      this.filters.category = categorySelect.value;
      this.updateFilteredTable(container);
    };

    searchInput.addEventListener("input", applyFilters);
    statusSelect.addEventListener("change", applyFilters);
    prioritySelect.addEventListener("change", applyFilters);
    categorySelect.addEventListener("change", applyFilters);

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        this.filters = { search: "", status: "All", priority: "All", category: "All" };
        searchInput.value = "";
        statusSelect.value = "All";
        prioritySelect.value = "All";
        categorySelect.value = "All";
        this.updateFilteredTable(container);
      });
    }

    this.updateFilteredTable(container);
  },

  updateFilteredTable(container) {
    const allRequests = FixMyFlatState.getRequests();
    const { search, status, priority, category } = this.filters;

    const filtered = allRequests.filter((req) => {
      if (search) {
        const matchId = (req.id || "").toLowerCase().includes(search);
        const matchTitle = (req.title || "").toLowerCase().includes(search);
        const matchFlat = (req.flat || "").toLowerCase().includes(search);
        const matchCat = (req.category || "").toLowerCase().includes(search);
        const matchTech = (req.technicianName || "").toLowerCase().includes(search);
        if (!matchId && !matchTitle && !matchFlat && !matchCat && !matchTech) return false;
      }
      if (status !== "All" && req.status !== status) return false;
      if (priority !== "All" && req.priority !== priority) return false;
      if (category !== "All" && req.category !== category) return false;
      return true;
    });

    const countText = container.querySelector("#results-count-text");
    if (countText) {
      countText.textContent = `Showing ${filtered.length} of ${allRequests.length} requests`;
    }

    const tableContent = container.querySelector("#mgr-table-content");
    if (!tableContent) return;

    tableContent.innerHTML = this.renderRequestsTableHtml(
      filtered,
      "Try adjusting your search query or filter criteria."
    );
    this.bindTableActions(tableContent);
  },

  /**
   * Assign Technician & Request Management Modal
   */
  openRequestActionModal(requestId) {
    const req = FixMyFlatState.getRequestById(requestId);
    if (!req) return;

    const availableTechs = FixMyFlatState.technicians;
    const isCompleted = req.status === "Completed";
    const isClosed = req.status === "Closed";
    const isEmergency = req.priority === "Emergency";

    const currentTechId = req.technicianId && availableTechs.some((t) => t.id === req.technicianId)
      ? req.technicianId
      : "";

    const bestMatchTech = availableTechs.find((t) =>
      (t.specialty || "").toLowerCase().includes((req.category || "").toLowerCase())
    );

    const requestSummaryHtml = `
      <div class="assign-req-summary">
        <div class="summary-top">
          <span class="cat-pill">${getCategoryIcon(req.category)} ${escapeHtml(req.category)}</span>
          <span class="priority-pill ${isEmergency ? "pill-emergency" : "pill-normal"}">${escapeHtml(req.priority)}</span>
          ${renderStatusBadge(req.status)}
        </div>
        <h4 class="mt-2 font-semibold text-lg">${escapeHtml(req.title)}</h4>
        <p class="text-sm text-secondary mt-1">
          Apartment: <strong>${escapeHtml(req.flat)}</strong> (${escapeHtml(req.tower)}) · Raised: ${escapeHtml(req.createdAt)}
        </p>
        <p class="text-sm mt-2 p-2 bg-light rounded">${escapeHtml(req.description || "No description provided.")}</p>
      </div>
    `;

    let modalBodyContent = "";
    if (isCompleted) {
      modalBodyContent = `
        <div class="assign-modal-body">
          ${requestSummaryHtml}
          <div class="awaiting-closure-card mt-4">
            <div class="prompt-icon">${ICONS.check}</div>
            <div class="prompt-text">
              <strong>Work Completed by ${escapeHtml(req.technicianName || "Technician")}</strong>
              <p class="text-sm text-secondary mt-1">Officially close this request to verify completion and unlock resident feedback.</p>
            </div>
          </div>
        </div>
      `;
    } else if (isClosed) {
      modalBodyContent = `
        <div class="assign-modal-body">
          ${requestSummaryHtml}
          <div class="completed-rating-card mt-4">
            <div class="rating-header">
              <strong>Official Status: Closed</strong>
              ${req.rating ? `<div class="rated-stars">${renderStarRating(req.rating, false)}</div>` : '<span class="text-sm text-secondary">Awaiting resident rating</span>'}
            </div>
            ${req.feedback ? `<p class="rated-feedback mt-2">"${escapeHtml(req.feedback)}"</p>` : ""}
          </div>
        </div>
      `;
    } else {
      modalBodyContent = `
        <div class="assign-modal-body">
          ${requestSummaryHtml}

          <div class="assign-section mt-4">
            <div class="assign-label-row">
              <label for="assign-tech-select" class="form-label font-semibold">Assign Available Technician <span class="text-danger">*</span></label>
              ${bestMatchTech ? `<span class="pill-match">Recommended: ${escapeHtml(bestMatchTech.name)}</span>` : ""}
            </div>

            <select id="assign-tech-select" data-testid="assign-technician-select" class="filter-select" aria-describedby="assign-tech-error">
              <option value="">-- Select a Technician --</option>
              ${availableTechs
                .map((t) => {
                  const matchesTrade = (t.specialty || "").toLowerCase().includes((req.category || "").toLowerCase());
                  return `
                  <option value="${escapeHtml(t.id)}" ${t.id === currentTechId ? "selected" : ""}>
                    ${escapeHtml(t.name)} — ${escapeHtml(t.specialty)} (${t.activeTasks} active · ${escapeHtml(t.status || "Available")} · ★ ${escapeHtml(t.rating || "4.8")})${matchesTrade ? " [Best Match]" : ""}
                  </option>
                `;
                })
                .join("")}
            </select>
            <div id="assign-tech-error" data-testid="assign-tech-error" class="form-error-msg hidden" role="alert"></div>

            <div class="tech-selection-list mt-3" role="listbox" aria-label="Technician roster">
              ${availableTechs
                .map((t) => {
                  const isSelected = t.id === currentTechId;
                  const matchesTrade = (t.specialty || "").toLowerCase().includes((req.category || "").toLowerCase());
                  return `
                  <button
                    type="button"
                    class="tech-radio-card ${isSelected ? "selected" : ""}"
                    data-tech-id="${escapeHtml(t.id)}"
                    data-testid="tech-option-${escapeHtml(t.id)}"
                    aria-selected="${isSelected ? "true" : "false"}"
                  >
                    <div class="tech-radio-indicator">
                      <span class="tech-radio-dot"></span>
                    </div>
                    <div class="tech-radio-content">
                      <div class="tech-avatar-sm">${escapeHtml(t.name.charAt(0))}</div>
                      <div class="tech-info">
                        <div class="tech-name-row">
                          <strong>${escapeHtml(t.name)}</strong>
                          ${matchesTrade ? `<span class="pill-match">Best Match</span>` : ""}
                          <span class="availability-pill ${t.status === "Available" ? "avail-open" : "avail-busy"}">${escapeHtml(t.status || "Available")}</span>
                        </div>
                        <span class="text-xs text-secondary">${escapeHtml(t.specialty)} · ${t.activeTasks} active jobs · ★ ${escapeHtml(t.rating || "4.8")}</span>
                      </div>
                    </div>
                  </button>
                `;
                })
                .join("")}
            </div>
          </div>
        </div>
      `;
    }

    const refreshCurrentManagerView = () => {
      const appContent = document.getElementById("main-app-content");
      if (!appContent) return;
      if (document.getElementById("mgr-table-content")) {
        this.updateFilteredTable(appContent);
      } else if (document.querySelector(".mgr-escalations-screen")) {
        this.renderEscalations(appContent);
      } else {
        this.renderDashboard(appContent);
      }
    };

    let modalButtons = [];
    if (isCompleted) {
      modalButtons = [
        { label: "Cancel", className: "btn-secondary" },
        {
          label: "Close Request",
          className: "btn-primary",
          id: "btn-confirm-close-request",
          testId: "confirm-close-request-btn",
          onClick: async () => {
            try {
              await FixMyFlatState.updateRequestStatus(req.id, "Closed");
              showToast(`Request #${req.id} closed successfully`, "success");
              refreshCurrentManagerView();
              return true;
            } catch (err) {
              showToast((err && err.message) || "Failed to close request.", "error");
              return false;
            }
          }
        }
      ];
    } else if (isClosed) {
      modalButtons = [{ label: "Close Window", className: "btn-secondary" }];
    } else {
      modalButtons = [
        { label: "Cancel", className: "btn-secondary", id: "btn-cancel-assign" },
        {
          label: "Assign Technician",
          className: "btn-primary",
          id: "btn-confirm-assign",
          testId: "confirm-assign-btn",
          onClick: async () => {
            const techSelect = document.getElementById("assign-tech-select");
            const errorEl = document.getElementById("assign-tech-error");
            const techId = techSelect ? techSelect.value.trim() : "";

            if (!techId) {
              if (techSelect) {
                techSelect.classList.add("is-invalid");
                techSelect.focus();
              }
              if (errorEl) {
                errorEl.textContent = "Please select a technician before assigning this request.";
                errorEl.classList.remove("hidden");
              }
              showToast("Please select a technician", "warning");
              return false;
            }

            try {
              await FixMyFlatState.assignTechnician(req.id, techId);
              const assignedTech = availableTechs.find((t) => t.id === techId);
              showToast(`Request #${req.id} assigned to ${assignedTech ? assignedTech.name : "technician"}`, "success");
              refreshCurrentManagerView();
              return true;
            } catch (err) {
              const msg = (err && err.message) || "Unable to assign technician.";
              if (errorEl) {
                errorEl.textContent = msg;
                errorEl.classList.remove("hidden");
              }
              showToast(msg, "error");
              return false;
            }
          }
        }
      ];
    }

    openModal({
      title: `Manage Request #${req.id}`,
      contentHtml: modalBodyContent,
      buttons: modalButtons,
      onRender: (modalEl) => {
        const techSelect = modalEl.querySelector("#assign-tech-select");
        const errorEl = modalEl.querySelector("#assign-tech-error");
        const techCards = modalEl.querySelectorAll(".tech-radio-card");

        const syncCards = (selectedId) => {
          techCards.forEach((c) => {
            const match = c.getAttribute("data-tech-id") === selectedId;
            c.classList.toggle("selected", match);
            c.setAttribute("aria-selected", match ? "true" : "false");
          });
          if (selectedId && techSelect) {
            techSelect.classList.remove("is-invalid");
            if (errorEl) errorEl.classList.add("hidden");
          }
        };

        if (techSelect) {
          techSelect.addEventListener("change", () => {
            syncCards(techSelect.value);
          });
        }

        techCards.forEach((card) => {
          card.addEventListener("click", () => {
            const techId = card.getAttribute("data-tech-id");
            if (techSelect) techSelect.value = techId;
            syncCards(techId);
          });
        });
      }
    });
  },

  /**
   * Dedicated Escalation Section
   */
  renderEscalations(container) {
    const allRequests = FixMyFlatState.getRequests();
    const escalations = allRequests.filter((r) => r.status === "Escalated");

    container.innerHTML = `
      <section class="mgr-escalations-screen animate-fade-in">
        <header class="screen-header">
          <div class="text-danger font-semibold text-sm mb-1">Emergency Operations</div>
          <h1 class="screen-title">Escalated Requests</h1>
          <p class="screen-subtitle">Requests that exceeded SLA thresholds or require urgent supervisor intervention</p>
        </header>

        <div class="escalations-list mt-4">
          ${
            escalations.length > 0
              ? escalations
                  .map(
                    (r) => `
            <div class="escalated-ticket-card">
              <div class="ticket-header-strip">
                <div class="strip-left">
                  <span class="ticket-id">#${escapeHtml(r.id)}</span>
                  <span class="badge-escalated status-badge">SLA Limit Crossed</span>
                </div>
                <span class="target-flag">Target: 4 Hours</span>
              </div>

              <div class="ticket-main-info">
                <h3 class="ticket-title">${escapeHtml(r.title)}</h3>
                <p class="ticket-meta">Flat: <strong>${escapeHtml(r.flat)}</strong> (${escapeHtml(r.tower)}) · Category: ${escapeHtml(r.category)}</p>
                <p class="ticket-desc">${escapeHtml(r.description || "Immediate resolution required.")}</p>
              </div>

              <div class="ticket-footer-row">
                <div class="ticket-assigned-info">
                  <span class="text-xs text-secondary">Technician:</span>
                  <strong>${escapeHtml(r.technicianName || "Unassigned")}</strong>
                </div>
                <div class="ticket-actions">
                  <button type="button" class="btn btn-secondary btn-sm btn-reassign" data-request-id="${escapeHtml(r.id)}">
                    Reassign
                  </button>
                  <button type="button" class="btn btn-primary btn-sm btn-handle-escalation" data-request-id="${escapeHtml(r.id)}">
                    Resolve Escalation
                  </button>
                </div>
              </div>
            </div>
          `
                  )
                  .join("")
              : `
            <div class="empty-state-card">
              <div class="empty-icon">${ICONS.check}</div>
              <h3 class="empty-title">Zero active escalations</h3>
              <p class="empty-text">All emergency work orders are within their 4-hour SLA targets.</p>
            </div>
          `
          }
        </div>
      </section>
    `;

    container.querySelectorAll(".btn-reassign").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-request-id");
        this.openRequestActionModal(id);
      });
    });

    container.querySelectorAll(".btn-handle-escalation").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-request-id");
        btn.disabled = true;
        try {
          await FixMyFlatState.resolveEscalation(id);
          showToast(`Escalation resolved for #${id} — set to In Progress`, "success");
          this.renderEscalations(container);
        } catch (err) {
          showToast((err && err.message) || "Unable to update escalation.", "error");
          btn.disabled = false;
        }
      });
    });
  },

  /**
   * Reports Dashboard
   */
  renderReports(container) {
    const report = TOWNSHIP_REPORT_DATA;

    container.innerHTML = `
      <section class="mgr-reports-screen animate-fade-in">
        <header class="screen-header-row">
          <div>
            <h1 class="screen-title">Maintenance Report</h1>
            <p class="screen-subtitle">Greenwood Palms Estate · ${escapeHtml(report.month)}</p>
          </div>
          <div class="report-badge">Monthly Digest</div>
        </header>

        <div class="metrics-grid mt-4">
          <div class="metric-card">
            <span class="metric-value">${report.avgClosureDays} days</span>
            <span class="metric-label">Average Closure</span>
            <span class="metric-sub text-success">Target: ${report.normalTargetDays} days (On track)</span>
          </div>

          <div class="metric-card">
            <span class="metric-value">${report.activeBacklog}</span>
            <span class="metric-label">Open Backlog</span>
            <span class="metric-sub text-muted">Across 3,600 flats</span>
          </div>

          <div class="metric-card">
            <span class="metric-value text-warning">★ ${report.residentRating} / 5</span>
            <span class="metric-label">Resident Rating</span>
            <span class="metric-sub text-muted">982 verified reviews</span>
          </div>

          <div class="metric-card">
            <span class="metric-value text-success">${report.onTimeResolutionRate}</span>
            <span class="metric-label">SLA Compliance</span>
            <span class="metric-sub text-muted">Target: &gt;90%</span>
          </div>
        </div>

        <div class="details-card mt-6">
          <h3 class="card-section-label">Township Service Level Targets</h3>
          <div class="sla-comparison-grid">
            <div class="sla-comp-card">
              <span class="sla-comp-type">Normal Complaints</span>
              <div class="sla-comp-numbers">
                <div>
                  <span class="sla-mini-label">Target SLA</span>
                  <strong class="sla-val">${report.normalTargetDays} days</strong>
                </div>
                <div class="sla-vs-arrow">→</div>
                <div>
                  <span class="sla-mini-label">Actual Avg</span>
                  <strong class="sla-val text-success">${report.avgClosureDays} days</strong>
                </div>
              </div>
              <span class="sla-status-pill pill-success">Within SLA</span>
            </div>

            <div class="sla-comp-card">
              <span class="sla-comp-type">Emergency Incidents</span>
              <div class="sla-comp-numbers">
                <div>
                  <span class="sla-mini-label">Target SLA</span>
                  <strong class="sla-val">${report.emergencyTargetHours} hours</strong>
                </div>
                <div class="sla-vs-arrow">→</div>
                <div>
                  <span class="sla-mini-label">Actual Avg</span>
                  <strong class="sla-val text-success">${report.actualEmergencyHours} hours</strong>
                </div>
              </div>
              <span class="sla-status-pill pill-success">Within SLA</span>
            </div>
          </div>
        </div>

        <div class="charts-two-col mt-6">
          <div class="chart-card">
            <div class="chart-header">
              <h3 class="chart-title">Average Closure Time (Days)</h3>
              <span class="chart-sub">October weekly performance vs 2.0d target</span>
            </div>

            <div class="chart-svg-wrapper">
              <svg viewBox="0 0 360 180" class="clean-chart-svg" aria-label="Average closure time trend">
                <line x1="30" y1="50" x2="330" y2="50" stroke="#DC2626" stroke-dasharray="4,4" stroke-width="1.5" />
                <text x="330" y="44" fill="#DC2626" font-size="10" text-anchor="end">Target: 2.0 days</text>

                <line x1="30" y1="130" x2="330" y2="130" stroke="#E2E8F0" stroke-width="1" />
                <line x1="30" y1="90" x2="330" y2="90" stroke="#E2E8F0" stroke-width="1" />

                <rect x="55" y="54" width="36" height="76" rx="4" fill="#1D6F72" opacity="0.85" />
                <text x="73" y="146" fill="#475569" font-size="11" text-anchor="middle">W1</text>
                <text x="73" y="48" fill="#0F172A" font-size="11" font-weight="600" text-anchor="middle">1.9d</text>

                <rect x="125" y="58" width="36" height="72" rx="4" fill="#1D6F72" opacity="0.9" />
                <text x="143" y="146" fill="#475569" font-size="11" text-anchor="middle">W2</text>
                <text x="143" y="52" fill="#0F172A" font-size="11" font-weight="600" text-anchor="middle">1.8d</text>

                <rect x="195" y="62" width="36" height="68" rx="4" fill="#1D6F72" opacity="0.95" />
                <text x="213" y="146" fill="#475569" font-size="11" text-anchor="middle">W3</text>
                <text x="213" y="56" fill="#0F172A" font-size="11" font-weight="600" text-anchor="middle">1.7d</text>

                <rect x="265" y="58" width="36" height="72" rx="4" fill="#1B365D" />
                <text x="283" y="146" fill="#475569" font-size="11" text-anchor="middle">W4</text>
                <text x="283" y="52" fill="#0F172A" font-size="11" font-weight="600" text-anchor="middle">1.8d</text>
              </svg>
            </div>
          </div>

          <div class="chart-card">
            <div class="chart-header">
              <h3 class="chart-title">Requests by Category</h3>
              <span class="chart-sub">1,300 total complaints distribution</span>
            </div>

            <div class="category-segmented-bar mt-3">
              <div class="segment-part seg-plumbing" style="width: 42%;" title="Plumbing: 42%"></div>
              <div class="segment-part seg-electrical" style="width: 28%;" title="Electrical: 28%"></div>
              <div class="segment-part seg-lifts" style="width: 18%;" title="Lifts: 18%"></div>
              <div class="segment-part seg-housekeeping" style="width: 12%;" title="Housekeeping: 12%"></div>
            </div>

            <div class="category-breakdown-list mt-4">
              ${report.categoryBreakdown
                .map(
                  (cat) => `
                <div class="cat-stat-row">
                  <div class="cat-stat-left">
                    <span class="cat-bullet" style="background-color: ${cat.color};"></span>
                    <span class="cat-name">${escapeHtml(cat.category)}</span>
                  </div>
                  <div class="cat-stat-right">
                    <strong>${cat.count}</strong>
                    <span class="cat-pct text-secondary">(${cat.percentage}%)</span>
                  </div>
                </div>
              `
                )
                .join("")}
            </div>
          </div>
        </div>
      </section>
    `;
  },

  /**
   * Manager Profile
   */
  renderProfile(container) {
    const user = FixMyFlatState.currentUser;
    container.innerHTML = `
      <section class="mgr-profile-screen animate-fade-in">
        <header class="screen-header">
          <h1 class="screen-title">Facility Manager Profile</h1>
          <p class="screen-subtitle">Administrative credentials and township authority</p>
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
              <span class="p-label">Department</span>
              <span class="p-val font-semibold">${escapeHtml(user.department || "Estate Operations")}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Official Contact</span>
              <span class="p-val">${escapeHtml(user.phone)}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Official Email</span>
              <span class="p-val">${escapeHtml(user.email)}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Supervised Units</span>
              <span class="p-val">3,600 Flats (Towers A, B, C, D)</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }
};
