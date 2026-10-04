/**
 * FixMyFlat - Resident Experience
 * Home, Raise Request Multi-Step Wizard, Request Tracking, My Requests, Rating, Profile
 */

const ResidentModule = {
  // Wizard state for Raise Request
  wizardData: {
    category: "Plumbing",
    title: "",
    description: "",
    priority: "Normal",
    photoUrl: null,
    photoName: null,
    currentStep: 1
  },

  renderHome(container) {
    const user = FixMyFlatState.currentUser;
    const allRequests = FixMyFlatState.getRequests();
    
    // Filter resident's active requests vs recent closed
    const residentRequests = allRequests.filter(r => r.flat === user.flat || r.residentName === user.name);
    const activeRequests = residentRequests.filter(r => r.status !== "Closed");
    const closedRequests = residentRequests.filter(r => r.status === "Closed");

    container.innerHTML = `
      <section class="resident-home-section animate-fade-in">
        <!-- Calm friendly greeting -->
        <header class="resident-header">
          <div class="greeting-badge">Flat ${user.flat} · ${user.tower}</div>
          <h1 class="resident-title">Good morning, ${user.name.split(" ")[0]} 👋</h1>
          <p class="resident-subtitle">How can we help you today?</p>
        </header>

        <!-- Primary Action Banner: Report an issue -->
        <div class="report-cta-card" id="btn-open-raise-request" role="button" tabindex="0" aria-label="Report an issue">
          <div class="cta-content">
            <div class="cta-icon-wrapper">
              ${ICONS.plus}
            </div>
            <div class="cta-text">
              <h2 class="cta-heading">+ Report an issue</h2>
              <p class="cta-desc">Something needs fixing? Tap here to submit a request in 30 seconds.</p>
            </div>
          </div>
          <div class="cta-arrow">
            ${ICONS.chevronRight}
          </div>
        </div>

        <!-- Township Quick SLA Info -->
        <div class="sla-info-strip">
          <div class="sla-item">
            <span class="sla-dot normal"></span>
            <span>Normal complaints: <strong>Within 2 days</strong></span>
          </div>
          <div class="sla-divider"></div>
          <div class="sla-item">
            <span class="sla-dot emergency"></span>
            <span>Emergency requests: <strong>Within 4 hours</strong></span>
          </div>
        </div>

        <!-- Active Requests Section -->
        <section class="home-requests-group">
          <div class="section-title-row">
            <h2 class="section-heading">Your active requests</h2>
            <span class="count-pill">${activeRequests.length}</span>
          </div>

          <div class="requests-list" id="resident-active-list">
            ${activeRequests.length > 0 
              ? activeRequests.map(r => renderRequestCard(r)).join("")
              : `
                <div class="empty-state-card">
                  <div class="empty-icon">${ICONS.check}</div>
                  <h3 class="empty-title">No active requests</h3>
                  <p class="empty-text">Looks like everything is running smoothly in flat ${user.flat}.</p>
                  <button type="button" class="btn btn-secondary btn-sm" id="btn-empty-raise">Report an issue</button>
                </div>
              `
            }
          </div>
        </section>

        <!-- Recent Requests Section -->
        ${closedRequests.length > 0 ? `
          <section class="home-requests-group mt-6">
            <div class="section-title-row">
              <h2 class="section-heading">Recent completed & closed</h2>
              <button type="button" class="btn-link" id="btn-see-all-requests">View all</button>
            </div>
            <div class="requests-list">
              ${closedRequests.slice(0, 2).map(r => renderRequestCard(r)).join("")}
            </div>
          </section>
        ` : ''}
      </section>
    `;

    // Attach event listeners
    const ctaBtn = container.querySelector("#btn-open-raise-request");
    if (ctaBtn) {
      ctaBtn.addEventListener("click", () => AppNavigation.navigateTo("resident-raise"));
      ctaBtn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") AppNavigation.navigateTo("resident-raise");
      });
    }

    const emptyRaiseBtn = container.querySelector("#btn-empty-raise");
    if (emptyRaiseBtn) {
      emptyRaiseBtn.addEventListener("click", () => AppNavigation.navigateTo("resident-raise"));
    }

    const seeAllBtn = container.querySelector("#btn-see-all-requests");
    if (seeAllBtn) {
      seeAllBtn.addEventListener("click", () => AppNavigation.navigateTo("resident-requests"));
    }

    // Attach card click handlers
    container.querySelectorAll(".request-card").forEach(card => {
      card.addEventListener("click", () => {
        const reqId = card.getAttribute("data-request-id");
        AppNavigation.navigateTo("resident-details", { requestId: reqId });
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          const reqId = card.getAttribute("data-request-id");
          AppNavigation.navigateTo("resident-details", { requestId: reqId });
        }
      });
    });
  },

  /**
   * 3-Step Raise Request Wizard
   */
  renderRaiseRequest(container) {
    this.wizardData = {
      category: "Plumbing",
      title: "",
      description: "",
      priority: "Normal",
      photoUrl: null,
      photoName: null,
      currentStep: 1
    };

    this.renderWizardStep(container);
  },

  renderWizardStep(container) {
    const step = this.wizardData.currentStep;

    container.innerHTML = `
      <section class="wizard-container animate-fade-in">
        <!-- Back Navigation & Step Indicator -->
        <div class="wizard-nav-bar">
          <button type="button" class="btn-icon" id="btn-wizard-back" aria-label="Go back">
            ${ICONS.arrowLeft}
          </button>
          <div class="wizard-steps-indicator">
            <span class="step-dot ${step >= 1 ? 'active' : ''}"></span>
            <span class="step-connector ${step >= 2 ? 'active' : ''}"></span>
            <span class="step-dot ${step >= 2 ? 'active' : ''}"></span>
            <span class="step-connector ${step >= 3 ? 'active' : ''}"></span>
            <span class="step-dot ${step >= 3 ? 'active' : ''}"></span>
          </div>
          <span class="step-number-text">Step ${step} of 3</span>
        </div>

        <div id="wizard-step-content" class="wizard-step-body">
          ${this.getWizardStepHtml(step)}
        </div>
      </section>
    `;

    this.attachWizardEvents(container, step);
  },

  getWizardStepHtml(step) {
    const data = this.wizardData;

    if (step === 1) {
      const categories = [
        { id: "Plumbing", name: "Plumbing", desc: "Taps, leakages, geysers, flush", icon: ICONS.droplet },
        { id: "Electrical", name: "Electrical", desc: "Switches, MCB tripping, fan, lights", icon: ICONS.zap },
        { id: "Lifts", name: "Lifts", desc: "Lift door, elevator car, floor indicator", icon: ICONS.elevator },
        { id: "Housekeeping", name: "Housekeeping", desc: "Corridor cleaning, chute, pest control", icon: ICONS.sparkle }
      ];

      return `
        <div class="step-intro">
          <span class="step-badge">Category</span>
          <h2 class="step-title">What needs attention?</h2>
          <p class="step-subtitle">Select the maintenance category for your request.</p>
        </div>

        <div class="category-selection-grid">
          ${categories.map(cat => `
            <div class="category-card ${data.category === cat.id ? 'selected' : ''}" data-cat-id="${cat.id}" tabindex="0" role="button">
              <div class="category-card-icon">${cat.icon}</div>
              <div class="category-card-info">
                <h3 class="category-card-title">${cat.name}</h3>
                <p class="category-card-desc">${cat.desc}</p>
              </div>
              <div class="category-check">${ICONS.check}</div>
            </div>
          `).join("")}
        </div>

        <div class="wizard-bottom-actions">
          <button type="button" class="btn btn-primary btn-block" id="btn-step-next">Continue to details</button>
        </div>
      `;
    }

    if (step === 2) {
      return `
        <div class="step-intro">
          <span class="step-badge">Details</span>
          <h2 class="step-title">Tell us more</h2>
          <p class="step-subtitle">Describe the issue so our technician brings the right tools.</p>
        </div>

        <form id="step2-form" class="wizard-form" onsubmit="return false;" novalidate>
          <!-- Short Title / Issue Summary -->
          <div class="form-group">
            <label for="req-title" class="form-label">Brief issue summary <span class="text-danger" aria-hidden="true">*</span></label>
            <input type="text" id="req-title" class="form-input" placeholder="e.g., Kitchen mixer tap leaking" value="${data.title}" required aria-required="true" aria-describedby="req-title-error" />
            <div id="req-title-error" class="form-error-msg hidden" role="alert"></div>
          </div>

          <!-- Description -->
          <div class="form-group">
            <label for="req-desc" class="form-label">Detailed description <span class="text-danger" aria-hidden="true">*</span></label>
            <textarea id="req-desc" class="form-textarea" rows="3" placeholder="Tell us where it is located and what is happening..." required aria-required="true" aria-describedby="req-desc-error">${data.description}</textarea>
            <div id="req-desc-error" class="form-error-msg hidden" role="alert"></div>
          </div>

          <!-- Priority Toggle -->
          <div class="form-group">
            <label class="form-label">Priority level</label>
            <div class="priority-selector">
              <label class="priority-option ${data.priority === 'Normal' ? 'selected' : ''}">
                <input type="radio" name="priority" value="Normal" ${data.priority === 'Normal' ? 'checked' : ''} />
                <div class="priority-option-content">
                  <div class="priority-header-row">
                    <span class="priority-radio-dot"></span>
                    <strong class="priority-label">Normal</strong>
                  </div>
                  <span class="priority-sla">Target resolution within 2 days</span>
                </div>
              </label>

              <label class="priority-option priority-emergency-option ${data.priority === 'Emergency' ? 'selected' : ''}">
                <input type="radio" name="priority" value="Emergency" ${data.priority === 'Emergency' ? 'checked' : ''} />
                <div class="priority-option-content">
                  <div class="priority-header-row">
                    <span class="priority-radio-dot"></span>
                    <strong class="priority-label">🚨 Emergency</strong>
                  </div>
                  <span class="priority-sla">4 hours target (Flooding, fire hazard, power cut)</span>
                </div>
              </label>
            </div>
          </div>

          <!-- Photo Attachment -->
          <div class="form-group">
            <label class="form-label">Photo attachment (Optional)</label>
            <div class="photo-upload-zone ${data.photoUrl ? 'has-photo' : ''}" id="photo-dropzone">
              ${data.photoUrl ? `
                <div class="photo-preview-box">
                  <img src="${data.photoUrl}" alt="Issue photo" class="preview-thumbnail" />
                  <div class="preview-info">
                    <span class="preview-filename">${data.photoName || 'attachment.jpg'}</span>
                    <button type="button" class="btn-link text-danger" id="btn-remove-photo">Remove photo</button>
                  </div>
                </div>
              ` : `
                <div class="upload-placeholder">
                  <div class="upload-icon">${ICONS.camera}</div>
                  <p class="upload-text"><strong>Click to upload</strong> or drag & drop a photo</p>
                  <span class="upload-subtext">JPEG, PNG up to 5MB</span>
                  <input type="file" id="file-photo-input" accept="image/*" class="file-hidden-input" />
                </div>
              `}
            </div>
          </div>

          <div class="wizard-actions-split mt-6">
            <button type="button" class="btn btn-secondary" id="btn-step2-prev">← Back</button>
            <button type="button" class="btn btn-primary" id="btn-step-next">Review request →</button>
          </div>
        </form>
      `;
    }

    if (step === 3) {
      return `
        <div class="step-intro">
          <span class="step-badge">Review</span>
          <h2 class="step-title">Review your request</h2>
          <p class="step-subtitle">Please verify the details before sending to the facilities team.</p>
        </div>

        <div class="review-card">
          <div class="review-row">
            <span class="review-label">Category</span>
            <div class="review-value">
              <span class="cat-pill">${getCategoryIcon(data.category)} ${data.category}</span>
            </div>
          </div>

          <div class="review-row">
            <span class="review-label">Issue Summary</span>
            <div class="review-value"><strong>${data.title || 'Maintenance request'}</strong></div>
          </div>

          <div class="review-row">
            <span class="review-label">Description</span>
            <div class="review-value text-secondary">${data.description || 'No description provided'}</div>
          </div>

          <div class="review-row">
            <span class="review-label">Priority & Target</span>
            <div class="review-value">
              ${data.priority === 'Emergency' 
                ? `<span class="badge-escalated"><span class="status-dot dot-escalated"></span> Emergency (4 Hours Target)</span>`
                : `<span class="badge-created"><span class="status-dot dot-created"></span> Normal (Within 2 Days)</span>`
              }
            </div>
          </div>

          <div class="review-row">
            <span class="review-label">Flat Location</span>
            <div class="review-value">${FixMyFlatState.currentUser.flat} (${FixMyFlatState.currentUser.tower})</div>
          </div>

          ${data.photoUrl ? `
            <div class="review-row">
              <span class="review-label">Attachment</span>
              <div class="review-value">
                <img src="${data.photoUrl}" alt="Attachment preview" class="review-photo-thumb" />
              </div>
            </div>
          ` : ''}
        </div>

        <div class="wizard-actions-split mt-6">
          <button type="button" class="btn btn-secondary" id="btn-step3-prev">← Edit Details</button>
          <button type="button" class="btn btn-primary btn-lg" id="btn-submit-request">
            <span class="btn-text">Submit Request</span>
          </button>
        </div>
      `;
    }

    return '';
  },

  attachWizardEvents(container, step) {
    const backBtn = container.querySelector("#btn-wizard-back");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        if (step > 1) {
          this.wizardData.currentStep--;
          this.renderWizardStep(container);
        } else {
          AppNavigation.navigateTo("resident-home");
        }
      });
    }

    if (step === 1) {
      const catCards = container.querySelectorAll(".category-card");
      catCards.forEach(card => {
        card.addEventListener("click", () => {
          catCards.forEach(c => c.classList.remove("selected"));
          card.classList.add("selected");
          this.wizardData.category = card.getAttribute("data-cat-id");
        });
      });

      const nextBtn = container.querySelector("#btn-step-next");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          this.wizardData.currentStep = 2;
          this.renderWizardStep(container);
        });
      }
    }

    if (step === 2) {
      // Step 2 Previous button
      const step2PrevBtn = container.querySelector("#btn-step2-prev");
      if (step2PrevBtn) {
        step2PrevBtn.addEventListener("click", () => {
          this.wizardData.currentStep = 1;
          this.renderWizardStep(container);
        });
      }

      // Live validation clearing
      const titleInput = container.querySelector("#req-title");
      const descInput = container.querySelector("#req-desc");
      const titleError = container.querySelector("#req-title-error");
      const descError = container.querySelector("#req-desc-error");

      if (titleInput) {
        titleInput.addEventListener("input", () => {
          titleInput.classList.remove("is-invalid");
          titleInput.removeAttribute("aria-invalid");
          if (titleError) titleError.classList.add("hidden");
        });
      }

      if (descInput) {
        descInput.addEventListener("input", () => {
          descInput.classList.remove("is-invalid");
          descInput.removeAttribute("aria-invalid");
          if (descError) descError.classList.add("hidden");
        });
      }

      // Priority radio changes
      const priorityInputs = container.querySelectorAll("input[name='priority']");
      priorityInputs.forEach(input => {
        input.addEventListener("change", (e) => {
          this.wizardData.priority = e.target.value;
          container.querySelectorAll(".priority-option").forEach(po => po.classList.remove("selected"));
          input.closest(".priority-option").classList.add("selected");
        });
      });

      // Photo upload
      const dropzone = container.querySelector("#photo-dropzone");
      const fileInput = container.querySelector("#file-photo-input");

      if (dropzone && fileInput) {
        dropzone.addEventListener("click", (e) => {
          if (!e.target.closest("#btn-remove-photo")) {
            fileInput.click();
          }
        });

        fileInput.addEventListener("change", (e) => {
          const file = e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
              this.wizardData.photoUrl = event.target.result;
              this.wizardData.photoName = file.name;
              this.renderWizardStep(container);
            };
            reader.readAsDataURL(file);
          }
        });
      }

      const removePhotoBtn = container.querySelector("#btn-remove-photo");
      if (removePhotoBtn) {
        removePhotoBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.wizardData.photoUrl = null;
          this.wizardData.photoName = null;
          this.renderWizardStep(container);
        });
      }

      // Next button with inline validation
      const nextBtn = container.querySelector("#btn-step-next");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          let isValid = true;

          if (!titleInput.value.trim()) {
            titleInput.classList.add("is-invalid");
            titleInput.setAttribute("aria-invalid", "true");
            if (titleError) {
              titleError.textContent = "Please enter an issue summary (e.g., Kitchen tap leaking)";
              titleError.classList.remove("hidden");
            }
            titleInput.focus();
            isValid = false;
          }

          if (!descInput.value.trim()) {
            descInput.classList.add("is-invalid");
            descInput.setAttribute("aria-invalid", "true");
            if (descError) {
              descError.textContent = "Please describe the problem and its location in the flat";
              descError.classList.remove("hidden");
            }
            if (isValid) descInput.focus();
            isValid = false;
          }

          if (!isValid) return;

          this.wizardData.title = titleInput.value.trim();
          this.wizardData.description = descInput.value.trim();
          this.wizardData.currentStep = 3;
          this.renderWizardStep(container);
        });
      }
    }

    if (step === 3) {
      const step3PrevBtn = container.querySelector("#btn-step3-prev");
      if (step3PrevBtn) {
        step3PrevBtn.addEventListener("click", () => {
          this.wizardData.currentStep = 2;
          this.renderWizardStep(container);
        });
      }

      const submitBtn = container.querySelector("#btn-submit-request");
      if (submitBtn) {
        submitBtn.addEventListener("click", () => {
          this.handleFormSubmission(submitBtn, container);
        });
      }
    }
  },

  handleFormSubmission(btn, container) {
    // Disable button and animate sequence:
    // Submitting... -> ✓ Request submitted
    btn.disabled = true;
    btn.innerHTML = `
      <span class="btn-spinner"></span>
      <span>Submitting request...</span>
    `;

    setTimeout(() => {
      // Create request in state
      const createdReq = FixMyFlatState.createRequest({
        title: this.wizardData.title,
        category: this.wizardData.category,
        description: this.wizardData.description,
        priority: this.wizardData.priority,
        photoUrl: this.wizardData.photoUrl,
        photoName: this.wizardData.photoName
      });

      btn.classList.add("btn-success");
      btn.innerHTML = `
        <span class="check-icon-animated">${ICONS.check}</span>
        <span>✓ Request submitted</span>
      `;

      // Show success modal/view
      setTimeout(() => {
        this.renderSuccessCard(container, createdReq);
      }, 700);
    }, 900);
  },

  renderSuccessCard(container, createdReq) {
    container.innerHTML = `
      <div class="submission-success-card animate-scale-up">
        <div class="success-checkmark-circle">
          <svg class="checkmark-svg" viewBox="0 0 52 52">
            <circle class="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
            <path class="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
          </svg>
        </div>

        <h2 class="success-title">Request submitted</h2>
        <div class="success-id-pill">#${createdReq.id}</div>
        <p class="success-message">
          Your request has been logged and forwarded to the township maintenance dispatch team.
        </p>

        <div class="success-details-box">
          <div class="box-row">
            <span class="box-label">Category:</span>
            <span class="box-val">${createdReq.category}</span>
          </div>
          <div class="box-row">
            <span class="box-label">Target resolution:</span>
            <span class="box-val font-semibold">${createdReq.targetDeadline}</span>
          </div>
        </div>

        <div class="success-actions">
          <button type="button" class="btn btn-primary btn-block" id="btn-view-created-request">
            View Request Tracking
          </button>
          <button type="button" class="btn btn-secondary btn-block mt-3" id="btn-return-home">
            Return to Home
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
          <button type="button" class="btn btn-secondary" onclick="AppNavigation.navigateTo('resident-home')">Return Home</button>
        </div>
      `;
      return;
    }

    const isEmergency = req.priority === "Emergency";
    const isCompleted = req.status === "Completed";
    const isClosed = req.status === "Closed";

    container.innerHTML = `
      <div class="details-screen animate-fade-in">
        <!-- Details Navigation Bar -->
        <div class="details-top-bar">
          <button type="button" class="btn-icon" id="btn-details-back" aria-label="Go back">
            ${ICONS.arrowLeft}
          </button>
          <div class="details-header-title">
            <span class="details-id">#${req.id}</span>
          </div>
          <div class="details-status-badge">
            ${renderStatusBadge(req.status)}
          </div>
        </div>

        <!-- Emergency Banner if Emergency -->
        ${isEmergency ? `
          <div class="emergency-banner-strip">
            <span class="banner-icon">🚨</span>
            <div class="banner-text">
              <strong>Emergency Request</strong>
              <span class="banner-sub">${req.emergencyHoursRemaining || '03h 24m remaining (4h target)'}</span>
            </div>
          </div>
        ` : ''}

        <!-- Issue Summary Card -->
        <div class="details-card">
          <div class="details-meta-line">
            <span class="cat-pill">${getCategoryIcon(req.category)} ${req.category}</span>
            <span class="priority-pill ${isEmergency ? 'pill-emergency' : 'pill-normal'}">${req.priority}</span>
          </div>
          <h1 class="details-title">${req.title}</h1>
          <p class="details-desc">${req.description || 'No additional notes provided.'}</p>
          
          ${req.photoUrl ? `
            <div class="details-photo-box">
              <span class="photo-box-label">Attached Photo:</span>
              <img src="${req.photoUrl}" alt="Attached photo" class="details-photo-img" />
            </div>
          ` : ''}

          <div class="details-timestamp-info">
            <span>Raised: ${req.createdAt}</span>
            <span>Target: ${req.targetDeadline}</span>
          </div>
        </div>

        <!-- Assigned Technician Card -->
        <div class="details-card">
          <h3 class="card-section-label">Assigned Technician</h3>
          ${req.technicianName && req.technicianName !== "Unassigned" ? `
            <div class="tech-info-row">
              <div class="tech-avatar">
                ${req.technicianName.charAt(0)}
              </div>
              <div class="tech-details">
                <strong class="tech-name">${req.technicianName}</strong>
                <span class="tech-role">${req.technicianSpecialty || req.category} Specialist</span>
              </div>
              <a href="tel:+919811054321" class="btn btn-secondary btn-sm tech-call-btn">
                Call
              </a>
            </div>
          ` : `
            <div class="tech-unassigned-notice">
              <div class="unassigned-icon">${ICONS.clock}</div>
              <p>Technician assignment in progress by facility supervisor.</p>
            </div>
          `}
        </div>

        <!-- Status Progress Timeline -->
        <div class="details-card">
          <h3 class="card-section-label">Request Timeline</h3>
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

        <!-- Actions / Rating Prompt -->
        <div class="details-actions-area">
          ${isCompleted ? `
            <div class="awaiting-closure-card">
              <div class="prompt-icon">${ICONS.clock}</div>
              <div class="prompt-text">
                <strong>Work Completed</strong>
                <p>The technician has completed the work. Your request is awaiting Facility Manager closure.</p>
              </div>
            </div>
          ` : ''}

          ${isClosed && !req.rating ? `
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
          ` : ''}

          ${isClosed && req.rating ? `
            <div class="completed-rating-card">
              <div class="rating-header">
                <strong>Your Rating & Review</strong>
                <div class="rated-stars">${renderStarRating(req.rating, false)}</div>
              </div>
              ${req.feedback ? `<p class="rated-feedback">"${req.feedback}"</p>` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;

    // Back button
    const backBtn = container.querySelector("#btn-details-back");
    if (backBtn) {
      backBtn.addEventListener("click", () => AppNavigation.navigateTo("resident-requests"));
    }

    // Rating button (only available when closed and not yet rated)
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
    const residentRequests = allRequests.filter(r => r.flat === user.flat || r.residentName === user.name);

    container.innerHTML = `
      <section class="my-requests-screen animate-fade-in">
        <header class="screen-header-row">
          <div>
            <h1 class="screen-title">My Requests</h1>
            <p class="screen-subtitle">Track and review all maintenance for Flat ${user.flat}</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-new-req-top">
            + New Request
          </button>
        </header>

        <!-- Segmented Tab Filters: All / Active / Closed -->
        <div class="tabs-segmented" role="tablist">
          <button type="button" class="tab-item active" data-filter="all" role="tab">All (${residentRequests.length})</button>
          <button type="button" class="tab-item" data-filter="active" role="tab">Active (${residentRequests.filter(r => r.status !== 'Closed').length})</button>
          <button type="button" class="tab-item" data-filter="closed" role="tab">Closed (${residentRequests.filter(r => r.status === 'Closed').length})</button>
        </div>

        <!-- Filtered List Container -->
        <div class="requests-list mt-4" id="filtered-requests-container">
          <!-- Populated by JS -->
        </div>
      </section>
    `;

    const containerList = container.querySelector("#filtered-requests-container");
    const tabs = container.querySelectorAll(".tab-item");

    const updateFilter = (filter) => {
      let filtered = residentRequests;
      if (filter === "active") filtered = residentRequests.filter(r => r.status !== "Closed");
      if (filter === "closed") filtered = residentRequests.filter(r => r.status === "Closed");

      if (filtered.length === 0) {
        containerList.innerHTML = `
          <div class="empty-state-card">
            <div class="empty-icon">${ICONS.requests}</div>
            <h3 class="empty-title">No ${filter} requests found</h3>
            <p class="empty-text">There are currently no maintenance items in this tab.</p>
          </div>
        `;
      } else {
        containerList.innerHTML = filtered.map(r => renderRequestCard(r)).join("");
        
        // Attach click handlers
        containerList.querySelectorAll(".request-card").forEach(card => {
          card.addEventListener("click", () => {
            const reqId = card.getAttribute("data-request-id");
            AppNavigation.navigateTo("resident-details", { requestId: reqId });
          });
        });
      }
    };

    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        updateFilter(tab.getAttribute("data-filter"));
      });
    });

    const newReqBtn = container.querySelector("#btn-new-req-top");
    if (newReqBtn) {
      newReqBtn.addEventListener("click", () => AppNavigation.navigateTo("resident-raise"));
    }

    // Initial render
    updateFilter("all");
  },

  /**
   * Rating Modal Flow
   */
  openRatingModal(req) {
    let selectedRating = 5;

    const modalContent = `
      <div class="rating-modal-content">
        <div class="rating-check-badge">✓</div>
        <h3 class="rating-modal-title">Request Closed</h3>
        <p class="rating-modal-sub">How was the service for "${req.title}"?</p>
        
        <div id="modal-star-container" class="mt-4">
          ${renderStarRating(5, true)}
        </div>

        <div class="rating-feedback-area mt-4">
          <label for="rating-comment" class="form-label">Optional comments / feedback</label>
          <textarea id="rating-comment" class="form-textarea" rows="3" placeholder="Tell us what you liked or how we can improve..."></textarea>
        </div>
      </div>
    `;

    openModal({
      title: "Rate Service",
      contentHtml: modalContent,
      buttons: [
        { label: "Cancel", className: "btn-secondary" },
        {
          label: "Submit Rating",
          className: "btn-primary",
          onClick: () => {
            const commentInput = document.getElementById("rating-comment");
            const feedback = commentInput ? commentInput.value.trim() : "";
            
            FixMyFlatState.submitRating(req.id, selectedRating, feedback);
            showToast("Thank you! Rating submitted.", "success");
            
            // Re-render details screen
            const appContent = document.getElementById("main-app-content");
            if (appContent) this.renderDetails(appContent, req.id);
            return true;
          }
        }
      ]
    });

    // Bind star click events
    setTimeout(() => {
      const starContainer = document.getElementById("modal-star-container");
      initStarRatingEvents(starContainer, (val) => {
        selectedRating = val;
      });
    }, 50);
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
              <span class="p-label">Flat Number</span>
              <span class="p-val font-semibold">${user.flat}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Tower</span>
              <span class="p-val">${user.tower}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Registered Phone</span>
              <span class="p-val">${user.phone}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Email</span>
              <span class="p-val">${user.email}</span>
            </div>
          </div>
        </div>

        <div class="profile-card mt-4">
          <h3 class="card-section-label">Township Emergency Helpdesk</h3>
          <p class="text-secondary text-sm mb-3">For catastrophic water pipeline burst, gas smell, or fire emergency:</p>
          <div class="emergency-contact-box">
            <div>
              <strong>Central Control Room</strong>
              <div class="text-sm text-secondary">Available 24x7</div>
            </div>
            <a href="tel:0222849100" class="btn btn-secondary btn-sm">Call Ext 100</a>
          </div>
        </div>

        <div class="profile-card mt-4">
          <h3 class="card-section-label">Prototype Controls</h3>
          <p class="text-secondary text-sm mb-3">Reset demo data back to default initial township state anytime.</p>
          <button type="button" class="btn btn-secondary btn-block text-danger" id="btn-reset-demo">
            Reset Demo Data
          </button>
        </div>
      </section>
    `;

    const resetBtn = container.querySelector("#btn-reset-demo");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        FixMyFlatState.resetDemoData();
        showToast("Demo data reset to initial state", "info");
        AppNavigation.navigateTo("resident-home");
      });
    }
  },

  /**
   * Notifications Drawer / Screen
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
          <button type="button" class="btn-link text-sm" id="btn-mark-all-read">
            Mark all read
          </button>
        </header>

        <div class="notifs-list mt-3">
          ${notifs.length > 0 ? notifs.map(n => `
            <div class="notification-item ${n.read ? 'read' : 'unread'}" data-request-id="${n.requestId || ''}">
              <div class="notif-dot-wrap">
                <span class="notif-dot ${n.type}"></span>
              </div>
              <div class="notif-content">
                <div class="notif-header">
                  <h3 class="notif-title">${n.title}</h3>
                  <span class="notif-time">${n.time}</span>
                </div>
                <p class="notif-body">${n.message}</p>
                ${n.requestId ? `<span class="notif-link">View Request #${n.requestId} →</span>` : ''}
              </div>
            </div>
          `).join("") : `
            <div class="empty-state-card">
              <p>No notifications at this time.</p>
            </div>
          `}
        </div>
      </section>
    `;

    const markReadBtn = container.querySelector("#btn-mark-all-read");
    if (markReadBtn) {
      markReadBtn.addEventListener("click", () => {
        FixMyFlatState.markAllNotificationsRead();
        showToast("All notifications marked as read", "info");
        this.renderNotifications(container);
      });
    }

    container.querySelectorAll(".notification-item").forEach(item => {
      item.addEventListener("click", () => {
        const reqId = item.getAttribute("data-request-id");
        if (reqId) {
          AppNavigation.navigateTo("resident-details", { requestId: reqId });
        }
      });
    });
  }
};
