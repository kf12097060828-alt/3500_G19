## Logistics Management System (LMS) — Group 19 (`3500SEF_G19`)

An interactive, browser-based Logistics Management System prototype built for **Group 19**. It demonstrates end-to-end Hong Kong parcel operations across order intake, stock- and capacity-aware warehouse allocation, fleet dispatch and 2-opt route optimisation, driver handover with digital proof of delivery (POD), exception recovery, and an immutable audit trail.

## Repository Structure

Following an **Incremental Scrum and evolutionary prototyping** workflow, this repository preserves both vertical increments:

```text
3500SEF_G19/
├── logistics-lms-app/      # Version 2 (Final Prototype) — RBAC, 65-position SKU inventory, Driver App, Architecture & QA view
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── README.md
│   └── screenshots/
└── nexuslogix-demo/        # Version 1 (Initial Prototype) — Core order lifecycle, proximity allocation, 2-opt routing, POD & audit
    ├── index.html
    ├── styles.css
    ├── app.js
    ├── README.md
    └── screenshots/
Here is a complete, ready-to-paste root **`README.md`** for your `3500SEF_G19` repository:

```markdown
# NexusLogix Logistics Management System (LMS) — Group 19 (`3500SEF_G19`)

An interactive, browser-based **Logistics Management System (LMS)** prototype developed for **Group 19**. It connects **Order Management**, **Inventory & Warehouse**, and **Transportation & Fleet** into a single end-to-end operational workflow across five Hong Kong hubs and a six-vehicle fleet.

> **Prototype Scope:** All orders, inventory levels, GPS telemetry, SMS/email alerts, payments, and barcode scans are simulated locally in the browser with no backend server, database, or external API keys required. State is persisted in `localStorage` (`nexuslogix_demo_v1`) and can be restored anytime via **Reset demo data** in the sidebar.

---

## 1. Repository Structure

Developed using **Incremental Scrum and evolutionary prototyping**, the repository preserves both vertical increments:

```text
3500SEF_G19/
├── README.md                   # Project overview & install/run guide (this file)
├── logistics-lms-app/          # Version 2 (Final Prototype)
│   ├── index.html              # App shell & inline SVG icon sprite
│   ├── styles.css              # Design system & responsive layouts
│   ├── app.js                  # Domain logic, RBAC, 65-position inventory, Driver App, Architecture/QA view
│   ├── README.md               # Detailed v2 walkthrough & requirement mapping
│   └── screenshots/            # UI screenshots (dashboard, warehouse, dispatch, driver, portal, system)
└── nexuslogix-demo/            # Version 1 (Initial Prototype)
    ├── index.html              # App shell & inline SVG icon sprite
    ├── styles.css              # Design system & responsive layouts
    ├── app.js                  # Core order lifecycle, proximity allocation, 2-opt routing, POD & audit trail
    ├── README.md               # Detailed v1 walkthrough
    └── screenshots/            # UI screenshots (dashboard, supplier, fleet, customer-portal, exceptions, documents)

```

---

## 2. Install & Run Guide (Quick Start)

Zero dependencies, zero build steps, and zero server setup are required.

1. **Download or clone** the repository:
```bash
git clone [https://github.com/kf12097060828-alt/3500SEF_G19.git](https://github.com/kf12097060828-alt/3500SEF_G19.git)
cd 3500SEF_G19

```


2. **Launch Version 2 (Final Prototype):**
* Open **`logistics-lms-app/index.html`** directly in a modern browser (latest Google Chrome, Microsoft Edge, or Safari recommended).


3. **Launch Version 1 (Optional Baseline):**
* Open **`nexuslogix-demo/index.html`** in your browser to compare the v1 workflow baseline.


4. **Optional Local Server (for live camera testing):**
* Browsers may restrict webcam access on `file://` URLs. To test live camera preview in the barcode/QR scanner, run a local static server from the repository root:
```bash
python3 -m http.server 8000

```


Then open `http://localhost:8000/logistics-lms-app/`.
* *(If no camera is available or permission is declined, the scanner automatically switches to demo mode using order IDs such as `SL-24091` or `SL-24081`.)*


5. **Resetting Data:** Click **Reset demo data** in the bottom-left sidebar at any time to restore the initial seeded dataset.

---

## 3. Role-Based Access Control (Version 2)

Use the **View as** selector in the top bar to switch between five RBAC profiles. Both sidebar navigation and available actions dynamically adapt to the active role:

