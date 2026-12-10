# 🏢 FixMyFlat — Residential Township Maintenance Request Tracking System

> **Academic Course:** B.Tech CSE (2025–29) — Semester III  
> **Course Module:** Software Engineering & Project Management (SEPM)  
> **Target Township:** Greenwood Palms Residential Township (3,600 Apartments · 1,300 Complaints/Month)

---

## 📌 Executive Summary & Problem Statement

**Greenwood Palms Estate** is a large residential township comprising **3,600 apartments** spread across multiple high-rise residential towers. The estate maintenance department handles approximately **1,300 maintenance complaints per month** across four core trade disciplines:
* 🚰 **Plumbing**
* ⚡ **Electrical**
* 🛗 **Lifts & Elevators**
* 🧹 **Housekeeping & Sanitation**

### The Operational Challenge
Before FixMyFlat, complaints were logged manually via paper registers and phone calls. This legacy operational mode caused severe friction across all four stakeholder tiers:
1. **Residents:** Had zero visibility into request status, reported that "nothing gets tracked," experienced frequent missed visits, and lacked any mechanism to verify or rate service quality.
2. **Facility Manager:** Was unable to defend operational performance before the Managing Committee. Furthermore, the facility manager harbored significant apprehensions that digital telemetry would be weaponized against his on-site maintenance crew.
3. **Managing Committee:** Had no objective data regarding job turnaround times, repeat fault rates, or technician productivity. With their **elected term ending in exactly 5 months**, they required a dependable, transparent software solution delivered rapidly without administrative disruption.
4. **Technicians:** Faced ad-hoc dispatching, lack of clear job priority markers, and verbal instructions without site documentation or attached photos.

### Benchmark Metrics & Improvement Targets
| Metric | Baseline (Pre-System) | Project Target (FixMyFlat) | Target Justification |
| :--- | :--- | :--- | :--- |
| **Normal Request Turnaround** | **6.5 Days** | **≤ 2 Days (48 Hours)** | Industry standard for non-critical repairs; prevents resident dissatisfaction |
| **Emergency Request SLA** | Untracked (>24 hrs) | **≤ 4 Hours** | Essential for safety (lift stalls, main sewer line backup, main MCB trips) |
| **Monthly Complaint Volume** | ~1,300 complaints | ~1,300 tracked & audited | 100% digital auditability from submission to rating |
| **Closure Verification** | Unverified / verbal | Dual-gate closure | Tech marks completed → Manager inspects/closes → Resident rates |

---

## 🚀 Key Features & Role-Based Workflows

FixMyFlat implements a strict **6-stage life cycle** enforcing dual-party verification:

```mermaid
flowchart LR
    A([1. Resident<br/>Raises Request]) --> B([2. Facility Manager<br/>Assigns Specialist])
    B --> C([3. Technician<br/>Accepts Job])
    C --> D([4. Technician<br/>Starts Work])
    D --> E([5. Technician<br/>Marks Completed])
    E --> F([6. Facility Manager<br/>Official Closure])
    F --> G([7. Resident<br/>Rates & Reviews])

    style A fill:#EAF2EC,stroke:#2D5A27,stroke-width:2px
    style B fill:#F5F0E6,stroke:#8B5E3C,stroke-width:2px
    style C fill:#EBF3F5,stroke:#2B5876,stroke-width:2px
    style D fill:#EBF3F5,stroke:#2B5876,stroke-width:2px
    style E fill:#FAFBF9,stroke:#5A6B5C,stroke-width:2px
    style F fill:#EAF2EC,stroke:#2D5A27,stroke-width:2px
    style G fill:#FFF8E7,stroke:#D99A3D,stroke-width:2px
```

### 1. 🏡 Resident Portal
* **One-Click Issue Reporting:** Dropdown category selection, priority toggles (Normal vs. Emergency), issue description, and client-side photo attachment.
* **Live Interactive 6-Stage Timeline:** Visual progress steps (`Created` → `Assigned` → `Accepted` → `In Progress` → `Completed` → `Closed`).
* **Post-Closure 5-Star Rating:** Interactive star rating with qualitative feedback that unlocks *only after* official manager closure.
* **Notification Feed:** Real-time in-app alerts on technician dispatch, work commencement, and resolution.

