# NexusLogix — 物流管理系統示例（LMS Demo）

NexusLogix 是一個為小組作業而設的**可操作前端原型**，把「訂單管理」、「倉儲存貨」及「運輸車隊」三個模組串連成一個完整故事：供應商提交貨件 → 系統按 proximity 自動分配最近而有容量的倉庫 → 客戶收到自動通知並可自助追蹤 → 車隊以動態路線派送 → 完成後留下簽收 POD、收據及完整審計記錄。

> 這是一個 **demo / prototype**。所有訂單、倉庫、車輛、GPS 位置、SMS / email 及相機掃描均為模擬資料，不需要後端、資料庫或第三方帳號。資料會保存在瀏覽器的 `localStorage`，可隨時用左邊欄的 **Reset demo data** 還原。

![Operations overview](screenshots/dashboard.png)

---

## 1. 快速開始

1. 開啟 `nexuslogix-demo` 資料夾。
2. 雙擊 **`index.html`**（建議使用最新版 Chrome、Edge 或 Safari）。
3. 由左邊欄開始操作；不需要安裝任何套件，也不需要啟動伺服器。

小提示：

- **掃描相機**：按 `Scan package` 時瀏覽器會嘗試使用裝置相機；如果不允許權限、沒有相機，或使用 `file://` 開啟而被瀏覽器限制，掃描器會自動切換到 demo 模式，可直接輸入或點選下方示例單號。
- **資料保存**：重新整理頁面不會清空 demo；按 `Reset demo data` 可回到初始 15 張訂單的狀態。
- **建議瀏覽器**：Chrome / Edge（地圖動畫、`backdrop-filter`、`:has()` 等效果最佳）。

---

## 2. 五分鐘 Demo 流程（建議示範次序）

### Step 1 — Supplier portal：提交一張新訂單

左邊欄 → **Supplier portal** → 右上角 **Submit shipment**。

- 填寫客戶、地區、貨物、重量，Supplier 會預選目前登入的供應商。
- 按 **Create & auto-allocate**。
- 系統即時按「距離 + 倉庫利用率」選出最近而有容量的倉庫，並顯示分配結果，例如 `SL-24096 created · auto-allocated to ST (0.4 km)`。
- 新訂單會自動產生客戶 SMS + email 通知、audit event，並打開 shipment drawer。

> 對應需求：Supplier portal、自動訂單處理、proximity allocation。

### Step 2 — Warehouse：看 proximity allocation 與容量保護

左邊欄 → **Warehouse**。

- 地圖顯示 5 個hub及未分配訂單。
- 右邊 **Allocation queue** 顯示每張 pending 訂單的最近倉庫、距離、剩餘容量；可用 **Allocate** 或 **Allocate automatically**。
- 下方 **Network capacity** 以百分比呈現各 hub 使用率；Kwai Chung 刻意設於 87%，示範系統何時會施加 penalty / 何時會阻止再分配。
- 規則：距離 + capacity penalty；高於 85% 開始加價，95% 以上不再接收新貨。

> 對應需求：Inventory & Warehouse Management、防止 overcapacity、nearest warehouse routing。

### Step 3 — Orders + Scanner：check-in 與 handover

左邊欄 → **Orders**。

- 表格顯示所有 shipment 的狀態、route、ETA、POD / alert 數量；可按狀態篩選、即時搜尋。
- 按右上角 **Scan / handover**：
  - **Warehouse check-in**：輸入 `SL-24091`（pending 單），系統會自動分配倉庫並把狀態推進到 **Picked up**，同時寫入 audit trail。
  - **Handover / delivery**：輸入 `SL-24081`（已 out for delivery），系統會打開簽收板。
- 在簽收板用滑鼠 / 手指簽名，填上簽收人，按 **Save proof of delivery**：
  - 訂單變為 **Delivered**。
  - 自動產生一張 **shipping receipt** 及一張 **POD signature**。
  - 客戶收到 delivered 通知，portal 即時看到簽收圖。

> 對應需求：Barcode / QR scanner（相機 + demo fallback）、digital POD、receipt。

### Step 4 — Customer portal：客戶自助追蹤

左邊欄 → **Customer portal**。

- 用下拉選單切換不同 shipment（例如 `SL-24081`）。
- 可看到：最新狀態、ETA、進度條、完整 timeline、地圖、SMS / email 通知記錄、POD 及收據。
- 右邊可開關 **SMS notifications** / **Email notifications**；關閉會即時反映在訂單資料及 audit trail。
- 下方 **Report an issue** 會直接啟動 exception workflow，不需客戶打電話。

> 對應需求：Customer self-service、automated tracking alerts、eliminate manual tracking inquiries。

### Step 5 — Exceptions：處理 failed delivery / damaged item

左邊欄 → **Exceptions**。

- 內置兩個未結案個案：
  - `EX-1043` — **Failed delivery**（recipient unavailable）。
  - `EX-1042` — **Damaged item**（dining table corner chipped）。
