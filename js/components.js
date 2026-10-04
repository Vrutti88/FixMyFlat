/**
 * FixMyFlat - UI Components & Helpers
 * Clean, lightweight, Apple-like minimal line icons, status badges, cards, toasts, modals
 */

const ICONS = {
  home: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z"/></svg>`,
  requests: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
  reports: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  profile: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  bell: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  plus: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  droplet: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
  zap: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  elevator: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><polyline points="8 10 10 8 12 10"/><polyline points="12 14 10 16 8 14"/><line x1="16" y1="8" x2="16" y2="16"/></svg>`,
  sparkle: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M6.5 6.5l11 11M6.5 17.5l11-11"/></svg>`,
  chevronRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
  arrowLeft: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
  alertTriangle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  x: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  camera: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
  star: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  starOutline: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  wrench: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  logOut: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  switchUser: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>`
};

function getCategoryIcon(category) {
  const cat = (category || "").toLowerCase();
  if (cat.includes("plumb")) return ICONS.droplet;
  if (cat.includes("elect")) return ICONS.zap;
  if (cat.includes("lift")) return ICONS.elevator;
  return ICONS.sparkle;
}

/**
 * Render reusable Status Badge with required muted styling
 * Created: grey
 * Assigned: soft blue-grey
 * Accepted: soft purple-grey
 * In Progress: sage
 * Completed: green
 * Closed: dark grey
 * Escalated: muted red
 */
function renderStatusBadge(status) {
  const s = (status || "").trim();
  let badgeClass = "badge-created";
  let dotClass = "dot-created";

  switch (s) {
    case "Created":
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
    <span class="status-badge ${badgeClass}" title="Status: ${s}">
      <span class="status-dot ${dotClass}"></span>
      <span>${s}</span>
    </span>
  `;
}

/**
 * Render Request Card Component (Reusable across screens)
 */
function renderRequestCard(req, options = {}) {
  const isEmergency = req.priority === "Emergency";
  const icon = getCategoryIcon(req.category);

  let emergencySnippet = "";
  if (isEmergency) {
    const timeRemaining = req.emergencyHoursRemaining || "4h target";
    emergencySnippet = `
      <div class="card-emergency-badge">
        <span class="emergency-icon">🚨</span>
        <span class="emergency-text">Emergency · ${timeRemaining}</span>
      </div>
    `;
  }

  let techSnippet = "";
  if (req.status === "Completed") {
    techSnippet = `<span class="card-technician-tag text-success font-semibold">✓ Work completed · Awaiting closure</span>`;
  } else if (req.status === "Closed" && !req.rating) {
    techSnippet = `<span class="card-technician-tag text-sage font-semibold">✓ Closed · Rate service</span>`;
  } else if (req.status === "Closed" && req.rating) {
    techSnippet = `<span class="card-technician-tag text-warning font-semibold">★ ${req.rating}/5 Rated</span>`;
  } else if (req.technicianName && req.technicianName !== "Unassigned") {
    techSnippet = `<span class="card-technician-tag">Assigned to ${req.technicianName}</span>`;
  } else {
    techSnippet = `<span class="card-technician-tag text-muted">Awaiting technician</span>`;
  }

  return `
    <article class="request-card ${isEmergency ? 'is-emergency' : ''} ${req.status === 'Completed' ? 'is-completed-card' : ''}" data-request-id="${req.id}" tabindex="0" role="button" aria-label="View request ${req.title}, status: ${req.status}">
      ${emergencySnippet}
      <div class="card-header-row">
        <div class="card-title-group">
          <div class="card-category-icon" aria-hidden="true">${icon}</div>
          <div>
            <h3 class="card-title">${req.title}</h3>
            <p class="card-meta">${req.category} · ${req.flat} ${req.tower ? '· ' + req.tower : ''}</p>
          </div>
        </div>
        <div class="card-id-tag">#${req.id}</div>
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
let toastTimeout = null;
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container") || createToastContainer();
  
  const toast = document.createElement("div");
  toast.className = `toast-item toast-${type} animate-slide-in`;
  
  let iconSvg = ICONS.check;
  if (type === "warning") iconSvg = ICONS.alertTriangle;
  if (type === "info") iconSvg = ICONS.bell;

  toast.innerHTML = `
    <span class="toast-icon">${iconSvg}</span>
    <span class="toast-message">${message}</span>
  `;

  container.appendChild(toast);

  // Auto remove after 3.2s
  setTimeout(() => {
    toast.classList.add("toast-fade-out");
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3200);
}

function createToastContainer() {
  let c = document.getElementById("toast-container");
  if (!c) {
    c = document.createElement("div");
    c.id = "toast-container";
    c.className = "toast-container";
    c.setAttribute("role", "alert");
    c.setAttribute("aria-live", "polite");
    document.body.appendChild(c);
  }
  return c;
}

/**
 * Modal System
 */
function openModal({ title, contentHtml, buttons = [], onRender = null }) {
  closeModal(); // close existing if any

  const backdrop = document.createElement("div");
  backdrop.id = "app-modal-backdrop";
  backdrop.className = "modal-backdrop animate-fade-in";

  const modal = document.createElement("div");
  modal.className = "modal-dialog animate-scale-up";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");

  const buttonHtml = buttons.map((b, i) => `
    <button type="button" class="btn ${b.className || 'btn-secondary'}" data-btn-idx="${i}">
      ${b.label}
    </button>
  `).join("");

  modal.innerHTML = `
    <div class="modal-header">
      <h3 class="modal-title">${title}</h3>
      <button type="button" class="btn-icon modal-close" aria-label="Close modal">${ICONS.x}</button>
    </div>
    <div class="modal-body">
      ${contentHtml}
    </div>
    ${buttons.length > 0 ? `<div class="modal-footer">${buttonHtml}</div>` : ''}
  `;

  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);
  document.body.style.overflow = "hidden";

  if (typeof onRender === "function") {
    try { onRender(modal, backdrop); } catch (e) { console.error("onRender error:", e); }
  }

  // Event handlers
  const closeBtn = modal.querySelector(".modal-close");
  if (closeBtn) closeBtn.addEventListener("click", closeModal);

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });

  const actionButtons = modal.querySelectorAll(".modal-footer button");
  actionButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-btn-idx"), 10);
      const action = buttons[idx];
      if (action && typeof action.onClick === "function") {
        const shouldClose = action.onClick();
        if (shouldClose !== false) closeModal();
      } else {
        closeModal();
      }
    });
  });

  // ESC key
  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      closeModal();
      document.removeEventListener("keydown", onKeyDown);
    }
  };
  document.addEventListener("keydown", onKeyDown);
}

function closeModal() {
  const backdrop = document.getElementById("app-modal-backdrop");
  if (backdrop) {
    backdrop.classList.add("modal-closing");
    setTimeout(() => {
      backdrop.remove();
      document.body.style.overflow = "";
    }, 200);
  }
}

/**
 * Animated Interactive Star Rating Component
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
      <button type="button" class="star-btn ${isFilled ? 'active' : ''}" data-value="${i}" ${!interactive ? 'disabled' : ''} aria-label="${i} of 5 stars: ${RATING_LABELS[i]}">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="${isFilled ? '#D99A3D' : 'none'}" stroke="${isFilled ? '#D99A3D' : '#C5C9C5'}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      </button>
    `;
  }
  return `
    <div class="star-rating-wrap">
      <div class="star-rating-group ${interactive ? 'interactive' : ''}">${starsHtml}</div>
      ${interactive ? `<div class="star-rating-label text-sm text-secondary mt-1" id="star-rating-label">${currentRating > 0 ? RATING_LABELS[currentRating] : 'Tap a star to rate'}</div>` : ''}
    </div>
  `;
}