### 2. 🔧 Technician Experience
* **"Today's Work" Dispatch Queue:** Real-time job cards filtered by specialty (Plumbing, Electrical, Lifts, Housekeeping).
* **Emergency SLA Countdown:** High-visibility alerts and remaining target time for emergency tickets.
* **Direct Resident Contact:** Click-to-call link for direct resident coordination.
* **Lifecycle State Transitions:** Single-tap actions to `Accept Job`, `Start Work`, and `Mark as Completed`.

### 3. 🏢 Facility Manager Operations Center
* **Live Multi-Filter Work Order Queue:** Search by Request ID, Flat Number, Category, Priority, or Technician.
* **Smart Specialist Auto-Assignment:** Pre-selects the Best Match technician based on trade category and active workload.
* **Escalations Monitor:** Dedicated emergency dashboard for tickets breaching or nearing SLA limits with one-click reassignment.
* **Official Closure Gate:** Review completed jobs and officially close them to prevent premature ticket termination.

### 4. 📊 Managing Committee Governance Dashboard
* **SLA Compliance Tracking:** Percentage of requests resolved within target (Target: >90% SLA).
* **Trade Breakdown:** Distribution across Plumbing, Electrical, Lifts, and Housekeeping.
* **Technician Workload & Productivity:** Real-time capacity monitoring preventing specialist burnout.
* **Average Closure Time Trends:** Visual tracking showing closure reduction from 6.5 days toward the 2-day target.

---

## 📐 Requirements Engineering (IEEE 830 Specification)

Requirements were elicited through document analysis of existing paper registers and a structured stakeholder workshop involving residents, technicians, facility supervisors, and committee executives.

### Functional Requirements (FRs) — MoSCoW Prioritized
| Req ID | Functional Requirement Description | Role | Priority | Linked Test Case |
| :---: | :--- | :---: | :---: | :---: |
| **FR-01** | System shall allow residents to raise maintenance requests with category, priority, description, and photo. | Resident | **Must Have** | `TC-01`, `TC-02` |
| **FR-02** | System shall automatically assign a unique tracking ID (`#FMF-XXXX`) and timestamp upon creation. | System | **Must Have** | `TC-02` |
| **FR-03** | System shall provide a live 6-stage tracker showing current status and timestamped audit history. | Resident / Tech | **Must Have** | `TC-03`, `TC-04` |
| **FR-04** | Facility Manager shall be able to assign or re-assign requests to trade technicians. | Manager | **Must Have** | `TC-05` |
| **FR-05** | System shall highlight "Best Match" technicians based on active load and trade specialty. | Manager | **Should Have** | `TC-05` |
| **FR-06** | Technicians shall be able to update status progressively (`Accepted` → `In Progress` → `Completed`). | Technician | **Must Have** | `TC-06`, `TC-07` |
| **FR-07** | System shall restrict rating submission until the request is officially moved to `Closed`. | Resident | **Must Have** | `TC-08` |
| **FR-08** | System shall flag normal requests exceeding 48 hours and emergency requests exceeding 4 hours as `Escalated`. | System | **Must Have** | `TC-09`, `TC-10` |
| **FR-09** | System shall compute average closure time, backlog volume, and SLA compliance percentage. | Committee | **Must Have** | `TC-11` |
| **FR-10** | System shall allow quick persona/role switching for demonstration and operational evaluation. | All Roles | **Could Have** | `TC-12` |
| **FR-11** | System shall send notification alerts on status changes and emergency escalations. | System | **Should Have** | `TC-13` |
| **FR-12** | System shall maintain persistent client-side state across browser refreshes using `localStorage`. | System | **Must Have** | `TC-14` |