- 點 `EX-1043` 的 **Start triage** → 系統記錄 triage、通知客戶。
- 再按 **Set resolution** → 選 **Redeliver next business day** / **Dispatch replacement** / **Return to warehouse** → 確認。
- 最後按 **Close case**：訂單會回到 `Out for delivery`（或 return 流程），新 ETA 自動更新，客戶收到通知。
- 另有一個已完成的 `EX-1041` 作歷史示例。

> 對應需求：Exception handling、automated workflow、failed delivery / damaged item。

### Step 6 — Fleet & routes：智能派車與成本控制

左邊欄 → **Fleet & routes**。

- 上方 KPI：active vehicles、planned distance、fuel / energy、cost per stop。
- 按 **Smart dispatch**：把未派車的 shipment 分配給合適車輛，並以 nearest-neighbour 建立路線。
- 按 **Optimise routes**：以 2-opt 改善路線，toast 會顯示節省了多少 km 及 HK$；右邊 route plan 可切換 `V-01`–`V-06`，查看逐站 ETA、燃料、司機時間、tolls、總成本及 cost per stop。
- 地圖上的車輛位置為模擬 GPS 動畫；`Start / resume route` 會把車輛設為 on route 並寫入 audit。

> 對應需求：GPS tracking、smart dispatching、dynamic route & fleet scheduling、cost management。

### Step 7 — Audit trail：每個改動都有記錄

左邊欄 → **Audit trail**。

- 可按關鍵字或 category 篩選。
- 包含：order created、auto-allocation（含距離 / 利用率 / score）、status change、auto-notification、scan、exception、document upload、route optimisation 等。
- 按 **Export CSV** 可下載目前篩選結果，方便放入報告或附錄。

> 對應需求：Audit trail、debugging、accountability。

### Step 8 — Documents：所有文件集中在 shipment file

左邊欄 → **Documents**。

- 可預覽 / 下載 / 刪除 POD、receipt 及上傳文件。
- **Upload document** 支援圖片及 PDF；圖片會自動壓縮，避免 localStorage 爆滿。
- **Capture signature** 可直接為任何 shipment 補簽 POD。

> 對應需求：Document management、digital proof-of-delivery signatures、receipt uploads。

---

## 3. 需求對照表

| 作業要求 | Demo 位置 | 實作方式 |
|---|---|---|
| Supplier & Customer Portal | Supplier portal / Customer portal | 供應商提交貨件；客戶自助追蹤、通知偏好、POD |
| Automated tracking alerts（SMS / Email） | 所有 status change、Exception、Portal 通知記錄 | 每次狀態改變自動產生 SMS + email 記錄；可 per-order 開關 |
| Barcode / QR scanner（device camera） | Orders → Scan / handover | 嘗試 `getUserMedia` 相機；無相機時用 demo 掃描 + 單號輸入 |
| Audit trail | Audit trail | 所有主要 mutation 寫入 audit log，可搜尋、分類、export CSV |
| Exception handling | Exceptions | Reported → Triage → Resolution → Closed；failed delivery / damaged item |
| Document management | Documents / Order drawer / Portal | Canvas 電子簽名 POD、自動 receipt、圖片 / PDF 上傳、預覽、下載 |
| Proximity-based warehouse allocation | Warehouse / 新訂單 | 以距離 + utilisation penalty 選最近可用 hub；95% 以上 block |
| Prevent warehouse overcapacity | Warehouse capacity | 即時 utilisation bar、容量警告、allocation queue 跳過飽和 hub |
| GPS tracking + smart dispatching | Fleet & routes | SVG 地圖 + animated GPS、車輛分配、route plan |
| Dynamic route & fleet scheduling | Fleet & routes | Nearest-neighbour + 2-opt、每站 ETA、start route |
| Cost management | Fleet & Dashboard | Fuel / driver time / tolls / cost per stop、cost saved KPI |
| Eliminate manual tracking | Dashboard / Portal / Alerts | 自動通知 + 客戶自助 portal；「manual tracking calls avoided」KPI |
| Reduce transport & labour cost | Dashboard / Fleet | Route optimisation savings、cost per parcel / stop |
| Minimise transportation delay | Orders / Exceptions / Fleet | ETA、late flag、exception reattempt、route planning |

---

## 4. 核心邏輯（方便寫報告）

### 4.1 Proximity allocation

每張未分配訂單會計算所有 hub 的 score：

```text
score = distance_to_customer + utilisation_penalty
utilisation_penalty =
  0                      if utilisation <= 85%
  4                      if 85% < utilisation < 95%
  blocked                if utilisation >= 95%
```

- 以 1 個 parcel slot 為單位扣除容量；距離以地圖座標換算（約 0.05 km / unit）。
- 最近的 hub 不一定勝出，因為 utilisation penalty 會令接近飽和的 hub 排後；這正是「prevent overcapacity」的展示位。
- 每次分配會寫入 audit：hub、距離、utilisation、score。

