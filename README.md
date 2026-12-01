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
