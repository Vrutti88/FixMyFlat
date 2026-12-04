/**
 * FixMyFlat - Managing Committee Experience
 * Read-Only Executive Dashboard, Performance Metrics, Monthly Board Report, Profile
 * NOTE: Strictly read-only; no operational technician assignment or status buttons.
 */

const CommitteeModule = {
  renderDashboard(container) {
    const user = FixMyFlatState.currentUser;
    const report = TOWNSHIP_REPORT_DATA;

    container.innerHTML = `
      <section class="committee-dashboard animate-fade-in">
        <header class="committee-header">
          <div class="cm-badge">Executive Oversight</div>
          <h1 class="cm-title">Maintenance Overview</h1>
          <p class="cm-subtitle">Greenwood Palms Estate Management Committee · ${report.month}</p>
        </header>

        <!-- 4 Key Executive Metrics -->
        <div class="metrics-grid">
          <div class="metric-card">
            <span class="metric-value">1,300</span>
            <span class="metric-label">Total Requests</span>
            <span class="metric-sub text-muted">Oct 2026 Volume</span>
          </div>

          <div class="metric-card">
            <span class="metric-value text-success">${report.avgClosureDays} days</span>
            <span class="metric-label">Average Closure</span>
            <span class="metric-sub text-success">Target: ${report.normalTargetDays} days</span>
          </div>

          <div class="metric-card">
            <span class="metric-value">${report.activeBacklog}</span>
            <span class="metric-label">Open Backlog</span>
            <span class="metric-sub text-muted">0.6% of total flats</span>
          </div>

          <div class="metric-card">
            <span class="metric-value text-warning">★ ${report.residentRating} / 5</span>
            <span class="metric-label">Resident Rating</span>
            <span class="metric-sub text-muted">Township benchmark: >4.2</span>
          </div>
        </div>

        <!-- Performance Comparison Benchmarks -->
        <div class="details-card mt-6">
          <div class="section-title-row">
            <h2 class="section-heading">SLA Performance vs Township Targets</h2>
            <span class="badge-completed status-badge">SLA Compliance: 94%</span>
          </div>

          <div class="cm-performance-grid mt-3">
            <div class="cm-perf-box">
              <div class="perf-row">
                <span class="perf-type">Normal Complaints Target</span>
                <span class="perf-target">${report.normalTargetDays} days</span>
              </div>
              <div class="perf-row mt-2">
                <span class="perf-type">Actual Closure Rate</span>
                <span class="perf-actual text-success"><strong>${report.avgClosureDays} days</strong> (Faster)</span>
              </div>
              <div class="perf-progress-bar mt-2">
                <div class="perf-fill fill-normal" style="width: 90%;"></div>
              </div>
            </div>

            <div class="cm-perf-box">
              <div class="perf-row">
                <span class="perf-type">Emergency Target</span>
                <span class="perf-target">${report.emergencyTargetHours} hours</span>
              </div>
              <div class="perf-row mt-2">
                <span class="perf-type">Actual Response Rate</span>
                <span class="perf-actual text-success"><strong>${report.actualEmergencyHours} hours</strong> (Faster)</span>
              </div>
              <div class="perf-progress-bar mt-2">
                <div class="perf-fill fill-emergency" style="width: 80%;"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Category Distribution Summary (Read-Only) -->
        <div class="details-card mt-6">
          <div class="section-title-row">
            <h2 class="section-heading">Complaints Distribution by Trade</h2>
          </div>
          <div class="category-segmented-bar mt-3">
            <div class="segment-part seg-plumbing" style="width: 42%;" title="Plumbing 42%"></div>
            <div class="segment-part seg-electrical" style="width: 28%;" title="Electrical 28%"></div>
            <div class="segment-part seg-lifts" style="width: 18%;" title="Lifts 18%"></div>
            <div class="segment-part seg-housekeeping" style="width: 12%;" title="Housekeeping 12%"></div>
          </div>

          <div class="cm-category-stats mt-4">
            ${report.categoryBreakdown.map(cat => `
              <div class="cm-cat-item">
                <span class="cat-bullet" style="background-color: ${cat.color};"></span>
                <span class="cm-cat-name">${cat.category}</span>
                <strong class="cm-cat-num">${cat.count} (${cat.percentage}%)</strong>
              </div>
            `).join("")}
          </div>
        </div>

        <!-- Quick CTA to Monthly Board Report -->
        <div class="cm-report-cta mt-6">
          <div>
            <h3 class="font-semibold text-lg">Comprehensive Monthly Maintenance Audit</h3>
            <p class="text-secondary text-sm">Downloadable and readable audit prepared for Board review.</p>
          </div>
          <button type="button" class="btn btn-primary" id="btn-open-board-report">
            View Monthly Report
          </button>
        </div>
      </section>
    `;

    const reportBtn = container.querySelector("#btn-open-board-report");
    if (reportBtn) {
      reportBtn.addEventListener("click", () => AppNavigation.navigateTo("committee-report"));
    }
  },

  /**
   * Monthly Board Report Screen (Formal read-only report view)
   */
  renderReport(container) {
    const report = TOWNSHIP_REPORT_DATA;

    container.innerHTML = `
      <section class="committee-report-screen animate-fade-in">
        <div class="details-top-bar">
          <button type="button" class="btn-icon" id="btn-cm-report-back" aria-label="Go back">
            ${ICONS.arrowLeft}
          </button>
          <div class="details-header-title">
            <span class="details-id">Audit Report · ${report.month}</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-print-report" onclick="window.print()">
            Print Report
          </button>
        </div>

        <article class="board-report-document">
          <header class="document-header">
            <div class="doc-kicker">Managing Committee Estate Review</div>
            <h1 class="doc-title">Township Facilities & Maintenance Audit</h1>
            <p class="doc-meta">Period: October 1, 2026 – October 31, 2026 · Greenwood Palms Estate (3,600 Flats)</p>
          </header>

          <div class="doc-section">
            <h2 class="doc-section-title">1. Executive Summary</h2>
            <p class="doc-p">
              During the month of October 2026, the township logged a total of <strong>${report.monthlyComplaints} maintenance requests</strong>. 
              The facility maintenance team maintained an overall on-time SLA resolution efficiency of <strong>${report.onTimeResolutionRate}</strong>. 
              The average resolution turnaround time for standard complaints stood at <strong>${report.avgClosureDays} days</strong>, comfortably outperforming the board-mandated 2.0-day threshold.
            </p>
          </div>

          <div class="doc-section">
            <h2 class="doc-section-title">2. Key Performance Indicators</h2>
            <table class="clean-table">
              <thead>
                <tr>
                  <th>Metric Description</th>
                  <th>Mandated Target</th>
                  <th>Actual Performance</th>
                  <th>Audit Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Standard Complaint Resolution</td>
                  <td>≤ 2.0 Days</td>
                  <td><strong>${report.avgClosureDays} Days</strong></td>
                  <td><span class="badge-completed status-badge">Passed</span></td>
                </tr>
                <tr>
                  <td>Emergency Incident Resolution</td>
                  <td>≤ 4.0 Hours</td>
                  <td><strong>${report.actualEmergencyHours} Hours</strong></td>
                  <td><span class="badge-completed status-badge">Passed</span></td>
                </tr>
                <tr>
                  <td>Resident Quality Satisfaction</td>
                  <td>≥ 4.0 / 5.0</td>
                  <td><strong>${report.residentRating} / 5.0</strong></td>
                  <td><span class="badge-completed status-badge">Passed</span></td>
                </tr>
                <tr>
                  <td>Active Work Backlog</td>
                  <td>< 50 Units</td>
                  <td><strong>${report.activeBacklog} Units</strong></td>
                  <td><span class="badge-completed status-badge">Healthy</span></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="doc-section">
            <h2 class="doc-section-title">3. Departmental Breakdown</h2>
            <p class="doc-p">
              Plumbing repairs constituted the largest category at 42% (546 incidents), largely attributed to aging supply valve gaskets in Towers A and B. 
              Preventive maintenance for high-speed elevators across all four towers has been completed with zero reported entrapping failures.
            </p>
          </div>

          <div class="doc-section">
            <h2 class="doc-section-title">4. Committee Sign-off</h2>
            <div class="signoff-box">
              <div>
                <strong>Priya Sharma</strong>
                <div class="text-sm text-secondary">General Secretary, Board of Governors</div>
              </div>
              <div class="signoff-seal">Verified & Archived ✓</div>
            </div>
          </div>
        </article>
      </section>
    `;

    const backBtn = container.querySelector("#btn-cm-report-back");
    if (backBtn) {
      backBtn.addEventListener("click", () => AppNavigation.navigateTo("committee-home"));
    }
  },

  /**
   * Committee Profile
   */
  renderProfile(container) {
    const user = FixMyFlatState.currentUser;
    container.innerHTML = `
      <section class="cm-profile-screen animate-fade-in">
        <header class="screen-header">
          <h1 class="screen-title">Committee Member Profile</h1>
          <p class="screen-subtitle">Board credentials and governance access</p>
        </header>

        <div class="profile-card">
          <div class="profile-avatar-row">
            <div class="profile-avatar">${user.name.charAt(0)}</div>
            <div>
              <h2 class="profile-name">${user.name}</h2>
              <span class="badge-assigned status-badge">${escapeHtml(user.role)}</span>
            </div>
          </div>

          <div class="profile-details-list">
            <div class="profile-row">
              <span class="p-label">Designation</span>
              <span class="p-val font-semibold">${user.designation || 'General Secretary'}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Elected Term</span>
              <span class="p-val">2025 – 2027</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Official Email</span>
              <span class="p-val">${user.email}</span>
            </div>
            <div class="profile-row">
              <span class="p-label">Access Level</span>
              <span class="p-val text-sage">Executive Read-Only Audit</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }
};