### 4.2 Route optimisation

- **Smart dispatch**：按車輛 home hub、free stops、weight capacity 及 load ratio 分配 shipment。
- **Route plan**：由 hub 出發，以 nearest-neighbour 建初始路線，再用 2-opt 反覆反轉路段改善總距離。
- **成本模型**：`fuel = distance × vehicle.fuelCost`；`driver = (distance / 32 km/h + stops × 6 min) × labourRate`；再加 tolls。
- **節省**：優化前後距離差 × (fuelCost + labourRate / 32) 會加到 `costSaved`，同時寫入 audit。

### 4.3 Event-driven customer communication

```text
Order status changed
  → timeline event
  → SMS alert (if enabled)
  → email alert (if enabled)
  → audit event (Auto-notification)
  → customer portal reflects the same event
```

客戶不需要致電，portal、SMS、email 及 audit trail 使用同一組事件。

### 4.4 Exception workflow

```text
Reported → Triage → Resolution → Closed
```

- 開啟個案時訂單會暫停，並立即通知客戶。
- Resolution 可選 redeliver、replacement 或 return。
- Close case 後會更新訂單狀態 / ETA、重新派車（如適用）、通知客戶及寫入 audit。

---

## 5. 內置示範資料

| 資料 | 數量 |
|---|---|
| 倉庫 hubs | 5（Kwai Chung、Sha Tin、Kowloon Bay、Fanling、Aberdeen） |
| 車輛 | 6（truck、EV van、cargo bike） |
| 訂單 | 15 張 seed orders（另可在 demo 中新增） |
| 未結案 exception | 2（failed delivery、damaged item） |
| 已完成 exception | 1（address issue） |
| 文件 | 3 張 POD + 3 張 receipt（delivered orders） |

一些方便示範的單號：

- `SL-24091` — pending，適合示範 auto-allocation 及 warehouse check-in。
- `SL-24081` — out for delivery，適合示範 handover + signature + POD。
- `SL-24094` — failed delivery exception，適合示範 triage / resolution。
- `SL-24084` — damaged item exception。
- `SL-24083`、`SL-24089`、`SL-24095` — delivered，已有 POD / receipt 可看。

---

## 6. 技術實作

- **純前端**：HTML + CSS + vanilla JavaScript，沒有 build step、沒有 npm dependency、沒有外部 CDN。
- **單頁應用**：左邊欄切換 view，共用 state 和 event delegation。
- **地圖**：手繪 SVG（land mass、roads、warehouse markers、order pins、route paths）；車輛用 SVG `<animateMotion>` 模擬 GPS。
- **圖表**：SVG sparkline、CSS bar chart、conic-gradient donut。
- **文件**：Canvas 即時產生簽名 PNG、receipt PNG；上傳圖片經 canvas 壓縮為 JPEG；支援 PDF 下載。
- **儲存**：`localStorage` key `nexuslogix_demo_v1`；首次載入自動 seed；左邊欄可 reset。
- **狀態**：`DB`（orders / warehouses / vehicles / exceptions / alerts / audit / documents / stats） + `S`（UI state）。
- **無障礙 / 響應式**：desktop、tablet、mobile 三個斷點；modal / drawer 可用 Esc 關閉。

---

## 7. 檔案結構

```text
nexuslogix-demo/
├── index.html          # App shell + inline SVG icon sprite
├── styles.css          # Design system、layout、responsive、animations
├── app.js              # Seed data、domain logic、views、modals、events
├── README.md
└── screenshots/
    ├── dashboard.png
    ├── supplier.png
    ├── fleet.png
    ├── customer-portal.png
    ├── exceptions.png
    └── documents.png
```

---

## 8. 已知限制（Demo 範圍）

- 沒有後端、登入、權限、資料庫或真實付款流程。
- SMS / email 只是介面上的模擬通知記錄，不會真的發送。
- 相機掃描只示範相機預覽及掃描流程；真正的 barcode / QR 解碼需要額外 library（例如 ZXing / BarcodeDetector）。
- GPS 位置是 SVG 動畫，不是真實裝置定位。
- 資料只存在同一個瀏覽器的 `localStorage`；換瀏覽器或清除 site data 會重新 seed。
- 上傳檔案上限 2 MB；圖片會壓縮，PDF 會以 data URL 保存。
- 介面以英文為主，方便對應物流行業的常用術語；本 README 以繁體中文說明操作及設計。

---

## 9. 備註

這個 prototype 的目的不是取代真實 TMS / WMS，而是用最低實作成本把作業要求「可視化」：

- 看得到自動分配與容量保護；
- 看得到條碼 / QR 掃描與交接；
- 看得到 SMS / email 自動通知；
- 看得到 exception workflow；
- 看得到 POD / receipt 文件；
- 看得到 GPS、派車、路線與成本；
- 看得到每一個改動的 audit trail。

如需在報告中展示，建議按第 2 節的 Step 1–8 順序操作。