### Non-Functional Requirements (NFRs) with Measurable Targets
| NFR ID | Quality Dimension | Measurable Target (No Vague Language) | Verification Method |
| :---: | :--- | :--- | :--- |
| **NFR-01** | **Availability** | System shall maintain **≥ 99.5% uptime** during operational hours (06:00 to 22:00 IST). | Server availability logging |
| **NFR-02** | **Response Time (UI)** | Client UI transitions and screen updates shall render in **< 150 ms** under standard DOM load. | Chrome DevTools Performance Profiler |
| **NFR-03** | **Search Latency** | Table filtering and multi-criteria search over 1,300 records shall return in **< 100 ms**. | Benchmark performance scripts |
| **NFR-04** | **Reporting Accuracy** | SLA compliance, closure duration, and category aggregates shall have **100% mathematical accuracy** against raw logs. | Automated data assertion test suites |
| **NFR-05** | **Data Integrity** | State persistence across refresh shall guarantee **zero data loss** (0% dropped attributes). | LocalStorage idempotency tests |
| **NFR-06** | **Accessibility** | Interactive elements shall meet **WCAG 2.1 Level AA** standards with accessible contrast (≥ 4.5:1). | Lighthouse Accessibility Audit |
| **NFR-07** | **Zero-Dependency Portability** | Application shall execute seamlessly in any modern browser without requiring native drivers or runtime binaries. | Multi-browser cross testing (Safari, Chrome, Firefox, Edge) |
| **NFR-08** | **Extensibility & Loose Coupling** | Business state logic shall remain strictly decoupled from UI rendering via the Observer Pattern. | Codebase architectural audit |

---

## 📊 Software Estimation & Project Budgeting

### 1. Three-Point PERT Estimates
Duration is estimated using the standard Beta/PERT formula:
$$T_E = \frac{O + 4M + P}{6}$$
$$\text{Variance } \sigma^2 = \left(\frac{P - O}{6}\right)^2$$

| Task / Work Breakdown Component | Optimistic ($O$) | Most Likely ($M$) | Pessimistic ($P$) | Expected Time ($T_E$) | Variance ($\sigma^2$) | Std Dev ($\sigma$) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **1. Resident App** | 8 days | 12 days | 20 days | **12.67 days** | 4.00 | 2.00 days |
| **2. Technician App** | 6 days | 9 days | 15 days | **9.50 days** | 2.25 | 1.50 days |
| **3. Assignment & Escalation Rules** | 3 days | 5 days | 10 days | **5.50 days** | 1.36 | 1.17 days |
| **4. Reports & Governance Dashboard** | 3 days | 4 days | 7 days | **4.33 days** | 0.44 | 0.67 days |
| **5. Integration & System Testing** | 4 days | 6 days | 10 days | **6.33 days** | 1.00 | 1.00 days |
| **Total Sequential Workload** | **24 days** | **36 days** | **62 days** | **38.33 person-days** | **9.05** | **3.01 days** |

### 2. Critical Path & Parallel Schedule Calculation
* **Parallel Workstreams:** Two software engineers work in parallel during the initial sprint:
  * **Engineer 1:** Focuses on Resident App ($T_E = 12.67\text{ days}$)
  * **Engineer 2:** Focuses on Technician App ($T_E = 9.50\text{ days}$)
* **Parallel Phase Duration:** $\max(12.67, 9.50) = 12.67\text{ calendar days}$
* **Sequential Post-Development Phases:**
  * Assignment & Escalation Engine: $5.50\text{ days}$
  * Reports & Monitoring Module: $4.33\text{ days}$
  * Integration, Boundary Testing & Verification: $6.33\text{ days}$

$$\text{Total Project Duration} = 12.67 + 5.50 + 4.33 + 6.33 = \mathbf{28.83\text{ working days}}\ (\approx 5.8\text{ working weeks})$$

$$\text{Project Buffer with } 2\sigma \text{ Confidence (95.4\%): } 28.83 + 2(3.01) = \mathbf{34.85\text{ working days}}\ (\approx 7\text{ calendar weeks})$$

> **Schedule Feasibility:** 35 working days represents **less than 2 months**, leaving a substantial **3-month buffer** before the Managing Committee's 5-month term expiration.

### 3. Financial Budget Analysis
* **Allocated Budget:** **₹5,80,000 (₹5.80 Lakh)**
* **Billing Rate:** ₹2,900 per person-day
* **Total Direct Labor Effort:** 38.33 person-days

