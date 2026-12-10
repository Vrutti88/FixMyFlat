/**
 * FixMyFlat - UI Components & Helpers
 * Clean vector icons, status badges, request cards, toasts, modals, star ratings
 */

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const ICONS = {
  home: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z"/></svg>`,
  building: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01"/></svg>`,
  requests: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
  reports: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  profile: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  shield: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  bell: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  plus: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  droplet: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
  zap: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  elevator: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><polyline points="8 10 10 8 12 10"/><polyline points="12 14 10 16 8 14"/><line x1="16" y1="8" x2="16" y2="16"/></svg>`,
  sparkle: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M6.5 6.5l11 11M6.5 17.5l11-11"/></svg>`,
  chevronRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
  arrowLeft: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
  alertTriangle: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  check: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  x: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  camera: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
  star: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  starOutline: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  wrench: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  logOut: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  switchUser: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>`,
  users: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  phone: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`
};

function getCategoryIcon(category) {
  const cat = (category || "").toLowerCase();
  if (cat.includes("plumb")) return ICONS.droplet;
  if (cat.includes("elect")) return ICONS.zap;
  if (cat.includes("lift")) return ICONS.elevator;
  return ICONS.sparkle;
}

/**
 * Render reusable Status Badge
 */
function renderStatusBadge(status) {
  const s = (status || "").trim();
  let badgeClass = "badge-created";
  let dotClass = "dot-created";

  switch (s) {
    case "Created":
    case "Pending":
      badgeClass = "badge-created";
      dotClass = "dot-created";
      break;
    case "Assigned":
      badgeClass = "badge-assigned";
      dotClass = "dot-assigned";
      break;
    case "Accepted":
      badgeClass = "badge-accepted";
      dotClass = "dot-accepted";
      break;
    case "In Progress":
      badgeClass = "badge-in-progress";
      dotClass = "dot-in-progress";
      break;
    case "Completed":
      badgeClass = "badge-completed";
      dotClass = "dot-completed";
      break;
    case "Closed":
      badgeClass = "badge-closed";
      dotClass = "dot-closed";
      break;
    case "Escalated":
      badgeClass = "badge-escalated";
      dotClass = "dot-escalated";
      break;
    default:
      badgeClass = "badge-created";
      dotClass = "dot-created";
  }

  return `
    <span class="status-badge ${badgeClass}" data-testid="status-badge" data-status="${escapeHtml(s)}" title="Status: ${escapeHtml(s)}">
      <span class="status-dot ${dotClass}"></span>
      <span>${escapeHtml(s)}</span>
    </span>
  `;
}

/**
 * Render Request Card Component
 */
function renderRequestCard(req) {
  const isEmergency = req.priority === "Emergency";
  const icon = getCategoryIcon(req.category);

  let emergencySnippet = "";
  if (isEmergency) {
    const timeRemaining = req.emergencyHoursRemaining || "4h target";
    emergencySnippet = `
      <div class="card-emergency-badge">
        <span class="emergency-icon" aria-hidden="true">${ICONS.alertTriangle}</span>
        <span class="emergency-text">Emergency · ${escapeHtml(timeRemaining)}</span>
      </div>
    `;
  }

  let techSnippet = "";
  if (req.status === "Completed") {
    techSnippet = `<span class="card-technician-tag text-success font-semibold">Work completed · Awaiting closure</span>`;
  } else if (req.status === "Closed" && !req.rating) {
    techSnippet = `<span class="card-technician-tag text-accent font-semibold">Closed · Rate service</span>`;
  } else if (req.status === "Closed" && req.rating) {
    techSnippet = `<span class="card-technician-tag text-warning font-semibold">Rated ${req.rating}/5</span>`;
  } else if (req.technicianName && req.technicianName !== "Unassigned") {
    techSnippet = `<span class="card-technician-tag">Assigned to <strong>${escapeHtml(req.technicianName)}</strong></span>`;
  } else {
    techSnippet = `<span class="card-technician-tag text-muted">Awaiting technician</span>`;
  }

  return `
    <article class="request-card ${isEmergency ? "is-emergency" : ""} ${req.status === "Completed" ? "is-completed-card" : ""}" data-request-id="${escapeHtml(req.id)}" data-testid="request-card-${escapeHtml(req.id)}" tabindex="0" role="button" aria-label="View request ${escapeHtml(req.title)}, status: ${escapeHtml(req.status)}">
      ${emergencySnippet}
      <div class="card-header-row">
        <div class="card-title-group">
          <div class="card-category-icon" aria-hidden="true">${icon}</div>
          <div>
            <h3 class="card-title">${escapeHtml(req.title)}</h3>
            <p class="card-meta">${escapeHtml(req.category)} · ${escapeHtml(req.flat)}${req.tower ? " · " + escapeHtml(req.tower) : ""}</p>
          </div>
        </div>
        <div class="card-id-tag">#${escapeHtml(req.id)}</div>
      </div>

      <div class="card-bottom-row">
        <div class="card-status-tech">
          ${renderStatusBadge(req.status)}
          ${techSnippet}
        </div>
        <div class="card-arrow" aria-hidden="true">
          ${ICONS.chevronRight}
        </div>
      </div>
    </article>
  `;
}

