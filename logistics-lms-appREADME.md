# NexusLogix LMS — Group 19

**Logistics Management System · Software Engineering Group Project**

這是一個依照 Group 19 presentation 內容製作的可操作原型：把簡報中的 **三個功能支柱、四個主要 actor、多層架構、非功能需求及測試策略** 落成一個可以在瀏覽器直接操作的 app。

- **Order Management** — 下單、追蹤、條碼 / QR 掃描、自動通知、POD 及收據
- **Inventory & Warehouse** — 以距離、庫存及容量共同決定的自動倉庫分配
- **Transportation** — GPS 路線、智能派車、司機 app、成本管理
- **RBAC** — Operations Admin、Dispatcher、Warehouse Manager、Driver、Customer 五個角色
- **Architecture page** — 將 presentation 的 layered architecture、integrations、NFR 及 validation matrix 直接呈現

> 這是一個 **front-end prototype**。訂單、庫存、GPS、SMS / email、支付及相機掃描均為模擬資料；不需要後端、資料庫或第三方帳號。所有資料存在瀏覽器 `localStorage`，可用左邊欄 **Reset demo data** 還原。

Presentation 的三個 objectives 都有對應的互動路徑：

1. **Automate order tracking** → status timeline + automatic SMS/email records + customer self-service.
2. **Optimize allocation and transport** → stock/capacity-aware hub selection + smart dispatch + 2-opt route optimisation.
3. **Deliver real-time visibility** → customer portal, driver app, dispatcher board and GPS map.

![Operations overview](screenshots/dashboard.png)

---

## 1. 快速開始

1. 解壓縮 `NexusLogix-LMS-Group19.zip`。
2. 雙擊 **`logistics-lms-app/index.html`**（建議用最新版 Chrome / Edge）。
3. 以左邊欄操作；不需要安裝任何套件，也不需要啟動 server。

小提示：

- **切換角色**：top bar 的 **View as** 可即時切換 Operations Admin、Dispatcher、Warehouse Manager、Driver、Customer。左邊欄會依角色隱藏沒有權限的 workspace。
- **掃描相機**：按 `Scan parcel` 會嘗試使用裝置相機；沒有相機、拒絕權限或 `file://` 被限制時，會自動使用 demo 掃描（可輸入 / 點選示例單號）。
- **資料保存**：重新整理不會清空；`Reset demo data` 回到最初 15 張訂單及 65 個 hub SKU 庫存。
- **相機建議**：如需用真實鏡頭，請用 localhost / HTTPS 開啟；demo 模式在任何環境都可運作。

---

## 2. 五個角色與 RBAC

Top bar **View as** 會同時切換：

- 首頁 workspace
- 左邊欄可見的 modules
- 操作按鈕及 role-aware 的 exception / audit 存取

| Role | Demo persona | Default workspace | 可見 modules |
|---|---|---|---|
| **Operations Admin** | Alex Wong | Overview | 全部（包括 System architecture） |
| **Dispatcher** | Karen Lee | Dispatch board | Overview、Orders、Dispatch、Exceptions、Audit |
| **Warehouse Manager** | Ming Kwok | Warehouse | Orders、Warehouse、Exceptions、Documents、Audit |
| **Driver** | Yip Long | Driver app | Driver app、Exceptions |
| **Customer** | Chan Ka-yan | Customer portal | Customer portal |

![Customer portal](screenshots/portal.png)

RBAC 不只是視覺效果：

- `navigate()` 會阻止角色進入沒有權限的 view。
- Customer 在 portal 按 `Book a delivery` 會建立一張 customer booking，而不是 supplier order。
- System architecture 頁的 **Role-based access matrix** 顯示每個 use case 對應哪個 actor；Admin 才能進入該頁。

> 對應 presentation：Use case diagram 的 Customer / Warehouse Manager / Dispatcher / Driver，以及 non-functional requirement「Role-based access control」。

