/**
 * FixMyFlat - Facility Manager Experience
 * Operational Dashboard, Request Management with Live Search & Multi-Filters,
 * Assign Technician Modal, Escalations Monitor, Reports with 2 Clean SVG Charts, Profile
 */

const ManagerModule = {
  // Filter state for All Requests view
  filters: {
    search: "",
    status: "All",
    priority: "All",
    category: "All"
  },

  renderDashboard(container) {
    const user = FixMyFlatState.currentUser;
    const allRequests = FixMyFlatState.getRequests();
    const escalations = allRequests.filter(r => r.status === "Escalated");

    container.innerHTML = `
      <section class="manager-dashboard animate-fade-in">
        <header class="manager-header">
          <div class="mgr-badge">Operations & Estate Management</div>
          <h1 class="mgr-title">Facility Manager Dashboard</h1>
          <p class="mgr-subtitle">Greenwood Palms Estate · 3,600 Flats Monitoring</p>
        </header>

        <!-- Only 4 Essential Clean KPIs -->
        <div class="metrics-grid">
          <div class="metric-card">
            <span class="metric-value">1,300</span>
            <span class="metric-label">Monthly Requests</span>
            <span class="metric-sub text-muted">~43 complaints/day</span>
          </div>

          <div class="metric-card">
            <span class="metric-value">24</span>
            <span class="metric-label">Active Backlog</span>
            <span class="metric-sub text-sage">Within healthy capacity</span>
          </div>

          <div class="metric-card ${escalations.length > 0 ? 'metric-card-emergency' : ''}">
            <span class="metric-value text-emergency">${escalations.length}</span>
            <span class="metric-label">Escalated</span>
            <span class="metric-sub text-emergency">Requires intervention</span>
          </div>

          <div class="metric-card">
            <span class="metric-value text-success">94%</span>
            <span class="metric-label">On-time Resolution</span>
            <span class="metric-sub text-muted">Target: >90% SLA</span>
          </div>
        </div>

        <!-- Escalated Notice Alert if any -->
        ${escalations.length > 0 ? `
          <div class="escalation-alert-banner">
            <div class="alert-banner-left">
              <span class="alert-icon">🚨</span>
              <div>
                <strong>${escalations.length} Urgent Maintenance Items Exceeding SLA</strong>
                <p>Emergency 4-hour threshold exceeded or high-priority intervention requested.</p>
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-view-escalations">
              View Escalations →
            </button>
          </div>
        ` : ''}

        <!-- Quick Access Section: Needs Assignment -->
        <section class="mgr-section mt-6">
          <div class="section-title-row">
            <h2 class="section-heading">Requests Awaiting Assignment</h2>
            <button type="button" class="btn-link" id="btn-mgr-view-all">View all requests →</button>
          </div>

          <div class="requests-list">
            ${this.renderAwaitingAssignment(allRequests)}
          </div>
        </section>

        <!-- Technicians Workload Overview -->
        <section class="mgr-section mt-6">
          <div class="section-title-row">
            <h2 class="section-heading">Technician Duty Status</h2>
          </div>
          <div class="tech-duty-grid">
            ${FixMyFlatState.technicians.map(t => `
              <div class="tech-duty-card">
                <div class="duty-avatar">${t.name.charAt(0)}</div>
                <div class="duty-info">
                  <strong class="duty-name">${t.name}</strong>
                  <span class="duty-trade">${t.specialty}</span>
                  <div class="duty-load mt-1">
                    <span class="load-badge ${t.activeTasks >= 3 ? 'load-heavy' : 'load-normal'}">
                      ${t.activeTasks} active tasks
                    </span>
                  </div>
                </div>
              </div>
            `).join("")}
          </div>
        </section>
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

    // Attach request card clicks
    container.querySelectorAll(".request-card").forEach(card => {
      card.addEventListener("click", () => {
        const reqId = card.getAttribute("data-request-id");
        this.openRequestActionModal(reqId);
      });
    });
  },

  renderAwaitingAssignment(allRequests) {
    const unassigned = allRequests.filter(r => !r.technicianId || r.technicianName === "Unassigned" || r.status === "Created");
    if (unassigned.length === 0) {
      return `
        <div class="empty-state-card">
          <div class="empty-icon">${ICONS.check}</div>
          <h3 class="empty-title">All requests assigned</h3>
          <p class="empty-text">No pending complaints in the unassigned queue.</p>
        </div>
      `;
    }
    return unassigned.slice(0, 3).map(r => renderRequestCard(r)).join("");
  },

  /**
   * Request Management Table & Filters
   * Clean table on desktop, cards on mobile
   */
  renderRequests(container) {
    container.innerHTML = `
      <section class="manager-requests-screen animate-fade-in">
        <header class="screen-header-row">
          <div>
            <h1 class="screen-title">Request Management</h1>
            <p class="screen-subtitle">Filter, search, inspect, and dispatch work orders</p>
          </div>
        </header>

        <!-- Filter & Search Toolbar -->
        <div class="mgr-filter-toolbar">
          <div class="search-input-wrap">
            <span class="search-icon">${ICONS.search}</span>
            <input type="text" id="mgr-search-input" class="search-input" placeholder="Search by ID, Flat, Category, Technician..." value="${this.filters.search}" />
          </div>

          <div class="filter-dropdowns-row">
            <!-- Status Filter -->
            <div class="filter-select-wrap">
              <label class="filter-label">Status</label>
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

            <!-- Priority Filter -->
            <div class="filter-select-wrap">
              <label class="filter-label">Priority</label>
              <select id="filter-priority" class="filter-select">
                <option value="All">All Priorities</option>
                <option value="Normal">Normal (2 Days)</option>
                <option value="Emergency">🚨 Emergency (4 Hours)</option>
              </select>
            </div>

            <!-- Category Filter -->
            <div class="filter-select-wrap">
              <label class="filter-label">Category</label>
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

        <!-- Results Summary & Table Container -->
        <div class="mgr-table-container mt-4">
          <div class="table-results-header">
            <span id="results-count-text" class="text-sm text-secondary">Loading requests...</span>
          </div>

          <!-- Desktop Table / Mobile Cards View -->
          <div id="mgr-table-content" class="table-responsive">
            <!-- Populated via JS -->
          </div>
        </div>
      </section>
    `;

    // Bind inputs
    const searchInput = container.querySelector("#mgr-search-input");
    const statusSelect = container.querySelector("#filter-status");
    const prioritySelect = container.querySelector("#filter-priority");
    const categorySelect = container.querySelector("#filter-category");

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

    this.updateFilteredTable(container);
  },

  updateFilteredTable(container) {
    const allRequests = FixMyFlatState.getRequests();
    const { search, status, priority, category } = this.filters;

    const filtered = allRequests.filter(req => {
      // Search check
      if (search) {
        const matchId = req.id.toLowerCase().includes(search);
        const matchTitle = (req.title || "").toLowerCase().includes(search);
        const matchFlat = (req.flat || "").toLowerCase().includes(search);
        const matchCat = (req.category || "").toLowerCase().includes(search);
        const matchTech = (req.technicianName || "").toLowerCase().includes(search);
        if (!matchId && !matchTitle && !matchFlat && !matchCat && !matchTech) return false;
      }
      // Status check
      if (status !== "All" && req.status !== status) return false;
      // Priority check
      if (priority !== "All" && req.priority !== priority) return false;
      // Category check
      if (category !== "All" && req.category !== category) return false;

      return true;
    });

    const countText = container.querySelector("#results-count-text");
    if (countText) {
      countText.textContent = `Showing ${filtered.length} of ${allRequests.length} requests`;
    }

    const tableContent = container.querySelector("#mgr-table-content");
    if (!tableContent) return;

    if (filtered.length === 0) {
      tableContent.innerHTML = `
        <div class="empty-state-card">
          <div class="empty-icon">${ICONS.search}</div>
          <h3 class="empty-title">No matching requests found</h3>
          <p class="empty-text">Try adjusting your search query or filter criteria.</p>
        </div>
      `;
      return;
    }

    // Render Clean Table with responsive fallback
    tableContent.innerHTML = `
      <table class="clean-table desktop-only">
        <thead>
          <tr>
            <th>Request ID</th>
            <th>Issue Summary</th>
            <th>Flat</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Technician</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map(req => `
            <tr data-request-id="${req.id}">
              <td class="font-mono font-semibold">#${req.id}</td>
              <td class="td-title-cell">
                <span class="cell-title">${req.title}</span>
                <span class="cell-sub">${req.createdAt}</span>
              </td>
              <td><strong>${req.flat}</strong></td>
              <td>
                <span class="td-category">${getCategoryIcon(req.category)} ${req.category}</span>
              </td>
              <td>
                <span class="priority-pill ${req.priority === 'Emergency' ? 'pill-emergency' : 'pill-normal'}">
                  ${req.priority}
                </span>
              </td>
              <td>
                ${req.technicianName && req.technicianName !== 'Unassigned' 
                  ? `<span class="td-tech">${req.technicianName}</span>` 
                  : `<span class="td-unassigned">Unassigned</span>`}
              </td>
              <td>${renderStatusBadge(req.status)}</td>
              <td>
                <button type="button" class="btn btn-secondary btn-xs btn-table-action" data-request-id="${req.id}">
                  Manage
                </button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <!-- Mobile Cards view -->
      <div class="mobile-only-list mobile-only">
        ${filtered.map(req => renderRequestCard(req)).join("")}
      </div>
    `;

    // Attach row & button actions
    tableContent.querySelectorAll("tbody tr[data-request-id]").forEach(tr => {
      tr.addEventListener("click", () => {
        const id = tr.getAttribute("data-request-id");
        if (id) this.openRequestActionModal(id);
      });
    });

    tableContent.querySelectorAll(".btn-table-action").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.getAttribute("data-request-id");
        if (id) this.openRequestActionModal(id);
      });
    });

    tableContent.querySelectorAll(".request-card").forEach(card => {
      card.addEventListener("click", () => {
        const id = card.getAttribute("data-request-id");
        if (id) this.openRequestActionModal(id);
      });
    });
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

    // Determine pre-selected technician
    let defaultSelectedTechId = req.technicianId;
    if (!defaultSelectedTechId || !availableTechs.some(t => t.id === defaultSelectedTechId)) {
      const match = availableTechs.find(t => 
        (t.specialty || "").toLowerCase().includes((req.category || "").toLowerCase())
      );
      defaultSelectedTechId = match ? match.id : (availableTechs[0] ? availableTechs[0].id : null);
    }

    let modalBodyContent = "";

    if (isCompleted) {
      modalBodyContent = `
        <div class="assign-modal-body">
          <div class="assign-req-summary">
            <div class="summary-top">
              <span class="cat-pill">${getCategoryIcon(req.category)} ${req.category}</span>
              <span class="priority-pill ${isEmergency ? 'pill-emergency' : 'pill-normal'}">${req.priority}</span>
              <span class="font-mono text-secondary">#${req.id}</span>
            </div>
            <h4 class="mt-2 font-semibold text-lg">${req.title}</h4>
            <p class="text-sm text-secondary mt-1">Flat: <strong>${req.flat}</strong> (${req.tower}) · Reported: ${req.createdAt}</p>
            <p class="text-sm mt-2 p-2 bg-light rounded">${req.description || 'No description provided.'}</p>
          </div>

          <div class="awaiting-closure-card mt-4">
            <div class="prompt-icon">${ICONS.check}</div>
            <div class="prompt-text">
              <strong>Technician Marked Completed</strong>
              <p class="text-sm text-secondary mt-1">Technician: <strong>${req.technicianName || 'Assigned Technician'}</strong>. The maintenance work has been finished on site. Officially close this request to enable resident rating.</p>
            </div>
          </div>
        </div>
      `;
    } else if (isClosed) {
      modalBodyContent = `
        <div class="assign-modal-body">
          <div class="assign-req-summary">
            <div class="summary-top">
              <span class="cat-pill">${getCategoryIcon(req.category)} ${req.category}</span>
              <span class="priority-pill ${isEmergency ? 'pill-emergency' : 'pill-normal'}">${req.priority}</span>
              <span class="font-mono text-secondary">#${req.id}</span>
            </div>
            <h4 class="mt-2 font-semibold text-lg">${req.title}</h4>
            <p class="text-sm text-secondary mt-1">Flat: <strong>${req.flat}</strong> (${req.tower}) · Resolved: ${req.createdAt}</p>
            <p class="text-sm mt-2 p-2 bg-light rounded">${req.description || 'No description provided.'}</p>
          </div>

          <div class="completed-rating-card mt-4">
            <div class="rating-header">
              <strong>Official Status: Closed</strong>
              ${req.rating ? `<div class="rated-stars">${renderStarRating(req.rating, false)}</div>` : '<span class="text-sm text-secondary">Awaiting resident rating</span>'}
            </div>
            ${req.feedback ? `<p class="rated-feedback mt-2">"${req.feedback}"</p>` : ''}
          </div>
        </div>
      `;
    } else {
      modalBodyContent = `
        <div class="assign-modal-body">
          <div class="assign-req-summary">
            <div class="summary-top">
              <span class="cat-pill">${getCategoryIcon(req.category)} ${req.category}</span>
              <span class="priority-pill ${isEmergency ? 'pill-emergency' : 'pill-normal'}">${req.priority}</span>
              <span class="font-mono text-secondary">#${req.id}</span>
            </div>
            <h4 class="mt-2 font-semibold text-lg">${req.title}</h4>
            <p class="text-sm text-secondary mt-1">Flat: <strong>${req.flat}</strong> (${req.tower}) · Reported: ${req.createdAt}</p>
            <p class="text-sm mt-2 p-2 bg-light rounded">${req.description || 'No description provided.'}</p>
          </div>

          <div class="assign-section mt-4">
            <label class="form-label font-semibold">Select Technician to Assign</label>
            <div class="tech-selection-list" role="radiogroup" aria-label="Select Technician">
              ${availableTechs.map(t => {
                const isSelected = t.id === defaultSelectedTechId;
                const matchesTrade = (t.specialty || "").toLowerCase().includes((req.category || "").toLowerCase());
                return `
                  <label class="tech-radio-card ${isSelected ? 'selected' : ''}" data-tech-id="${t.id}" tabindex="0" role="radio" aria-checked="${isSelected ? 'true' : 'false'}">
                    <input type="radio" name="selected_tech" value="${t.id}" ${isSelected ? 'checked' : ''} />
                    <div class="tech-radio-indicator">
                      <span class="tech-radio-dot"></span>
                    </div>
                    <div class="tech-radio-content">
                      <div class="tech-avatar-sm">${t.name.charAt(0)}</div>
                      <div class="tech-info">
                        <div class="tech-name-row">
                          <strong>${t.name}</strong>
                          ${matchesTrade ? `<span class="pill-match">Best Match</span>` : ''}
                        </div>
                        <span class="text-xs text-secondary">${t.specialty} · ${t.activeTasks} active tasks · ★ ${t.rating || '4.8'}</span>
                      </div>
                    </div>
                  </label>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      `;
    }

    let modalButtons = [];
    if (isCompleted) {
      modalButtons = [
        { label: "Cancel", className: "btn-secondary" },
        {
          label: "Close Request",
          className: "btn-primary",
          onClick: () => {
            FixMyFlatState.updateRequestStatus(req.id, "Closed");
            showToast(`Request #${req.id} closed successfully`, "success");
            
            // Re-render current manager view
            const appContent = document.getElementById("main-app-content");
            if (appContent) {
              if (document.getElementById("mgr-table-content")) {
                this.updateFilteredTable(appContent);
              } else if (document.querySelector(".mgr-escalations-screen")) {
                this.renderEscalations(appContent);
              } else {
                this.renderDashboard(appContent);
              }
            }
            return true;
          }
        }
      ];
    } else if (isClosed) {
      modalButtons = [
        { label: "Close Window", className: "btn-secondary" }
      ];
    } else {
      modalButtons = [
        { label: "Cancel", className: "btn-secondary" },
        {
          label: "Assign Technician",
          className: "btn-primary",
          onClick: () => {
            const selectedRadio = document.querySelector("input[name='selected_tech']:checked");
            const selectedCard = document.querySelector(".tech-radio-card.selected");
            const techId = selectedRadio 
              ? selectedRadio.value 
              : (selectedCard ? selectedCard.getAttribute("data-tech-id") : defaultSelectedTechId);

            if (!techId) {
              showToast("Please select a technician", "warning");
              return false;
            }

            FixMyFlatState.assignTechnician(req.id, techId);
            const assignedTech = availableTechs.find(t => t.id === techId);
            showToast(`Request #${req.id} assigned to ${assignedTech ? assignedTech.name : 'technician'}`, "success");
            
            // Re-render current manager view
            const appContent = document.getElementById("main-app-content");
            if (appContent) {
              if (document.getElementById("mgr-table-content")) {
                this.updateFilteredTable(appContent);
              } else if (document.querySelector(".mgr-escalations-screen")) {
                this.renderEscalations(appContent);
              } else {
                this.renderDashboard(appContent);
              }
            }
            return true;
          }
        }
      ];
    }

    const bindTechCardEvents = (scope) => {
      if (!scope) return;
      const techCards = scope.querySelectorAll(".tech-radio-card");
      techCards.forEach(card => {
        const selectCard = (e) => {
          if (e) e.stopPropagation();
          techCards.forEach(c => {
            c.classList.remove("selected");
            c.setAttribute("aria-checked", "false");
            const rad = c.querySelector("input[name='selected_tech']");
            if (rad) rad.checked = false;
          });
          card.classList.add("selected");
          card.setAttribute("aria-checked", "true");
          const rad = card.querySelector("input[name='selected_tech']");
          if (rad) rad.checked = true;
        };

        card.addEventListener("click", selectCard);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            selectCard(e);
          }
        });
      });
    };

    openModal({
      title: `Manage #${req.id}`,
      contentHtml: modalBodyContent,
      buttons: modalButtons,
      onRender: (modalEl) => {
        bindTechCardEvents(modalEl);
      }
    });

    // Failsafe timeout binding
    setTimeout(() => {
      const modalBackdrop = document.getElementById("app-modal-backdrop");
      if (modalBackdrop) bindTechCardEvents(modalBackdrop);
    }, 20);
  },

  /**
   * Dedicated Escalation Section
   */
  renderEscalations(container) {
    const allRequests = FixMyFlatState.getRequests();
    const escalations = allRequests.filter(r => r.status === "Escalated");

    container.innerHTML = `
      <section class="mgr-escalations-screen animate-fade-in">
        <header class="screen-header">
          <div class="text-danger font-semibold text-sm mb-1">Emergency Operations</div>
          <h1 class="screen-title">Escalated Requests</h1>
          <p class="screen-subtitle">Requests that exceeded SLA thresholds or require urgent facility intervention</p>
        </header>

        <div class="escalations-list mt-4">
          ${escalations.length > 0 ? escalations.map(r => `
            <div class="escalated-ticket-card">
              <div class="ticket-header-strip">
                <div class="strip-left">
                  <span class="emergency-siren">🚨</span>
                  <span class="ticket-id">#${r.id}</span>
                  <span class="badge-escalated">SLA Limit Crossed</span>
                </div>
                <span class="target-flag">Target: 4 Hours</span>
              </div>

              <div class="ticket-main-info">
                <h3 class="ticket-title">${r.title}</h3>
                <p class="ticket-meta">Flat: <strong>${r.flat}</strong> (${r.tower}) · Category: ${r.category}</p>
                <p class="ticket-desc">${r.description || 'Immediate resolution required.'}</p>
              </div>

              <div class="ticket-footer-row">
                <div class="ticket-assigned-info">
                  <span class="text-xs text-secondary">Technician:</span>
                  <strong>${r.technicianName || 'Unassigned'}</strong>
                </div>
                <div class="ticket-actions">
                  <button type="button" class="btn btn-secondary btn-sm btn-reassign" data-request-id="${r.id}">
                    Reassign
                  </button>
                  <button type="button" class="btn btn-primary btn-sm btn-handle-escalation" data-request-id="${r.id}">
                    Resolve Escalation
                  </button>
                </div>
              </div>
            </div>
          `).join("") : `
            <div class="empty-state-card">
              <div class="empty-icon">${ICONS.check}</div>
              <h3 class="empty-title">Zero active escalations</h3>
              <p class="empty-text">All emergency work orders are within their 4-hour SLA targets.</p>
            </div>
          `}
        </div>
      </section>
    `;

    // Bind action handlers
    container.querySelectorAll(".btn-reassign").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-request-id");
        this.openRequestActionModal(id);
      });
    });

    container.querySelectorAll(".btn-handle-escalation").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-request-id");
        FixMyFlatState.resolveEscalation(id);
        showToast(`Escalation resolved for #${id} — set to In Progress`, "success");
        this.renderEscalations(container);
      });
    });
  },

  /**
   * Reports Dashboard (Clean, professional, not overloaded)
   * Two simple charts:
   * 1. Average closure time (target 2 days)
   * 2. Requests by category
   */
  renderReports(container) {
    const report = TOWNSHIP_REPORT_DATA;

    container.innerHTML = `
      <section class="mgr-reports-screen animate-fade-in">
        <header class="screen-header-row">
          <div>
            <h1 class="screen-title">Maintenance Report</h1>
            <p class="screen-subtitle">Greenwood Palms Estate · ${report.month}</p>
          </div>
          <div class="report-badge">Monthly Digest</div>
        </header>

        <!-- Summary KPI Cards -->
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
        </div>

        <!-- Target vs Actual SLA Benchmarks -->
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
              <span class="sla-status-pill pill-success">✓ Within SLA</span>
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
              <span class="sla-status-pill pill-success">✓ Within SLA</span>
            </div>
          </div>
        </div>

        <!-- TWO Simple Clean Charts -->
        <div class="charts-two-col mt-6">
          <!-- Chart 1: Average Closure Time Weekly Trend -->
          <div class="chart-card">
            <div class="chart-header">
              <h3 class="chart-title">Average Closure Time (Days)</h3>
              <span class="chart-sub">October weekly performance vs 2.0d target</span>
            </div>

            <div class="chart-svg-wrapper">
              <svg viewBox="0 0 360 180" class="clean-chart-svg" aria-label="Average closure time trend">
                <!-- Target line 2.0 days -->
                <line x1="30" y1="50" x2="330" y2="50" stroke="#C85C55" stroke-dasharray="4,4" stroke-width="1.5" />
                <text x="330" y="44" fill="#C85C55" font-size="10" text-anchor="end">Target: 2.0 days</text>

                <!-- Gridlines -->
                <line x1="30" y1="130" x2="330" y2="130" stroke="#E5E7E4" stroke-width="1" />
                <line x1="30" y1="90" x2="330" y2="90" stroke="#E5E7E4" stroke-width="1" />

                <!-- Bars for 4 weeks -->
                <!-- Week 1: 1.9d -> height: 1.9 * 40 = 76px. Y = 130 - 76 = 54 -->
                <rect x="55" y="54" width="36" height="76" rx="4" fill="#6F8F72" opacity="0.85" />
                <text x="73" y="146" fill="#737A75" font-size="11" text-anchor="middle">W1</text>
                <text x="73" y="48" fill="#202522" font-size="11" font-weight="600" text-anchor="middle">1.9d</text>

                <!-- Week 2: 1.8d -> height: 1.8 * 40 = 72px. Y = 130 - 72 = 58 -->
                <rect x="125" y="58" width="36" height="72" rx="4" fill="#6F8F72" opacity="0.9" />
                <text x="143" y="146" fill="#737A75" font-size="11" text-anchor="middle">W2</text>
                <text x="143" y="52" fill="#202522" font-size="11" font-weight="600" text-anchor="middle">1.8d</text>

                <!-- Week 3: 1.7d -> height: 1.7 * 40 = 68px. Y = 130 - 68 = 62 -->
                <rect x="195" y="62" width="36" height="68" rx="4" fill="#6F8F72" opacity="0.95" />
                <text x="213" y="146" fill="#737A75" font-size="11" text-anchor="middle">W3</text>
                <text x="213" y="56" fill="#202522" font-size="11" font-weight="600" text-anchor="middle">1.7d</text>

                <!-- Week 4: 1.8d -> height: 1.8 * 40 = 72px. Y = 130 - 72 = 58 -->
                <rect x="265" y="58" width="36" height="72" rx="4" fill="#26332B" />
                <text x="283" y="146" fill="#737A75" font-size="11" text-anchor="middle">W4</text>
                <text x="283" y="52" fill="#202522" font-size="11" font-weight="600" text-anchor="middle">1.8d</text>
              </svg>
            </div>
          </div>

          <!-- Chart 2: Requests by Category -->
          <div class="chart-card">
            <div class="chart-header">
              <h3 class="chart-title">Requests by Category</h3>
              <span class="chart-sub">1,300 total complaints distribution</span>
            </div>

            <!-- Proportional horizontal segmented bar -->
            <div class="category-segmented-bar mt-3">
              <div class="segment-part seg-plumbing" style="width: 42%;" title="Plumbing: 42%"></div>
              <div class="segment-part seg-electrical" style="width: 28%;" title="Electrical: 28%"></div>
              <div class="segment-part seg-lifts" style="width: 18%;" title="Lifts: 18%"></div>
              <div class="segment-part seg-housekeeping" style="width: 12%;" title="Housekeeping: 12%"></div>
            </div>

            <!-- Legend with detailed numbers -->
            <div class="category-breakdown-list mt-4">
              ${report.categoryBreakdown.map(cat => `
                <div class="cat-stat-row">
                  <div class="cat-stat-left">
                    <span class="cat-bullet" style="background-color: ${cat.color};"></span>
                    <span class="cat-name">${cat.category}</span>
                  </div>
                  <div class="cat-stat-right">
                    <strong>${cat.count}</strong>
                    <span class="cat-pct text-secondary">(${cat.percentage}%)</span>
                  </div>
                </div>
              `).join("")}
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

        <div class="profile-card">
          <div class="profile-avatar-row">
            <div class="profile-avatar">${user.name.charAt(0)}</div>
            <div>
              <h2 class="profile-name">${user.name}</h2>
              <span class="badge-assigned">${user.role}</span>
            </div>
          </div>

          <div class="profile-details-list">
            <div class="profile-row">
              <span class="p-label">Department</span>
              <span class="p-val font-semibold">${user.department || 'Estate Operations'}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Official Contact</span>
              <span class="p-val">${user.phone}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Official Email</span>
              <span class="p-val">${user.email}</span>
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