$$\text{Direct Labor Cost} = 38.33\text{ person-days} \times ₹2,900/\text{person-day} = \mathbf{₹1,11,157}$$

| Cost Category | Budgeted Allocation | Estimated Cost | Variance (Favorable) |
| :--- | :---: | :---: | :---: |
| **Direct Engineering Labor** (38.33 person-days) | ₹2,50,000 | ₹1,11,157 | + ₹1,38,843 |
| **UX Design & Accessible Design System** | ₹75,000 | ₹45,000 | + ₹30,000 |
| **QA Automation & Boundary Verification** | ₹85,000 | ₹40,000 | + ₹45,000 |
| **Infrastructure, Hosting & Deployment Setup** | ₹50,000 | ₹25,000 | + ₹25,000 |
| **Stakeholder Training & Change Management** | ₹60,000 | ₹30,000 | + ₹30,000 |
| **Contingency Reserve** | ₹60,000 | ₹20,000 | + ₹40,000 |
| **Total Project Expenditure** | **₹5,80,000** | **₹2,71,157** | **+ ₹3,08,843 (53.2% Surplus)** |

> **Estimation vs. Promise Justification:** This calculation is an *engineering estimate* based on historical velocity and probabilistic 3-point models, not an unconditional promise. Unknown dependencies (such as delayed technician smartphone adoption or committee scope modifications) are accommodated within the ₹3.08 lakh financial contingency buffer.

---

## 🧪 Testing, Quality Assurance & Defect Analytics

### 1. Boundary Value Analysis (BVA) for Escalation SLA Thresholds
Tests focus on the exact threshold boundaries where tickets transition from normal tracking to `Escalated` status:

| Boundary Parameter | Lower Boundary ($T - 1\text{m}$) | Threshold Boundary ($T$) | Upper Boundary ($T + 1\text{m}$) | Expected System Behavior |
| :--- | :---: | :---: | :---: | :--- |
| **Emergency SLA (4.0 Hours = 240 mins)** | 239 minutes | 240 minutes | 241 minutes | Status remains normal at 239m; triggers alert banner at 240m; status switches to `Escalated` at 241m. |
| **Normal SLA (2.0 Days = 48.0 Hours)** | 47h 59m | 48h 00m | 48h 01m | Normal countdown at 47h 59m; SLA warning at 48h; automatic escalation at 48h 01m. |
| **Rating Star Score (1 to 5 Stars)** | 0 stars | 1 star / 5 stars | 6 stars | 0 and 6 stars blocked by boundary validation; 1 to 5 successfully stored. |

### 2. Decision Table for Priority & Escalation Engine
| Rule ID | Priority | Elapsed Time | Work Completed? | Expected Action | Status Output |
| :---: | :---: | :---: | :---: | :--- | :---: |
| **DT-1** | Normal | < 48 Hours | No | Standard countdown in technician queue | `Assigned` / `In Progress` |
| **DT-2** | Normal | ≥ 48 Hours | No | Trigger supervisor alert, add to Escalations queue | `Escalated` |
| **DT-3** | Emergency | < 4 Hours | No | Display emergency siren banner, countdown active | `In Progress` |
| **DT-4** | Emergency | ≥ 4 Hours | No | Immediate high-priority escalation alert | `Escalated` |
| **DT-5** | Any | Any | Yes | Technician marks finished; await Manager closure | `Completed` |
| **DT-6** | Any | Any | Closed | Enable resident 5-star rating submission | `Closed` |

### 3. Defect Metrics & Quality Indices
* **Total Executed Test Cases ($N$):** 42 test cases across 6 suites
* **Defects Identified During Internal Testing ($D_{\text{internal}}$):** 8 defects
* **Defects Identified in Acceptance Testing ($D_{\text{acceptance}}$):** 1 defect
* **Estimated KLOC:** 3.2 KLOC (Vanilla HTML5 / CSS3 / ES6 Modular JS)

$$\text{Defect Density} = \frac{\text{Total Defects}}{\text{Size in KLOC}} = \frac{9}{3.2} = \mathbf{2.81\text{ defects/KLOC}}\quad (\text{Benchmark standard: } < 5.0\text{ defects/KLOC})$$