---

## 3. Presentation 需求 → App 實作

| Presentation 內容 | App 位置 | 實作 |
|---|---|---|
| Place and track orders in real time | Orders / Supplier portal / Customer portal | 建單、狀態 timeline、ETA、地圖、通知記錄 |
| Automatic warehouse allocation based on **distance, stock and capacity** | Warehouse / allocation engine | score = distance + capacity penalty + stock check；庫存足夠才可分配，分配時即時扣減 |
| Barcode / QR scanning for check-in and delivery | Orders / Driver app → Scan | 相機預覽（如有）+ demo 掃描；warehouse check-in / handover |
| Dynamic route planning and driver assignment | Dispatch board | Smart dispatch、nearest-neighbour + 2-opt、route plan、start route |
| Automated SMS / Email notifications | Customer portal / Alerts panel / Audit | 每個 status change 自動產生 SMS + email 記錄；per-order 開關 |
| Exception handling for failed delivery / damaged items | Exceptions | Reported → Triage → Resolution → Closed；可 redeliver / replacement / return |
| Electronic POD and receipt management | Documents / Driver app / Order drawer | Canvas 簽名 POD、自動 receipt、圖片 / PDF 上傳、下載 |
| Customer / Supplier / Driver portals | Customer portal / Supplier portal / Driver app | 三個 actor-facing surface |
| Layered architecture & integrations | System architecture | Presentation / Application services / Data & audit；GPS、Notification、Payment、Route optimizer、Maps |
| Non-functional requirements | System architecture | Query latency、availability、RBAC、encryption、data consistency、audit completeness |
| Validation strategy | System architecture | Tracking、Capacity、Routing、Exceptions、Audit 的測試範圍及 coverage |
| Incremental Scrum | README / demo narrative | 以可運作的 increment 展示；功能按 module 分層 |

---

## 4. 建議 Demo 流程（約 8–10 分鐘）

### Step 1 — Admin：control tower

以 **Operations Admin** 登入（預設）。

- 看 5 個 hubs、6 部車、9 張 active shipments。
- KPI：active shipments、on-time delivery、automated alerts、cost saved。
- 右下自動通知 feed；左邊 **System architecture** 可稍後展示。

### Step 2 — 切換 Warehouse Manager：庫存 + 容量分配

Top bar → **View as → Warehouse Manager**。

- 看 **Stock & capacity-aware allocation**：allocation queue 顯示 `SL-24091` 的 SKU、best hub、stock、slots。
- 下方 **Inventory watchlist** 顯示 5 個 low-stock SKU；按 **Reorder** 會補貨並寫入 audit。
- **Network capacity** 加入 Stock watch 欄；Kowloon Bay 的 DOC-8001 刻意設為 0，示範 stock-out。
- 按 **Allocate** / **Allocate automatically**：只有庫存足夠的 hub 會被選中，選中後即時扣 stock。

### Step 3 — Customer：自助下單 + 追蹤

Top bar → **View as → Customer**。

- Customer portal 只顯示 customer workspace（RBAC）。
- 在 hero 按 **Book a delivery**：填寫 product / SKU、quantity、district；supplier 欄會隱藏，改由 allocation engine 決定 fulfilment。
- 提交後：自動分配、扣庫存、顯示在 portal，並收到 SMS / email 記錄。
- 可切換 shipment、看 timeline、地圖、POD / receipt、toggle notification、Report an issue。

### Step 4 — Driver：next stop + POD

Top bar → **View as → Driver**。

![Driver app](screenshots/driver.png)

- Driver app 顯示 **V-04 / Yip Long** 的 route、next stop、stop manifest、live map、shift summary。
- 按 **Confirm delivery** → 簽名 → **Save proof of delivery**：
  - 訂單變成 Delivered；
  - 自動生成 POD + shipping receipt；
  - 客戶收到通知；
  - Driver manifest 及 progress 即時更新。