| Role | Demo Persona | Default Workspace | Accessible Modules |
| --- | --- | --- | --- |
| **Operations Admin** | Alex Wong | Overview | All workspaces (including System architecture) |
| **Dispatcher** | Karen Lee | Dispatch board | Overview, Orders, Dispatch board, Exceptions, Audit trail |
| **Warehouse Manager** | Ming Kwok | Warehouse | Orders, Warehouse, Exceptions, Documents, Audit trail |
| **Driver** | Yip Long | Driver app | Driver app, Exceptions |
| **Customer** | Chan Ka-yan | Customer portal | Customer portal (self-service tracking & direct booking) |

---

## 4. Core Features & Algorithms

### 4.1 Stock-, Capacity- & Proximity-Aware Warehouse Allocation

For each `Pending` order, eligible hubs are scored and ranked automatically:

* **Scoring formula:** `score = distance_km + capacity_penalty + stock_penalty`
* `capacity_penalty`: `4` when hub utilisation `> 85%`, otherwise `utilisation * 2`
* `stock_penalty`: `2.5` when on-hand SKU stock `< 3 × order_qty`, otherwise `0`


* **Hard exclusions:** Hubs with `0` free parcel slots, `>= 95%` utilisation, or insufficient SKU stock (`stock < order_qty`) are excluded.
* **Atomic reservation:** Hub capacity (`used += 1`) and SKU stock (`stock -= qty`) are reserved immediately upon allocation and restored if an exception is resolved via return-to-warehouse.

### 4.2 Smart Dispatch & 2-Opt Route Optimisation

* **Smart Dispatch:** Assigns unrouted active shipments to vehicles based on home-hub affinity, remaining stop capacity, weight limits, and current load ratio.
* **Route Optimiser:** Builds an initial route using nearest-neighbour construction from the vehicle's home hub, then refines stop order with **2-opt** edge swaps.
* **Cost Model:** Computes route distance, fuel/energy cost, driver labour (`(distance / 32 km/h + stops × 6 min) × labourRate`), tolls, and cost per stop.

### 4.3 Field Operations, Exceptions & Audit Trail

* **Barcode/QR Scanner & Digital POD:** Supports warehouse check-in (`Pending`/`Allocated` → `Picked up`) and door handover with HTML5 Canvas e-signature capture (`POD`) and automated shipping receipt generation.
* **Exception Recovery Workflow:** Tracks delivery issues through `Reported → Triage → Resolution → Closed` with options to redeliver, dispatch a replacement, or return to warehouse.
* **Event-Driven Notifications & Immutable Audit:** Every status transition updates the shipment timeline, logs simulated SMS/email alerts (with per-order toggles), and appends a timestamped entry to the searchable, CSV-exportable audit trail.

### 4.4 Architecture & QA Governance View

Accessible under **Operations Admin → System architecture**, presenting:

* Three-tier layered architecture (**Presentation**, **Application Services**, **Data & Audit**) with decoupled external gateways (**GPS**, **Notifications**, **Payment**, **Route Optimizer**, **Maps**).
* Illustrative NFR telemetry cards, the RBAC use-case matrix, and risk-based QA validation coverage across **Tracking**, **Capacity**, **Routing**, **Exceptions**, and **Audit**.

---

## 5. Seeded Demo Data

| Dataset | Seeded Records |
| --- | --- |
| **Hong Kong Hubs** | 5 (`WH-KC` Kwai Chung, `WH-ST` Sha Tin, `WH-KB` Kowloon Bay, `WH-FL` Fanling, `WH-AB` Aberdeen) |
| **Fleet Vehicles** | 6 (`V-01` to `V-06`: 5.5t Trucks, EV Vans, Cargo Bike) |
| **Inventory (v2)** | 13 SKUs across 5 hubs (65 hub-SKU positions, including 5 low-stock items and 1 stock-out `WH-KB:DOC-8001`) |
| **Orders** | 15 seeded orders (`SL-24081` to `SL-24095`) across all lifecycle states |
| **Exception Cases** | 3 cases (`EX-1041` Closed, `EX-1042` Damaged item — Triage, `EX-1043` Failed delivery — Reported) |
| **Documents** | 6 files (3 signed PODs + 3 digital receipts) |

**Quick test IDs:**

* `SL-24091` (`Pending`) — test auto-allocation and warehouse check-in
* `SL-24081` (`Out for delivery`) — test driver handover, signature pad, and POD generation
* `SL-24094` (`EX-1043`) — test exception triage, resolution, and case closure

---

## 6. Known Limitations (Prototype Scope)

* Runs purely client-side (`HTML5`, `CSS3`, `vanilla JavaScript`) with no live backend, authentication server, database, hardware GPS feed, or payment gateway.
* SMS/email notifications and NFR/validation telemetry are simulated for offline demonstration; production migration targets **React.js / React Native**, **Node.js / Express**, **PostgreSQL**, **MongoDB**, **Google Maps**, **Twilio / SendGrid**, and **Stripe**.

```
```