$$\text{Defect Removal Efficiency (DRE)} = \frac{D_{\text{internal}}}{D_{\text{internal}} + D_{\text{acceptance}}} \times 100 = \frac{8}{8 + 1} \times 100 = \mathbf{88.9\%}\quad (\text{Target: } > 85\%)$$

---

## 🛡️ Risk Management & Mitigation Matrix (RMMM)

Risks were identified, scored on a $5 \times 5$ Probability-Impact Matrix ($\text{Exposure} = P \times I$), and ranked:

| Risk ID | Identified Risk Description | Probability ($P$) | Impact ($I$) | Exposure ($P \times I$) | Mitigation & Management Strategy (RMMM) | Owner |
| :---: | :--- | :---: | :---: | :---: | :--- | :---: |
| **RSK-01** | **Technician Non-Use / Resistance:** Field technicians bypass the app due to complexity or fear of surveillance. | 4 | 5 | **20 (High)** | Minimalist mobile UI requiring only 1 tap per transition; training sessions emphasizing that telemetry protects staff from unfair blame. | Facility Manager |
| **RSK-02** | **Managing Committee Term Expiry:** Committee term ends in 5 months, risking project abandonment or scope churn. | 3 | 5 | **15 (High)** | Fast-track parallel engineering schedule (complete in < 2 months); lock scope with formal MoSCoW sign-off. | Project Lead |
| **RSK-03** | **Facility Manager Apprehension:** Fear that data will be weaponized to penalize maintenance team. | 4 | 3 | **12 (Medium)** | Dashboard highlights positive resolution velocity; SLA metrics adjust for parts delays and third-party utility dependencies. | Committee Liaison |
| **RSK-04** | **Resident Rating Spam:** Disgruntled residents submit unjustified negative reviews. | 3 | 3 | **9 (Medium)** | Mandatory qualitative review field; Facility Manager right of reply; audit of completed jobs before rating. | Estate Office |
| **RSK-05** | **Device Incompatibility:** Technicians use heterogeneous Android smartphones with varied screen sizes. | 2 | 4 | **8 (Low)** | Responsive Vanilla CSS design system; 0 heavy frameworks; tested down to 360px viewport width. | QA Engineer |

---

## 🏗️ Software Architecture & Design Decisions

```
FixMyFlat/
├── 📄 index.html                       # Single-Page Accessible Application Shell
├── 📁 css/
│   └── 🎨 style.css                    # Curated Township Design System (Tokens, Layouts, UI)
├── 📁 js/
│   ├── 📦 mock-data.js                 # 1,300 Monthly Records, 3,600 Flats, Initial Technicians
│   ├── 🔄 state.js                     # Centralized Observer State Manager (Pub-Sub + LocalStorage)
│   ├── 🧩 components.js                # Shared Modals, Toasts, Star Ratings, Request Cards
│   ├── 🧭 navigation.js                # Role-Based Client Router & Quick Role Switcher
│   ├── 🏡 resident.js                  # Resident Portal (Raise Complaint, 6-Stage Timeline)
│   ├── 🔧 technician.js                # Specialist Portal (Duty Queue, SLA Countdowns)
│   ├── 🏢 manager.js                   # Facility Control Room (Auto-Dispatch, Escalations)
│   ├── 📊 committee.js                 # Committee Governance Analytics & SLA Reports
│   └── 🚀 app.js                       # Application Bootstrap & Event Controller
└── 📁 documentation/                   # Complete Academic Project Deliverables (Docx)
    ├── 01_SRS_Document.docx
    ├── 02_UML_Package.docx
    ├── 03_Project_Plan.docx
    ├── 04_Estimation_and_Budget.docx
    ├── 05_Test_Plan_and_Evidence.docx
    ├── 06_Risk_Register_and_Closure_Note.docx
    ├── 07_Monthly_Monitoring_Report.docx
    └── 08_Architecture_Diagram.docx
```