- **Navigate** / **Issue** / **Call dispatch** 均可操作。

### Step 5 — Dispatcher：smart dispatch + route optimisation

Top bar → **View as → Dispatcher**。

- **Smart dispatch** 將未派車 shipment 分配給合適車輛。
- **Optimise routes** 以 2-opt 改善路線；toast 顯示節省 km / HK$。
- 右邊 route plan 可切換 `V-01`–`V-06`，查看逐站 ETA、fuel、driver time、tolls、cost per stop。

### Step 6 — Exception workflow

切回 Admin 或 Warehouse / Dispatcher：

- **Exceptions → EX-1043**：Start triage → Set resolution（redeliver / replacement / return）→ Close case。
- 客戶收到通知；訂單 ETA / status / vehicle 自動更新；Audit 記錄整個流程。
- `EX-1042` 是 damaged-item 示例；`EX-1041` 是已完成的 address-issue 示例。

### Step 7 — System architecture / validation

以 **Admin → System architecture**：

![System architecture](screenshots/system.png)

- 三層架構 + 五個 external services。
- NFR cards：query < 2s、availability、RBAC、AES-256、data consistency、audit completeness。
- Role access matrix 對應 use case / actor。
- Validation coverage：Tracking、Capacity、Routing、Exceptions、Audit。
- 注意：NFR 數字是示範用 telemetry，不是 production measurement。

### Step 8 — Audit trail / 文件

- **Audit trail**：搜尋 `allocation`、`notification`、`exception`；Export CSV。
- **Documents**：預覽 POD / receipt、上傳新文件、下載。
- **Orders**：所有 shipment 的狀態、route、ETA、POD / alerts；按 row 打開 drawer。

---

## 5. 核心邏輯

### 5.1 Stock + capacity + proximity allocation

每張未分配訂單會為每個 hub 計算：

```text
score = distance(km)
      + capacity_penalty (utilisation > 85% ? 4 : utilisation * 2)
      + stock_penalty (stock < qty ? BLOCKED : stock < qty * 3 ? 2.5 : 0)

eligible = free_slots > 0
        && utilisation < 95%
        && stock >= order.qty
```

- 選擇 score 最低的 eligible hub。
- 分配成功即 `stock -= qty`，避免同一 SKU 被 double-sell。
- 如果所有 hub 都不夠 stock / capacity，訂單保持 `Pending`。
- Return resolution 會把 stock 加回原 hub。
- Reorder 會增加 stock 並記錄 audit。

### 5.2 Route optimisation

- **Smart dispatch**：按 home hub、free stops、weight capacity、load ratio 分配 shipment。
- **Route plan**：nearest-neighbour 建初始路線，再用 2-opt 反覆改善。
- **Costs**：fuel / energy = distance × vehicle fuel cost；driver time = (distance / 32 km/h + stops × 6 min) × labour rate；再加 tolls。
- **Savings**：優化前後距離差 × (fuelCost + labourRate / 32) 累加到 `costSaved`，並寫入 audit。

### 5.3 Event-driven notifications + audit

```text
Status change
  → timeline event
  → SMS alert (if enabled)
  → email alert (if enabled)
  → audit event (Auto-notification)
  → same event reflected in Customer portal / Driver app
```

Audit 亦記錄：order created、auto-allocation（hub / distance / utilisation / stock / score）、barcode scan、document upload、exception report / triage / resolution / close、reorder、route optimisation、role-visible user action。

### 5.4 Exception workflow

```text
Reported → Triage → Resolution → Closed
```

Resolution options：redeliver next business day、dispatch replacement、return to warehouse。關閉個案會更新 shipment 狀態 / ETA、重新派車（如適用）、通知客戶及寫入 audit。

---

## 6. Architecture & Non-functional Requirements

System page 依 presentation slide 14–18 呈現：