/**
 * Toast Notification System
 */
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container") || createToastContainer();

  const toast = document.createElement("div");
  toast.className = `toast-item toast-${type} animate-slide-in`;
  toast.setAttribute("data-testid", "toast-notification");
  toast.setAttribute("role", "status");

  let iconSvg = ICONS.check;
  if (type === "warning" || type === "error") iconSvg = ICONS.alertTriangle;
  if (type === "info") iconSvg = ICONS.bell;

  toast.innerHTML = `
    <span class="toast-icon">${iconSvg}</span>
    <span class="toast-message">${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("toast-fade-out");
    setTimeout(() => {
      toast.remove();
    }, 220);
  }, 3200);
}

function createToastContainer() {
  let c = document.getElementById("toast-container");
  if (!c) {
    c = document.createElement("div");
    c.id = "toast-container";
    c.className = "toast-container";
    c.setAttribute("role", "status");
    c.setAttribute("aria-live", "polite");
    document.body.appendChild(c);
  }
  return c;
}

/**
 * Modal System (Immediate DOM cleanup for reliable interactions)
 */
let activeModalKeydownHandler = null;

function openModal({ title, contentHtml, buttons = [], onRender = null }) {
  closeModal();

  const backdrop = document.createElement("div");
  backdrop.id = "app-modal-backdrop";
  backdrop.className = "modal-backdrop";
  backdrop.setAttribute("data-testid", "modal-backdrop");

  const modal = document.createElement("div");
  modal.className = "modal-dialog";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "modal-dialog-title");

  const buttonHtml = buttons
    .map(
      (b, i) => `
      <button type="button" ${b.id ? `id="${escapeHtml(b.id)}"` : ""} ${b.testId ? `data-testid="${escapeHtml(b.testId)}"` : ""} class="btn ${b.className || "btn-secondary"}" data-btn-idx="${i}">
        ${escapeHtml(b.label)}
      </button>
    `
    )
    .join("");

  modal.innerHTML = `
    <div class="modal-header">
      <h3 class="modal-title" id="modal-dialog-title">${escapeHtml(title)}</h3>
      <button type="button" class="btn-icon modal-close" id="btn-modal-close" aria-label="Close modal">${ICONS.x}</button>
    </div>
    <div class="modal-body">
      ${contentHtml}
    </div>
    ${buttons.length > 0 ? `<div class="modal-footer">${buttonHtml}</div>` : ""}
  `;

  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);
  document.body.style.overflow = "hidden";

  if (typeof onRender === "function") {
    try {
      onRender(modal, backdrop);
    } catch (e) {
      console.error("onRender error:", e);
    }
  }

  const closeBtn = modal.querySelector(".modal-close");
  if (closeBtn) closeBtn.addEventListener("click", closeModal);

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });

  const actionButtons = modal.querySelectorAll(".modal-footer button");
  actionButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const idx = parseInt(btn.getAttribute("data-btn-idx"), 10);
      const action = buttons[idx];
      if (action && typeof action.onClick === "function") {
        const originalText = btn.textContent;
        actionButtons.forEach((b) => {
          b.disabled = true;
        });
        btn.textContent = "Please wait...";
        try {
          const shouldClose = await action.onClick(btn, modal);
          if (shouldClose !== false) {
            closeModal();
          } else {
            actionButtons.forEach((b) => {
              b.disabled = false;
            });
            btn.textContent = originalText;
          }
        } catch (err) {
          actionButtons.forEach((b) => {
            b.disabled = false;
          });
          btn.textContent = originalText;
          console.error("Modal action failed:", err);
        }
      } else {
        closeModal();
      }
    });
  });

  activeModalKeydownHandler = (e) => {
    if (e.key === "Escape") {
      closeModal();
    }
  };
  document.addEventListener("keydown", activeModalKeydownHandler);
}

function closeModal() {
  if (activeModalKeydownHandler) {
    document.removeEventListener("keydown", activeModalKeydownHandler);
    activeModalKeydownHandler = null;
  }
  const backdrop = document.getElementById("app-modal-backdrop");
  if (backdrop) {
    backdrop.remove();
    document.body.style.overflow = "";
  }
}

/**
 * Interactive Star Rating Component
 */
const RATING_LABELS = {
  1: "Poor — Needs improvement",
  2: "Fair — Below expectations",
  3: "Good — Satisfactory service",
  4: "Very Good — Quick & professional",
  5: "Excellent — Outstanding work!"
};

function renderStarRating(currentRating = 0, interactive = true) {
  let starsHtml = "";
  for (let i = 1; i <= 5; i++) {
    const isFilled = i <= currentRating;
    starsHtml += `
      <button type="button" class="star-btn ${isFilled ? "active" : ""}" data-value="${i}" ${!interactive ? "disabled" : ""} aria-label="${i} of 5 stars: ${RATING_LABELS[i]}">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="${isFilled ? "#D97706" : "none"}" stroke="${isFilled ? "#D97706" : "#CBD5E1"}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      </button>
    `;
  }
  return `
    <div class="star-rating-wrap">
      <div class="star-rating-group ${interactive ? "interactive" : ""}">${starsHtml}</div>
      ${
        interactive
          ? `<div class="star-rating-label text-sm text-secondary mt-1" id="star-rating-label">${
              currentRating > 0 ? RATING_LABELS[currentRating] : "Select a rating"
            }</div>`
          : ""
      }
    </div>
  `;
}

function initStarRatingEvents(containerElement, onSelectCallback) {
  if (!containerElement) return;
  const starButtons = containerElement.querySelectorAll(".star-btn");
  const labelEl = containerElement.querySelector("#star-rating-label") || document.getElementById("star-rating-label");
  let selectedRating = 5;

  const updateLabel = (val) => {
    if (!labelEl) return;
    labelEl.textContent = val > 0 ? RATING_LABELS[val] : "Select a rating";
  };

  starButtons.forEach((btn) => {
    btn.addEventListener("mouseenter", () => {
      const val = parseInt(btn.getAttribute("data-value"), 10);
      starButtons.forEach((b) => {
        const v = parseInt(b.getAttribute("data-value"), 10);
        const svg = b.querySelector("svg");
        if (v <= val) {
          svg.setAttribute("fill", "#D97706");
          svg.setAttribute("stroke", "#D97706");
        } else {
          svg.setAttribute("fill", "none");
          svg.setAttribute("stroke", "#CBD5E1");
        }
      });
      updateLabel(val);
    });

    btn.addEventListener("click", () => {
      selectedRating = parseInt(btn.getAttribute("data-value"), 10);
      starButtons.forEach((b) => {
        const v = parseInt(b.getAttribute("data-value"), 10);
        b.classList.toggle("active", v <= selectedRating);
      });
      updateLabel(selectedRating);
      if (typeof onSelectCallback === "function") {
        onSelectCallback(selectedRating);
      }
    });
  });

  containerElement.addEventListener("mouseleave", () => {
    starButtons.forEach((b) => {
      const v = parseInt(b.getAttribute("data-value"), 10);
      const isFilled = v <= selectedRating;
      const svg = b.querySelector("svg");
      svg.setAttribute("fill", isFilled ? "#D97706" : "none");
      svg.setAttribute("stroke", isFilled ? "#D97706" : "#CBD5E1");
    });
    updateLabel(selectedRating);
  });
}