### Architectural Principles
1. **Loose Coupling via the Observer Pattern:** `FixMyFlatState` operates as a central event bus. UI modules (`ResidentModule`, `ManagerModule`, `TechnicianModule`, `CommitteeModule`) subscribe to state events (`REQUEST_CREATED`, `REQUEST_UPDATED`) without referencing one another directly.
2. **High Functional Cohesion:** Each JavaScript module manages strictly one stakeholder boundary. Modifying technician workflows leaves resident form logic untouched.
3. **Zero-Dependency Lightweight Core:** Built strictly using Vanilla HTML5, CSS3, and ES6 JavaScript. No Node.js runtime, external databases, cloud SDKs, or heavy UI frameworks are required to run the prototype.

---

## 💻 Installation & Quick Start

### Prerequisites
* Any modern web browser (Google Chrome, Mozilla Firefox, Apple Safari, Microsoft Edge).
* A local static web server (such as Python `http.server` or VS Code Live Server).

### Running Locally

```bash
# Clone the repository
git clone https://github.com/Vrutti88/VDummy.git
cd VDummy

# Launch a lightweight local server (Python 3)
python3 -m http.server 8080

# Or using Node.js http-server
npx http-server -p 8080
```

Open your browser and navigate to:
```
http://127.0.0.1:8080/
```

### Fast Role Switcher
Test the complete 6-stage lifecycle using the built-in **Switch Role** button in the lower-left sidebar:
* **Resident:** Vrutti Patil (`Flat A-1204`) — Raise requests, monitor live timeline, and rate closed jobs.
* **Technician:** Rahul Verma (`Plumbing`) / Amit Kumar (`Electrical`) — Accept tasks, commence work, mark complete.
* **Facility Manager:** Vikram Singh — Review unassigned backlog, dispatch technicians, resolve escalations, officially close tickets.
* **Managing Committee:** Anita Desai — Inspect estate-wide SLA adherence, budget position, and closure time velocity.

---

## 📑 Complete Deliverables Index

The project package includes 8 exhaustive academic specification documents:

| Deliverable Name | File Reference | Primary Topics Covered |
| :--- | :--- | :--- |
| **01. Software Requirements Specification** | [`01_SRS_Document.docx`](./01_SRS_Document.docx) | Scope, 12 FRs, 8 measurable NFRs, MoSCoW prioritization, Traceability Matrix |
| **02. Unified Modeling Language (UML) Package** | [`02_UML_Package.docx`](./02_UML_Package.docx) | Use Case, Class, Sequence (Raise to Close), Activity, and State Transition Diagrams |
| **03. Project Plan & Schedule** | [`03_Project_Plan.docx`](./03_Project_Plan.docx) | WBS, CPM Network Diagram, Critical Path analysis, Resource allocation |
| **04. Estimation & Budget Sheet** | [`04_Estimation_and_Budget.docx`](./04_Estimation_and_Budget.docx) | PERT 3-point estimates ($T_E$, variance, std dev), Cost calculation, Budget analysis |
| **05. Test Plan & QA Evidence** | [`05_Test_Plan_and_Evidence.docx`](./05_Test_Plan_and_Evidence.docx) | Test suites, Boundary Value Analysis, Decision Tables, Defect Density & DRE |
| **06. Risk Register & Closure Note** | [`06_Risk_Register_and_Closure_Note.docx`](./06_Risk_Register_and_Closure_Note.docx) | Exposure ranking, RMMM plans for top risks, Issue log, Lessons learned |
| **07. Monthly Monitoring Report** | [`07_Monthly_Monitoring_Report.docx`](./07_Monthly_Monitoring_Report.docx) | Planned vs. Actual performance, SLA compliance variance, Corrective actions |
| **08. Architecture Diagram** | [`08_Architecture_Diagram.docx`](./08_Architecture_Diagram.docx) | 4-tier architectural topology, observer event model, data persistence schema |

---

## 🎓 Academic Integrity & Authorship
* **Program:** Bachelor of Technology in Computer Science & Engineering (B.Tech CSE, 2025–2029)
* **Semester:** III
* **Subject:** Software Engineering & Project Management (SEPM)
* **Author:** Vrutti Patil
* **Institution:** Greenwood Palms Academic Project Submission

---