```text
Presentation       Customer Portal · Dispatcher Dashboard · Driver App
Application        Order · Inventory · Warehouse · Transport
Data & audit       Operational DB · Event Log · Audit Trail
External           GPS Service · Notification Service · Payment Gateway
                   Route Optimizer · Maps Tiles
```

- **Production target**：React.js、React Native、Node.js / Express、PostgreSQL、MongoDB、Google Maps、Twilio / SendGrid、Stripe。
- **Prototype**：single-page HTML/CSS/JavaScript；以 local services 模擬 API、資料庫、通知、GPS 及 payment capture。這樣可以離線展示，不需要 setup。
- NFR cards 及 validation coverage 是 demo 用的示意數字；production 需要真實 monitoring / test evidence。

---

## 7. Seed Data

| 資料 | 數量 |
|---|---|
| Hubs | 5（Kwai Chung、Sha Tin、Kowloon Bay、Fanling、Aberdeen） |
| Vehicles | 6（truck、EV van、cargo bike） |
| Products / SKUs | 13 |
| Inventory positions | 65（5 hubs × 13 SKUs） |
| Orders | 15 seeded + 可在 demo 新增 |
| Low-stock SKUs | 5（包括 1 個 stock-out） |
| Open exceptions | 2（failed delivery、damaged item） |
| Closed exception | 1（address issue） |
| Documents | 3 PODs + 3 receipts |

方便示範的單號：

- `SL-24091` — pending，適合 allocation / warehouse check-in
- `SL-24081` — out for delivery，適合 handover + signature + POD
- `SL-24094` — failed delivery exception
- `SL-24084` — damaged item exception
- `SL-24083` / `SL-24089` / `SL-24095` — delivered，已有 POD / receipt

---

## 8. 檔案結構

```text
logistics-lms-app/
├── index.html               # App shell + inline SVG icon sprite
├── styles.css               # Design system, layouts, driver/system pages, responsive
├── app.js                   # Seed data, services, role model, views, modals, events
├── README.md
└── screenshots/
    ├── dashboard.png
    ├── warehouse.png
    ├── driver.png
    ├── system.png
    ├── portal.png
    └── dispatch.png
```

主要資料結構：

- `DB.orders` — order、shipment status、SKU / qty、payment、timeline、POD
- `DB.inventory` — hub × SKU quantity / reorder point
- `DB.warehouses` — capacity / utilisation
- `DB.vehicles` / `DB.drivers`（driver 存在 vehicle record）
- `DB.exceptions`
- `DB.alerts`
- `DB.audit`
- `DB.documents`

---

## 9. 已知限制（Demo 範圍）

- 沒有真實 backend、login、database、GPS 裝置或 payment gateway。
- SMS / email 只是介面上的通知記錄，不會真正發送。
- 相機掃描展示相機預覽與掃描流程；真正 barcode / QR 解碼需要 `BarcodeDetector` 或 ZXing 等 library。
- NFR 數字及 validation coverage 是示範數據，不是正式 test report。
- customer / supplier / driver 的資料隔離是 demo 級別；production 需要 server-side authorization 及 tenant isolation。
- 所有資料只保存在同一瀏覽器的 `localStorage`；`Reset demo data` 可還原。
- 原型以單頁 vanilla JS 實作，方便離線展示；正式版可按 presentation 的 React / Node / PostgreSQL / MongoDB 架構拆分。

---

## 10. 備註

這個 app 的目的，是把 Group 19 presentation 的抽象內容變成可以點擊、可以觀察的系統：

- 看得到 **use cases** 由哪個角色操作；
- 看得到 **stock + capacity-aware allocation**；
- 看得到 **dispatch / driver / customer** 之間的事件流；
- 看得到 **exception recovery** 及 **audit completeness**；
- 看得到 **layered architecture / NFR / validation** 如何對應 demo。

建議先以 **Operations Admin** 看 overview，再按第 4 節切換角色示範。