function initStarRatingEvents(containerElement, onSelectCallback) {
  if (!containerElement) return;
  const starButtons = containerElement.querySelectorAll(".star-btn");
  const labelEl = containerElement.querySelector("#star-rating-label") || document.getElementById("star-rating-label");
  let selectedRating = 0;

  const updateLabel = (val) => {
    if (!labelEl) return;
    labelEl.textContent = val > 0 ? RATING_LABELS[val] : "Tap a star to rate";
    if (val >= 4) {
      labelEl.style.color = "var(--accent)";
      labelEl.style.fontWeight = "600";
    } else if (val >= 3) {
      labelEl.style.color = "var(--text-primary)";
      labelEl.style.fontWeight = "500";
    } else if (val > 0) {
      labelEl.style.color = "var(--warning)";
      labelEl.style.fontWeight = "500";
    } else {
      labelEl.style.color = "var(--text-secondary)";
      labelEl.style.fontWeight = "400";
    }
  };

  starButtons.forEach(btn => {
    btn.addEventListener("mouseenter", () => {
      const val = parseInt(btn.getAttribute("data-value"), 10);
      starButtons.forEach(b => {
        const v = parseInt(b.getAttribute("data-value"), 10);
        const svg = b.querySelector("svg");
        if (v <= val) {
          svg.setAttribute("fill", "#D99A3D");
          svg.setAttribute("stroke", "#D99A3D");
        } else {
          svg.setAttribute("fill", "none");
          svg.setAttribute("stroke", "#C5C9C5");
        }
      });
      updateLabel(val);
    });

    btn.addEventListener("click", () => {
      selectedRating = parseInt(btn.getAttribute("data-value"), 10);
      starButtons.forEach(b => {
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
    starButtons.forEach(b => {
      const v = parseInt(b.getAttribute("data-value"), 10);
      const isFilled = v <= selectedRating;
      const svg = b.querySelector("svg");
      svg.setAttribute("fill", isFilled ? "#D99A3D" : "none");
      svg.setAttribute("stroke", isFilled ? "#D99A3D" : "#C5C9C5");
    });
    updateLabel(selectedRating);
  });
}