## 🔥 Firebase Full-Stack Setup (Auth + Cloud Firestore)

FixMyFlat connects to **Firebase Authentication (Email/Password)** and **Cloud Firestore** (`requests`, `technicians`, `notifications`, `users` collections) directly from HTML/CSS/Vanilla JS.

> **Security Note:** `js/firebase-config.js` and `.env` are gitignored so Firebase credentials are never committed to GitHub.

### 1. Local Development Setup
Copy the template file and paste your Firebase Web App config from **Firebase Console -> Project Settings -> Your apps**:

```bash
cp js/firebase-config.example.js js/firebase-config.js
```

### 2. Firebase Hosting Deployment (`https://fixmyflat-76a9a.web.app/`)
[`firebase.json`](./firebase.json) and [`.firebaserc`](./.firebaserc) are configured for project `fixmyflat-76a9a`. Ensure your local gitignored [`js/firebase-config.js`](./js/firebase-config.js) contains your Firebase config, then deploy Hosting and Firestore rules:

```bash
firebase login
firebase deploy --only hosting,firestore:rules
```

For CI/CD pipelines, [`scripts/generate-firebase-config.js`](./scripts/generate-firebase-config.js) can generate `js/firebase-config.js` from the environment variables listed in [`.env.example`](./.env.example).

### 3. Enable Authentication & Cloud Firestore in Firebase Console
1. Go to **Build -> Authentication -> Sign-in method** and enable **Email/Password**.
2. Go to **Build -> Firestore Database -> Create database** (Production or Test mode).
3. Under **Firestore Rules**, paste or deploy the rules from [`firestore.rules`](./firestore.rules).
4. Ensure **`fixmyflat-76a9a.web.app`** and **`fixmyflat-76a9a.firebaseapp.com`** are listed under **Authentication -> Settings -> Authorized domains**.

### 4. Trusted Role Provisioning (Manager, Technician, Managing Committee)
Public sign-up on the web app intentionally creates **Resident** accounts only. To prevent client-side privilege escalation, elevated roles (`manager`, `technician`, `committee`) are verified via **Firebase Authentication Custom Claims** (`request.auth.token.role`) and enforced by [`firestore.rules`](./firestore.rules).

An estate administrator can provision authorized staff accounts from a trusted machine using [`scripts/provision-role.js`](./scripts/provision-role.js) and a service-account JSON stored **outside** the repository:

```bash
npm install --no-save firebase-admin
GOOGLE_APPLICATION_CREDENTIALS=~/secrets/fixmyflat-service-account.json \
  node scripts/provision-role.js \
    --email manager@greenwoodpalms.org \
    --password "<temporary-password>" \
    --name "Vikram Singh" \
    --role manager

GOOGLE_APPLICATION_CREDENTIALS=~/secrets/fixmyflat-service-account.json \
  node scripts/provision-role.js \
    --email rahul.verma@greenwoodpalms.org \
    --password "<temporary-password>" \
    --name "Rahul Verma" \
    --role technician \
    --specialty Plumbing \
    --techId TECH-1
```

### 5. Firebase Spark (Free) Plan Limitations
- **No Cloud Photo Uploads:** Firebase Storage requires the paid Blaze plan, and storing Base64 image data in Firestore documents risks hitting document size limits and unnecessary read/write costs. Therefore, photo uploads are cleanly disabled with an inline user notice (`"Photo uploads are currently unavailable. Maintenance requests can still be submitted without an image."`), and maintenance requests work fully without attachments.

### 6. Seeding Mock Data into Cloud Firestore (`scripts/seed-mock-data.js`)
To populate Cloud Firestore (`users`, `technicians`, `requests`, `notifications`) with the realistic Greenwood Palms dataset from [`js/mock-data.js`](./js/mock-data.js) and provision matching Resident, Manager (`manager@greenwoodpalms.org`), Technician (`rahul.verma@greenwoodpalms.org`, etc.), and Committee accounts:

```bash
npm install --no-save firebase-admin
GOOGLE_APPLICATION_CREDENTIALS=~/secrets/fixmyflat-service-account.json \
  node scripts/seed-mock-data.js --seed-password "<temporary-password>"
```
