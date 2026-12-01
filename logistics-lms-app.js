'use strict';

/* =========================================================================
   NexusLogix — Logistics Management System demo
   A self-contained, front-end-only prototype. All data is simulated and
   stored in localStorage so the demo can be reset at any time.
   ========================================================================= */

const VERSION = 2;
const STORAGE_KEY = 'nexuslogix_demo_v1';
const MIN = 60000;
const HOUR = 3600000;
const DAY = 86400000;

const FLOW = ['Pending', 'Allocated', 'Picked up', 'In transit', 'Out for delivery', 'Delivered'];
const ACTIVE_STATUSES = ['Allocated', 'Picked up', 'In transit', 'Out for delivery'];

const STATUS = {
  'Pending':          { cls: 'pending',   color: '#94a3b8', stage: 0 },
  'Allocated':        { cls: 'allocated', color: '#60a5fa', stage: 1 },
  'Picked up':        { cls: 'picked',    color: '#a78bfa', stage: 2 },
  'In transit':       { cls: 'transit',   color: '#22d3ee', stage: 3 },
  'Out for delivery': { cls: 'ofd',       color: '#fbbf24', stage: 4 },
  'Delivered':        { cls: 'delivered', color: '#34d399', stage: 5 },
  'Exception':        { cls: 'exception', color: '#fb7185', stage: -1 }
};

const SUPPLIERS = ['Nexus Retail', 'Apex Electronics', 'HK Fresh Foods', 'Polar Pharma', 'Urban Home'];

const PRODUCTS = [
  { sku: 'ELC-1001', name: 'Wireless headphones', category: 'Electronics', price: 1290 },
  { sku: 'ELC-1002', name: '4K monitor', category: 'Electronics', price: 3280 },
  { sku: 'HOM-2001', name: 'Compact appliance', category: 'Home', price: 2890 },
  { sku: 'HOM-2002', name: 'Dining furniture set', category: 'Home', price: 8200 },
  { sku: 'FAS-3001', name: 'Running shoes', category: 'Fashion', price: 430 },
  { sku: 'FAS-3002', name: 'Tailored jacket', category: 'Fashion', price: 640 },
  { sku: 'PHA-4001', name: 'Temperature-controlled pharma', category: 'Pharma', price: 2300 },
  { sku: 'BLD-5001', name: 'Laminate flooring pack', category: 'Building', price: 900 },
  { sku: 'GRO-6001', name: 'Fresh grocery bundle', category: 'Grocery', price: 320 },
  { sku: 'GRO-6002', name: 'Chilled seafood box', category: 'Grocery', price: 490 },
  { sku: 'COS-7001', name: 'Skincare set', category: 'Cosmetics', price: 574 },
  { sku: 'DOC-8001', name: 'Document envelope', category: 'Documents', price: 300 },
  { sku: 'GEN-9001', name: 'General parcel', category: 'General', price: 500 }
];

const ORDER_PRODUCTS = {
  'SL-24081': ['ELC-1001', 2],
  'SL-24082': ['HOM-2001', 1],
  'SL-24083': ['FAS-3001', 2],
  'SL-24084': ['HOM-2002', 1],
  'SL-24085': ['PHA-4001', 1],
  'SL-24086': ['BLD-5001', 6],
  'SL-24087': ['GRO-6001', 1],
  'SL-24088': ['COS-7001', 3],
  'SL-24089': ['ELC-1002', 1],
  'SL-24090': ['DOC-8001', 1],
  'SL-24091': ['HOM-2001', 1],
  'SL-24092': ['PHA-4001', 1],
  'SL-24093': ['GRO-6002', 1],
  'SL-24094': ['FAS-3002', 1],
  'SL-24095': ['ELC-1002', 1]
};

const DISTRICTS = {
  'Central':        { x: 560, y: 470, region: 'HK Island' },
  'Wan Chai':       { x: 602, y: 462, region: 'HK Island' },
  'Causeway Bay':   { x: 622, y: 472, region: 'HK Island' },
  'North Point':    { x: 650, y: 458, region: 'HK Island' },
  'Aberdeen':       { x: 512, y: 506, region: 'HK Island' },
  'Pok Fu Lam':     { x: 486, y: 494, region: 'HK Island' },
  'Tsim Sha Tsui':  { x: 562, y: 402, region: 'Kowloon' },
  'Mong Kok':       { x: 570, y: 360, region: 'Kowloon' },
  'Sham Shui Po':   { x: 520, y: 345, region: 'Kowloon' },
  'Kowloon City':   { x: 618, y: 382, region: 'Kowloon' },
  'Kwun Tong':      { x: 680, y: 365, region: 'Kowloon' },
  'Tsuen Wan':      { x: 438, y: 298, region: 'New Territories' },
  'Sha Tin':        { x: 705, y: 272, region: 'New Territories' },
  'Tai Po':         { x: 740, y: 190, region: 'New Territories' },
  'Fanling':        { x: 676, y: 164, region: 'New Territories' },
  'Yuen Long':      { x: 330, y: 250, region: 'New Territories' },
  'Tung Chung':     { x: 265, y: 430, region: 'Lantau' }
};

/* -------------------------------------------------------------------------
   Seed data
   ------------------------------------------------------------------------- */

const WAREHOUSE_SEED = [
  { id: 'WH-KC', code: 'KC', name: 'Kwai Chung Mega Hub', district: 'Kwai Chung', coords: { x: 430, y: 330 }, capacity: 1400, used: 1215, color: '#38bdf8' },
  { id: 'WH-ST', code: 'ST', name: 'Sha Tin Fulfilment Centre', district: 'Sha Tin', coords: { x: 700, y: 265 }, capacity: 900, used: 520, color: '#a78bfa' },
  { id: 'WH-KB', code: 'KB', name: 'Kowloon Bay Last-Mile Depot', district: 'Kowloon Bay', coords: { x: 640, y: 360 }, capacity: 700, used: 430, color: '#2dd4bf' },
  { id: 'WH-FL', code: 'FL', name: 'Fanling Cross-Border Hub', district: 'Fanling', coords: { x: 665, y: 155 }, capacity: 600, used: 210, color: '#fbbf24' },
  { id: 'WH-AB', code: 'AB', name: 'Aberdeen Cold Chain', district: 'Aberdeen', coords: { x: 515, y: 505 }, capacity: 450, used: 300, color: '#fb7185' }
];

const VEHICLE_SEED = [
  { id: 'V-01', plate: 'NH 4821', type: '5.5t Truck', driver: 'Kwok Ming', phone: '+852 6234 1188', homeId: 'WH-ST', capacity: 6, maxWeight: 800, color: '#38bdf8', status: 'On route', fuelCost: 2.4, labourRate: 150, tolls: 30, route: ['SL-24087', 'SL-24082'], routeOptimised: false, odometer: 48210 },
  { id: 'V-02', plate: 'TW 9037', type: 'EV Van', driver: 'Lai Ching', phone: '+852 6112 7740', homeId: 'WH-KB', capacity: 4, maxWeight: 350, color: '#a78bfa', status: 'On route', fuelCost: 1.1, labourRate: 140, tolls: 0, route: ['SL-24085', 'SL-24094'], routeOptimised: false, odometer: 21840 },
  { id: 'V-03', plate: 'PJ 2260', type: '5.5t Truck', driver: 'Chan Tai', phone: '+852 9871 2203', homeId: 'WH-KB', capacity: 6, maxWeight: 800, color: '#60a5fa', status: 'Loading', fuelCost: 2.5, labourRate: 150, tolls: 30, route: [], routeOptimised: false, odometer: 66120 },
  { id: 'V-04', plate: 'SL 7712', type: 'EV Van', driver: 'Yip Long', phone: '+852 9345 6611', homeId: 'WH-AB', capacity: 4, maxWeight: 350, color: '#2dd4bf', status: 'On route', fuelCost: 1.1, labourRate: 140, tolls: 0, route: ['SL-24088', 'SL-24093', 'SL-24081'], routeOptimised: false, odometer: 19070 },
  { id: 'V-05', plate: 'MC 4408', type: 'Cargo Bike', driver: 'Ho Yin', phone: '+852 5567 3321', homeId: 'WH-FL', capacity: 2, maxWeight: 40, color: '#fbbf24', status: 'On route', fuelCost: 0.2, labourRate: 110, tolls: 0, route: ['SL-24092'], routeOptimised: false, odometer: 6240 },
  { id: 'V-06', plate: 'WK 3391', type: '5.5t Truck', driver: 'Mak Suet', phone: '+852 9052 8890', homeId: 'WH-KC', capacity: 6, maxWeight: 800, color: '#34d399', status: 'Available', fuelCost: 2.4, labourRate: 150, tolls: 30, route: [], routeOptimised: false, odometer: 39780 }
];

const ORDER_SEED = [
  { id: 'SL-24081', customer: 'Chan Ka-yan', phone: '+852 9123 4567', email: 'kayan.chan@example.com', district: 'Central', wh: 'WH-AB', veh: 'V-04', items: '2× Wireless headphones, 1× Smart watch', weight: 2.4, priority: 'High', status: 'Out for delivery', ageH: 8, etaMin: 75, value: 4280 },
  { id: 'SL-24082', customer: 'Wong Mei-ling', phone: '+852 6234 8891', email: 'meiling.wong@example.com', district: 'Sha Tin', wh: 'WH-ST', veh: 'V-01', items: '1× Compact dishwasher', weight: 5.1, priority: 'Normal', status: 'In transit', ageH: 6, etaMin: 190, value: 6890 },
  { id: 'SL-24083', customer: 'Lee Chun-kit', phone: '+852 9012 3345', email: 'chunkit.lee@example.com', district: 'Mong Kok', wh: 'WH-KB', veh: null, items: '2× Running shoes', weight: 1.2, priority: 'Normal', status: 'Delivered', ageH: 10, etaMin: -90, deliveredMin: 100, value: 860 },
  { id: 'SL-24084', customer: 'Ho Wing-sze', phone: '+852 6688 1204', email: 'wingsze.ho@example.com', district: 'Tung Chung', wh: 'WH-KC', veh: null, items: '1× Oak dining table, 4× chairs', weight: 18.6, priority: 'High', status: 'Exception', ageH: 22, etaMin: -40, progress: 3, value: 12400 },
  { id: 'SL-24085', customer: 'Cheung Tsz-him', phone: '+852 9788 4432', email: 'tszhim.cheung@example.com', district: 'Kwun Tong', wh: 'WH-KB', veh: 'V-02', items: 'Temperature-controlled vaccine pack', weight: 0.8, priority: 'Urgent', status: 'Out for delivery', ageH: 4, etaMin: 50, value: 2300 },
  { id: 'SL-24086', customer: 'Ng Pui-shan', phone: '+852 6123 0987', email: 'puishan.ng@example.com', district: 'Yuen Long', wh: 'WH-KC', veh: null, items: '6× Laminate flooring packs', weight: 12.3, priority: 'Normal', status: 'Allocated', ageH: 3, etaMin: 300, value: 5400 },
  { id: 'SL-24087', customer: 'Tam Wai-man', phone: '+852 9801 5522', email: 'waiman.tam@example.com', district: 'Tai Po', wh: 'WH-ST', veh: 'V-01', items: 'Fresh grocery bundle', weight: 3.3, priority: 'Normal', status: 'Allocated', ageH: 2, etaMin: 240, value: 640 },
  { id: 'SL-24088', customer: 'Yip Ho-yin', phone: '+852 6330 7745', email: 'hoyin.yip@example.com', district: 'Causeway Bay', wh: 'WH-AB', veh: 'V-04', items: '3× Skincare set', weight: 1.9, priority: 'Normal', status: 'In transit', ageH: 5, etaMin: 130, value: 1720 },
  { id: 'SL-24089', customer: 'Kwok Siu-fung', phone: '+852 9211 6678', email: 'siufung.kwok@example.com', district: 'Sham Shui Po', wh: 'WH-KB', veh: null, items: '1× 4K monitor, 1× Dock', weight: 4.4, priority: 'Normal', status: 'Delivered', ageH: 30, etaMin: -240, deliveredMin: 255, value: 9800 },
  { id: 'SL-24090', customer: 'Fung Chi-wai', phone: '+852 6777 2190', email: 'chiwai.fung@example.com', district: 'Tsuen Wan', wh: 'WH-KC', veh: null, items: 'Signed contract envelope', weight: 2.2, priority: 'Normal', status: 'Allocated', ageH: 1.5, etaMin: 360, value: 300 },
  { id: 'SL-24091', customer: 'Lau Hoi-ying', phone: '+852 9134 8899', email: 'hoiying.lau@example.com', district: 'Kowloon City', wh: null, veh: null, items: '1× Air purifier', weight: 6.7, priority: 'Normal', status: 'Pending', ageH: 0.6, etaMin: 420, value: 7200 },
  { id: 'SL-24092', customer: 'Poon Ka-ho', phone: '+852 6155 3344', email: 'kaho.poon@example.com', district: 'Fanling', wh: 'WH-FL', veh: 'V-05', items: 'Urgent prescription refill', weight: 0.9, priority: 'Urgent', status: 'Out for delivery', ageH: 3, etaMin: 45, value: 1560 },
  { id: 'SL-24093', customer: 'Ma Suk-yee', phone: '+852 9800 1144', email: 'sukyee.ma@example.com', district: 'Aberdeen', wh: 'WH-AB', veh: 'V-04', items: 'Chilled seafood box', weight: 3.8, priority: 'High', status: 'In transit', ageH: 4, etaMin: 95, value: 980 },
  { id: 'SL-24094', customer: 'Siu Ming-fai', phone: '+852 6444 7711', email: 'mingfai.siu@example.com', district: 'Wan Chai', wh: 'WH-KB', veh: 'V-02', items: '1× Tailored jacket', weight: 1.1, priority: 'Normal', status: 'Exception', ageH: 9, etaMin: -30, progress: 4, value: 640 },
  { id: 'SL-24095', customer: 'Tse Ka-wing', phone: '+852 9222 5566', email: 'kawing.tse@example.com', district: 'Tsim Sha Tsui', wh: 'WH-KB', veh: null, items: '1× Laptop, 1× Tablet', weight: 5.5, priority: 'Normal', status: 'Delivered', ageH: 34, etaMin: -1500, deliveredMin: 1510, value: 11200 }
];

/* -------------------------------------------------------------------------
   Small utilities
   ------------------------------------------------------------------------- */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const now = () => Date.now();
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < String(str).length; i++) {
    h ^= String(str).charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const timeFmt = new Intl.DateTimeFormat('en-HK', { hour: '2-digit', minute: '2-digit', hour12: false });
const dateFmt = new Intl.DateTimeFormat('en-HK', { day: '2-digit', month: 'short' });
const weekdayFmt = new Intl.DateTimeFormat('en-HK', { weekday: 'short' });

function sameDay(a, b) {
  const da = new Date(a);
  const db = new Date(b);
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate();
}

function fmtTime(ts) {
  return timeFmt.format(new Date(ts));
}

function fmtDate(ts) {
  return dateFmt.format(new Date(ts));
}

function fmtDateTime(ts) {
  return `${fmtDate(ts)} · ${fmtTime(ts)}`;
}

function fmtEta(ts) {
  if (!ts) return '—';
  const target = new Date(ts);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const time = timeFmt.format(target);
  if (sameDay(ts, today)) return `Today, ${time}`;
  if (sameDay(ts, tomorrow)) return `Tomorrow, ${time}`;
  if (sameDay(ts, yesterday)) return `Yesterday, ${time}`;
  return `${dateFmt.format(target)}, ${time}`;
}

function relTime(ts) {
  const diff = ts - now();
  const abs = Math.abs(diff);
  const mins = Math.round(abs / MIN);
  if (mins < 1) return 'just now';
  if (mins < 60) return diff < 0 ? `${mins} min ago` : `in ${mins} min`;
  const hrs = Math.round(abs / HOUR);
  if (hrs < 24) return diff < 0 ? `${hrs} h ago` : `in ${hrs} h`;
  const days = Math.round(abs / DAY);
  return diff < 0 ? `${days} d ago` : `in ${days} d`;
}

function money(value, decimals = 0) {
  return `HK$${Number(value).toLocaleString('en-HK', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

function num(value) {
  return Number(value).toLocaleString('en-HK');
}

function initials(name) {
  return String(name || '?').split(/\s+/).map((p) => p[0] || '').join('').slice(0, 2).toUpperCase();
}

function dist(a, b) {
  return Math.hypot((a.x || 0) - (b.x || 0), (a.y || 0) - (b.y || 0));
}

function km(a, b) {
  return dist(a, b) * 0.05;
}

function icon(name, cls = '') {
  return `<svg class="ico ${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
}

function statusPill(status, extra = '') {
  const meta = STATUS[status] || STATUS.Pending;
  return `<span class="pill ${meta.cls} ${extra}"><span class="dot"></span>${esc(status)}</span>`;
}

function priorityPill(priority) {
  if (priority === 'Urgent') return `<span class="pill urgent">Urgent</span>`;
  if (priority === 'High') return `<span class="pill priority">High</span>`;
  return '';
}

function downloadFile(name, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* -------------------------------------------------------------------------
   Generated document artwork (pure canvas, so the demo stays offline)
   ------------------------------------------------------------------------- */

function makeSignature(name, orderId) {
  const canvas = document.createElement('canvas');
  canvas.width = 620;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // faint ruled paper
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(28, 166.5);
  ctx.lineTo(592, 166.5);
  ctx.stroke();

  const rand = seededRandom(hashString(name + orderId));
  ctx.strokeStyle = '#13253d';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3.1;
  ctx.beginPath();
  let px = 58 + rand() * 26;
  let py = 112 + rand() * 16;
  ctx.moveTo(px, py);
  for (let i = 0; i < 7; i++) {
    const c1x = px + 18 + rand() * 50;
    const c1y = py - 55 + rand() * 100;
    const c2x = px + 42 + rand() * 62;
    const c2y = py - 75 + rand() * 120;
    px += 52 + rand() * 34;
    py = 92 + rand() * 36;
    ctx.bezierCurveTo(c1x, c1y, c2x, c2y, px, py);
  }
  ctx.stroke();

  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(54, 145 + rand() * 8);
  ctx.bezierCurveTo(190, 128 + rand() * 18, 360, 158 + rand() * 10, 530, 133 + rand() * 12);
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = '500 11px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(`${name} · digital signature`, 30, 194);
  ctx.fillStyle = '#0f766e';
  ctx.font = '700 10px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('VERIFIED PROOF OF DELIVERY', 420, 194);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 9px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(orderId, 30, 40);
  return canvas.toDataURL('image/png');
}

function makeReceipt(order) {
  const canvas = document.createElement('canvas');
  canvas.width = 440;
  canvas.height = 580;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, 0, 440, 78);
  ctx.fillStyle = '#ecfeff';
  ctx.font = '700 20px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('NEXUSLOGIX', 28, 36);
  ctx.font = '500 10px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillStyle = 'rgba(236,254,255,.75)';
  ctx.fillText('OFFICIAL SHIPPING RECEIPT', 28, 56);

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 14px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(`Receipt · ${order.id}`, 28, 112);

  ctx.font = '500 10px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillStyle = '#64748b';
  const rows = [
    ['Billed to', order.customer],
    ['Destination', order.district],
    ['Issued', fmtDateTime(order.deliveredAt || now())],
    ['Payment', 'Paid · Mastercard •• 4821']
  ];
  let y = 138;
  rows.forEach(([label, value]) => {
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(label, 28, y);
    ctx.fillStyle = '#1e293b';
    ctx.textAlign = 'right';
    ctx.fillText(String(value), 412, y);
    ctx.textAlign = 'left';
    y += 22;
  });

  ctx.strokeStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(28, 238.5);
  ctx.lineTo(412, 238.5);
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = '600 9px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('DESCRIPTION', 28, 260);
  ctx.textAlign = 'right';
  ctx.fillText('AMOUNT', 412, 260);
  ctx.textAlign = 'left';

  const items = String(order.items).split(',').slice(0, 3);
  y = 284;
  ctx.font = '500 10px system-ui, -apple-system, Segoe UI, sans-serif';
  items.forEach((item, index) => {
    ctx.fillStyle = '#334155';
    ctx.fillText(item.trim().slice(0, 46), 28, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#1e293b';
    ctx.fillText(money(Math.round(order.value / items.length)), 412, y);
    ctx.textAlign = 'left';
    y += 21;
  });

  y += 12;
  ctx.strokeStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(28, y);
  ctx.lineTo(412, y);
  ctx.stroke();

  y += 28;
  ctx.fillStyle = '#64748b';
  ctx.font = '500 10px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('Subtotal', 28, y);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1e293b';
  ctx.fillText(money(order.value), 412, y);
  ctx.textAlign = 'left';

  y += 22;
  ctx.fillStyle = '#64748b';
  ctx.fillText('Delivery (prepaid)', 28, y);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1e293b';
  ctx.fillText('HK$0', 412, y);
  ctx.textAlign = 'left';

  y += 30;
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 15px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('Total paid', 28, y);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#0f766e';
  ctx.fillText(money(order.value), 412, y);
  ctx.textAlign = 'left';

  // faux barcode
  const rand = seededRandom(hashString(order.id));
  let bx = 28;
  ctx.fillStyle = '#1e293b';
  while (bx < 412) {
    const w = 1 + Math.floor(rand() * 3);
    if (rand() > 0.42) ctx.fillRect(bx, 480, w, 42);
    bx += w + 2;
  }
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 8px ui-monospace, monospace';
  ctx.fillText(order.id.replace('SL-', 'NLX 2408 '), 28, 540);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 9px system-ui, sans-serif';
  ctx.fillText('Thank you for shipping with NexusLogix.', 28, 562);
  return canvas.toDataURL('image/png');
}

/* -------------------------------------------------------------------------
   Database lifecycle
   ------------------------------------------------------------------------- */

let DB = null;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function getWarehouse(id) {
  return DB.warehouses.find((w) => w.id === id) || null;
}

function getVehicle(id) {
  return DB.vehicles.find((v) => v.id === id) || null;
}

function getOrder(id) {
  return DB.orders.find((o) => o.id === id) || null;
}

function getException(id) {
  return DB.exceptions.find((e) => e.id === id) || null;
}

function getDoc(id) {
  return DB.documents.find((d) => d.id === id) || null;
}

function docsFor(orderId) {
  return DB.documents.filter((d) => d.orderId === orderId);
}

function visibleDocuments() {
  if (S.role !== 'driver') return DB.documents;
  const vehicle = getVehicle(S.driverVehicle) || getVehicle('V-04');
  if (!vehicle) return DB.documents;
  const ids = new Set(DB.orders.filter((order) => order.vehicleId === vehicle.id).map((order) => order.id));
  return DB.documents.filter((doc) => ids.has(doc.orderId));
}

function alertsFor(orderId) {
  return DB.alerts.filter((a) => a.orderId === orderId);
}

function auditFor(entity) {
  return DB.audit.filter((a) => a.entity === entity);
}

function openExceptions() {
  return DB.exceptions.filter((e) => e.stage < 3);
}

function sortedOrders() {
  return [...DB.orders].sort((a, b) => b.createdAt - a.createdAt);
}

function getProduct(sku) {
  return PRODUCTS.find((product) => product.sku === sku) || null;
}

function getStockRow(warehouseId, sku) {
  if (!DB.inventory) return null;
  return DB.inventory.find((row) => row.warehouseId === warehouseId && row.sku === sku) || null;
}

function stockFor(warehouseId, sku) {
  return getStockRow(warehouseId, sku)?.quantity || 0;
}

function adjustStock(warehouseId, sku, delta) {
  const row = getStockRow(warehouseId, sku);
  if (!row) return 0;
  row.quantity = Math.max(0, row.quantity + delta);
  return row.quantity;
}

function lowStockRows() {
  if (!DB.inventory) return [];
  return DB.inventory
    .filter((row) => row.quantity <= row.reorderPoint)
    .sort((a, b) => (a.quantity / Math.max(1, a.reorderPoint)) - (b.quantity / Math.max(1, b.reorderPoint)));
}

function buildInventory() {
  const rows = [];
  DB.warehouses.forEach((wh, whIndex) => {
    PRODUCTS.forEach((product, productIndex) => {
      const key = `${wh.id}:${product.sku}`;
      let quantity = 38 + ((hashString(key) + whIndex * 17) % 118);
      let reorderPoint = 10 + (productIndex % 4) * 4;
      if (key === 'WH-FL:ELC-1002') { quantity = 2; reorderPoint = 15; }
      if (key === 'WH-AB:PHA-4001') { quantity = 4; reorderPoint = 12; }
      if (key === 'WH-KC:HOM-2002') { quantity = 8; reorderPoint = 12; }
      if (key === 'WH-ST:GRO-6001') { quantity = 6; reorderPoint = 15; }
      if (key === 'WH-KB:DOC-8001') { quantity = 0; reorderPoint = 10; }
      rows.push({ warehouseId: wh.id, sku: product.sku, quantity, reorderPoint });
    });
  });
  return rows;
}

function loadDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === VERSION && Array.isArray(parsed.orders)) {
        parsed.orders.forEach((order, index) => {
          if (!order.supplier) order.supplier = SUPPLIERS[index % SUPPLIERS.length];
        });
        DB = parsed;
        return;
      }
    }
  } catch (err) {
    console.warn('Could not read saved demo data:', err);
  }
  DB = buildDB();
  save({ silent: true });
}

let saveWarned = false;
function save(options = {}) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DB));
  } catch (err) {
    if (!saveWarned) {
      saveWarned = true;
      if (!options.silent) toast('Browser storage is full — the demo will keep running in memory.', 'warn');
    }
  }
}

function buildDB() {
  const stamp = now();
  const db = {
    version: VERSION,
    createdAt: stamp,
    warehouses: clone(WAREHOUSE_SEED),
    vehicles: clone(VEHICLE_SEED),
    orders: [],
    alerts: [],
    audit: [],
    exceptions: [],
    documents: [],
    inventory: [],
    stats: {
      autoAlerts: 1180,
      inquiriesAvoided: 342,
      costSaved: 18420,
      deliveries7d: 1576,
      onTimeRate: 96.2,
      litresSaved: 412,
      co2Saved: 1080
    },
    counters: { order: 24096, exception: 1044, doc: 1, alert: 5001 }
  };
  DB = db;

  ORDER_SEED.forEach((seed) => {
    const coords = { ...DISTRICTS[seed.district] };
    const createdAt = stamp - seed.ageH * HOUR;
    const etaTs = stamp + seed.etaMin * MIN;
    const deliveredAt = seed.deliveredMin ? stamp - seed.deliveredMin * MIN : null;
    const stage = seed.status === 'Exception' ? seed.progress : STATUS[seed.status].stage;
    const [sku, qty] = ORDER_PRODUCTS[seed.id] || ['GEN-9001', 1];
    const order = {
      id: seed.id,
      customer: seed.customer,
      phone: seed.phone,
      email: seed.email,
      supplier: SUPPLIERS[db.orders.length % SUPPLIERS.length],
      sku,
      qty,
      payment: { status: 'Paid', method: 'Visa •• 4821', amount: seed.value, paidAt: createdAt },
      district: seed.district,
      region: DISTRICTS[seed.district].region,
      coords,
      warehouseId: seed.wh,
      vehicleId: seed.veh,
      items: seed.items,
      weight: seed.weight,
      priority: seed.priority,
      status: seed.status,
      progress: stage,
      createdAt,
      etaTs,
      deliveredAt,
      value: seed.value,
      notify: { sms: true, email: true },
      timeline: [],
      podDocId: null,
      exceptionId: null
    };

    // Build a plausible timeline from creation to the current status.
    const exceptionReportTs = seed.status === 'Exception'
      ? stamp - (seed.id === 'SL-24084' ? 7 * HOUR : 2 * HOUR)
      : null;
    const end = seed.status === 'Delivered'
      ? deliveredAt
      : exceptionReportTs
        ? exceptionReportTs - 25 * MIN
        : stamp - 8 * MIN;
    order.exceptionReportedAt = exceptionReportTs;
    for (let i = 0; i <= stage; i++) {
      const ratio = stage === 0 ? 0 : i / stage;
      const ts = createdAt + Math.max(0, end - createdAt) * ratio;
      const status = FLOW[i];
      const wh = getWarehouse(seed.wh);
      const veh = getVehicle(seed.veh);
      let note = '';
      if (i === 0) note = 'Order captured via supplier portal';
      if (i === 1) note = wh ? `Auto-allocated to ${wh.name} · ${km(wh.coords, coords).toFixed(1)} km from drop-off` : 'Awaiting warehouse allocation';
      if (i === 2) note = 'Package scanned at warehouse outbound bay';
      if (i === 3) note = wh ? `Departed ${wh.code} hub · line-haul to ${seed.district}` : 'In line-haul';
      if (i === 4) note = veh ? `Loaded to ${veh.plate} · driver ${veh.driver}` : 'Assigned to last-mile route';
      if (i === 5) note = 'Proof of delivery captured · e-signature on file';
      order.timeline.push({ ts, status, note, actor: i < 2 ? 'System' : 'Operations' });
    }

    if (seed.status === 'Exception') {
      order.timeline.push({
        ts: exceptionReportTs,
        status: 'Exception',
        note: seed.id === 'SL-24084' ? 'Damaged item reported at delivery · case opened' : 'Delivery attempt failed · recipient unavailable',
        actor: 'Driver app'
      });
    }

    db.orders.push(order);

    // Alerts generated alongside the timeline events.
    for (let i = 1; i <= stage; i++) {
      const ts = order.timeline[i] ? order.timeline[i].ts : stamp - 30 * MIN;
      sendAlerts(order, FLOW[i], { ts, seed: true });
    }
    if (seed.status === 'Exception') {
      sendAlerts(order, 'Exception', { ts: exceptionReportTs - 2 * MIN, seed: true, type: seed.id === 'SL-24084' ? 'Damaged item' : 'Failed delivery' });
    }

    // Audit trail entries.
    logAudit('Order created', order.id, `Supplier portal import · ${order.supplier} · ${order.items}`, 'Order', 'Supplier portal', createdAt);
    if (order.warehouseId && stage >= 1) {
      const wh = getWarehouse(order.warehouseId);
      logAudit('Auto-allocation', order.id, `${wh.code} selected · ${km(wh.coords, order.coords).toFixed(1)} km · utilisation ${Math.round((wh.used / wh.capacity) * 100)}%`, 'Warehouse', 'Allocation engine', createdAt + 18 * MIN);
    }
    if (stage >= 2) logAudit('Barcode scan', order.id, `Outbound check-in at ${getWarehouse(order.warehouseId)?.code || 'hub'}`, 'Order', 'Scanner · warehouse', createdAt + 60 * MIN);
    if (stage >= 4) logAudit('Auto-notification', order.id, 'SMS + email sent · out for delivery', 'Order', 'Notification service', createdAt + 140 * MIN);
    if (seed.status === 'Delivered') {
      logAudit('Status updated', order.id, 'Delivered · POD captured', 'Order', 'Driver app', deliveredAt);
      logAudit('Document uploaded', order.id, `POD signature · ${order.customer}`, 'Document', 'Driver app', deliveredAt);
    }
    if (seed.status === 'Exception') {
      logAudit('Exception reported', order.id, seed.id === 'SL-24084' ? 'Damaged item' : 'Failed delivery', 'Exception', 'Driver app', exceptionReportTs);
    }
  });

  // Proof-of-delivery + receipt documents for completed shipments.
  db.orders.filter((o) => o.status === 'Delivered').forEach((order) => {
    const podId = `DOC-${String(db.counters.doc++).padStart(4, '0')}`;
    db.documents.push({
      id: podId,
      orderId: order.id,
      type: 'POD',
      name: `POD signature — ${order.id}.png`,
      dataUrl: makeSignature(order.customer, order.id),
      mime: 'image/png',
      size: 78240,
      ts: order.deliveredAt,
      actor: 'Driver app'
    });
    order.podDocId = podId;

    const receiptId = `DOC-${String(db.counters.doc++).padStart(4, '0')}`;
    db.documents.push({
      id: receiptId,
      orderId: order.id,
      type: 'Receipt',
      name: `Shipping receipt — ${order.id}.png`,
      dataUrl: makeReceipt(order),
      mime: 'image/png',
      size: 96400,
      ts: order.deliveredAt + 4 * MIN,
      actor: 'Billing service'
    });
    logAudit('Document generated', order.id, 'Shipping receipt available in customer portal', 'Document', 'Billing service', order.deliveredAt + 4 * MIN);
  });

  // Open exception cases.
  const damaged = getOrder('SL-24084');
  const failed = getOrder('SL-24094');
  if (damaged) {
    db.exceptions.push({
      id: 'EX-1042',
      orderId: damaged.id,
      type: 'Damaged item',
      notes: 'Outer carton crushed in transit; dining table corner chipped. Customer notified with photo evidence and offered replacement or full refund.',
      stage: 1,
      reportedAt: damaged.exceptionReportedAt || stamp - 7 * HOUR,
      closedAt: null,
      resolution: null,
      previousStatus: 'In transit',
      previousProgress: 3,
      history: [
        { ts: damaged.exceptionReportedAt || stamp - 7 * HOUR, label: 'Reported', note: 'Driver flagged damaged packaging at handover.' },
        { ts: (damaged.exceptionReportedAt || stamp - 7 * HOUR) + 36 * MIN, label: 'Triage', note: 'Claims team contacted customer; replacement unit reserved at KC hub.' }
      ]
    });
    damaged.exceptionId = 'EX-1042';
  }
  if (failed) {
    db.exceptions.push({
      id: 'EX-1043',
      orderId: failed.id,
      type: 'Failed delivery',
      notes: 'Recipient unavailable at the delivery address. Building concierge could not accept the parcel. Automatic reattempt offered for tomorrow 10:00–12:00.',
      stage: 0,
      reportedAt: failed.exceptionReportedAt || stamp - 2 * HOUR,
      closedAt: null,
      resolution: null,
      previousStatus: 'Out for delivery',
      previousProgress: 4,
      history: [
        { ts: failed.exceptionReportedAt || stamp - 2 * HOUR, label: 'Reported', note: 'Driver marked delivery attempt as failed via mobile app.' }
      ]
    });
    failed.exceptionId = 'EX-1043';
  }

  // One resolved case so the history and outcome states are visible.
  const resolvedOrder = getOrder('SL-24089');
  if (resolvedOrder) {
    db.exceptions.push({
      id: 'EX-1041',
      orderId: resolvedOrder.id,
      type: 'Address issue',
      notes: 'Unit number missing from the shipping label. Customer confirmed the address through the portal and the parcel was rerouted the same day.',
      stage: 3,
      reportedAt: stamp - 27 * HOUR,
      closedAt: stamp - 24.6 * HOUR,
      resolution: { code: 'redeliver', label: 'Redeliver next business day', hours: 18, note: 'Address corrected; redelivery scheduled and confirmed.' },
      previousStatus: 'Out for delivery',
      previousProgress: 4,
      history: [
        { ts: stamp - 27 * HOUR, label: 'Reported', note: 'Driver could not locate the unit number.' },
        { ts: stamp - 26.5 * HOUR, label: 'Triage', note: 'Customer confirmed address via portal.' },
        { ts: stamp - 26 * HOUR, label: 'Resolution', note: 'Address corrected and redelivery scheduled.' },
        { ts: stamp - 24.6 * HOUR, label: 'Closed', note: 'Customer confirmed the redelivery window; case closed.' }
      ]
    });
  }

  // A little housekeeping noise so the audit trail feels lived-in.
  const dayStart = new Date();
  dayStart.setHours(8, 12, 0, 0);
  logAudit('Route plan generated', 'FLEET', '6 vehicles · 14 stops · optimisation score 94', 'Fleet', 'Route optimiser', dayStart.getTime() - 46 * MIN);
  logAudit('Capacity warning', 'WH-KC', 'Kwai Chung hub crossed 85% utilisation · inbound throttled', 'Warehouse', 'Monitoring service', dayStart.getTime() - 22 * MIN);
  logAudit('Auto-notification', 'BATCH-0841', '38 tracking updates delivered via SMS and email', 'System', 'Notification service', stamp - 12 * MIN);

  db.inventory = buildInventory();
  db.audit.sort((a, b) => b.ts - a.ts);
  db.alerts.sort((a, b) => b.ts - a.ts);
  db.orders.sort((a, b) => b.createdAt - a.createdAt);
  return db;
}

function resetDemo() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* ignore */ }
  location.reload();
}

/* -------------------------------------------------------------------------
   Audit trail / notifications
   ------------------------------------------------------------------------- */

function logAudit(action, entity, details, category = 'System', actor = 'Operations console', ts = now()) {
  if (!DB) return;
  DB.audit.unshift({
    id: `AUD-${ts.toString(36)}-${Math.floor(Math.random() * 900 + 100)}`,
    ts,
    actor,
    action,
    entity,
    details,
    category
  });
  if (DB.audit.length > 600) DB.audit.length = 600;
}

function alertContent(order, status, extras = {}) {
  const first = order.customer.split(' ')[0];
  const wh = getWarehouse(order.warehouseId);
  const eta = fmtEta(order.etaTs);
  const link = `nexuslogix.demo/t/${order.id}`;
  const vehicle = getVehicle(order.vehicleId);
  const whName = wh ? wh.name : 'our fulfilment network';

  switch (status) {
    case 'Allocated':
      return {
        email: {
          subject: `Shipment ${order.id} confirmed — arriving ${eta}`,
          body: `Hi ${first}, your order has been allocated to ${whName} and is being prepared for dispatch. Estimated delivery: ${eta}. Track anytime at ${link}.`
        },
        sms: `${order.id}: Order confirmed at ${wh ? wh.code : 'our'} hub. ETA ${eta}. Track: ${link}`
      };
    case 'Picked up':
      return {
        email: {
          subject: `Your parcel ${order.id} has been picked up`,
          body: `Hi ${first}, we have scanned your parcel at ${whName}. It is now moving to the line-haul network. Estimated delivery: ${eta}.`
        },
        sms: `${order.id}: Parcel scanned at ${wh ? wh.code : 'hub'}. On its way. ETA ${eta}.`
      };
    case 'In transit':
      return {
        email: {
          subject: `On the way — ${order.id}`,
          body: `Hi ${first}, your parcel left ${whName} and is in transit to ${order.district}. Estimated delivery: ${eta}. Live tracking: ${link}.`
        },
        sms: `${order.id}: In transit to ${order.district}. ETA ${eta}. Track: ${link}`
      };
    case 'Out for delivery':
      return {
        email: {
          subject: `Out for delivery today — ${order.id}`,
          body: `Hi ${first}, your parcel is on the van ${vehicle ? `with driver ${vehicle.driver}` : 'for final delivery'} and will arrive around ${eta}. No action needed — we will send another update at handover.`
        },
        sms: `${order.id}: Out for delivery. ${vehicle ? `Driver ${vehicle.driver}, ` : ''}ETA ${eta}. Reply HELP for support.`
      };
    case 'Delivered':
      return {
        email: {
          subject: `Delivered — proof of delivery for ${order.id}`,
          body: `Hi ${first}, your parcel was delivered at ${fmtEta(order.deliveredAt || now())}. The signed proof of delivery is available in your customer portal: ${link}.`
        },
        sms: `${order.id}: Delivered. Your signed POD is available at ${link}. Thank you for choosing NexusLogix.`
      };
    case 'Exception':
      return {
        email: {
          subject: `Action needed — delivery issue on ${order.id}`,
          body: `Hi ${first}, we have flagged a delivery issue (${extras.type || 'shipment exception'}). Our team has opened a case and will contact you with the next step. You can follow the resolution at ${link}.`
        },
        sms: `${order.id}: Delivery exception logged (${extras.type || 'issue'}). Our team is handling it and will update you shortly.`
      };
    default:
      return {
        email: { subject: `Update on ${order.id}`, body: `Hi ${first}, your shipment status is now ${status}.` },
        sms: `${order.id}: Status updated to ${status}.`
      };
  }
}

function sendAlerts(order, status, opts = {}) {
  if (!order.notify) order.notify = { sms: true, email: true };
  const content = alertContent(order, status, opts);
  const ts = opts.ts || now();
  let sent = 0;
  if (order.notify.email !== false && content.email) {
    pushAlert(order, 'Email', content.email.subject, content.email.body, ts);
    sent++;
  }
  if (order.notify.sms !== false && content.sms) {
    pushAlert(order, 'SMS', `NexusLogix · ${order.id}`, content.sms, ts);
    sent++;
  }
  if (sent && !opts.seed) {
    logAudit('Auto-notification', order.id, `${sent} alert${sent === 1 ? '' : 's'} sent · ${status}`, 'System', 'Notification service', ts);
  }
  return sent;
}

function pushAlert(order, channel, subject, body, ts = now()) {
  DB.alerts.unshift({
    id: `AL-${DB.counters.alert++}`,
    ts,
    orderId: order.id,
    channel,
    recipient: channel === 'SMS' ? order.phone : order.email,
    subject,
    body,
    read: ts < now() - 75 * MIN
  });
  DB.stats.autoAlerts++;
  if (DB.alerts.length > 400) DB.alerts.length = 400;
}

function visibleAlerts() {
  if (S.role === 'customer') {
    const account = ROLES.customer.name;
    return DB.alerts.filter((alert) => {
      const order = getOrder(alert.orderId);
      return order && (order.customer === account || order.createdByRole === 'customer');
    });
  }
  if (S.role === 'driver') {
    const vehicle = getVehicle(S.driverVehicle) || getVehicle('V-04');
    if (!vehicle) return DB.alerts;
    const ids = new Set(DB.orders.filter((order) => order.vehicleId === vehicle.id).map((order) => order.id));
    return DB.alerts.filter((alert) => ids.has(alert.orderId));
  }
  return DB.alerts;
}

function unreadAlerts() {
  return visibleAlerts().filter((a) => !a.read).length;
}

/* -------------------------------------------------------------------------
   Allocation engine
   ------------------------------------------------------------------------- */

function warehouseCandidates(order) {
  const needed = Math.max(1, Number(order.qty) || 1);
  return DB.warehouses.map((w) => {
    const d = km(w.coords, order.coords);
    const available = w.capacity - w.used;
    const util = w.used / w.capacity;
    const stock = order.sku ? stockFor(w.id, order.sku) : Infinity;
    const stockOk = !order.sku || stock >= needed;
    const penalty = util >= 0.95 ? 30 : util > 0.85 ? 4 : util * 2;
    const stockPenalty = !stockOk ? 200 : stock < needed * 3 ? 2.5 : 0;
    return {
      warehouse: w,
      distance: d,
      available,
      util,
      stock,
      needed,
      stockOk,
      score: d + penalty + stockPenalty,
      eligible: available > 0 && util < 0.95 && stockOk
    };
  }).sort((a, b) => a.score - b.score);
}

function allocateOrder(order) {
  if (!order || order.warehouseId) return null;
  const candidates = warehouseCandidates(order);
  const best = candidates.find((c) => c.eligible);
  if (!best) return null;
  const wh = best.warehouse;
  const qty = Math.max(1, Number(order.qty) || 1);
  order.warehouseId = wh.id;
  order.allocationDistance = Number(best.distance.toFixed(2));
  order.stockAllocated = qty;
  wh.used += 1;
  if (order.sku) adjustStock(wh.id, order.sku, -qty);
  const stockLeft = order.sku ? stockFor(wh.id, order.sku) : null;
  setOrderStatus(
    order,
    'Allocated',
    `Auto-allocated to ${wh.name} · ${best.distance.toFixed(1)} km${order.sku ? ` · ${qty} unit${qty === 1 ? '' : 's'} picked from stock` : ''}`,
    { silentAudit: true }
  );
  logAudit(
    'Auto-allocation',
    order.id,
    `${wh.code} selected · ${best.distance.toFixed(1)} km · ${Math.round(best.util * 100)}% capacity · ${order.sku ? `${stockLeft} ${order.sku} left` : 'general stock'} · score ${best.score.toFixed(1)}`,
    'Warehouse',
    'Allocation engine'
  );
  return { order, warehouse: wh, distance: best.distance, candidates };
}

function allocatePending() {
  const pending = DB.orders.filter((o) => o.status === 'Pending');
  const allocated = [];
  pending.forEach((order) => {
    const result = allocateOrder(order);
    if (result) allocated.push(result);
  });
  save();
  return allocated;
}

/* -------------------------------------------------------------------------
   Order lifecycle
   ------------------------------------------------------------------------- */

function setOrderStatus(order, status, note, opts = {}) {
  const meta = STATUS[status];
  if (!meta) return;
  order.status = status;
  if (meta.stage >= 0) order.progress = meta.stage;
  const ts = opts.ts || now();
  order.timeline.push({ ts, status, note: note || '', actor: opts.actor || 'Operations console' });
  if (status === 'Delivered' && !order.deliveredAt) {
    order.deliveredAt = ts;
    if (order.progress < 5) order.progress = 5;
    const wh = getWarehouse(order.warehouseId);
    if (wh && wh.used > 0) wh.used = Math.max(0, wh.used - 1);
    ensureReceipt(order);
  }
  if (!opts.silent) sendAlerts(order, status, { ts });
  if (!opts.silentAudit) logAudit('Status updated', order.id, `${status}${note ? ` · ${note}` : ''}`, 'Order', opts.actor || 'Operations console', ts);
}

function advanceOrder(orderId) {
  const order = getOrder(orderId);
  if (!order) return;
  if (order.status === 'Pending') {
    const result = allocateOrder(order);
    if (!result) { toast('No warehouse has free capacity for this order.', 'error'); return; }
    save();
    renderAll();
    toast(`${order.id} allocated to ${result.warehouse.code} · ${result.distance.toFixed(1)} km away`);
    return;
  }
  if (order.status === 'Exception') {
    toast('Resolve the open exception before moving this shipment.', 'warn');
    return;
  }
  if (order.status === 'Out for delivery') {
    openSignature(orderId);
    return;
  }
  if (order.status === 'Delivered') {
    toast('This shipment is already delivered.', 'warn');
    return;
  }
  const next = FLOW[STATUS[order.status].stage + 1];
  if (!next) return;
  if (next === 'Out for delivery' && !order.vehicleId) {
    const vehicle = assignToAvailableVehicle(order);
    if (vehicle) {
      logAudit('Smart dispatch', order.id, `${vehicle.id} assigned · driver ${vehicle.driver}`, 'Fleet', 'Dispatch engine');
    }
  }
  const notes = {
    'Picked up': 'Package scanned at warehouse outbound bay',
    'In transit': 'Line-haul departed · live GPS active',
    'Out for delivery': order.vehicleId ? `Loaded to ${getVehicle(order.vehicleId)?.plate || 'vehicle'} · final mile` : 'Awaiting vehicle assignment'
  };
  setOrderStatus(order, next, notes[next] || '');
  save();
  renderAll();
  toast(`${order.id} is now ${next.toLowerCase()} · customer notified by SMS + email`);
}

function createOrder(data) {
  const id = `SL-${DB.counters.order++}`;
  const coords = { ...DISTRICTS[data.district] };
  const createdAt = now();
  const product = getProduct(data.sku) || PRODUCTS[0];
  const qty = Math.max(1, Number.parseInt(data.qty, 10) || 1);
  const channel = data.channel || 'Supplier portal';
  const order = {
    id,
    customer: data.customer,
    createdByRole: channel === 'Customer portal' ? 'customer' : 'admin',
    phone: data.phone || '+852 9000 0000',
    email: data.email || 'customer@example.com',
    supplier: data.supplier || 'Nexus Retail',
    sku: product.sku,
    qty,
    district: data.district,
    region: DISTRICTS[data.district].region,
    coords,
    warehouseId: null,
    vehicleId: null,
    items: `${qty}× ${product.name}`,
    weight: Number(data.weight) || 1,
    priority: data.priority || 'Normal',
    status: 'Pending',
    progress: 0,
    createdAt,
    etaTs: createdAt + 6 * HOUR,
    deliveredAt: null,
    value: Number(data.value) || product.price * qty,
    payment: { status: 'Paid', method: 'Visa •• 4821', amount: Number(data.value) || product.price * qty, paidAt: createdAt },
    notify: { sms: true, email: true },
    timeline: [{ ts: createdAt, status: 'Pending', note: `${channel} · order captured`, actor: 'Intake service' }],
    podDocId: null,
    exceptionId: null
  };
  DB.orders.unshift(order);
  logAudit('Order created', order.id, `${channel} · ${order.supplier} · ${order.items}`, 'Order', `${channel} intake`, createdAt);
  const result = allocateOrder(order);
  save();
  return { order, result };
}

/* -------------------------------------------------------------------------
   Exceptions
   ------------------------------------------------------------------------- */

function exceptionForOrder(orderId) {
  return DB.exceptions.find((e) => e.orderId === orderId && e.stage < 3) || null;
}

function createException(orderId, type, notes) {
  const order = getOrder(orderId);
  if (!order) return { error: 'Shipment not found.' };
  if (exceptionForOrder(orderId)) return { error: 'This shipment already has an open exception.' };
  if (order.status === 'Delivered') return { error: 'Delivered shipments cannot be flagged as an exception.' };
  const id = `EX-${DB.counters.exception++}`;
  const ts = now();
  const ex = {
    id,
    orderId,
    type,
    notes,
    stage: 0,
    reportedAt: ts,
    closedAt: null,
    resolution: null,
    previousStatus: order.status,
    previousProgress: order.progress,
    history: [{ ts, label: 'Reported', note: notes }]
  };
  order.status = 'Exception';
  order.exceptionId = id;
  order.timeline.push({ ts, status: 'Exception', note: `${type} · ${notes}`, actor: 'Operations console' });
  DB.exceptions.unshift(ex);
  sendAlerts(order, 'Exception', { type });
  logAudit('Exception reported', id, `${type} · ${order.id} · ${notes}`, 'Exception');
  save();
  return { exception: ex, order };
}

function advanceException(exId) {
  const ex = getException(exId);
  if (!ex) return;
  if (ex.stage === 0) {
    ex.stage = 1;
    ex.history.push({ ts: now(), label: 'Triage', note: 'Operations team contacted the customer and reviewed the case.' });
    const order = getOrder(ex.orderId);
    if (order) {
      pushAlert(order, 'SMS', `NexusLogix · ${order.id}`, `${order.id}: We are reviewing your ${ex.type.toLowerCase()} case. A resolution will be confirmed shortly.`, now());
      logAudit('Exception triage', ex.id, `Customer contacted · ${ex.type}`, 'Exception', 'Customer care');
    }
    save();
    renderAll();
    toast(`${ex.id} moved to triage · customer notified`);
  } else if (ex.stage === 1) {
    resolutionModal(ex.id);
  } else if (ex.stage === 2) {
    closeException(ex);
  }
}

function setExceptionResolution(exId, resolutionCode) {
  const ex = getException(exId);
  if (!ex) return;
  const options = {
    redeliver: { code: 'redeliver', label: 'Redeliver next business day', hours: 18, note: 'Reattempt scheduled for tomorrow 10:00–12:00.' },
    replacement: { code: 'replacement', label: 'Dispatch replacement', hours: 5, note: 'Replacement released from the nearest hub.' },
    return: { code: 'return', label: 'Return to warehouse', hours: 36, note: 'Parcel recalled to origin hub for inspection/refund.' }
  };
  const resolution = options[resolutionCode];
  if (!resolution) return;
  ex.resolution = resolution;
  ex.stage = 2;
  ex.history.push({ ts: now(), label: 'Resolution', note: resolution.note });
  const order = getOrder(ex.orderId);
  if (order) {
    pushAlert(order, 'Email', `Resolution confirmed — ${order.id}`, `Hi ${order.customer.split(' ')[0]}, we have confirmed the resolution for ${order.id}: ${resolution.label.toLowerCase()}. ${resolution.note}`, now());
    pushAlert(order, 'SMS', `NexusLogix · ${order.id}`, `${order.id}: Resolution confirmed — ${resolution.label.toLowerCase()}.`, now());
    logAudit('Exception resolution set', ex.id, `${resolution.label} · ${order.id}`, 'Exception', 'Customer care');
  }
  save();
  closeModal();
  renderAll();
  toast(`Resolution set for ${ex.id}`);
}

function closeException(ex) {
  if (!ex || ex.stage !== 2) return;
  const order = getOrder(ex.orderId);
  const ts = now();
  ex.stage = 3;
  ex.closedAt = ts;
  if (ex.history) ex.history.push({ ts, label: 'Closed', note: ex.resolution ? ex.resolution.note : 'Case closed.' });
  if (order) {
    const returnToHub = ex.resolution && ex.resolution.code === 'return';
    order.exceptionId = null;
    if (returnToHub) {
      order.vehicleId = null;
      removeFromRoutes(order.id);
      if (order.sku) adjustStock(order.warehouseId, order.sku, order.qty || 1);
      setOrderStatus(order, 'Allocated', 'Returned to origin hub · stock restored · refund workflow started', { silent: true, silentAudit: true });
      logAudit('Stock restored', order.id, `${order.qty || 1} × ${order.sku} returned to ${getWarehouse(order.warehouseId)?.code || 'hub'}`, 'Warehouse', 'Returns service', ts);
    } else {
      order.etaTs = ts + ((ex.resolution && ex.resolution.hours) || 18) * HOUR;
      assignToAvailableVehicle(order);
      setOrderStatus(order, 'Out for delivery', ex.resolution ? ex.resolution.note : 'Redelivery scheduled', { silent: true, silentAudit: true });
    }
    sendAlerts(order, order.status, {});
    logAudit('Exception closed', ex.id, `${ex.type} · ${order.id} · ${ex.resolution ? ex.resolution.label : 'resolved'}`, 'Exception', 'Customer care', ts);
  }
  save();
  renderAll();
  toast(`${ex.id} closed · ${order ? order.id : 'shipment'} back on route`);
}

/* -------------------------------------------------------------------------
   Fleet / routing
   ------------------------------------------------------------------------- */

function routeOrders(vehicle) {
  return (vehicle.route || [])
    .map((id) => getOrder(id))
    .filter((o) => o && ACTIVE_STATUSES.includes(o.status));
}

function vehicleLoad(vehicle) {
  const orders = routeOrders(vehicle);
  return { stops: orders.length, weight: orders.reduce((sum, o) => sum + (Number(o.weight) || 0), 0) };
}

function vehicleAvailability(vehicle, order) {
  const load = vehicleLoad(vehicle);
  return {
    ok: load.stops < vehicle.capacity && load.weight + (order ? order.weight : 0) <= vehicle.maxWeight,
    stops: load.stops,
    weight: load.weight,
    freeStops: Math.max(0, vehicle.capacity - load.stops),
    freeWeight: Math.max(0, vehicle.maxWeight - load.weight)
  };
}

function pathLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += km(points[i - 1], points[i]);
  return total;
}

function nearestNeighbourRoute(depot, orders) {
  const remaining = [...orders];
  const result = [];
  let current = depot;
  while (remaining.length) {
    let bestIndex = 0;
    let bestDistance = Infinity;
    remaining.forEach((order, index) => {
      const d = km(current, order.coords);
      if (d < bestDistance) { bestDistance = d; bestIndex = index; }
    });
    const chosen = remaining.splice(bestIndex, 1)[0];
    result.push(chosen);
    current = chosen.coords;
  }
  return result;
}

function twoOptRoute(depot, orders) {
  let best = [...orders];
  let improved = true;
  let guard = 0;
  const lengthFor = (arr) => pathLength([depot, ...arr.map((o) => o.coords)]);
  while (improved && guard < 24) {
    improved = false;
    guard++;
    for (let i = 0; i < best.length - 1; i++) {
      for (let j = i + 1; j < best.length; j++) {
        const candidate = [...best.slice(0, i), ...best.slice(i, j + 1).reverse(), ...best.slice(j + 1)];
        if (lengthFor(candidate) < lengthFor(best) - 0.001) {
          best = candidate;
          improved = true;
        }
      }
    }
  }
  return best;
}

function buildRoutePlan(vehicle) {
  const wh = getWarehouse(vehicle.homeId);
  const depot = wh ? wh.coords : { x: 500, y: 350 };
  const stops = routeOrders(vehicle);
  let prev = depot;
  let distance = 0;
  let cursor = now() + 20 * MIN;
  const rows = stops.map((order, index) => {
    const leg = km(prev, order.coords);
    distance += leg;
    cursor += (leg / 32) * 60 * MIN + 6 * MIN;
    prev = order.coords;
    return { order, leg, eta: cursor, stop: index + 1 };
  });
  const labourHours = distance / 32 + stops.length * 0.1;
  const fuel = distance * vehicle.fuelCost;
  const labour = labourHours * vehicle.labourRate;
  const tolls = vehicle.tolls || 0;
  const total = fuel + labour + tolls;
  return {
    wh,
    depot,
    stops,
    rows,
    distance,
    fuel,
    labour,
    tolls,
    total,
    perParcel: stops.length ? total / stops.length : 0,
    start: now() + 20 * MIN
  };
}

function removeFromRoutes(orderId) {
  DB.vehicles.forEach((vehicle) => {
    vehicle.route = (vehicle.route || []).filter((id) => id !== orderId);
  });
}

function assignToAvailableVehicle(order) {
  const candidates = DB.vehicles
    .filter((v) => v.status !== 'Maintenance' && vehicleAvailability(v, order).ok)
    .map((v) => ({ vehicle: v, score: (v.homeId === order.warehouseId ? 0 : 8) + (vehicleLoad(v).stops / v.capacity) * 3 }))
    .sort((a, b) => a.score - b.score);
  if (!candidates.length) return null;
  const vehicle = candidates[0].vehicle;
  vehicle.route = [...(vehicle.route || []).filter((id) => id !== order.id), order.id];
  order.vehicleId = vehicle.id;
  if (vehicle.status === 'Available') vehicle.status = 'Loading';
  return vehicle;
}

function smartDispatch() {
  const pending = DB.orders.filter((o) => o.status === 'Pending');
  pending.forEach((o) => allocateOrder(o));

  const unassigned = DB.orders.filter((o) => ACTIVE_STATUSES.includes(o.status) && !o.vehicleId);
  const touched = new Set();
  let assigned = 0;
  unassigned.forEach((order) => {
    const candidates = DB.vehicles
      .filter((v) => v.status !== 'Maintenance' && vehicleAvailability(v, order).ok)
      .map((v) => {
        const home = getWarehouse(v.homeId);
        const locationPenalty = v.homeId === order.warehouseId ? 0 : 10 + km(home.coords, getWarehouse(order.warehouseId).coords) * 0.15;
        const loadRatio = vehicleLoad(v).stops / v.capacity;
        return { vehicle: v, score: locationPenalty + loadRatio * 3 };
      })
      .sort((a, b) => a.score - b.score);
    if (!candidates.length) return;
    const vehicle = candidates[0].vehicle;
    vehicle.route.push(order.id);
    order.vehicleId = vehicle.id;
    touched.add(vehicle.id);
    assigned++;
  });

  let distance = 0;
  touched.forEach((vehicleId) => {
    const vehicle = getVehicle(vehicleId);
    const wh = getWarehouse(vehicle.homeId);
    const active = routeOrders(vehicle);
    const optimised = nearestNeighbourRoute(wh.coords, active);
    vehicle.route = optimised.map((o) => o.id);
    vehicle.routeOptimised = false;
    vehicle.status = 'On route';
    distance += pathLength([wh.coords, ...optimised.map((o) => o.coords)]);
  });

  if (assigned || pending.length) {
    logAudit('Smart dispatch', 'FLEET', `${assigned} shipments assigned · ${pending.length} pending orders allocated · ${distance.toFixed(1)} km planned`, 'Fleet', 'Dispatch engine');
  }
  save();
  renderAll();
  if (!assigned && !pending.length) {
    toast('Every active shipment already has a vehicle.', 'warn');
  } else {
    toast(`Smart dispatch complete · ${assigned} shipment${assigned === 1 ? '' : 's'} assigned${pending.length ? ` · ${pending.length} auto-allocated` : ''}`);
  }
}

function optimiseRoutes() {
  let stops = 0;
  let kmSaved = 0;
  let costSaved = 0;
  let changed = 0;
  DB.vehicles.forEach((vehicle) => {
    const wh = getWarehouse(vehicle.homeId);
    const active = routeOrders(vehicle);
    if (!wh || active.length < 2) { vehicle.routeOptimised = active.length > 0 ? true : vehicle.routeOptimised; return; }
    const before = pathLength([wh.coords, ...active.map((o) => o.coords)]);
    const optimised = twoOptRoute(wh.coords, active);
    const after = pathLength([wh.coords, ...optimised.map((o) => o.coords)]);
    if (after < before - 0.01) {
      vehicle.route = optimised.map((o) => o.id);
      stops += active.length;
      kmSaved += before - after;
      costSaved += (before - after) * (vehicle.fuelCost + vehicle.labourRate / 32);
      changed++;
    }
    vehicle.routeOptimised = true;
  });
  if (changed) {
    DB.stats.costSaved += Math.round(costSaved);
    logAudit('Routes optimised', 'FLEET', `${changed} routes · ${kmSaved.toFixed(1)} km saved · ${money(costSaved)} cost avoided`, 'Fleet', 'Route optimiser');
    save();
    renderAll();
    toast(`Optimised ${changed} route${changed === 1 ? '' : 's'} · ${kmSaved.toFixed(1)} km and ${money(costSaved)} saved`);
  } else {
    renderAll();
    toast('All active routes are already at their shortest path.', 'warn');
  }
}

function startRoute(vehicleId) {
  const vehicle = getVehicle(vehicleId);
  if (!vehicle) return;
  const plan = buildRoutePlan(vehicle);
  if (!plan.stops.length) { toast('Add stops before starting this route.', 'warn'); return; }
  vehicle.status = 'On route';
  logAudit('Route started', vehicle.id, `${plan.stops.length} stops · ${plan.distance.toFixed(1)} km · driver ${vehicle.driver}`, 'Fleet', 'Dispatch console');
  save();
  renderAll();
  toast(`${vehicle.id} route started · ${plan.stops.length} stops · ETA ${fmtTime(plan.rows[plan.rows.length - 1].eta)}`);
}

/* -------------------------------------------------------------------------
   Documents
   ------------------------------------------------------------------------- */

function ensureReceipt(order) {
  if (!order) return;
  if (DB.documents.some((doc) => doc.orderId === order.id && doc.type === 'Receipt')) return;
  const dataUrl = makeReceipt(order);
  addDocument({
    orderId: order.id,
    type: 'Receipt',
    name: `Shipping receipt — ${order.id}.png`,
    dataUrl,
    mime: 'image/png',
    size: Math.round(dataUrl.length * 0.75),
    actor: 'Billing service'
  });
}

function addDocument({ orderId, type, name, dataUrl, mime, size, actor = 'Operations console' }) {
  const order = getOrder(orderId);
  if (!order) return null;
  const doc = {
    id: `DOC-${String(DB.counters.doc++).padStart(4, '0')}`,
    orderId,
    type,
    name,
    dataUrl,
    mime: mime || 'image/png',
    size: size || 0,
    ts: now(),
    actor
  };
  DB.documents.unshift(doc);
  if (type === 'POD' && !order.podDocId) order.podDocId = doc.id;
  logAudit('Document uploaded', orderId, `${type} · ${name}`, 'Document', actor);
  return doc;
}

function deleteDocument(docId) {
  const doc = getDoc(docId);
  if (!doc) return;
  DB.documents = DB.documents.filter((d) => d.id !== docId);
  const order = getOrder(doc.orderId);
  if (order && order.podDocId === docId) order.podDocId = null;
  logAudit('Document deleted', doc.orderId, `${doc.type} · ${doc.name}`, 'Document');
  save();
  renderAll();
  toast('Document removed from the shipment file');
}

/* -------------------------------------------------------------------------
   Metrics
   ------------------------------------------------------------------------- */

function metrics() {
  const active = DB.orders.filter((o) => ACTIVE_STATUSES.includes(o.status));
  const inTransit = DB.orders.filter((o) => o.status === 'In transit');
  const outForDelivery = DB.orders.filter((o) => o.status === 'Out for delivery');
  const pending = DB.orders.filter((o) => o.status === 'Pending');
  const exceptions = openExceptions();
  const activeVehicles = DB.vehicles.filter((v) => v.status === 'On route' || v.status === 'Loading');
  const totalCapacity = activeVehicles.reduce((sum, v) => sum + v.capacity, 0);
  const totalStops = activeVehicles.reduce((sum, v) => sum + vehicleLoad(v).stops, 0);
  const utilisation = totalCapacity ? Math.round((totalStops / totalCapacity) * 100) : 0;
  return {
    active,
    inTransit,
    outForDelivery,
    pending,
    exceptions,
    activeVehicles,
    utilisation,
    totalStops,
    autoAlerts: DB.stats.autoAlerts,
    inquiriesAvoided: DB.stats.inquiriesAvoided,
    costSaved: DB.stats.costSaved,
    onTimeRate: DB.stats.onTimeRate,
    delivered: DB.orders.filter((o) => o.status === 'Delivered').length
  };
}

/* =========================================================================
   UI LAYER
   ========================================================================= */

const PAGES = {
  dashboard: ['Operations overview', 'Live network health across orders, warehouses, fleet and exceptions.'],
  orders: ['Order management', 'Every shipment, allocation decision and automated customer update.'],
  warehouses: ['Inventory & warehouse', 'Stock and capacity-aware allocation across the hub network.'],
  fleet: ['Transport & fleet', 'Dynamic dispatch, GPS routes and transport cost control.'],
  driver: ['Driver app', 'Route manifest, package scanning and proof of delivery at the door.'],
  exceptions: ['Exception handling', 'Automated workflows for failed deliveries and damaged items.'],
  audit: ['Audit trail', 'A permanent, filterable record of every system change.'],
  documents: ['Document management', 'Digital proof-of-delivery signatures, receipts and uploads.'],
  supplier: ['Supplier portal', 'Submit shipments, follow allocation and monitor every customer notification.'],
  portal: ['Customer portal', 'Self-service tracking with automated SMS and email alerts.'],
  system: ['System architecture', 'Layers, integrations, non-functional targets and validation coverage.']
};

const ROLES = {
  admin: {
    label: 'Operations Admin',
    short: 'Admin',
    name: 'Alex Wong',
    initials: 'AW',
    home: 'dashboard',
    color: '#2dd4bf',
    pages: ['dashboard', 'orders', 'supplier', 'warehouses', 'fleet', 'driver', 'exceptions', 'audit', 'documents', 'portal', 'system']
  },
  dispatcher: {
    label: 'Dispatcher',
    short: 'Dispatch',
    name: 'Karen Lee',
    initials: 'KL',
    home: 'fleet',
    color: '#38bdf8',
    pages: ['dashboard', 'orders', 'fleet', 'exceptions', 'audit']
  },
  warehouse: {
    label: 'Warehouse Manager',
    short: 'Warehouse',
    name: 'Ming Kwok',
    initials: 'MK',
    home: 'warehouses',
    color: '#a78bfa',
    pages: ['orders', 'warehouses', 'exceptions', 'documents', 'audit']
  },
  driver: {
    label: 'Driver',
    short: 'Driver',
    name: 'Yip Long',
    initials: 'YL',
    home: 'driver',
    color: '#fbbf24',
    pages: ['driver', 'exceptions']
  },
  customer: {
    label: 'Customer',
    short: 'Customer',
    name: 'Chan Ka-yan',
    initials: 'CK',
    home: 'portal',
    color: '#fb7185',
    pages: ['portal']
  }
};

const S = {
  view: 'dashboard',
  role: 'admin',
  driverVehicle: 'V-04',
  ordersSearch: '',
  ordersStatus: 'all',
  auditSearch: '',
  auditCategory: 'all',
  docFilter: 'all',
  fleetVehicle: 'V-04',
  portalOrder: 'SL-24083',
  supplier: 'Urban Home',
  drawer: null,
  alertsOpen: false,
  sidebarOpen: false,
  scanMode: 'handover',
  scanBusy: false,
  signatureInk: false,
  cameraStream: null
};

/* -------------------------------------------------------------------------
   Map rendering
   ------------------------------------------------------------------------- */

function mapSVG(options = {}) {
  const {
    id = 'map',
    routes = [],
    orders = [],
    focusOrder = null,
    focusPath = null,
    showWarehouses = true,
    showOrders = true,
    selectedVehicle = null
  } = options;

  const routeMarkup = [];
  const vehicleMarkup = [];

  routes.forEach((vehicle) => {
    const wh = getWarehouse(vehicle.homeId);
    const stops = routeOrders(vehicle);
    if (!wh || !stops.length) return;
    const points = [wh.coords, ...stops.map((o) => o.coords)];
    const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const pathId = `${id}-route-${vehicle.id}`;
    const isSelected = selectedVehicle === vehicle.id;
    routeMarkup.push(`
      <path id="${pathId}" d="${d}" fill="none" stroke="${vehicle.color}" stroke-opacity="${isSelected ? 0.9 : 0.3}"
        stroke-width="${isSelected ? 2.8 : 1.6}" stroke-linecap="round" stroke-linejoin="round"
        ${isSelected ? 'class="route-path"' : ''}/>
      <circle cx="${wh.coords.x}" cy="${wh.coords.y}" r="${isSelected ? 5 : 3}" fill="${vehicle.color}" opacity="${isSelected ? 0.95 : 0.5}"/>
    `);
    const last = stops[stops.length - 1];
    vehicleMarkup.push(`
      <g class="map-vehicle" opacity="${isSelected ? 1 : 0.72}">
        <circle r="${isSelected ? 7 : 5}" fill="${vehicle.color}" stroke="#04101c" stroke-width="1.6"/>
        <circle r="${isSelected ? 13 : 9}" fill="${vehicle.color}" opacity="0.1"/>
        <animateMotion dur="${isSelected ? 16 : 22}s" repeatCount="indefinite" rotate="auto">
          <mpath href="#${pathId}"/>
        </animateMotion>
      </g>
    `);
    if (isSelected && last) {
      vehicleMarkup.push(`<circle cx="${last.coords.x}" cy="${last.coords.y}" r="12" fill="none" stroke="${vehicle.color}" stroke-width="1" opacity="0.4"/>`);
    }
  });

  const warehouseMarkup = showWarehouses ? DB.warehouses.map((wh) => {
    const util = wh.used / wh.capacity;
    const warning = util >= 0.9;
    return `
      <g class="map-wh" transform="translate(${wh.coords.x} ${wh.coords.y})">
        <title>${esc(wh.name)} · ${Math.round(util * 100)}% utilised</title>
        <circle r="18" fill="${warning ? 'rgba(251,191,36,.06)' : 'rgba(45,212,191,.05)'}" stroke="${warning ? 'rgba(251,191,36,.24)' : 'rgba(45,212,191,.2)'}" stroke-width="1"/>
        <rect x="-8" y="-8" width="16" height="16" rx="4.5" fill="#071827" stroke="${warning ? '#fbbf24' : '#2dd4bf'}" stroke-width="1.4"/>
        <path d="M-3.5 2.5V-2L0-5l3.5 3v4.5M-3.5 2.5h7" fill="none" stroke="${warning ? '#fbbf24' : '#2dd4bf'}" stroke-width="1.1"/>
        <text y="29" text-anchor="middle" class="map-label">${wh.code} · ${esc(wh.district)}</text>
      </g>`;
  }).join('') : '';

  const orderMarkup = showOrders ? orders.map((order) => {
    if (!order || !order.coords) return '';
    const meta = STATUS[order.status] || STATUS.Pending;
    const isFocus = focusOrder === order.id;
    const isPending = order.status === 'Pending';
    const r = isFocus ? 7 : 3.4;
    return `
      <g class="map-pin" transform="translate(${order.coords.x} ${order.coords.y})" data-act="open-order" data-id="${esc(order.id)}" tabindex="0" role="button" aria-label="Open ${esc(order.id)}">
        <title>${esc(order.id)} · ${esc(order.district)} · ${esc(order.status)}</title>
        ${(isPending || isFocus) ? `<circle class="map-pulse" r="${isFocus ? 10 : 7}" fill="${isPending ? '#fbbf24' : meta.color}" opacity="0.4"/>` : ''}
        <circle r="${r + 1.6}" fill="#04101c" opacity="0.85"/>
        <circle class="core" r="${r}" fill="${meta.color}"/>
      </g>`;
  }).join('') : '';

  return `
  <svg class="map" viewBox="0 0 1000 620" role="img" aria-label="Stylised Hong Kong logistics network map" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="${id}-water" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#061523"/>
        <stop offset="0.55" stop-color="#081a2b"/>
        <stop offset="1" stop-color="#061320"/>
      </linearGradient>
      <linearGradient id="${id}-land" x1="0" y1="0" x2="0.9" y2="1">
        <stop offset="0" stop-color="#10273b"/>
        <stop offset="1" stop-color="#0b1d2f"/>
      </linearGradient>
      <linearGradient id="${id}-island" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#112a3d"/>
        <stop offset="1" stop-color="#0b1d2f"/>
      </linearGradient>
      <pattern id="${id}-grid" width="50" height="50" patternUnits="userSpaceOnUse">
        <path d="M50 0H0V50" fill="none" stroke="rgba(56,189,248,.055)" stroke-width="1"/>
      </pattern>
      <radialGradient id="${id}-glow" cx="50%" cy="32%" r="70%">
        <stop offset="0" stop-color="rgba(45,212,191,.07)"/>
        <stop offset="1" stop-color="rgba(45,212,191,0)"/>
      </radialGradient>
      <filter id="${id}-soft"><feGaussianBlur stdDeviation="3"/></filter>
    </defs>

    <rect width="1000" height="620" fill="url(#${id}-water)"/>
    <rect width="1000" height="620" fill="url(#${id}-grid)" opacity="0.55"/>
    <rect width="1000" height="620" fill="url(#${id}-glow)"/>

    <!-- stylised land masses -->
    <path d="M300 118 C380 86 520 78 640 90 C730 99 800 116 824 160 C842 194 826 220 796 234 L760 250 C752 288 728 318 706 340 L672 382 C658 402 636 408 620 394 L596 366 C580 346 552 340 524 330 C496 320 468 330 444 314 L404 288 C370 276 344 252 330 220 L308 178 C292 152 286 134 300 118 Z"
      fill="url(#${id}-land)" stroke="rgba(56,189,248,.18)" stroke-width="1.2"/>
    <path d="M560 338 C585 344 607 362 618 386 C624 400 618 414 604 417 C589 420 576 407 568 391 C560 375 546 359 544 349 Z"
      fill="#0c2033" stroke="rgba(56,189,248,.14)" stroke-width="1"/>
    <path d="M470 455 C520 435 610 435 665 450 C700 462 690 495 650 505 C600 520 520 515 485 495 C460 480 455 465 470 455 Z"
      fill="url(#${id}-island)" stroke="rgba(56,189,248,.2)" stroke-width="1.2"/>
    <path d="M200 390 C250 365 320 380 335 415 C348 450 320 490 270 495 C220 500 185 470 185 435 C185 415 190 400 200 390 Z"
      fill="url(#${id}-land)" stroke="rgba(56,189,248,.16)" stroke-width="1.1"/>
    <path d="M354 458 C368 450 384 456 386 470 C388 483 374 491 362 485 C350 479 345 465 354 458 Z"
      fill="#0c2033" stroke="rgba(56,189,248,.12)"/>
    <path d="M742 492 C755 486 768 491 769 503 C770 514 757 519 747 514 C738 509 734 497 742 492 Z"
      fill="#0c2033" stroke="rgba(56,189,248,.12)"/>
    <path d="M816 414 C828 408 840 414 840 426 C840 437 827 442 818 436 C810 430 808 419 816 414 Z"
      fill="#0c2033" stroke="rgba(56,189,248,.1)"/>

    <!-- road / corridor hints -->
    <g fill="none" stroke="rgba(148,163,184,.16)" stroke-width="1.3" stroke-linecap="round">
      <path d="M322 232 L430 330 L520 345 L570 360 L640 360 L700 265 L740 190"/>
      <path d="M430 330 L438 298 L460 280"/>
      <path d="M640 360 L618 382 L680 365 L705 272"/>
      <path d="M570 360 L562 402 L560 470"/>
      <path d="M560 470 L622 472 L650 458"/>
      <path d="M560 470 L512 506"/>
      <path d="M265 430 L330 250"/>
    </g>
    <g fill="none" stroke="rgba(56,189,248,.22)" stroke-width="1.4" stroke-dasharray="3 6">
      <path d="M560 470 L562 402"/>
      <path d="M645 452 L618 386"/>
    </g>

    <text x="380" y="160" class="map-text">NEW TERRITORIES</text>
    <text x="585" y="352" class="map-text">KOWLOON</text>
    <text x="535" y="482" class="map-text">HONG KONG ISLAND</text>
    <text x="218" y="428" class="map-text">LANTAU</text>
    <text x="870" y="80" class="map-text" opacity="0.7">SOUTH CHINA SEA</text>

    <g transform="translate(882 58)" opacity="0.55">
      <circle r="16" fill="none" stroke="rgba(148,163,184,.3)"/>
      <path d="M0 -11 L4 2 L0 0 L-4 2 Z" fill="#8ba7bb"/>
      <text y="-20" text-anchor="middle" font-size="7" fill="#60788f" font-family="system-ui">N</text>
    </g>

    <g opacity="0.55" transform="translate(36 586)">
      <path d="M0 0h52" stroke="#7c93a8" stroke-width="1"/>
      <path d="M0 -3v6M52 -3v6" stroke="#7c93a8" stroke-width="1"/>
      <text x="60" y="3" font-size="8" fill="#6e849a" font-family="system-ui">5 km</text>
    </g>

    ${focusPath && focusPath.length > 1 ? `<path d="${focusPath.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')}" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-dasharray="6 7" stroke-linecap="round" opacity=".8" class="route-path"/>` : ''}
    ${routeMarkup.join('')}
    ${warehouseMarkup}
    ${orderMarkup}
    ${vehicleMarkup.join('')}
  </svg>`;
}

/* -------------------------------------------------------------------------
   Small visual helpers
   ------------------------------------------------------------------------- */

function sparkline(values, color = '#2dd4bf', width = 120, height = 34) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values.map((value, i) => {
    const x = (i / (values.length - 1)) * width;
    const y = height - 3 - ((value - min) / span) * (height - 8);
    return [x, y];
  });
  const line = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = `${line} L${width} ${height} L0 ${height} Z`;
  const gid = `spark-${Math.random().toString(36).slice(2, 8)}`;
  return `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${color}" stop-opacity=".3"/><stop offset="1" stop-color="${color}" stop-opacity="0"/>
    </linearGradient></defs>
    <path d="${area}" fill="url(#${gid})"/>
    <path d="${line}" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${points[points.length - 1][0]}" cy="${points[points.length - 1][1]}" r="2" fill="${color}"/>
  </svg>`;
}

function kpiCard({ label, value, unit = '', foot, iconName, color, bg, border, spark, sparkColor }) {
  return `<article class="kpi card" style="--kpi:${color};--kpi-bg:${bg};--kpi-border:${border};--kpi-glow:${bg}">
    <div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon">${icon(iconName)}</span></div>
    <div class="kpi-value">${value}${unit ? `<span class="unit">${esc(unit)}</span>` : ''}</div>
    <div class="kpi-foot">${foot}</div>
    ${spark ? `<div class="kpi-spark">${sparkline(spark, sparkColor || color)}</div>` : ''}
  </article>`;
}

function channelBadge(channel) {
  return `<span class="channel ${channel.toLowerCase()}">${icon(channel === 'SMS' ? 'message' : 'mail')}${channel}</span>`;
}

function alertFeedRow(alert) {
  const order = getOrder(alert.orderId);
  return `<div class="feed-row" data-act="open-alert" data-id="${esc(alert.id)}" style="cursor:pointer">
    <span class="feed-icon ${alert.channel.toLowerCase()}">${icon(alert.channel === 'SMS' ? 'message' : 'mail')}</span>
    <div class="feed-main">
      <div class="feed-title">${esc(alert.subject)}</div>
      <div class="feed-sub">${order ? `${esc(order.id)} · ${esc(order.customer)}` : 'Batch notification'}</div>
    </div>
    <div class="feed-time">${relTime(alert.ts)}</div>
  </div>`;
}

/* -------------------------------------------------------------------------
   Dashboard
   ------------------------------------------------------------------------- */

function dashboardHTML() {
  const m = metrics();
  const warehouseRows = [...DB.warehouses].sort((a, b) => (b.used / b.capacity) - (a.used / a.capacity));
  const activeRoutes = DB.vehicles.filter((v) => routeOrders(v).length > 0);
  const activeOrderIds = DB.orders.filter((o) => o.status !== 'Delivered').map((o) => o.id);
  const activeOrders = DB.orders.filter((o) => o.status !== 'Delivered');
  const recentAlerts = DB.alerts.slice(0, 4);

  const volume = [182, 214, 196, 248, 231, 268, 241];
  const maxVolume = Math.max(...volume);
  const weekDays = [];
  for (let i = 6; i >= 0; i--) weekDays.push(weekdayFmt.format(new Date(now() - i * DAY)));

  return `
  <div class="view-head">
    <div>
      <h2>Control tower · ${new Intl.DateTimeFormat('en-HK', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</h2>
      <p>${m.active.length} active shipments · ${m.pending.length} awaiting allocation · ${m.exceptions.length} open exceptions</p>
    </div>
    <div class="head-actions">
      <button class="btn ghost" data-act="scan-open">${icon('scan')}Scan package</button>
      <button class="btn primary" data-act="new-order">${icon('plus')}New order</button>
    </div>
  </div>

  <div class="kpi-grid">
    ${kpiCard({
      label: 'Active shipments', value: num(m.active.length), iconName: 'truck', color: '#38bdf8',
      bg: 'rgba(56,189,248,.09)', border: 'rgba(56,189,248,.18)',
      foot: `<span class="trend up">${icon('chevron-right', 'sm')}${m.inTransit.length} in transit</span><span class="muted">·</span><span>${m.outForDelivery.length} out for delivery</span>`,
      spark: [18, 22, 20, 25, 23, 27, 24], sparkColor: '#38bdf8'
    })}
    ${kpiCard({
      label: 'On-time delivery', value: m.onTimeRate.toFixed(1), unit: '%', iconName: 'clock', color: '#2dd4bf',
      bg: 'rgba(45,212,191,.09)', border: 'rgba(45,212,191,.18)',
      foot: `<span class="trend up">+1.8 pts</span><span class="muted">vs last week · 7-day rolling</span>`,
      spark: [92, 94, 93, 96, 95, 97, 96], sparkColor: '#2dd4bf'
    })}
    ${kpiCard({
      label: 'Automated alerts', value: num(m.autoAlerts), iconName: 'mail', color: '#a78bfa',
      bg: 'rgba(167,139,250,.09)', border: 'rgba(167,139,250,.18)',
      foot: `<span class="trend up">≈ ${num(m.inquiriesAvoided)}</span><span class="muted">manual tracking calls avoided</span>`
    })}
    ${kpiCard({
      label: 'Cost saved · 7 days', value: money(m.costSaved), iconName: 'zap', color: '#fbbf24',
      bg: 'rgba(251,191,36,.08)', border: 'rgba(251,191,36,.17)',
      foot: `<span class="trend up">12.4%</span><span class="muted">lower cost per parcel</span>`
    })}
  </div>

  <div class="dash-grid">
    <section class="card map-card">
      <div class="card-head">
        <div>
          <div class="card-title">${icon('route')}Live network</div>
          <div class="card-sub">GPS positions simulated · ${activeRoutes.length} vehicles on route</div>
        </div>
        <div class="card-tools">
          <span class="chip teal">${icon('shield', 'sm')}Auto-dispatch on</span>
          <button class="btn sm" data-act="nav" data-view="fleet">Fleet view ${icon('chevron-right')}</button>
        </div>
      </div>
      <div class="card-body">
        <div class="map-wrap">
          ${mapSVG({ id: 'dash', routes: activeRoutes, orders: activeOrders })}
          <div class="map-legend">
            <span><i style="background:#2dd4bf"></i>Warehouse</span>
            <span><i style="background:#fbbf24"></i>Out for delivery</span>
            <span><i style="background:#22d3ee"></i>In transit</span>
            <span><i style="background:#94a3b8"></i>Pending</span>
            <span><i style="background:#38bdf8"></i>Active route</span>
          </div>
        </div>
        <div class="map-caption">
          <span><strong>${m.active.length}</strong> shipments moving · <strong>${activeOrderIds.length}</strong> total open</span>
          <span>Last telemetry update ${relTime(now() - 2 * MIN)} · next auto-refresh in 30s</span>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="card-head">
        <div>
          <div class="card-title">${icon('warehouse')}Warehouse capacity</div>
          <div class="card-sub">Keep hubs below 90% to protect service levels</div>
        </div>
        <button class="btn-link" data-act="nav" data-view="warehouses">Manage</button>
      </div>
      <div class="card-body">
        <div class="capacity-list">
          ${warehouseRows.map((wh) => {
            const util = wh.used / wh.capacity;
            const pct = Math.round(util * 100);
            const cls = util >= 0.9 ? 'danger' : util >= 0.75 ? 'warn' : 'blue';
            return `<div class="cap-row">
              <div class="cap-top">
                <span class="cap-code">${wh.code}</span>
                <span class="cap-name">${esc(wh.district)}</span>
                <span class="cap-pct">${pct}%</span>
              </div>
              <div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div>
              <div class="cap-meta"><span>${num(wh.used)} / ${num(wh.capacity)} parcels</span><span>${pct >= 90 ? 'Throttled' : `${num(wh.capacity - wh.used)} free`}</span></div>
            </div>`;
          }).join('')}
        </div>
        <div class="notice" style="margin-top:14px">${icon('shield')}<div><b>Allocation guardrail:</b> hubs above 85% receive a distance penalty and 95% is a hard stop. New orders are steered to hubs with headroom, keeping the last mile short without saturating the network.</div></div>
      </div>
      <div class="card-foot">
        <span>${icon('alert', 'sm')} Kwai Chung hub at ${Math.round((DB.warehouses[0].used / DB.warehouses[0].capacity) * 100)}%</span>
        <span class="chip amber">Proximity routing active</span>
      </div>
    </section>
  </div>

  <div class="dash-grid-3">
    <section class="card">
      <div class="card-head">
        <div class="card-title">${icon('box')}Deliveries this week</div>
        <div class="chart-summary"><strong>${num(volume.reduce((a, b) => a + b, 0))}</strong><span>parcels</span></div>
      </div>
      <div class="card-body">
        <div class="chart-bars">
          ${volume.map((value, i) => `<div class="bar-col" title="${weekDays[i]} · ${value} deliveries">
            <div class="bar-shell"><div class="bar" style="height:${Math.max(8, (value / maxVolume) * 100)}%"></div></div>
            <span class="bar-day">${weekDays[i]}</span>
          </div>`).join('')}
        </div>
        <div class="card-foot" style="padding:10px 0 0;border:0;margin-top:8px">
          <span>Peak day: Saturday · 268 parcels</span>
          <span class="trend up">+8.2% WoW</span>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="card-head">
        <div class="card-title">${icon('fuel')}Transport cost split</div>
        <span class="chip">This week</span>
      </div>
      <div class="card-body">
        <div class="donut-wrap">
          <div class="donut"><div class="donut-center"><strong>HK$42.8k</strong><span>Total spend</span></div></div>
          <div class="cost-legend">
            <div class="cost-item"><i style="background:#2dd4bf"></i>Fuel &amp; energy<b>42%</b></div>
            <div class="cost-item"><i style="background:#38bdf8"></i>Driver labour<b>31%</b></div>
            <div class="cost-item"><i style="background:#a78bfa"></i>Tolls<b>12%</b></div>
            <div class="cost-item"><i style="background:#fbbf24"></i>Other<b>15%</b></div>
          </div>
        </div>
        <div class="notice" style="margin-top:13px">${icon('zap')}<div><b style="color:#c8eae5">${money(m.costSaved)}</b> avoided this week through route compaction and hub proximity.</div></div>
      </div>
    </section>

    <section class="card">
      <div class="card-head">
        <div class="card-title">${icon('bell')}Automated customer alerts</div>
        <button class="btn-link" data-act="toggle-alerts">View all</button>
      </div>
      <div class="card-body" style="padding-top:4px">
        <div class="alert-feed">
          ${recentAlerts.map(alertFeedRow).join('')}
        </div>
      </div>
      <div class="card-foot">
        <span>${icon('message', 'sm')} SMS + email sent automatically</span>
        <span>${num(unreadAlerts())} unread</span>
      </div>
    </section>
  </div>`;
}

/* -------------------------------------------------------------------------
   Orders
   ------------------------------------------------------------------------- */

function filteredOrders() {
  const query = S.ordersSearch.trim().toLowerCase();
  return sortedOrders().filter((order) => {
    if (S.ordersStatus !== 'all' && order.status !== S.ordersStatus) return false;
    if (!query) return true;
    return [order.id, order.customer, order.district, order.phone, order.email, order.warehouseId]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query));
  });
}

function ordersRowsHTML() {
  const orders = filteredOrders();
  if (!orders.length) {
    return `<tr><td colspan="7"><div class="empty">${icon('search')}<strong>No shipments match those filters</strong><span>Try a different status or search term.</span></div></td></tr>`;
  }
  return orders.map((order) => {
    const wh = getWarehouse(order.warehouseId);
    const docs = docsFor(order.id);
    const alertCount = alertsFor(order.id).length;
    const late = order.etaTs && order.etaTs < now() && !['Delivered', 'Exception'].includes(order.status);
    let eta;
    if (order.status === 'Delivered') eta = `<span class="eta-cell">Delivered · ${fmtTime(order.deliveredAt || order.etaTs)}</span>`;
    else if (order.status === 'Exception') eta = `<span class="eta-cell late">On hold</span>`;
    else eta = `<span class="eta-cell ${late ? 'late' : ''}">${fmtEta(order.etaTs)}${late ? ' · late' : ''}</span>`;
    return `<tr data-act="open-order" data-id="${esc(order.id)}">
      <td>
        <div class="cell-main">
          <span class="order-icon">${icon('box')}</span>
          <div>
            <div class="cell-id">${esc(order.id)}</div>
            <div class="cell-sub">${order.priority === 'Normal' ? 'Standard' : order.priority} · ${order.weight} kg</div>
          </div>
        </div>
      </td>
      <td>
        <div class="customer-name">${esc(order.customer)}</div>
        <div class="cell-sub">${esc(order.district)}</div>
      </td>
      <td>
        <div class="route-cell">
          <span class="route-code">${wh ? wh.code : '—'}</span>
          <span class="route-arrow">${icon('chevron-right', 'sm')}</span>
          <span>${esc(order.district)}</span>
        </div>
      </td>
      <td>${statusPill(order.status)}</td>
      <td>${eta}</td>
      <td>
        <div class="docs-cell">
          ${docs.length ? `${icon('file')}<span>${docs.length}</span>` : '<span class="faint">—</span>'}
          ${alertCount ? `<span class="dot-sep">·</span>${icon('mail')}<span>${alertCount}</span>` : ''}
        </div>
      </td>
      <td><span class="row-chevron">${icon('chevron-right')}</span></td>
    </tr>`;
  }).join('');
}

function ordersHTML() {
  const statuses = ['all', ...FLOW, 'Exception'];
  const count = filteredOrders().length;
  return `
  <div class="view-head">
    <div>
      <h2>Every shipment, one queue</h2>
      <p>Allocation, scanning, customer alerts and documents stay in sync automatically.</p>
    </div>
    <div class="head-actions">
      <button class="btn ghost" data-act="scan-open">${icon('scan')}Scan / handover</button>
      <button class="btn primary" data-act="new-order">${icon('plus')}New order</button>
    </div>
  </div>

  <div class="toolbar card">
    <div class="search">
      ${icon('search')}
      <input class="input" id="orders-search" type="search" placeholder="Search order, customer, district…" value="${esc(S.ordersSearch)}" autocomplete="off">
    </div>
    <select class="select" id="orders-status" aria-label="Filter by status">
      ${statuses.map((status) => `<option value="${status}" ${S.ordersStatus === status ? 'selected' : ''}>${status === 'all' ? 'All statuses' : status}</option>`).join('')}
    </select>
    <div class="toolbar-right">
      <button class="btn ghost sm" data-act="allocate-all">${icon('zap')}Auto-allocate pending</button>
    </div>
  </div>

  <section class="card table-card">
    <div class="table-head">
      <h3>Shipments <span class="count" id="orders-count">· ${count}</span></h3>
      <div class="right">
        <span class="chip teal">${icon('shield', 'sm')}Auto-allocation on</span>
        <span class="chip">${icon('bell', 'sm')}Alerts on status change</span>
        <span class="chip">${icon('tag', 'sm')}Supplier portal connected</span>
      </div>
    </div>
    <div class="table-scroll">
      <table class="data-table">
        <thead>
          <tr>
            <th>Order</th><th>Customer</th><th>Route</th><th>Status</th><th>ETA</th><th>Files / alerts</th><th></th>
          </tr>
        </thead>
        <tbody id="orders-tbody">${ordersRowsHTML()}</tbody>
      </table>
    </div>
  </section>`;
}

/* -------------------------------------------------------------------------
   Supplier portal
   ------------------------------------------------------------------------- */

function supplierHTML() {
  const supplier = SUPPLIERS.includes(S.supplier) ? S.supplier : SUPPLIERS[0];
  const all = sortedOrders().filter((order) => order.supplier === supplier);
  const active = all.filter((order) => ACTIVE_STATUSES.includes(order.status));
  const delivered = all.filter((order) => order.status === 'Delivered');
  const openCases = all.filter((order) => order.status === 'Exception').length;
  const orderIds = new Set(all.map((order) => order.id));
  const alerts = DB.alerts.filter((alert) => orderIds.has(alert.orderId));
  const routed = all.filter((order) => order.warehouseId);
  const avgAllocation = routed.length
    ? routed.reduce((sum, order) => {
      const wh = getWarehouse(order.warehouseId);
      return sum + (order.allocationDistance ?? (wh ? km(wh.coords, order.coords) : 0));
    }, 0) / routed.length
    : 0;
  const onTime = delivered.length
    ? Math.round((delivered.filter((order) => !order.deliveredAt || order.deliveredAt <= order.etaTs).length / delivered.length) * 100)
    : null;

  return `
  <div class="view-head">
    <div>
      <h2>Supplier workspace</h2>
      <p>Submit shipments, watch the allocation engine work, and see exactly what the customer sees.</p>
    </div>
    <div class="head-actions">
      <button class="btn primary" data-act="new-order">${icon('plus')}Submit shipment</button>
    </div>
  </div>

  <section class="portal-hero supplier-hero">
    <div class="portal-brand">
      <span class="brand-mark">${icon('tag')}</span>
      NexusLogix <em>Supplier portal</em>
    </div>
    <h2>One shipment file.<br>Nearest-hub routing, automatically.</h2>
    <p>Signed in as <strong style="color:#c7f7f0">${esc(supplier)}</strong>. Orders submitted here are allocated, tracked and notified without a single manual hand-off.</p>
    <div class="track-form">
      <select class="select" id="supplier-select" aria-label="Switch supplier account">
        ${SUPPLIERS.map((name) => `<option ${name === supplier ? 'selected' : ''}>${esc(name)}</option>`).join('')}
      </select>
      <button class="btn primary" data-act="new-order">${icon('plus')}Submit shipment</button>
      <button class="btn ghost" data-act="book-delivery">${icon('user')}Customer booking</button>
    </div>
  </section>

  <div class="mini-stats">
    <div class="mini-stat">${icon('box')}<div><div class="val">${all.length}</div><div class="lab">Shipments submitted</div></div></div>
    <div class="mini-stat">${icon('truck')}<div><div class="val">${active.length}</div><div class="lab">Moving in the network</div></div></div>
    <div class="mini-stat">${icon('check')}<div><div class="val">${delivered.length}</div><div class="lab">Completed deliveries</div></div></div>
    <div class="mini-stat">${icon('bell')}<div><div class="val">${alerts.length}</div><div class="lab">Customer alerts triggered</div></div></div>
  </div>

  <div class="split-main">
    <div style="display:flex;flex-direction:column;gap:14px;min-width:0">
      <section class="card table-card">
        <div class="table-head">
          <h3>Recent shipments <span class="count">· ${all.length}</span></h3>
          <div class="right"><span class="chip teal">${icon('shield', 'sm')}Supplier API connected</span></div>
        </div>
        ${all.length ? `<div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>Order</th><th>Consignee</th><th>Status</th><th>Hub</th><th>ETA</th><th>POD</th></tr></thead>
            <tbody>
              ${all.slice(0, 9).map((order) => {
                const wh = getWarehouse(order.warehouseId);
                const pod = docsFor(order.id).some((doc) => doc.type === 'POD');
                return `<tr data-act="open-order" data-id="${esc(order.id)}">
                  <td><div class="cell-id">${esc(order.id)}</div><div class="cell-sub">${fmtDate(order.createdAt)} · ${order.items.split(',')[0]}</div></td>
                  <td><div class="customer-name">${esc(order.customer)}</div><div class="cell-sub">${esc(order.district)}</div></td>
                  <td>${statusPill(order.status)}</td>
                  <td><span class="route-code">${wh ? wh.code : '—'}</span></td>
                  <td><span class="eta-cell">${order.status === 'Delivered' ? 'Delivered' : order.status === 'Exception' ? 'On hold' : fmtEta(order.etaTs)}</span></td>
                  <td>${pod ? `<span class="chip teal">${icon('pen', 'sm')}Signed</span>` : '<span class="faint">—</span>'}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>` : `<div class="empty">${icon('box')}<strong>No shipments for this supplier</strong><span>Use Submit shipment to create the first one.</span></div>`}
      </section>

      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('route')}Allocation decisions</div>
          <span class="chip">${icon('zap', 'sm')}Proximity engine</span>
        </div>
        <div class="card-body">
          ${routed.length ? `<div class="queue">${routed.slice(0, 4).map((order) => {
            const wh = getWarehouse(order.warehouseId);
            const distance = order.allocationDistance ?? (wh ? km(wh.coords, order.coords) : 0);
            return `<div class="queue-item">
              <div class="queue-top">
                <span class="queue-id">${esc(order.id)}</span>
                ${statusPill(order.status)}
                <span class="queue-dist">${esc(order.district)}</span>
              </div>
              <div class="queue-cand">
                ${icon('warehouse', 'sm')}
                <span>Routed to <strong>${esc(wh ? wh.code : '—')}</strong> · ${distance.toFixed(1)} km</span>
                <span class="avail">${wh ? `${Math.round((wh.used / wh.capacity) * 100)}% load` : ''}</span>
              </div>
            </div>`;
          }).join('')}</div>` : `<div class="empty" style="padding:24px 10px">${icon('pin')}<strong>No allocation decisions yet</strong><span>New orders are allocated automatically within seconds.</span></div>`}
        </div>
      </section>
    </div>

    <div style="display:flex;flex-direction:column;gap:14px;min-width:0">
      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('shield')}Supplier scorecard</div>
          <span class="chip ${onTime === null ? '' : 'teal'}">${onTime === null ? 'No data yet' : `${onTime}% on time`}</span>
        </div>
        <div class="card-body">
          <div class="cap-row">
            <div class="cap-top"><span class="cap-name">On-time delivery</span><span class="cap-pct">${onTime === null ? '—' : `${onTime}%`}</span></div>
            <div class="bar-track"><div class="bar-fill ${onTime !== null && onTime < 90 ? 'warn' : ''}" style="width:${onTime === null ? 0 : onTime}%"></div></div>
            <div class="cap-meta"><span>${delivered.length} completed</span><span>Target 95%</span></div>
          </div>
          <div class="cap-row">
            <div class="cap-top"><span class="cap-name">Avg. distance to hub</span><span class="cap-pct">${avgAllocation.toFixed(1)} km</span></div>
            <div class="bar-track"><div class="bar-fill blue" style="width:${Math.min(100, Math.max(8, avgAllocation * 7))}%"></div></div>
            <div class="cap-meta"><span>Lower is better</span><span>Last-mile ready</span></div>
          </div>
          <div class="cap-row">
            <div class="cap-top"><span class="cap-name">Exception rate</span><span class="cap-pct">${all.length ? Math.round((openCases / all.length) * 100) : 0}%</span></div>
            <div class="bar-track"><div class="bar-fill ${openCases ? 'warn' : ''}" style="width:${all.length ? Math.max(3, (openCases / all.length) * 100) : 0}%"></div></div>
            <div class="cap-meta"><span>${openCases} open case${openCases === 1 ? '' : 's'}</span><span>Auto-workflow</span></div>
          </div>
          <div class="notice" style="margin-top:13px">${icon('info')}<div>Every submitted shipment gets a hub decision, customer SMS/email and an audit event before it moves.</div></div>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('bell')}Customer alerts</div>
          <button class="btn-link" data-act="toggle-alerts">View all</button>
        </div>
        <div class="card-body" style="padding-top:4px">
          <div class="alert-feed">
            ${alerts.slice(0, 4).map(alertFeedRow).join('') || `<div class="empty" style="padding:18px 8px"><span>No alerts yet</span></div>`}
          </div>
        </div>
      </section>
    </div>
  </div>`;
}

/* -------------------------------------------------------------------------
   Warehouses
   ------------------------------------------------------------------------- */

function warehousesHTML() {
  const pending = DB.orders.filter((o) => o.status === 'Pending');
  const totalStored = DB.warehouses.reduce((sum, w) => sum + w.used, 0);
  const totalCapacity = DB.warehouses.reduce((sum, w) => sum + w.capacity, 0);
  const avgUtil = Math.round((totalStored / totalCapacity) * 100);
  const activeOrders = DB.orders.filter((o) => o.status !== 'Delivered');
  const low = lowStockRows();
  const stockOut = DB.inventory.filter((row) => row.quantity === 0).length;
  const totalUnits = DB.inventory.reduce((sum, row) => sum + row.quantity, 0);

  return `
  <div class="view-head">
    <div>
      <h2>Stock &amp; capacity-aware allocation</h2>
      <p>Orders go to the nearest hub that has the SKU in stock and safe parcel capacity.</p>
    </div>
    <div class="head-actions">
      <span class="chip amber" style="align-self:center">${icon('alert', 'sm')}${low.length} low-stock SKUs</span>
      <button class="btn ghost" data-act="allocate-all">${icon('zap')}Allocate pending</button>
      <button class="btn primary" data-act="new-order">${icon('plus')}New order</button>
    </div>
  </div>

  <div class="mini-stats">
    <div class="mini-stat">${icon('warehouse')}<div><div class="val">${num(totalStored)}</div><div class="lab">Parcels stored across network</div></div></div>
    <div class="mini-stat">${icon('box')}<div><div class="val">${num(totalCapacity)} <small>slots</small></div><div class="lab">Total design capacity</div></div></div>
    <div class="mini-stat">${icon('route')}<div><div class="val">${avgUtil}%</div><div class="lab">Average utilisation</div></div></div>
    <div class="mini-stat">${icon('clock')}<div><div class="val">${pending.length}</div><div class="lab">Awaiting auto-allocation</div></div></div>
  </div>

  <div class="split-main">
    <section class="card map-card">
      <div class="card-head">
        <div>
          <div class="card-title">${icon('pin')}Hub coverage &amp; open orders</div>
          <div class="card-sub">Allocation score = distance + capacity penalty + stock check</div>
        </div>
        <span class="chip amber">${icon('alert', 'sm')}${pending.length} unassigned</span>
      </div>
      <div class="card-body">
        <div class="map-wrap">
          ${mapSVG({ id: 'wh', orders: activeOrders })}
          <div class="map-legend">
            <span><i style="background:#2dd4bf"></i>Hub</span>
            <span><i style="background:#fbbf24"></i>Pending</span>
            <span><i style="background:#22d3ee"></i>Active</span>
          </div>
        </div>
        <div class="engine-note" style="margin-top:11px">
          ${icon('zap')}
          <div><b>Nearest-capacity-stock rule:</b> choose the closest hub with <b>enough inventory for the ordered SKU</b>, free parcel slots, and utilisation below 95%. A hub above 85% receives a penalty; stock is reserved the moment the order is allocated.</div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="card-head">
        <div class="card-title">${icon('zap')}Allocation queue</div>
        <span class="chip ${pending.length ? 'amber' : 'teal'}">${pending.length ? `${pending.length} waiting` : 'Clear'}</span>
      </div>
      <div class="card-body">
        ${pending.length ? `<div class="queue">
          ${pending.map((order) => {
            const candidates = warehouseCandidates(order);
            const best = candidates.find((c) => c.eligible) || null;
            const preview = best || candidates[0];
            const dist = preview ? preview.distance : 0;
            const product = getProduct(order.sku);
            return `<div class="queue-item">
              <div class="queue-top">
                <span class="queue-id">${esc(order.id)}</span>
                ${priorityPill(order.priority)}
                <span class="queue-dist">${esc(order.district)} · ${order.qty || 1} × ${esc(product?.sku || order.sku || 'parcel')}</span>
              </div>
              <div class="queue-cand">
                ${icon('warehouse', 'sm')}
                <span>${best ? 'Best hub' : 'Nearest'}: <strong>${preview ? preview.warehouse.code : '—'}</strong> · ${dist.toFixed(1)} km</span>
                <span class="avail">${preview ? `${preview.stock} in stock · ${preview.available} slots` : 'no stock'}</span>
              </div>
              <div class="queue-foot">
                <span class="cell-sub">${best ? (best.warehouse.used / best.warehouse.capacity > 0.85 ? 'Capacity penalty applied · stock reserved on allocate' : 'Stock + capacity available') : 'No hub has enough stock and capacity'}</span>
                <button class="btn sm primary" data-act="allocate-one" data-id="${esc(order.id)}" ${!best ? 'disabled' : ''}>Allocate</button>
              </div>
            </div>`;
          }).join('')}
        </div>
        <button class="btn primary" style="width:100%;margin-top:11px" data-act="allocate-all">${icon('zap')}Allocate ${pending.length} order${pending.length === 1 ? '' : 's'} automatically</button>`
        : `<div class="empty">${icon('check')}<strong>Every order is allocated</strong><span>New orders will be placed automatically using proximity.</span></div>`}
      </div>
    </section>
  </div>

  <section class="card table-card">
    <div class="table-head">
      <h3>Network capacity</h3>
      <div class="right"><span>Updated in real time · capacity is parcel slots</span></div>
    </div>
    <div class="table-scroll">
      <table class="data-table">
        <thead><tr><th>Hub</th><th>District</th><th>Utilisation</th><th>Stored</th><th>Allocated orders</th><th>Stock watch</th><th>State</th></tr></thead>
        <tbody>
          ${DB.warehouses.map((wh) => {
            const util = wh.used / wh.capacity;
            const pct = Math.round(util * 100);
            const cls = util >= 0.9 ? 'danger' : util >= 0.75 ? 'warn' : 'blue';
            const allocated = DB.orders.filter((o) => o.warehouseId === wh.id && ACTIVE_STATUSES.includes(o.status)).length;
            const lowCount = DB.inventory.filter((row) => row.warehouseId === wh.id && row.quantity <= row.reorderPoint).length;
            const state = util >= 0.9 ? '<span class="pill exception"><span class="dot"></span>Near capacity</span>' : util >= 0.75 ? '<span class="pill ofd"><span class="dot"></span>Watch</span>' : '<span class="pill delivered"><span class="dot"></span>Healthy</span>';
            return `<tr>
              <td><div class="cell-main"><span class="cap-code">${wh.code}</span><div><div class="hub-name">${esc(wh.name)}</div><div class="hub-sub">${wh.id}</div></div></div></td>
              <td><span class="cell-sub">${esc(wh.district)}</span></td>
              <td class="util-cell">
                <div class="util-top"><span>${pct}%</span><b>${num(wh.used)} / ${num(wh.capacity)}</b></div>
                <div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div>
              </td>
              <td>${num(wh.used)}</td>
              <td>${allocated}</td>
              <td>${lowCount ? `<span class="chip amber">${icon('alert', 'sm')}${lowCount} low</span>` : `<span class="chip teal">${icon('check', 'sm')}OK</span>`}</td>
              <td>${state}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  </section>

  <div class="inventory-grid" style="margin-top:14px">
    <section class="card table-card">
      <div class="table-head">
        <h3>Inventory watchlist <span class="count">· ${low.length} SKUs at or below reorder point</span></h3>
        <div class="right"><span class="chip amber">${icon('alert', 'sm')}${stockOut} stock-out${stockOut === 1 ? '' : 's'}</span></div>
      </div>
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th>Hub</th><th>SKU / product</th><th>On hand</th><th>Reorder point</th><th></th></tr></thead>
          <tbody>
            ${low.length ? low.slice(0, 8).map((row) => {
              const wh = getWarehouse(row.warehouseId);
              const product = getProduct(row.sku);
              return `<tr>
                <td><span class="cap-code">${wh ? wh.code : '—'}</span></td>
                <td><div class="cell-main"><span class="order-icon">${icon('box')}</span><div><div class="hub-name">${esc(product?.name || row.sku)}</div><div class="hub-sub mono">${esc(row.sku)}</div></div></div></td>
                <td><span class="qty-pill ${row.quantity === 0 ? 'out' : ''}">${row.quantity} units</span></td>
                <td><span class="cell-sub">${row.reorderPoint}</span></td>
                <td><button class="btn sm ghost" data-act="reorder-stock" data-warehouse="${row.warehouseId}" data-sku="${row.sku}">${icon('refresh')}Reorder</button></td>
              </tr>`;
            }).join('') : `<tr><td colspan="5"><div class="empty" style="padding:24px">${icon('check')}<strong>All SKUs above reorder point</strong><span>No replenishment needed right now.</span></div></td></tr>`}
          </tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <div class="card-head">
        <div><div class="card-title">${icon('box')}Inventory health</div><div class="card-sub">Stock is reserved during allocation.</div></div>
        <span class="chip teal">Live</span>
      </div>
      <div class="card-body">
        <div class="inventory-kpis">
          <div><strong>${num(totalUnits)}</strong><span>units across network</span></div>
          <div><strong>${DB.inventory.length}</strong><span>hub SKU positions</span></div>
          <div><strong>${low.length}</strong><span>below reorder</span></div>
          <div><strong>${stockOut}</strong><span>stock-outs</span></div>
        </div>
        <div class="notice" style="margin-top:13px">${icon('zap')}<div><b>Allocation rule:</b> a hub can only be selected if it has the required quantity of the order's SKU. Stock is decremented on allocation and restored on return.</div></div>
        <div class="section-label">Low-stock policy</div>
        <div class="driver-checklist">
          <div>${icon('check')}Reorder when on-hand ≤ reorder point</div>
          <div>${icon('check')}Stock reservation prevents double-selling</div>
          <div>${icon('check')}Returns restore inventory automatically</div>
        </div>
      </div>
    </section>
  </div>`;
}

/* -------------------------------------------------------------------------
   Fleet & routes
   ------------------------------------------------------------------------- */

function fleetStatusLabel(status) {
  const cls = status === 'On route' ? 'onroute' : status === 'Loading' ? 'loading' : status === 'Maintenance' ? 'maintenance' : '';
  return `<span class="vehicle-status ${cls}"><i></i>${esc(status)}</span>`;
}

function fleetHTML() {
  const m = metrics();
  const plans = DB.vehicles.map((vehicle) => ({ vehicle, plan: buildRoutePlan(vehicle) }));
  const totalDistance = plans.reduce((sum, p) => sum + p.plan.distance, 0);
  const totalFuel = plans.reduce((sum, p) => sum + p.plan.fuel, 0);
  const totalCost = plans.reduce((sum, p) => sum + p.plan.total, 0);
  const totalStops = plans.reduce((sum, p) => sum + p.plan.stops.length, 0);
  const selected = getVehicle(S.fleetVehicle) || DB.vehicles[0];
  const selectedPlan = buildRoutePlan(selected);
  const allVehiclesWithRoutes = DB.vehicles.filter((v) => routeOrders(v).length > 0);
  const savingEstimate = plans.reduce((sum, { vehicle, plan }) => {
    if (plan.stops.length < 2 || vehicle.routeOptimised) return sum;
    const wh = getWarehouse(vehicle.homeId);
    const before = pathLength([wh.coords, ...plan.stops.map((o) => o.coords)]);
    const after = pathLength([wh.coords, ...twoOptRoute(wh.coords, plan.stops).map((o) => o.coords)]);
    return sum + Math.max(0, before - after) * (vehicle.fuelCost + vehicle.labourRate / 32);
  }, 0);

  return `
  <div class="view-head">
    <div>
      <h2>Smart dispatch &amp; route optimisation</h2>
      <p>Dynamic vehicle assignment, nearest-neighbour routing and live cost per parcel.</p>
    </div>
    <div class="head-actions">
      <button class="btn ghost" data-act="smart-dispatch">${icon('zap')}Smart dispatch</button>
      <button class="btn primary" data-act="optimise-routes">${icon('route')}Optimise routes</button>
    </div>
  </div>

  <div class="mini-stats">
    <div class="mini-stat">${icon('truck')}<div><div class="val">${m.activeVehicles.length} <small>/ ${DB.vehicles.length} active</small></div><div class="lab">Fleet in motion</div></div></div>
    <div class="mini-stat">${icon('route')}<div><div class="val">${totalDistance.toFixed(1)} <small>km</small></div><div class="lab">Planned distance today</div></div></div>
    <div class="mini-stat">${icon('fuel')}<div><div class="val">${money(totalFuel)}</div><div class="lab">Projected fuel &amp; energy</div></div></div>
    <div class="mini-stat">${icon('zap')}<div><div class="val">${money(totalStops ? totalCost / totalStops : 0)}</div><div class="lab">Cost per stop</div></div></div>
  </div>

  <div class="split-main">
    <section class="card map-card">
      <div class="card-head">
        <div>
          <div class="card-title">${icon('route')}Route network</div>
          <div class="card-sub">${allVehiclesWithRoutes.length} active routes · animated van position is simulated GPS</div>
        </div>
        <span class="chip teal">${icon('shield', 'sm')}Live tracking</span>
      </div>
      <div class="card-body">
        <div class="map-wrap">
          ${mapSVG({ id: 'fleet', routes: allVehiclesWithRoutes, orders: DB.orders.filter((o) => o.status !== 'Delivered'), selectedVehicle: selected.id })}
          <div class="map-legend">
            ${DB.vehicles.filter((v) => routeOrders(v).length).slice(0, 5).map((v) => `<span><i style="background:${v.color}"></i>${v.id}</span>`).join('')}
          </div>
        </div>
        <div class="map-caption">
          <span>Selected <strong>${selected.id}</strong> · ${selectedPlan.stops.length} stops · ${selectedPlan.distance.toFixed(1)} km</span>
          <span>${savingEstimate > 1 ? `<span class="trend up">${money(savingEstimate)} optimisation available</span>` : 'Routes optimised'}</span>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="card-head">
        <div class="card-title">${icon('truck')}Route plan</div>
        <div class="vehicle-tabs">
          ${DB.vehicles.map((v) => `<button class="v-tab ${v.id === selected.id ? 'active' : ''}" data-act="select-vehicle" data-id="${v.id}">${v.id}</button>`).join('')}
        </div>
      </div>
      <div class="route-plan-meta">
        <div class="route-driver">
          <span class="driver-avatar">${initials(selected.driver)}</span>
          <div><div class="cell-id" style="font-size:11px">${esc(selected.driver)}</div><div class="cell-sub">${esc(selected.type)} · ${esc(selected.plate)}</div></div>
        </div>
        <div style="margin-left:auto;text-align:right">
          <div class="cell-id" style="font-size:11px">${selectedPlan.wh ? selectedPlan.wh.code : '—'} hub</div>
          <div class="cell-sub">${selectedPlan.stops.length}/${selected.capacity} stops · ${vehicleLoad(selected).weight.toFixed(1)} kg</div>
        </div>
      </div>

      <div class="route-stops">
        ${selectedPlan.rows.length ? selectedPlan.rows.map(({ order, stop, eta }) => `
          <div class="stop">
            <span class="stop-index">${stop}</span>
            <div class="stop-body">
              <div class="stop-title">${esc(order.id)} <span class="faint">·</span> ${esc(order.district)}</div>
              <div class="stop-sub"><span>${esc(order.customer)}</span><span>${order.weight} kg</span>${statusPill(order.status)}</div>
            </div>
            <div class="stop-eta">${fmtTime(eta)}</div>
          </div>`).join('')
        : `<div class="empty" style="padding:26px 10px">${icon('route')}<strong>No stops assigned</strong><span>Use Smart dispatch to build this route.</span></div>`}
      </div>

      <div class="cost-box">
        <div class="cost-line"><span>${icon('route', 'sm')} Distance</span><b>${selectedPlan.distance.toFixed(1)} km</b></div>
        <div class="cost-line"><span>${icon('fuel', 'sm')} Fuel / energy</span><b>${money(selectedPlan.fuel)}</b></div>
        <div class="cost-line"><span>${icon('user', 'sm')} Driver time</span><b>${money(selectedPlan.labour)}</b></div>
        <div class="cost-line"><span>${icon('tag', 'sm')} Tolls</span><b>${money(selectedPlan.tolls)}</b></div>
        <div class="cost-line total"><span>Total route cost ${selected.routeOptimised ? '<span class="cost-saving">Optimised</span>' : ''}</span><b>${money(selectedPlan.total)}</b></div>
        <div class="cost-line"><span>Cost per stop</span><b>${money(selectedPlan.perParcel)}</b></div>
      </div>
      <div style="padding:0 18px 15px;display:flex;gap:7px">
        <button class="btn sm" data-act="start-route" data-id="${selected.id}" style="flex:1">${icon('truck')}Start / resume route</button>
        <button class="btn sm ghost" data-act="optimise-routes">${icon('route')}Optimise</button>
      </div>
    </section>
  </div>

  <section class="card table-card">
    <div class="table-head">
      <h3>Fleet</h3>
      <div class="right"><span>${icon('shield', 'sm')} Speed-limited &amp; GPS tracked</span><span class="chip ${savingEstimate > 1 ? 'teal' : ''}">${savingEstimate > 1 ? `${money(savingEstimate)} saving available` : 'Optimised'}</span></div>
    </div>
    <div class="table-scroll">
      <table class="data-table">
        <thead><tr><th>Vehicle</th><th>Driver</th><th>Home hub</th><th>Load</th><th>Route</th><th>Status</th><th>State</th></tr></thead>
        <tbody>
          ${DB.vehicles.map((vehicle) => {
            const load = vehicleLoad(vehicle);
            const plan = buildRoutePlan(vehicle);
            const pct = Math.round((load.stops / vehicle.capacity) * 100);
            return `<tr data-act="select-vehicle" data-id="${vehicle.id}">
              <td><div class="cell-main"><span class="order-icon" style="color:${vehicle.color};border-color:${vehicle.color}33;background:${vehicle.color}12">${icon('truck')}</span><div><div class="cell-id">${vehicle.id}</div><div class="cell-sub">${esc(vehicle.plate)} · ${esc(vehicle.type)}</div></div></div></td>
              <td><div class="customer-name">${esc(vehicle.driver)}</div><div class="cell-sub">${esc(vehicle.phone)}</div></td>
              <td><span class="route-code">${getWarehouse(vehicle.homeId)?.code || '—'}</span></td>
              <td><div class="load-bar"><div class="bar-track"><div class="bar-fill ${pct > 80 ? 'warn' : ''}" style="width:${pct}%;background:${vehicle.color}"></div></div><span>${load.stops}/${vehicle.capacity}</span></div><div class="cell-sub">${load.weight.toFixed(1)} kg</div></td>
              <td><span class="eta-cell">${plan.stops.length ? `${plan.distance.toFixed(1)} km · ${plan.stops.length} stops` : 'No stops'}</span></td>
              <td>${fleetStatusLabel(vehicle.status)}</td>
              <td><span class="chip ${vehicle.routeOptimised ? 'teal' : ''}">${vehicle.routeOptimised ? 'Optimised' : plan.stops.length > 1 ? 'Needs check' : '—'}</span></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  </section>`;
}

/* -------------------------------------------------------------------------
   Driver app
   ------------------------------------------------------------------------- */

function driverNavigate(orderId) {
  const order = getOrder(orderId);
  if (!order) return;
  const vehicle = getVehicle(order.vehicleId) || getVehicle(S.driverVehicle);
  if (vehicle) {
    vehicle.status = 'On route';
    logAudit('Navigation started', order.id, `${vehicle.id} · ${vehicle.driver} → ${order.district}`, 'Fleet', 'Driver app');
  }
  save();
  toast(`Navigation started · ${order.district} · ${fmtEta(order.etaTs)}`);
}

function driverCall(vehicleId) {
  const vehicle = getVehicle(vehicleId);
  if (!vehicle) return;
  logAudit('Driver called dispatch', vehicle.id, `Driver ${vehicle.driver} requested voice support`, 'Fleet', 'Driver app');
  save();
  toast(`Calling dispatch · ${vehicle.driver} · ${vehicle.id}`);
}

function reorderStock(warehouseId, sku) {
  const wh = getWarehouse(warehouseId);
  const row = getStockRow(warehouseId, sku);
  const product = getProduct(sku);
  if (!wh || !row || !product) return;
  const units = Math.max(20, row.reorderPoint * 2);
  row.quantity += units;
  logAudit('Purchase order raised', `${wh.code} · ${sku}`, `+${units} units of ${product.name} · replenishment`, 'Warehouse', 'Inventory service');
  save();
  renderAll();
  toast(`Replenished ${wh.code} · +${units} × ${sku} (${product.name})`);
}

function driverHTML() {
  const role = currentRole();
  const vehicle = getVehicle(S.driverVehicle) || getVehicle('V-04') || DB.vehicles[0];
  const plan = buildRoutePlan(vehicle);
  const stops = plan.stops;
  const next = stops[0] || null;
  const driverName = S.role === 'driver' ? role.name : vehicle.driver;
  const completedToday = DB.orders.filter((order) => (
    order.vehicleId === vehicle.id
    && order.status === 'Delivered'
    && order.deliveredAt
    && sameDay(order.deliveredAt, now())
  )).length;
  const totalToday = completedToday + stops.length;
  const progress = totalToday ? Math.round((completedToday / totalToday) * 100) : 100;
  const nextRow = plan.rows[0] || null;
  const hub = getWarehouse(vehicle.homeId);

  const stopRow = ({ order, stop, eta }) => `<div class="driver-stop ${order.status === 'Out for delivery' ? 'is-next' : ''}">
    <span class="driver-stop-no">${stop}</span>
    <div class="driver-stop-main">
      <div class="driver-stop-title">${esc(order.customer)}</div>
      <div class="driver-stop-sub">${esc(order.id)} · ${esc(order.district)} · ${order.qty || 1} × ${esc(getProduct(order.sku)?.name || order.items)}</div>
    </div>
    <div class="driver-stop-right">
      <strong>${fmtTime(eta)}</strong>
      ${statusPill(order.status)}
    </div>
    <div class="driver-stop-actions">
      <button class="btn sm primary" data-act="open-signature" data-id="${order.id}">${icon('pen')}Deliver</button>
      <button class="btn sm ghost" data-act="driver-navigate" data-id="${order.id}">${icon('pin')}Go</button>
    </div>
  </div>`;

  return `
  <div class="view-head">
    <div>
      <h2>Driver app · ${esc(driverName)}</h2>
      <p>${esc(vehicle.plate)} · ${esc(vehicle.type)} · ${hub ? esc(hub.name) : 'hub'} · route ${vehicle.id}</p>
    </div>
    <div class="head-actions">
      <button class="btn ghost" data-act="scan-open">${icon('scan')}Scan parcel</button>
      <button class="btn primary" data-act="start-route" data-id="${vehicle.id}">${icon('truck')}Start route</button>
    </div>
  </div>

  <section class="driver-hero card">
    <div class="driver-hero-main">
      <span class="driver-photo">${initials(driverName)}</span>
      <div>
        <div class="driver-kicker"><span class="live-dot"></span> DRIVER APP · ON DUTY · GPS CONNECTED</div>
        <h2>Good afternoon, ${esc(driverName.split(' ')[0])}.</h2>
        <p>${stops.length ? `${stops.length} stop${stops.length === 1 ? '' : 's'} left on today’s manifest. Every handover needs a signature.` : 'Route complete — all parcels have been handed over.'}</p>
      </div>
      <div class="driver-hero-badge">${icon('shield')}<span>RBAC<br><b>Driver</b></span></div>
    </div>
    <div class="driver-progress-row">
      <div class="driver-progress-track"><div class="driver-progress-fill" style="width:${progress}%"></div></div>
      <span>${completedToday}/${totalToday || 0} stops completed today</span>
    </div>
  </section>

  <div class="driver-grid">
    <section class="card driver-next-card driver-next">
      <div class="card-head">
        <div class="card-title">${icon('pin')}Next stop</div>
        <span class="chip amber">${next ? `Stop 1 of ${stops.length}` : 'Route complete'}</span>
      </div>
      ${next ? `
        <div class="driver-next-body">
          <div class="driver-next-top">
            <div>
              <div class="driver-eta">ETA <strong>${nextRow ? fmtTime(nextRow.eta) : fmtTime(next.etaTs)}</strong></div>
              <h3>${esc(next.customer)}</h3>
              <p>${esc(next.id)} · ${esc(next.district)} · ${esc(next.phone)}</p>
            </div>
            <span class="driver-eta-badge">${icon('clock')}On plan</span>
          </div>
          <div class="driver-package">
            <span class="order-icon">${icon('box')}</span>
            <div><strong>${next.qty || 1} × ${esc(getProduct(next.sku)?.name || next.items)}</strong><span>${esc(next.sku || '—')} · ${next.weight} kg · ${next.priority} priority</span></div>
            <span class="chip ${next.payment?.status === 'Paid' ? 'teal' : 'amber'}">${icon('tag', 'sm')}${next.payment?.status || 'Paid'}</span>
          </div>
          <div class="driver-actions">
            <button class="btn primary" data-act="open-signature" data-id="${next.id}">${icon('pen')}Confirm delivery</button>
            <button class="btn ghost" data-act="driver-navigate" data-id="${next.id}">${icon('pin')}Navigate</button>
            <button class="btn ghost" data-act="report-exception" data-id="${next.id}">${icon('alert')}Issue</button>
          </div>
          <div class="driver-note">${icon('info')}Proof of delivery is mandatory. The customer receives an SMS when the signature is saved.</div>
        </div>`
        : `<div class="empty" style="padding:44px 18px">${icon('check')}<strong>All stops completed</strong><span>New stops will appear here after dispatch.</span></div>`}
    </section>

    <section class="card driver-manifest">
      <div class="card-head">
        <div class="card-title">${icon('route')}My stop manifest</div>
        <span class="chip">${stops.length} active · ${plan.distance.toFixed(1)} km</span>
      </div>
      <div class="driver-stop-list">
        ${plan.rows.length ? plan.rows.map((row, index) => stopRow({ ...row, stop: index + 1 })).join('')
          : `<div class="empty" style="padding:24px 10px">${icon('truck')}<strong>No stops assigned</strong><span>Ask dispatch to assign this route.</span></div>`}
      </div>
    </section>
  </div>

  <div class="driver-lower">
    <section class="card map-card">
      <div class="card-head">
        <div>
          <div class="card-title">${icon('pin')}Live route</div>
          <div class="card-sub">Simulated GPS pings · ${vehicle.plate} · driver ${esc(vehicle.driver)}</div>
        </div>
        <span class="chip teal">${icon('shield', 'sm')}GPS live</span>
      </div>
      <div class="card-body">
        <div class="map-wrap">
          ${mapSVG({ id: 'driver', routes: [vehicle], orders: stops, selectedVehicle: vehicle.id })}
          <div class="map-legend">
            <span><i style="background:${vehicle.color}"></i>${vehicle.id} route</span>
            <span><i style="background:#fbbf24"></i>Next stop</span>
            <span><i style="background:#2dd4bf"></i>Hub</span>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="card-head">
        <div class="card-title">${icon('zap')}Shift summary</div>
        <span class="chip">Today</span>
      </div>
      <div class="card-body">
        <div class="driver-stat-grid">
          <div><strong>${completedToday}</strong><span>delivered</span></div>
          <div><strong>${stops.length}</strong><span>remaining</span></div>
          <div><strong>${plan.distance.toFixed(1)} km</strong><span>route</span></div>
          <div><strong>${money(plan.perParcel)}</strong><span>cost / stop</span></div>
        </div>
        <div class="section-label">Before you leave</div>
        <div class="driver-checklist">
          <div>${icon('check')}Scanner paired · ${vehicle.id}</div>
          <div>${icon('check')}POD signature required at every stop</div>
          <div>${icon('check')}Exception button available offline</div>
        </div>
        <button class="btn ghost sm" style="width:100%;margin-top:12px" data-act="driver-call" data-id="${vehicle.id}">${icon('phone')}Call dispatch</button>
      </div>
    </section>
  </div>`;
}

/* -------------------------------------------------------------------------
   System architecture & validation
   ------------------------------------------------------------------------- */

function systemHTML() {
  const useCases = [
    { name: 'Place order', roles: ['admin', 'customer'] },
    { name: 'Track shipment', roles: ['admin', 'dispatcher', 'warehouse', 'customer'] },
    { name: 'Allocate warehouse', roles: ['admin', 'warehouse'] },
    { name: 'Scan package', roles: ['admin', 'warehouse', 'driver'] },
    { name: 'Manage inventory', roles: ['admin', 'warehouse'] },
    { name: 'Plan route', roles: ['admin', 'dispatcher'] },
    { name: 'Assign driver', roles: ['admin', 'dispatcher'] },
    { name: 'Confirm delivery', roles: ['admin', 'driver'] },
    { name: 'Handle exceptions', roles: ['admin', 'dispatcher', 'warehouse', 'driver'] },
    { name: 'Audit trail', roles: ['admin'] }
  ];
  const tests = [
    { name: 'Tracking', scope: 'Accuracy & event ordering', type: 'Integration + system', pct: 96 },
    { name: 'Capacity', scope: 'Threshold & allocation rules', type: 'Boundary-value', pct: 92 },
    { name: 'Routing', scope: 'Distance, time & constraints', type: 'Scenario simulation', pct: 89 },
    { name: 'Exceptions', scope: 'Recovery-path coverage', type: 'Unit + integration', pct: 94 },
    { name: 'Audit', scope: 'Completeness & ordering', type: 'System + acceptance', pct: 98 }
  ];
  const layers = [
    {
      name: 'Presentation',
      nodes: [
        { label: 'Customer Portal', view: 'portal' },
        { label: 'Dispatcher Dashboard', view: 'fleet' },
        { label: 'Driver App', view: 'driver' }
      ]
    },
    {
      name: 'Application services',
      nodes: [
        { label: 'Order', view: 'orders' },
        { label: 'Inventory', view: 'warehouses' },
        { label: 'Warehouse', view: 'warehouses' },
        { label: 'Transport', view: 'fleet' }
      ]
    },
    {
      name: 'Data & audit',
      nodes: [
        { label: 'Operational DB' },
        { label: 'Event Log' },
        { label: 'Audit Trail', view: 'audit' }
      ]
    }
  ];

  return `
  <div class="view-head">
    <div>
      <h2>Architecture aligned to the engineering brief</h2>
      <p>Modular layers, service boundaries and the external integrations from the Group 19 deck.</p>
    </div>
    <div class="head-actions"><span class="chip">Illustrative telemetry</span><span class="chip teal">${icon('shield', 'sm')}Demo architecture · RBAC on</span></div>
  </div>

  <section class="card arch-board">
    <div class="arch-board-head">
      <div><div class="card-title">${icon('grid')}Layered system architecture</div><div class="card-sub">API-driven boundaries support independent scaling of GPS and inventory.</div></div>
      <span class="chip">Prototype · single-page implementation</span>
    </div>
    <div class="arch-layout">
      <div class="arch-layers">
        ${layers.map((layer, index) => `<div class="arch-layer arch-layer-${index}">
          <div class="arch-label">${esc(layer.name)}</div>
          <div class="arch-nodes">
            ${layer.nodes.map((node) => node.view
              ? `<button class="arch-node" data-act="nav" data-view="${node.view}">${esc(node.label)}</button>`
              : `<span class="arch-node static">${esc(node.label)}</span>`).join('')}
          </div>
        </div>${index < layers.length - 1 ? '<div class="arch-connector"></div>' : ''}`).join('')}
      </div>
      <aside class="arch-external">
        <div class="arch-external-title">External services</div>
        <div class="arch-ext-card"><span class="ext-dot live"></span><div><strong>GPS Service</strong><span>Simulated telemetry · live</span></div><b>LIVE</b></div>
        <div class="arch-ext-card"><span class="ext-dot live"></span><div><strong>Notification Service</strong><span>Twilio / SendGrid · simulated</span></div><b>DEMO</b></div>
        <div class="arch-ext-card"><span class="ext-dot sandbox"></span><div><strong>Payment Gateway</strong><span>Stripe · sandbox</span></div><b>TEST</b></div>
        <div class="arch-ext-card"><span class="ext-dot live"></span><div><strong>Route Optimizer</strong><span>Nearest-neighbour + 2-opt</span></div><b>LIVE</b></div>
        <div class="arch-ext-card"><span class="ext-dot sandbox"></span><div><strong>Maps Tiles</strong><span>Local SVG replacement</span></div><b>DEMO</b></div>
      </aside>
    </div>
    <div class="arch-foot">Production target: React.js · React Native · Node.js / Express · PostgreSQL · MongoDB event log · Google Maps · Twilio / SendGrid · Stripe.</div>
  </section>

  <div class="nfr-grid">
    <div class="card nfr-card"><span>${icon('zap')}Query response</span><strong>0.42 <small>s</small></strong><em>Target &lt; 2 s</em><div class="bar-track"><div class="bar-fill" style="width:92%"></div></div></div>
    <div class="card nfr-card"><span>${icon('shield')}Availability</span><strong>99.97 <small>%</small></strong><em>Target 99.5%</em><div class="bar-track"><div class="bar-fill" style="width:99%"></div></div></div>
    <div class="card nfr-card"><span>${icon('user')}Access control</span><strong>5 <small>roles</small></strong><em>RBAC enforced</em><div class="bar-track"><div class="bar-fill blue" style="width:100%"></div></div></div>
    <div class="card nfr-card"><span>${icon('file')}Encryption</span><strong>AES-256</strong><em>At rest · demo</em><div class="bar-track"><div class="bar-fill blue" style="width:100%"></div></div></div>
    <div class="card nfr-card"><span>${icon('route')}Data consistency</span><strong>1 <small>writer</small></strong><em>Event-ordered demo</em><div class="bar-track"><div class="bar-fill blue" style="width:100%"></div></div></div>
    <div class="card nfr-card"><span>${icon('history')}Audit completeness</span><strong>100 <small>%</small></strong><em>All mutations logged</em><div class="bar-track"><div class="bar-fill" style="width:100%"></div></div></div>
  </div>

  <div class="split-main">
    <section class="card">
      <div class="card-head">
        <div><div class="card-title">${icon('user')}Role-based access matrix</div><div class="card-sub">Current profile: ${esc(currentRole().label)}</div></div>
        <span class="chip teal">RBAC</span>
      </div>
      <div class="table-scroll">
        <table class="data-table matrix-table">
          <thead><tr><th>Use case</th>${Object.entries(ROLES).map(([id, role]) => `<th class="${S.role === id ? 'current-role' : ''}">${role.short}</th>`).join('')}</tr></thead>
          <tbody>
            ${useCases.map((useCase) => `<tr>
              <td>${esc(useCase.name)}</td>
              ${Object.keys(ROLES).map((roleId) => `<td class="${S.role === roleId ? 'current-role' : ''}">${useCase.roles.includes(roleId) ? `<span class="matrix-yes">${icon('check', 'sm')}</span>` : '<span class="matrix-no">—</span>'}</td>`).join('')}
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="card-foot"><span>${icon('shield', 'sm')} Navigation and actions are filtered by the active demo role.</span><span>Group 19</span></div>
    </section>

    <section class="card">
      <div class="card-head">
        <div><div class="card-title">${icon('zap')}Validation coverage</div><div class="card-sub">Tests mirror operational risk, not just happy paths.</div></div>
        <span class="chip">QA plan</span>
      </div>
      <div class="card-body">
        ${tests.map((test) => `<div class="test-row">
          <div class="test-top"><strong>${esc(test.name)}</strong><span>${test.pct}%</span></div>
          <div class="test-sub">${esc(test.scope)} · ${esc(test.type)}</div>
          <div class="bar-track"><div class="bar-fill ${test.pct >= 95 ? '' : 'blue'}" style="width:${test.pct}%"></div></div>
        </div>`).join('')}
      </div>
      <div class="card-foot"><span>${icon('check', 'sm')} Scenario, boundary-value and acceptance coverage defined.</span></div>
    </section>
  </div>

  <section class="card system-note">
    <div class="card-head">
      <div class="card-title">${icon('info')}Prototype vs production</div>
      <span class="chip amber">Demo simplifications</span>
    </div>
    <div class="card-body">
      <div class="system-note-grid">
        <div><strong>Kept from the architecture</strong><span>Service boundaries, event-sourced audit trail, role model, allocation rules, route optimisation, notification fan-out and payment status.</span></div>
        <div><strong>Simulated for the demo</strong><span>PostgreSQL/MongoDB, Google Maps tiles, Twilio/SendGrid delivery, Stripe capture, GPS pings and barcode decoding are represented by local services so the prototype runs offline.</span></div>
      </div>
    </div>
  </section>`;
}

/* -------------------------------------------------------------------------
   Exceptions
   ------------------------------------------------------------------------- */

const EX_STAGES = ['Reported', 'Triage', 'Resolution', 'Closed'];

function exceptionStepper(stage) {
  return `<div class="stepper">
    ${EX_STAGES.map((label, index) => {
      const cls = index < stage ? 'done' : index === stage ? 'active' : '';
      return `<div class="step ${cls}">
        <span class="step-dot"></span>
        <span class="step-label">${label}</span>
      </div>`;
    }).join('')}
  </div>`;
}

function exceptionCardHTML(ex) {
  const order = getOrder(ex.orderId);
  const stage = ex.stage;
  let action = '';
  if (stage === 0) action = `<button class="btn sm primary" data-act="advance-exception" data-id="${ex.id}">${icon('zap')}Start triage</button>`;
  if (stage === 1) action = `<button class="btn sm primary" data-act="advance-exception" data-id="${ex.id}">${icon('check')}Set resolution</button>`;
  if (stage === 2) action = `<button class="btn sm primary" data-act="advance-exception" data-id="${ex.id}">${icon('check')}Close case</button>`;
  if (stage === 3) action = `<span class="chip teal">${icon('check', 'sm')}Resolved</span>`;
  const resolution = ex.resolution ? `<div class="notice" style="margin-top:9px">${icon('check')}<div><b style="color:#c8eae5">${esc(ex.resolution.label)}</b> — ${esc(ex.resolution.note)}</div></div>` : '';
  return `<article class="card exception-card">
    <div class="ex-head">
      <span class="ex-icon">${icon(stage === 3 ? 'check' : 'alert')}</span>
      <div style="min-width:0">
        <div class="ex-title">${esc(ex.type)}</div>
        <div class="ex-meta">${ex.id} · ${order ? esc(order.id) : '—'} · reported ${relTime(ex.reportedAt)}</div>
      </div>
      <span class="pill ${stage === 3 ? 'delivered' : stage === 2 ? 'allocated' : 'exception'}" style="margin-left:auto">${stage === 3 ? 'Closed' : EX_STAGES[stage]}</span>
    </div>
    <p class="ex-note">${esc(ex.notes)}</p>
    ${exceptionStepper(stage)}
    ${resolution}
    <div class="ex-actions">
      ${action}
      ${order ? `<button class="btn sm ghost" data-act="open-order" data-id="${esc(order.id)}">Open shipment</button>` : ''}
      <span class="ex-order">${order ? esc(order.district) : ''} · ${ex.history.length} events</span>
    </div>
  </article>`;
}

function exceptionsHTML() {
  const all = [...DB.exceptions].sort((a, b) => {
    if ((a.stage < 3) !== (b.stage < 3)) return a.stage < 3 ? -1 : 1;
    return b.reportedAt - a.reportedAt;
  });
  const open = openExceptions();
  const triage = open.filter((e) => e.stage === 1);
  const closed = DB.exceptions.filter((e) => e.stage === 3);
  const avgHours = closed.length
    ? closed.reduce((sum, e) => sum + Math.max(0, (e.closedAt || e.reportedAt) - e.reportedAt), 0) / closed.length / HOUR
    : 0;
  return `
  <div class="view-head">
    <div>
      <h2>Workflow-driven exception handling</h2>
      <p>Failed deliveries and damaged items follow a tracked path from report to resolution.</p>
    </div>
    <div class="head-actions">
      <button class="btn primary" data-act="new-exception">${icon('alert')}Report exception</button>
    </div>
  </div>

  <div class="audit-stats">
    <div class="mini-stat">${icon('alert')}<div><div class="val">${open.length}</div><div class="lab">Open cases</div></div></div>
    <div class="mini-stat">${icon('clock')}<div><div class="val">${triage.length}</div><div class="lab">In triage</div></div></div>
    <div class="mini-stat">${icon('check')}<div><div class="val">${closed.length}</div><div class="lab">Resolved cases</div></div></div>
    <div class="mini-stat">${icon('zap')}<div><div class="val">${closed.length ? `${avgHours.toFixed(1)} <small>hrs</small>` : '—'}</div><div class="lab">Average resolution time</div></div></div>
  </div>

  <div class="exception-grid">
    ${all.map(exceptionCardHTML).join('')}
  </div>

  ${all.length ? '' : `<div class="card"><div class="empty">${icon('shield')}<strong>No exceptions</strong><span>Failed deliveries and damaged items will appear here.</span></div></div>`}`;
}

/* -------------------------------------------------------------------------
   Audit trail
   ------------------------------------------------------------------------- */

function filteredAudit() {
  const query = S.auditSearch.trim().toLowerCase();
  return DB.audit.filter((entry) => {
    if (S.auditCategory !== 'all' && entry.category !== S.auditCategory) return false;
    if (!query) return true;
    return [entry.action, entry.entity, entry.details, entry.actor, entry.category]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query));
  });
}

function auditRowsHTML() {
  const rows = filteredAudit().slice(0, 120);
  if (!rows.length) {
    return `<tr><td colspan="5"><div class="empty">${icon('history')}<strong>No audit events match</strong><span>Adjust the search or category filter.</span></div></td></tr>`;
  }
  return rows.map((entry) => `<tr class="audit-row">
    <td><div class="audit-time">${fmtTime(entry.ts)}</div><div class="audit-date">${fmtDate(entry.ts)}</div></td>
    <td><div class="who"><span class="who-avatar">${initials(entry.actor.replace('Operations console', 'OP').replace('Allocation engine', 'AE').replace('Notification service', 'NS'))}</span><span class="who-name">${esc(entry.actor)}</span></div></td>
    <td><div class="audit-action">${esc(entry.action)}</div><div class="audit-detail">${esc(entry.details)}</div></td>
    <td><span class="mono" style="color:#a9bdd2">${esc(entry.entity)}</span></td>
    <td><span class="cat-badge ${entry.category.toLowerCase()}">${esc(entry.category)}</span></td>
  </tr>`).join('');
}

function auditHTML() {
  const today = DB.audit.filter((entry) => sameDay(entry.ts, now())).length;
  const categories = new Set(DB.audit.map((entry) => entry.category));
  const cats = ['all', ...Array.from(categories)];
  return `
  <div class="view-head">
    <div>
      <h2>Every change, accounted for</h2>
      <p>Allocation decisions, scans, status changes and documents are written to an immutable trail.</p>
    </div>
    <div class="head-actions">
      <button class="btn ghost" data-act="export-audit">${icon('download')}Export CSV</button>
    </div>
  </div>

  <div class="audit-stats">
    <div class="mini-stat">${icon('history')}<div><div class="val">${num(DB.audit.length)}</div><div class="lab">Recorded events</div></div></div>
    <div class="mini-stat">${icon('clock')}<div><div class="val">${today}</div><div class="lab">Events today</div></div></div>
    <div class="mini-stat">${icon('shield')}<div><div class="val">${categories.size}</div><div class="lab">Event categories</div></div></div>
    <div class="mini-stat">${icon('user')}<div><div class="val">${DB.audit[0] ? relTime(DB.audit[0].ts) : '—'}</div><div class="lab">Last system change</div></div></div>
  </div>

  <div class="toolbar card">
    <div class="search">
      ${icon('search')}
      <input class="input" id="audit-search" type="search" placeholder="Search action, entity, actor…" value="${esc(S.auditSearch)}" autocomplete="off">
    </div>
    <select class="select" id="audit-category" aria-label="Filter audit category">
      ${cats.map((cat) => `<option value="${cat}" ${S.auditCategory === cat ? 'selected' : ''}>${cat === 'all' ? 'All categories' : cat}</option>`).join('')}
    </select>
    <div class="toolbar-right"><span class="chip">${icon('shield', 'sm')}Retained for 7 years</span></div>
  </div>

  <section class="card table-card">
    <div class="table-head">
      <h3>Audit log <span class="count" id="audit-count">· ${filteredAudit().length}</span></h3>
      <div class="right"><span>Newest first · showing up to 120</span></div>
    </div>
    <div class="table-scroll">
      <table class="data-table">
        <thead><tr><th>Time</th><th>Actor</th><th>Action &amp; detail</th><th>Entity</th><th>Category</th></tr></thead>
        <tbody id="audit-tbody">${auditRowsHTML()}</tbody>
      </table>
    </div>
  </section>`;
}

function exportAuditCSV() {
  const rows = filteredAudit();
  const header = ['Timestamp', 'Actor', 'Action', 'Entity', 'Details', 'Category'];
  const csv = [header, ...rows.map((entry) => [
    new Date(entry.ts).toISOString(),
    entry.actor,
    entry.action,
    entry.entity,
    entry.details,
    entry.category
  ])].map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  downloadFile(`nexuslogix-audit-${new Date().toISOString().slice(0, 10)}.csv`, csv, 'text/csv;charset=utf-8');
  toast(`Exported ${rows.length} audit events`);
}

/* -------------------------------------------------------------------------
   Documents
   ------------------------------------------------------------------------- */

function friendlySize(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function docCardHTML(doc) {
  const order = getOrder(doc.orderId);
  const isImage = doc.dataUrl && doc.dataUrl.startsWith('data:image');
  const thumbClass = doc.type === 'POD' ? 'sig' : doc.type === 'Receipt' ? 'receipt' : '';
  return `<article class="card doc-card" data-act="view-doc" data-id="${doc.id}">
    <div class="doc-thumb ${thumbClass}">
      <span class="doc-type-tag">${esc(doc.type)}</span>
      ${isImage ? `<img src="${doc.dataUrl}" alt="${esc(doc.name)}" loading="lazy">` : `<div class="file-glyph">${icon('file')}PDF / file</div>`}
    </div>
    <div class="doc-info">
      <div class="doc-name">${esc(doc.name)}</div>
      <div class="doc-meta">${order ? esc(order.id) : '—'} <span class="dot-sep">·</span> ${fmtDate(doc.ts)} <span class="dot-sep">·</span> ${friendlySize(doc.size)}</div>
      <div class="doc-actions">
        <button class="icon-btn" title="Preview" data-act="view-doc" data-id="${doc.id}">${icon('eye')}</button>
        <button class="icon-btn" title="Download" data-act="download-doc" data-id="${doc.id}">${icon('download')}</button>
        <button class="icon-btn" title="Delete" data-act="delete-doc" data-id="${doc.id}">${icon('trash')}</button>
      </div>
    </div>
  </article>`;
}

function documentsHTML() {
  const filters = [
    ['all', 'All'],
    ['POD', 'Proof of delivery'],
    ['Receipt', 'Receipts'],
    ['Other', 'Uploads']
  ];
  const visible = visibleDocuments();
  const docs = visible.filter((doc) => {
    if (S.docFilter === 'all') return true;
    if (S.docFilter === 'Other') return !['POD', 'Receipt'].includes(doc.type);
    return doc.type === S.docFilter;
  }).sort((a, b) => b.ts - a.ts);
  const pods = visible.filter((d) => d.type === 'POD').length;
  const receipts = visible.filter((d) => d.type === 'Receipt').length;
  const uploads = visible.length - pods - receipts;
  return `
  <div class="view-head">
    <div>
      <h2>Digital paperwork, zero printing</h2>
      <p>Proof-of-delivery signatures, receipts and customer uploads attached to the shipment record.</p>
    </div>
    <div class="head-actions">
      <button class="btn ghost" data-act="upload-doc">${icon('upload')}Upload document</button>
      <button class="btn primary" data-act="open-signature">${icon('pen')}Capture signature</button>
    </div>
  </div>

  <div class="mini-stats">
    <div class="mini-stat">${icon('pen')}<div><div class="val">${pods}</div><div class="lab">Signed proofs of delivery</div></div></div>
    <div class="mini-stat">${icon('file')}<div><div class="val">${receipts}</div><div class="lab">Digital receipts</div></div></div>
    <div class="mini-stat">${icon('upload')}<div><div class="val">${uploads}</div><div class="lab">Customer / ops uploads</div></div></div>
    <div class="mini-stat">${icon('shield')}<div><div class="val">100%</div><div class="lab">Shipments with a complete file</div></div></div>
  </div>

  <div class="toolbar card">
    <div class="doc-filters">
      ${filters.map(([value, label]) => `<button class="filter-pill ${S.docFilter === value ? 'active' : ''}" data-act="doc-filter" data-value="${value}">${label}</button>`).join('')}
    </div>
    <div class="toolbar-right"><span class="chip">${icon('shield', 'sm')}Encrypted at rest</span></div>
  </div>

  ${docs.length ? `<div class="doc-grid">${docs.map(docCardHTML).join('')}</div>`
    : `<div class="card"><div class="empty">${icon('file')}<strong>No documents in this view</strong><span>Upload a receipt or capture a signature to get started.</span></div></div>`}`;
}

/* -------------------------------------------------------------------------
   Customer portal
   ------------------------------------------------------------------------- */

function portalProgress(order) {
  const stage = order.status === 'Exception' ? order.progress : STATUS[order.status].stage;
  return `<div class="progress-rail">
    ${FLOW.map((label, index) => {
      let cls = '';
      if (index < stage) cls = 'done';
      else if (index === stage) cls = 'current';
      if (order.status === 'Delivered' && index === FLOW.length - 1) cls = 'done';
      return `<div class="rail-step ${cls}">
        <span class="rail-dot"></span>
        <span class="rail-label">${label === 'Out for delivery' ? 'Out for<br>delivery' : label}</span>
      </div>`;
    }).join('')}
  </div>`;
}

function portalDocsHTML(order) {
  const docs = docsFor(order.id).filter((doc) => ['POD', 'Receipt'].includes(doc.type));
  if (!docs.length) {
    return `<div class="portal-doc" style="cursor:default">
      <span class="ph">${icon('file')}</span>
      <div><div class="portal-doc-name">No documents yet</div><div class="portal-doc-sub">POD and receipt appear after delivery</div></div>
    </div>`;
  }
  return docs.slice(0, 2).map((doc) => `<div class="portal-doc" data-act="view-doc" data-id="${doc.id}">
    ${doc.dataUrl && doc.dataUrl.startsWith('data:image') ? `<img src="${doc.dataUrl}" alt="">` : `<span class="ph">${icon('file')}</span>`}
    <div style="min-width:0"><div class="portal-doc-name">${doc.type === 'POD' ? 'Proof of delivery' : 'Shipping receipt'}</div><div class="portal-doc-sub">${doc.type === 'POD' ? 'Signed · tap to view' : 'Paid · tap to view'}</div></div>
    ${icon('chevron-right', 'sm')}
  </div>`).join('');
}

function portalHTML() {
  const allOrders = sortedOrders();
  const orders = S.role === 'customer'
    ? allOrders.filter((order) => order.customer === ROLES.customer.name || order.createdByRole === 'customer')
    : allOrders;
  if (!orders.length) {
    return `<div class="card"><div class="empty">${icon('box')}<strong>No shipments available</strong><span>Create an order first.</span></div></div>`;
  }
  if (!getOrder(S.portalOrder)) S.portalOrder = orders[0].id;
  const order = getOrder(S.portalOrder) || orders[0];
  const wh = getWarehouse(order.warehouseId);
  const vehicle = getVehicle(order.vehicleId);
  const openEx = exceptionForOrder(order.id);
  const stage = order.status === 'Exception' ? order.progress : STATUS[order.status].stage;
  const trail = [...order.timeline].reverse().slice(0, 7);
  const docs = docsFor(order.id);
  const pod = docs.find((doc) => doc.type === 'POD');
  const notifications = alertsFor(order.id).slice(0, 4);
  const delivered = order.status === 'Delivered';
  const onHold = order.status === 'Exception';

  let etaMain = '—';
  let etaSubText = '';
  if (delivered) {
    etaMain = 'Delivered';
    etaSubText = order.deliveredAt ? `${fmtDateTime(order.deliveredAt)} · signed` : 'Signature on file';
  } else if (onHold) {
    etaMain = 'On hold';
    etaSubText = 'Our team is resolving an exception';
  } else {
    etaMain = fmtTime(order.etaTs);
    etaSubText = `${fmtEta(order.etaTs)} · ${relTime(order.etaTs)}`;
  }

  return `
  <section class="portal-hero">
    <div class="portal-brand">
      <span class="brand-mark">${icon('box')}</span>
      NexusLogix <em>Customer portal</em>
    </div>
    <h2>Track every parcel.<br>No phone calls needed.</h2>
    <p>Live status, automatic SMS &amp; email updates, and digital proof of delivery — all in one place.</p>
    <div class="track-form">
      <select class="select" id="portal-order-select" aria-label="Choose a shipment to track">
        ${orders.map((o) => `<option value="${o.id}" ${o.id === order.id ? 'selected' : ''}>${o.id} · ${esc(o.customer)} · ${esc(o.district)}</option>`).join('')}
      </select>
      <button class="btn primary" data-act="portal-refresh">${icon('search')}Track</button>
      <button class="btn ghost" data-act="book-delivery">${icon('plus')}Book a delivery</button>
    </div>
  </section>

  <div class="portal-grid">
    <div class="portal-main">
      <section class="card">
        <div class="track-head">
          <div>
            <div class="track-number">${esc(order.id)}</div>
            <div class="track-sub">${esc(order.customer)} · ${esc(order.district)} · ${order.weight} kg</div>
            <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">${statusPill(order.status)}${priorityPill(order.priority)}<span class="chip">${order.items}</span><span class="chip ${order.payment?.status === 'Paid' ? 'teal' : 'amber'}">${icon('tag', 'sm')}${order.payment?.status || 'Paid'}</span></div>
          </div>
          <div style="margin-left:auto;display:flex;gap:8px;align-items:flex-start">
            <div class="eta-box">
              <div class="eta-label">${delivered ? 'Completed' : onHold ? 'Status' : 'Estimated arrival'}</div>
              <div class="eta-value">${etaMain}</div>
              <div class="eta-sub">${etaSubText}</div>
            </div>
          </div>
        </div>

        ${openEx ? `<div class="exception-banner">${icon('alert')}<div><b>Delivery exception open (${esc(openEx.type)})</b><br>${esc(openEx.notes)}</div></div>` : ''}

        ${portalProgress(order)}

        <div class="timeline">
          ${trail.map((item, index) => `<div class="tl-item">
            <span class="tl-dot"></span>
            <div style="min-width:0;flex:1">
              <div class="tl-head"><span class="tl-title">${esc(item.status)}</span><span class="tl-time">${fmtEta(item.ts)}</span></div>
              <div class="tl-note">${esc(item.note)}</div>
            </div>
          </div>`).join('')}
        </div>

        <div class="portal-map">
          <div class="map-wrap">
            ${mapSVG({
              id: 'portal',
              orders: [order],
              focusOrder: order.id,
              focusPath: wh ? [wh.coords, order.coords] : null,
              showWarehouses: true
            })}
            <div class="map-legend">
              <span><i style="background:#2dd4bf"></i>${wh ? esc(wh.code) : 'Hub'}</span>
              <span><i style="background:#fbbf24"></i>Your delivery</span>
              ${vehicle ? `<span><i style="background:${vehicle.color}"></i>${esc(vehicle.id)}</span>` : ''}
            </div>
          </div>
          <div class="map-caption" style="margin-top:8px">
            <span>${wh ? `Dispatched from <strong>${esc(wh.name)}</strong>` : 'Allocation in progress'}</span>
            <span>${vehicle ? `Courier <strong>${esc(vehicle.driver)}</strong> · ${esc(vehicle.plate)}` : 'Courier assigned at dispatch'}</span>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('history')}Shipment history</div>
          <span class="chip">${order.timeline.length} events</span>
        </div>
        <div class="timeline" style="padding-top:13px">
          ${[...order.timeline].reverse().map((item) => `<div class="tl-item">
            <span class="tl-dot"></span>
            <div style="min-width:0;flex:1">
              <div class="tl-head"><span class="tl-title">${esc(item.status)}</span><span class="tl-time">${fmtDateTime(item.ts)}</span></div>
              <div class="tl-note">${esc(item.note)}</div>
            </div>
          </div>`).join('')}
        </div>
      </section>
    </div>

    <aside class="portal-side">
      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('bell')}Automatic updates</div>
          <span class="chip teal">${icon('zap', 'sm')}On</span>
        </div>
        <div class="card-body">
          <div class="toggle-row">
            <span class="toggle-ico">${icon('message')}</span>
            <div class="toggle-info"><div class="toggle-name">SMS notifications</div><div class="toggle-sub">${esc(order.phone)}</div></div>
            <label class="switch"><input type="checkbox" data-act="toggle-notify" data-channel="sms" ${order.notify.sms !== false ? 'checked' : ''} aria-label="SMS notifications"><span></span></label>
          </div>
          <div class="toggle-row">
            <span class="toggle-ico">${icon('mail')}</span>
            <div class="toggle-info"><div class="toggle-name">Email notifications</div><div class="toggle-sub">${esc(order.email)}</div></div>
            <label class="switch"><input type="checkbox" data-act="toggle-notify" data-channel="email" ${order.notify.email !== false ? 'checked' : ''} aria-label="Email notifications"><span></span></label>
          </div>
          <div class="section-label" style="margin-top:9px">Recent alerts</div>
          <div class="alert-feed">
            ${notifications.map((alert) => `<div class="feed-row" style="cursor:pointer" data-act="open-alert" data-id="${alert.id}">
              <span class="feed-icon ${alert.channel.toLowerCase()}">${icon(alert.channel === 'SMS' ? 'message' : 'mail')}</span>
              <div class="feed-main"><div class="feed-title">${esc(alert.subject)}</div><div class="feed-sub">${relTime(alert.ts)} · ${esc(alert.recipient)}</div></div>
            </div>`).join('')}
          </div>
          <div class="notice" style="margin-top:9px">${icon('info')}<div>No need to call support — this page refreshes from the same event stream that sends your alerts.</div></div>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('file')}Your documents</div>
          <span class="chip">${docs.length}</span>
        </div>
        <div class="card-body">${portalDocsHTML(order)}</div>
      </section>

      <section class="card help-card">
        <h4>Need to change something?</h4>
        <p>Report a delivery issue and the exception workflow starts automatically — no phone queue.</p>
        <button class="btn primary" style="width:100%" data-act="report-issue" data-id="${esc(order.id)}">${icon('alert')}Report an issue</button>
        <div class="support-chips">
          <button class="support-chip" data-act="request-change" data-kind="Reschedule delivery">Reschedule</button>
          <button class="support-chip" data-act="request-change" data-kind="Change address">Change address</button>
          <button class="support-chip" data-act="request-change" data-kind="Leave with concierge">Leave with concierge</button>
        </div>
      </section>
    </aside>
  </div>`;
}

/* -------------------------------------------------------------------------
   App shell
   ------------------------------------------------------------------------- */

const VIEW_RENDERERS = {
  dashboard: dashboardHTML,
  orders: ordersHTML,
  supplier: supplierHTML,
  warehouses: warehousesHTML,
  fleet: fleetHTML,
  driver: driverHTML,
  exceptions: exceptionsHTML,
  audit: auditHTML,
  documents: documentsHTML,
  portal: portalHTML,
  system: systemHTML
};

function canAccess(view, roleId = S.role) {
  const role = ROLES[roleId] || ROLES.admin;
  return role.pages.includes(view);
}

function currentRole() {
  return ROLES[S.role] || ROLES.admin;
}

function switchRole(roleId) {
  const role = ROLES[roleId];
  if (!role) return;
  S.role = roleId;
  S.view = role.home;
  S.sidebarOpen = false;
  closeModal();
  closeAlerts();
  closeDrawer();
  if (roleId === 'driver') S.driverVehicle = 'V-04';
  if (roleId === 'customer' && getOrder('SL-24081')) S.portalOrder = 'SL-24081';
  renderAll();
  window.scrollTo({ top: 0, behavior: 'auto' });
  const toastRoot = $('#toast-root');
  if (toastRoot) toastRoot.innerHTML = '';
  toast(`Now viewing as ${role.label} · ${role.name}`);
}

function sidebarHTML() {
  const m = metrics();
  const role = currentRole();
  const groups = [
    {
      label: 'Operations',
      items: [
        { view: 'dashboard', label: 'Overview', icon: 'grid' },
        { view: 'orders', label: 'Orders', icon: 'box', badge: m.active.length, tone: 'neutral' },
        { view: 'warehouses', label: 'Warehouse', icon: 'warehouse', badge: m.pending.length || null },
        { view: 'fleet', label: 'Dispatch board', icon: 'truck', badge: m.activeVehicles.length, tone: 'neutral' },
        { view: 'driver', label: 'Driver app', icon: 'route' }
      ]
    },
    {
      label: 'Customer service',
      items: [
        { view: 'supplier', label: 'Supplier portal', icon: 'tag' },
        { view: 'portal', label: 'Customer portal', icon: 'user' },
        { view: 'exceptions', label: 'Exceptions', icon: 'alert', badge: m.exceptions.length || null }
      ]
    },
    {
      label: 'Governance',
      items: [
        { view: 'audit', label: 'Audit trail', icon: 'history' },
        { view: 'documents', label: 'Documents', icon: 'file', badge: visibleDocuments().length, tone: 'neutral' },
        { view: 'system', label: 'System architecture', icon: 'shield' }
      ]
    }
  ]
    .map((group) => ({ ...group, items: group.items.filter((item) => canAccess(item.view)) }))
    .filter((group) => group.items.length);

  return `<aside class="sidebar ${S.sidebarOpen ? 'open' : ''}" aria-label="Main navigation">
    <div class="brand">
      <span class="brand-mark">${icon('box')}</span>
      <div>
        <div class="brand-name">NEXUS<span>LOGIX</span></div>
        <div class="brand-sub">LMS · Group 19</div>
      </div>
      <button class="icon-btn sidebar-close" data-act="toggle-sidebar" aria-label="Close navigation">${icon('x')}</button>
    </div>
    <div class="role-context">
      <span class="role-context-avatar" style="--role-color:${role.color}">${role.initials}</span>
      <div><strong>${esc(role.name)}</strong><span>${esc(role.label)} · RBAC profile</span></div>
    </div>
    <nav class="nav-scroll">
      ${groups.map((group) => `<div class="nav-section">
        <div class="nav-label">${esc(group.label)}</div>
        ${group.items.map((item) => `<button class="nav-item ${S.view === item.view ? 'active' : ''}" data-act="nav" data-view="${item.view}">
          ${icon(item.icon)}
          <span>${esc(item.label)}</span>
          ${item.badge ? `<span class="nav-badge ${item.tone === 'neutral' ? 'neutral' : ''}">${item.badge}</span>` : ''}
        </button>`).join('')}
      </div>`).join('')}
    </nav>
    <div class="sidebar-foot">
      <div class="sidebar-status">
        <span class="live-dot"></span>
        <div><strong>All systems operational</strong><span>5 hubs · 6 vehicles · Group 19 demo</span></div>
      </div>
      <button class="nav-item" data-act="demo-guide">${icon('info')}<span>Demo guide</span></button>
      <button class="nav-item" data-act="reset-demo">${icon('refresh')}<span>Reset demo data</span></button>
    </div>
  </aside>`;
}

function topbarHTML() {
  const page = PAGES[S.view] || PAGES.dashboard;
  const unread = unreadAlerts();
  const role = currentRole();
  return `
    <button class="icon-btn menu-toggle" data-act="toggle-sidebar" aria-label="Toggle navigation">${icon('menu')}</button>
    <div class="page-heading">
      <div class="page-title">${esc(page[0])}</div>
      <div class="page-sub">${esc(page[1])}</div>
    </div>
    <div class="topbar-actions">
      <span class="project-chip">Group 19 · SE Project</span>
      <label class="role-switch" title="Role-based access control demo">
        <span class="role-switch-dot" style="background:${role.color}"></span>
        <span class="role-switch-label">View as</span>
        <select id="role-select" aria-label="Switch demo role">
          ${Object.entries(ROLES).map(([id, item]) => `<option value="${id}" ${S.role === id ? 'selected' : ''}>${esc(item.label)}</option>`).join('')}
        </select>
      </label>
      <button class="icon-btn" data-act="toggle-alerts" aria-label="Notifications">
        ${icon('bell')}
        ${unread ? `<span class="ping">${unread > 9 ? '9+' : unread}</span>` : ''}
      </button>
      <div class="avatar" title="${esc(role.name)} · ${esc(role.label)}" style="border-color:${role.color}55;color:${role.color}">${role.initials}</div>
    </div>`;
}

function renderShell() {
  $('#sidebar-root').innerHTML = sidebarHTML();
  $('#topbar-root').innerHTML = topbarHTML();
}

function renderView() {
  if (!canAccess(S.view)) S.view = currentRole().home;
  const renderer = VIEW_RENDERERS[S.view] || dashboardHTML;
  $('#view').innerHTML = renderer();
}

function renderAll() {
  if (!canAccess(S.view)) S.view = currentRole().home;
  renderShell();
  renderView();
  if (S.drawer) renderDrawer();
  else $('#drawer-root').innerHTML = '';
  if (S.alertsOpen) renderAlertsPanel();
  else $('#alerts-root').innerHTML = '';
}

function navigate(view) {
  if (!PAGES[view]) return;
  if (!canAccess(view)) {
    toast(`${currentRole().label} does not have permission to open that workspace.`, 'warn');
    return;
  }
  S.view = view;
  S.sidebarOpen = false;
  closeModal();
  closeAlerts();
  closeDrawer();
  window.scrollTo({ top: 0, behavior: 'auto' });
  renderAll();
}

/* -------------------------------------------------------------------------
   Order drawer
   ------------------------------------------------------------------------- */

function openOrderDrawer(orderId, tab = 'Tracking') {
  const order = getOrder(orderId);
  if (!order) return;
  if ($('#modal-root') && $('#modal-root').innerHTML) closeModal();
  S.drawer = { orderId, tab };
  S.alertsOpen = false;
  $('#alerts-root').innerHTML = '';
  renderDrawer();
}

function closeDrawer() {
  S.drawer = null;
  $('#drawer-root').innerHTML = '';
}

function drawerTimeline(order) {
  return [...order.timeline].reverse().slice(0, 8).map((item) => `<div class="tl-item">
    <span class="tl-dot"></span>
    <div style="min-width:0;flex:1">
      <div class="tl-head"><span class="tl-title">${esc(item.status)}</span><span class="tl-time">${fmtDateTime(item.ts)}</span></div>
      <div class="tl-note">${esc(item.note)}</div>
    </div>
  </div>`).join('');
}

function drawerDocs(order) {
  const docs = docsFor(order.id);
  if (!docs.length) {
    return `<div class="empty" style="padding:26px 10px">${icon('file')}<strong>No documents yet</strong><span>Capture a POD signature or upload a receipt.</span></div>`;
  }
  return `<div class="doc-list">
    ${docs.map((doc) => `<div class="doc-list-item" data-act="view-doc" data-id="${doc.id}">
      <span class="doc-list-thumb">${doc.dataUrl && doc.dataUrl.startsWith('data:image') ? `<img src="${doc.dataUrl}" alt="">` : icon('file')}</span>
      <div style="min-width:0;flex:1">
        <div class="doc-list-name">${esc(doc.name)}</div>
        <div class="doc-list-sub">${esc(doc.type)} · ${fmtDate(doc.ts)} · ${friendlySize(doc.size)}</div>
      </div>
      <div class="doc-list-actions">
        <button class="icon-btn" data-act="download-doc" data-id="${doc.id}" title="Download">${icon('download')}</button>
      </div>
    </div>`).join('')}
  </div>`;
}

function drawerAlerts(order) {
  const alerts = alertsFor(order.id);
  if (!alerts.length) return `<div class="empty" style="padding:26px 10px">${icon('bell')}<strong>No alerts sent yet</strong><span>Status changes trigger SMS and email automatically.</span></div>`;
  return `${alerts.map((alert) => `<div class="alert-card ${alert.read ? '' : 'unread'}" data-act="open-alert" data-id="${alert.id}">
    <div class="alert-card-top">${channelBadge(alert.channel)}<span class="alert-card-time">${relTime(alert.ts)}</span></div>
    <div class="alert-card-sub">${esc(alert.subject)}</div>
    <div class="alert-card-body">${esc(alert.body)}</div>
  </div>`).join('')}`;
}

function drawerAudit(order) {
  const entries = auditFor(order.id).slice(0, 20);
  if (!entries.length) return `<div class="empty" style="padding:26px 10px">${icon('history')}<strong>No audit events</strong><span>Changes to this shipment will appear here.</span></div>`;
  return `<div class="doc-list">
    ${entries.map((entry) => `<div class="doc-list-item" style="cursor:default">
      <span class="who-avatar">${initials(entry.actor.replace('Operations console', 'OP').replace('Allocation engine', 'AE').replace('Notification service', 'NS'))}</span>
      <div style="min-width:0;flex:1">
        <div class="doc-list-name">${esc(entry.action)}</div>
        <div class="doc-list-sub">${esc(entry.details)}</div>
      </div>
      <div class="cell-sub" style="white-space:nowrap">${fmtTime(entry.ts)}<br>${fmtDate(entry.ts)}</div>
    </div>`).join('')}
  </div>`;
}

function renderDrawer() {
  const root = $('#drawer-root');
  if (!S.drawer) { root.innerHTML = ''; return; }
  const order = getOrder(S.drawer.orderId);
  if (!order) { closeDrawer(); return; }
  const wh = getWarehouse(order.warehouseId);
  const vehicle = getVehicle(order.vehicleId);
  const docs = docsFor(order.id);
  const ex = exceptionForOrder(order.id);
  const tab = S.drawer.tab;
  const tabs = ['Tracking', 'Documents', 'Alerts', 'Audit'];

  let footer = canAccess('portal') ? `<button class="btn ghost sm" data-act="open-portal" data-id="${order.id}">${icon('external')}Customer portal</button>` : '';
  if (order.status !== 'Delivered') {
    if (!ex) footer += `<button class="btn ghost sm" data-act="report-exception" data-id="${order.id}">${icon('alert')}Report issue</button>`;
  }
  if (order.status === 'Pending') footer += `<button class="btn primary sm" data-act="advance-order" data-id="${order.id}">${icon('zap')}Allocate now</button>`;
  else if (order.status === 'Out for delivery') footer += `<button class="btn primary sm" data-act="open-signature" data-id="${order.id}">${icon('pen')}Complete delivery</button>`;
  else if (order.status !== 'Delivered' && order.status !== 'Exception') footer += `<button class="btn primary sm" data-act="advance-order" data-id="${order.id}">${icon('chevron-right')}Advance status</button>`;
  else if (order.status === 'Delivered') footer += order.podDocId ? `<button class="btn primary sm" data-act="view-doc" data-id="${order.podDocId}">${icon('file')}View POD</button>` : `<button class="btn primary sm" data-act="open-signature" data-id="${order.id}">${icon('pen')}Add POD</button>`;
  else if (order.status === 'Exception' && canAccess('exceptions')) footer += `<button class="btn primary sm" data-act="nav" data-view="exceptions">${icon('alert')}Open workflow</button>`;

  root.innerHTML = `<div class="drawer-overlay" id="drawer-overlay">
    <aside class="drawer" role="dialog" aria-modal="true" aria-label="Shipment ${esc(order.id)}">
      <div class="drawer-head">
        <div style="min-width:0">
          <div class="drawer-title">${esc(order.id)} ${statusPill(order.status)}</div>
          <div class="drawer-sub">${esc(order.customer)} · ${esc(order.district)} · created ${fmtDateTime(order.createdAt)}</div>
        </div>
        <button class="icon-btn" data-act="close-drawer" aria-label="Close">${icon('x')}</button>
      </div>
      <div class="drawer-tabs">
        ${tabs.map((name) => `<button class="drawer-tab ${tab === name ? 'active' : ''}" data-act="drawer-tab" data-tab="${name}">${name}${name === 'Documents' && docs.length ? ` (${docs.length})` : ''}${name === 'Alerts' && alertsFor(order.id).length ? ` (${alertsFor(order.id).length})` : ''}</button>`).join('')}
      </div>
      <div class="drawer-body">
        ${tab === 'Tracking' ? `
          ${ex ? `<div class="notice red" style="margin-bottom:13px">${icon('alert')}<div><b>${esc(ex.type)}</b> · case ${esc(ex.id)} in ${esc(EX_STAGES[ex.stage]).toLowerCase()}. ${esc(ex.notes)}</div></div>` : ''}
          <div class="meta-grid">
            <div class="meta"><div class="meta-label">Customer</div><div class="meta-value">${esc(order.customer)}</div></div>
            <div class="meta"><div class="meta-label">Contact</div><div class="meta-value mono">${esc(order.phone)}</div></div>
            <div class="meta"><div class="meta-label">Route</div><div class="meta-value">${wh ? `${esc(wh.code)} ${esc(wh.district)}` : 'Awaiting allocation'} → ${esc(order.district)}</div></div>
            <div class="meta"><div class="meta-label">ETA</div><div class="meta-value">${order.status === 'Delivered' ? fmtDateTime(order.deliveredAt) : fmtEta(order.etaTs)}</div></div>
            <div class="meta"><div class="meta-label">Vehicle / driver</div><div class="meta-value">${vehicle ? `${esc(vehicle.id)} · ${esc(vehicle.driver)}` : 'Not dispatched'}</div></div>
            <div class="meta"><div class="meta-label">Weight / priority</div><div class="meta-value">${order.weight} kg · ${esc(order.priority)}</div></div>
            <div class="meta"><div class="meta-label">Contents</div><div class="meta-value">${esc(order.items)}</div></div>
            <div class="meta"><div class="meta-label">SKU / quantity</div><div class="meta-value mono">${esc(order.sku || '—')} · ${order.qty || 1} unit${(order.qty || 1) === 1 ? '' : 's'}</div></div>
            <div class="meta"><div class="meta-label">Supplier</div><div class="meta-value">${esc(order.supplier || 'Nexus Retail')}</div></div>
            <div class="meta"><div class="meta-label">Stock at hub</div><div class="meta-value">${wh && order.sku ? `${num(stockFor(wh.id, order.sku))} units` : 'Not allocated'}</div></div>
            <div class="meta"><div class="meta-label">Payment</div><div class="meta-value">${order.payment ? `${esc(order.payment.status)} · ${esc(order.payment.method)}` : 'Paid'}</div></div>
            <div class="meta"><div class="meta-label">Declared value</div><div class="meta-value">${money(order.value)}</div></div>
          </div>
          <div class="section-label">Live progress</div>
          ${portalProgress(order)}
          <div class="section-label">Tracking events</div>
          <div class="timeline">${drawerTimeline(order)}</div>
        ` : ''}
        ${tab === 'Documents' ? `
          <div class="notice" style="margin-bottom:12px">${icon('shield')}<div>Digital POD signatures and receipts are attached to this shipment file and visible to the customer instantly.</div></div>
          ${drawerDocs(order)}
          <div class="inline-actions">
            <button class="btn sm" data-act="open-signature" data-id="${order.id}">${icon('pen')}Capture signature</button>
            <button class="btn sm" data-act="upload-doc" data-id="${order.id}">${icon('upload')}Upload receipt</button>
          </div>
        ` : ''}
        ${tab === 'Alerts' ? `
          <div class="notice" style="margin-bottom:9px">${icon('bell')}<div>Every status change sends an SMS and email to the customer automatically.</div></div>
          ${drawerAlerts(order)}
        ` : ''}
        ${tab === 'Audit' ? drawerAudit(order) : ''}
      </div>
      <div class="drawer-foot">${footer}</div>
    </aside>
  </div>`;
}

/* -------------------------------------------------------------------------
   Alert side panel
   ------------------------------------------------------------------------- */

function toggleAlertsPanel() {
  S.alertsOpen = !S.alertsOpen;
  if (S.alertsOpen) renderAlertsPanel();
  else $('#alerts-root').innerHTML = '';
}

function closeAlerts() {
  S.alertsOpen = false;
  $('#alerts-root').innerHTML = '';
}

function renderAlertsPanel() {
  if (!S.alertsOpen) { $('#alerts-root').innerHTML = ''; return; }
  const alerts = visibleAlerts().slice(0, 45);
  $('#alerts-root').innerHTML = `<div class="alerts-overlay" id="alerts-overlay">
    <aside class="alerts-panel" role="dialog" aria-modal="true" aria-label="Notifications">
      <div class="alerts-head">
        <span class="kpi-icon" style="--kpi:#a78bfa;--kpi-bg:rgba(167,139,250,.09);--kpi-border:rgba(167,139,250,.18)">${icon('bell')}</span>
        <div><h3>Customer alerts</h3><span class="card-sub">${unreadAlerts()} unread · SMS + email</span></div>
        <button class="btn sm ghost" data-act="mark-alerts-read">Mark all read</button>
        <button class="icon-btn" data-act="toggle-alerts" aria-label="Close alerts">${icon('x')}</button>
      </div>
      <div class="alerts-body">
        ${alerts.length ? alerts.map((alert) => `<div class="alert-card ${alert.read ? '' : 'unread'}" data-act="open-alert" data-id="${alert.id}">
          <div class="alert-card-top">${channelBadge(alert.channel)}<span class="alert-card-time">${relTime(alert.ts)}</span></div>
          <div class="alert-card-sub">${esc(alert.subject)}</div>
          <div class="alert-card-body">${esc(alert.body)}</div>
        </div>`).join('') : `<div class="alert-empty">No alerts yet.<br>Move a shipment to trigger one.</div>`}
      </div>
    </aside>
  </div>`;
}

function markAllAlertsRead() {
  visibleAlerts().forEach((alert) => { alert.read = true; });
  save();
  renderAll();
  toast('All customer alerts marked as read');
}

function openAlert(alertId) {
  const alert = visibleAlerts().find((a) => a.id === alertId);
  if (!alert) return;
  alert.read = true;
  save();
  closeAlerts();
  openOrderDrawer(alert.orderId, 'Alerts');
  renderShell();
}

/* -------------------------------------------------------------------------
   Modal infrastructure
   ------------------------------------------------------------------------- */

function showModal({ title, subtitle = '', body, footer = '', size = '', iconName = '' }) {
  $('#modal-root').innerHTML = `<div class="modal-overlay" id="modal-overlay">
    <section class="modal ${size}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal-head">
        ${iconName ? `<span class="kpi-icon" style="--kpi:#5eead4;--kpi-bg:rgba(45,212,191,.08);--kpi-border:rgba(45,212,191,.16)">${icon(iconName)}</span>` : ''}
        <div style="min-width:0;flex:1"><h3>${esc(title)}</h3>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}</div>
        <button class="icon-btn" data-act="close-modal" aria-label="Close">${icon('x')}</button>
      </div>
      <div class="modal-body">${body}</div>
      ${footer ? `<div class="modal-foot">${footer}</div>` : ''}
    </section>
  </div>`;
}

function closeModal() {
  stopScannerCamera();
  S.signatureInk = false;
  $('#modal-root').innerHTML = '';
}

/* -------------------------------------------------------------------------
   New order
   ------------------------------------------------------------------------- */

function newOrderModal(preferredSupplier = null, options = {}) {
  const customerMode = options.mode === 'customer';
  showModal({
    title: customerMode ? 'Book a delivery' : 'Supplier portal intake',
    subtitle: customerMode
      ? 'Tell us what to move — stock, hub and route are assigned automatically.'
      : 'Supplier order in · allocation happens automatically on save.',
    iconName: 'plus',
    size: 'wide',
    body: `<form id="new-order-form">
      <input type="hidden" name="channel" value="${customerMode ? 'Customer portal' : 'Supplier portal'}">
      <div class="form-grid">
        <div class="field"><label for="no-customer">Customer name *</label><input class="input" id="no-customer" name="customer" required minlength="2" placeholder="e.g. Wong Mei-ling" value="${customerMode ? 'Chan Ka-yan' : ''}" autocomplete="off"></div>
        <div class="field"><label for="no-phone">Mobile number *</label><input class="input" id="no-phone" name="phone" required value="${customerMode ? '+852 9123 4567' : '+852 '}" autocomplete="off"></div>
        <div class="field"><label for="no-email">Email address *</label><input class="input" id="no-email" name="email" type="email" required placeholder="customer@example.com" value="${customerMode ? 'kayan.chan@example.com' : ''}" autocomplete="off"></div>
        <div class="field"><label for="no-district">Delivery district *</label>
          <select class="select" id="no-district" name="district" required>
            ${Object.keys(DISTRICTS).sort().map((name) => `<option value="${esc(name)}" ${customerMode && name === 'Central' ? 'selected' : ''}>${esc(name)} · ${esc(DISTRICTS[name].region)}</option>`).join('')}
          </select>
        </div>
        ${customerMode
          ? `<input type="hidden" name="supplier" value="Customer direct">
             <div class="field"><label>Fulfilment</label><input class="input" value="Auto-assigned by allocation engine" disabled></div>`
          : `<div class="field"><label for="no-supplier">Supplier *</label>
              <select class="select" id="no-supplier" name="supplier" required>
                ${SUPPLIERS.map((name) => `<option ${name === preferredSupplier ? 'selected' : ''}>${esc(name)}</option>`).join('')}
              </select>
            </div>`}
        <div class="field"><label for="no-priority">Priority</label>
          <select class="select" id="no-priority" name="priority">
            <option>Normal</option><option>High</option><option>Urgent</option>
          </select>
        </div>
        <div class="field"><label for="no-sku">Product / SKU *</label>
          <select class="select" id="no-sku" name="sku" required>
            ${PRODUCTS.map((product) => `<option value="${product.sku}">${product.sku} · ${esc(product.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label for="no-qty">Quantity *</label><input class="input" id="no-qty" name="qty" type="number" min="1" max="99" step="1" value="1" required></div>
        <div class="field"><label for="no-weight">Total weight (kg) *</label><input class="input" id="no-weight" name="weight" type="number" min="0.1" max="500" step="0.1" value="2.5" required></div>
        <div class="field"><label for="no-value">Declared value (HK$)</label><input class="input" id="no-value" name="value" type="number" min="0" step="1" value="1200"></div>
        <div class="full">
          <div class="notice">${icon('zap')}<div><b>Automatic allocation:</b> the engine checks <b>stock at each hub</b>, free parcel slots and distance, then sends the customer an SMS and email confirmation. No manual routing step.</div></div>
        </div>
      </div>
    </form>`,
    footer: `<button class="btn ghost" data-act="close-modal">Cancel</button><button class="btn primary" type="submit" form="new-order-form">${icon('plus')}${customerMode ? 'Book delivery' : 'Create & auto-allocate'}</button>`
  });
}

/* -------------------------------------------------------------------------
   Exceptions
   ------------------------------------------------------------------------- */

function exceptionModal(prefillOrderId = null) {
  const eligible = DB.orders.filter((o) => o.status !== 'Delivered' && !exceptionForOrder(o.id));
  if (prefillOrderId) {
    const target = getOrder(prefillOrderId);
    if (target && !eligible.some((o) => o.id === prefillOrderId)) {
      const open = exceptionForOrder(prefillOrderId);
      const reason = target.status === 'Delivered'
        ? 'This shipment has already been delivered. After-sales support cannot open a delivery exception on a completed shipment.'
        : open
          ? `This shipment already has an open case (${open.id}) in ${EX_STAGES[open.stage].toLowerCase()}. Continue from the Exceptions page.`
          : 'This shipment is not eligible for a new exception right now.';
      showModal({
        title: 'Exception not available',
        subtitle: `${target.id} · ${target.customer}`,
        iconName: 'shield',
        size: 'narrow',
        body: `<div class="notice red">${icon('alert')}<div>${esc(reason)}</div></div>`,
        footer: `<button class="btn ghost" data-act="close-modal">Close</button>${open ? `<button class="btn primary" data-act="nav" data-view="exceptions">${icon('alert')}Open exceptions</button>` : ''}`
      });
      return;
    }
  }
  if (!eligible.length) {
    showModal({
      title: 'No eligible shipments',
      subtitle: 'All open shipments already have a case.',
      iconName: 'shield',
      body: `<div class="empty">${icon('check')}<strong>Nothing to flag</strong><span>Delivered shipments cannot be flagged as exceptions.</span></div>`,
      footer: `<button class="btn ghost" data-act="close-modal">Close</button>`
    });
    return;
  }
  const selected = prefillOrderId && eligible.some((o) => o.id === prefillOrderId) ? prefillOrderId : eligible[0].id;
  showModal({
    title: 'Report an exception',
    subtitle: 'This opens a tracked workflow and notifies the customer automatically.',
    iconName: 'alert',
    body: `<form id="exception-form">
      <div class="form-grid">
        <div class="field full"><label for="ex-order">Shipment *</label>
          <select class="select" id="ex-order" name="orderId" required>
            ${eligible.map((order) => `<option value="${order.id}" ${order.id === selected ? 'selected' : ''}>${order.id} · ${esc(order.customer)} · ${esc(order.district)}</option>`).join('')}
          </select>
        </div>
        <div class="field full"><label for="ex-type">Exception type *</label>
          <select class="select" id="ex-type" name="type" required>
            <option>Failed delivery</option>
            <option>Damaged item</option>
            <option>Lost in transit</option>
            <option>Address issue</option>
            <option>Customer request</option>
          </select>
        </div>
        <div class="field full"><label for="ex-notes">What happened? *</label>
          <textarea class="textarea" id="ex-notes" name="notes" required minlength="8" placeholder="e.g. Recipient unavailable; concierge could not accept the parcel."></textarea>
          <span class="hint">The notes appear in the audit trail and the customer's tracking page.</span>
        </div>
        <div class="full"><div class="notice warn">${icon('alert')}<div><b>Workflow:</b> Reported → Triage → Resolution → Closed. The customer is notified at each step, and the shipment is paused while the case is open.</div></div></div>
      </div>
    </form>`,
    footer: `<button class="btn ghost" data-act="close-modal">Cancel</button><button class="btn primary" type="submit" form="exception-form">${icon('alert')}Open case</button>`
  });
}

function resolutionModal(exId) {
  const ex = getException(exId);
  if (!ex) return;
  showModal({
    title: 'Set resolution',
    subtitle: `${ex.id} · choose how the case should be resolved.`,
    iconName: 'check',
    body: `<form id="resolution-form">
      <input type="hidden" name="exceptionId" value="${esc(ex.id)}">
      <div class="radio-list">
        <label class="radio-card"><input type="radio" name="resolution" value="redeliver" checked>
          <div><div class="radio-title">Redeliver next business day</div><div class="radio-sub">Automatic reattempt scheduled for tomorrow 10:00–12:00. Customer gets an SMS with the new window.</div></div>
        </label>
        <label class="radio-card"><input type="radio" name="resolution" value="replacement">
          <div><div class="radio-title">Dispatch replacement</div><div class="radio-sub">Priority replacement is released from the nearest hub, with a fresh ETA and tracking link.</div></div>
        </label>
        <label class="radio-card"><input type="radio" name="resolution" value="return">
          <div><div class="radio-title">Return to warehouse</div><div class="radio-sub">Parcel is recalled for inspection and the refund workflow starts. Stock is restored at the origin hub.</div></div>
        </label>
      </div>
      <div class="notice" style="margin-top:12px">${icon('info')}<div>After choosing a resolution, close the case from the exception card to put the shipment back on route.</div></div>
    </form>`,
    footer: `<button class="btn ghost" data-act="close-modal">Cancel</button><button class="btn primary" type="submit" form="resolution-form">${icon('check')}Confirm resolution</button>`
  });
}

/* -------------------------------------------------------------------------
   Signature / proof of delivery
   ------------------------------------------------------------------------- */

function signatureModal(orderId = null) {
  let order = getOrder(orderId);
  if (!order) order = DB.orders.find((o) => o.status === 'Out for delivery') || DB.orders[0];
  if (!order) { toast('Create an order first.', 'warn'); return; }
  const canDeliver = order.status !== 'Delivered' && order.status !== 'Exception';
  showModal({
    title: 'Capture proof of delivery',
    subtitle: `${order.id} · ${order.customer} · ${order.district}`,
    iconName: 'pen',
    size: 'wide',
    body: `<form id="pod-form">
      <input type="hidden" name="orderId" value="${order.id}">
      <div class="sig-wrap" id="sig-wrap">
        <canvas id="sig-canvas" class="sig-canvas" width="620" height="220" aria-label="Signature pad"></canvas>
        <div class="sig-hint">Sign here with mouse, finger or stylus</div>
      </div>
      <div class="sig-tools"><span>Signature is stored as an image on the shipment record.</span><button class="btn-link" data-act="clear-signature" type="button">Clear</button></div>
      <div class="form-grid" style="margin-top:13px">
        <div class="field"><label for="pod-signer">Signed by *</label><input class="input" id="pod-signer" name="signer" required value="${esc(order.customer)}" autocomplete="off"></div>
        <div class="field"><label for="pod-rel">Relationship</label>
          <select class="select" id="pod-rel" name="relationship"><option>Recipient</option><option>Concierge</option><option>Family member</option><option>Colleague</option></select>
        </div>
        ${canDeliver ? `<label class="radio-card full" style="grid-column:1/-1"><input type="checkbox" name="markDelivered" ${order.status === 'Out for delivery' || S.role === 'driver' ? 'checked' : ''}><div><div class="radio-title">Mark shipment as delivered</div><div class="radio-sub">Updates the status, sends the customer an email with the signed POD and closes the delivery task.</div></div></label>` : ''}
        ${order.status === 'Exception' ? `<div class="notice red full" style="grid-column:1/-1">${icon('alert')}<div>This shipment has an open exception. Close the case before capturing a delivery.</div></div>` : ''}
      </div>
    </form>`,
    footer: `<button class="btn ghost" data-act="close-modal">Cancel</button><button class="btn primary" type="submit" form="pod-form">${icon('pen')}Save proof of delivery</button>`
  });
  setTimeout(initSignaturePad, 20);
}

function initSignaturePad() {
  const canvas = $('#sig-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#10233a';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  S.signatureInk = false;

  let drawing = false;
  let last = null;
  const point = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height)
    };
  };
  const start = (event) => {
    event.preventDefault();
    drawing = true;
    last = point(event);
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(event.pointerId); } catch (err) { /* ignore */ }
    }
  };
  const move = (event) => {
    if (!drawing) return;
    event.preventDefault();
    const p = point(event);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last = p;
    S.signatureInk = true;
    $('#sig-wrap')?.classList.add('has-ink');
  };
  const end = () => { drawing = false; last = null; };

  canvas.addEventListener('pointerdown', start);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointerleave', end);
  canvas.addEventListener('pointercancel', end);
}

function clearSignature() {
  const canvas = $('#sig-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  S.signatureInk = false;
  $('#sig-wrap')?.classList.remove('has-ink');
}

/* -------------------------------------------------------------------------
   Uploads
   ------------------------------------------------------------------------- */

function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function shrinkImage(file, maxSize = 1200) {
  const original = await fileToDataURL(file);
  const img = await loadImage(original);
  const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { dataUrl: canvas.toDataURL('image/jpeg', 0.82), width: canvas.width, height: canvas.height };
}

function uploadModal(orderId = null) {
  const order = getOrder(orderId) || sortedOrders()[0];
  if (!order) { toast('Create an order first.', 'warn'); return; }
  showModal({
    title: 'Upload a document',
    subtitle: 'Attach a receipt, delivery photo or signed note to the shipment file.',
    iconName: 'upload',
    body: `<form id="upload-form">
      <div class="form-grid">
        <div class="field full"><label for="up-order">Shipment *</label>
          <select class="select" id="up-order" name="orderId" required>
            ${sortedOrders().map((o) => `<option value="${o.id}" ${o.id === order.id ? 'selected' : ''}>${o.id} · ${esc(o.customer)} · ${esc(o.district)}</option>`).join('')}
          </select>
        </div>
        <div class="field full"><label for="up-type">Document type *</label>
          <select class="select" id="up-type" name="type" required>
            <option value="Receipt">Receipt</option>
            <option value="POD">Proof of delivery</option>
            <option value="Photo">Delivery photo</option>
            <option value="Other">Other document</option>
          </select>
        </div>
        <div class="field full"><label>File *</label>
          <div class="file-drop">
            ${icon('upload')}
            <div><b>Choose a file</b> or drop it here</div>
            <div style="font-size:9.5px;margin-top:2px">Images are compressed automatically · max 2 MB</div>
            <input type="file" id="up-file" name="file" accept="image/*,.pdf">
          </div>
          <div class="file-name" id="up-file-name"></div>
        </div>
      </div>
      <div class="notice" style="margin-top:12px">${icon('shield')}<div>The document is attached immediately and becomes visible in the customer portal and audit trail.</div></div>
    </form>`,
    footer: `<button class="btn ghost" data-act="close-modal">Cancel</button><button class="btn primary" type="submit" form="upload-form">${icon('upload')}Upload document</button>`
  });
}

/* -------------------------------------------------------------------------
   Document preview
   ------------------------------------------------------------------------- */

function docPreviewModal(docId) {
  const doc = getDoc(docId);
  if (!doc) return;
  const order = getOrder(doc.orderId);
  const isImage = doc.dataUrl && doc.dataUrl.startsWith('data:image');
  showModal({
    title: doc.type === 'POD' ? 'Proof of delivery' : doc.name,
    subtitle: `${order ? order.id : '—'} · ${fmtDateTime(doc.ts)} · uploaded by ${doc.actor}`,
    iconName: 'file',
    size: 'wide',
    body: `<div class="doc-preview">${isImage ? `<img src="${doc.dataUrl}" alt="${esc(doc.name)}">` : `<div class="file-glyph" style="padding:52px 0;background:#0b1727">${icon('file')}<div>${esc(doc.name)}</div><div style="margin-top:4px">${friendlySize(doc.size)} · preview unavailable</div></div>`}</div>
      <div class="preview-meta">
        <span class="chip">${esc(doc.type)}</span>
        <span>${esc(doc.name)}</span>
        <span class="dot-sep">·</span>
        <span>${friendlySize(doc.size)}</span>
        ${order ? `<span class="dot-sep">·</span><button class="btn-link" data-act="open-order" data-id="${order.id}">Open shipment</button>` : ''}
      </div>`,
    footer: `<button class="btn ghost" data-act="close-modal">Close</button><button class="btn primary" data-act="download-doc" data-id="${doc.id}">${icon('download')}Download</button>`
  });
}

function downloadDoc(docId) {
  const doc = getDoc(docId);
  if (!doc) return;
  const a = document.createElement('a');
  a.href = doc.dataUrl;
  a.download = doc.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast(`Downloading ${doc.name}`);
}

function confirmDeleteDocModal(docId) {
  const doc = getDoc(docId);
  if (!doc) return;
  showModal({
    title: 'Delete document?',
    subtitle: 'This removes it from the shipment file and the customer portal.',
    iconName: 'trash',
    size: 'narrow',
    body: `<div class="notice red">${icon('alert')}<div><b>${esc(doc.name)}</b><br>${esc(doc.type)} · ${esc(doc.orderId)} · ${friendlySize(doc.size)}</div></div>
      <p class="form-note" style="margin-top:12px">The deletion is written to the audit trail. This cannot be undone.</p>`,
    footer: `<button class="btn ghost" data-act="close-modal">Cancel</button><button class="btn danger" data-act="confirm-delete-doc" data-id="${doc.id}">${icon('trash')}Delete</button>`
  });
}

/* -------------------------------------------------------------------------
   Scanner
   ------------------------------------------------------------------------- */

function scanModal() {
  S.scanMode = 'handover';
  S.scanBusy = false;
  showModal({
    title: 'Scan a package',
    subtitle: 'Check parcels in at a hub or capture a handover at the door.',
    iconName: 'scan',
    size: 'wide',
    body: `<div class="scan-tabs">
        <button class="scan-tab active" data-act="scan-mode" data-mode="handover">Handover / delivery</button>
        <button class="scan-tab" data-act="scan-mode" data-mode="checkin">Warehouse check-in</button>
      </div>
      <div class="scan-view" id="scan-view">
        <video id="scan-video" autoplay muted playsinline></video>
        <div class="scan-placeholder">
          ${icon('camera')}
          <b id="camera-title">Point the camera at a label</b>
          <span id="camera-note">Camera permission is optional — the demo scanner works without it.</span>
        </div>
        <div class="scan-frame">
          <span class="scan-corner tl"></span><span class="scan-corner tr"></span><span class="scan-corner bl"></span><span class="scan-corner br"></span>
          <span class="scan-line"></span>
        </div>
      </div>
      <div class="scan-result" id="scan-result"></div>
      <div class="field" style="margin-top:12px">
        <label for="scan-code">Barcode / QR / order ID</label>
        <input class="input mono" id="scan-code" value="SL-24081" autocomplete="off" spellcheck="false">
      </div>
      <div class="scan-samples">Try:
        <button class="sample-chip" data-act="sample-code" data-code="SL-24081">SL-24081</button>
        <button class="sample-chip" data-act="sample-code" data-code="SL-24091">SL-24091</button>
        <button class="sample-chip" data-act="sample-code" data-code="SL-24085">SL-24085</button>
      </div>
      <div class="scan-actions">
        <button class="btn ghost" data-act="close-modal">Cancel</button>
        <button class="btn primary" data-act="run-scan" id="scan-run-btn" style="flex:1">${icon('scan')}Scan package</button>
      </div>
      <p class="form-note" style="margin-top:10px" id="scan-help">Handover mode opens the signature pad after a successful scan. Demo scanning is simulated for reliability.</p>`
  });
  setTimeout(startScannerCamera, 80);
}

async function startScannerCamera() {
  const video = $('#scan-video');
  if (!video) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setCameraNote('Camera not supported in this browser', 'Demo scanner is active — enter an order ID below.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
    if (!$('#scan-video')) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    S.cameraStream = stream;
    video.srcObject = stream;
    await video.play();
    $('#scan-view')?.classList.add('camera-on');
    setCameraNote('Camera live', 'Align the barcode inside the frame.');
  } catch (err) {
    setCameraNote('Camera unavailable', 'Demo scanner is active — enter an order ID below.');
  }
}

function setCameraNote(title, note) {
  const titleEl = $('#camera-title');
  const noteEl = $('#camera-note');
  if (titleEl) titleEl.textContent = title;
  if (noteEl) noteEl.textContent = note;
}

function stopScannerCamera() {
  if (S.cameraStream) {
    S.cameraStream.getTracks().forEach((track) => track.stop());
    S.cameraStream = null;
  }
}

function setScanMode(mode) {
  S.scanMode = mode;
  $$('.scan-tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.mode === mode));
  const help = $('#scan-help');
  if (help) {
    help.textContent = mode === 'checkin'
      ? 'Check-in mode moves an allocated parcel to “Picked up” and writes a scan event to the audit trail.'
      : 'Handover mode opens the signature pad after a successful scan. Demo scanning is simulated for reliability.';
  }
  const result = $('#scan-result');
  if (result) { result.className = 'scan-result'; result.textContent = ''; }
}

function findOrderByCode(raw) {
  const cleaned = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!cleaned) return null;
  // Accept a raw ID, a bare numeric suffix, or a tracking URL / QR payload.
  const match = cleaned.match(/SL-\d+/);
  const code = match ? match[0] : cleaned;
  return DB.orders.find((order) => {
    const id = order.id.toUpperCase();
    return id === code || id.replace('SL-', '') === code || id.endsWith(code);
  }) || null;
}

function showScanResult(type, message) {
  const result = $('#scan-result');
  if (!result) return;
  result.className = `scan-result show ${type}`;
  result.textContent = message;
}

async function runScan() {
  if (S.scanBusy) return;
  const input = $('#scan-code');
  const order = findOrderByCode(input ? input.value : '');
  if (!order) {
    showScanResult('err', 'No shipment matches that code. Try one of the sample IDs below.');
    return;
  }
  S.scanBusy = true;
  const scanView = $('#scan-view');
  const button = $('#scan-run-btn');
  scanView?.classList.add('scanning');
  if (button) { button.disabled = true; button.innerHTML = `${icon('scan')}Scanning…`; }
  await sleep(1400);
  scanView?.classList.remove('scanning');
  S.scanBusy = false;
  if (button) { button.disabled = false; button.innerHTML = `${icon('scan')}Scan package`; }

  if (S.scanMode === 'checkin') {
    if (order.status === 'Delivered') { showScanResult('err', `${order.id} is already delivered.`); return; }
    if (order.status === 'Exception') { showScanResult('err', `${order.id} has an open exception — resolve the case first.`); return; }
    if (order.status === 'Out for delivery' || order.status === 'In transit') { showScanResult('err', `${order.id} has already left the hub.`); return; }
    if (order.status === 'Pending') {
      const allocated = allocateOrder(order);
      if (!allocated) { showScanResult('err', 'No warehouse capacity available for this parcel.'); return; }
    }
    const wh = getWarehouse(order.warehouseId);
    setOrderStatus(order, 'Picked up', `Barcode check-in at ${wh ? wh.code : 'hub'} outbound bay`);
    save();
    closeModal();
    renderAll();
    openOrderDrawer(order.id);
    toast(`${order.id} checked in · event written to audit trail`);
    return;
  }

  if (order.status === 'Delivered') { showScanResult('err', `${order.id} is already delivered.`); return; }
  if (order.status === 'Exception') { showScanResult('err', `${order.id} has an open exception — resolve it before handover.`); return; }
  if (order.status === 'Pending') { showScanResult('err', `${order.id} has not been allocated yet — use warehouse check-in first.`); return; }
  closeModal();
  signatureModal(order.id);
  toast(`${order.id} scanned · capture the recipient signature`);
}

/* -------------------------------------------------------------------------
   Demo guide / reset
   ------------------------------------------------------------------------- */

function demoGuideModal() {
  showModal({
    title: 'Demo walkthrough',
    subtitle: 'Five minutes, six flows, one connected logistics system.',
    iconName: 'info',
    size: 'wide',
    body: `<ol class="demo-steps">
      <li class="demo-step"><span class="demo-step-num">1</span><div><div class="demo-step-title">Switch the demo role</div><div class="demo-step-sub">Use <b>View as</b> in the top bar to move between Operations Admin, Dispatcher, Warehouse Manager, Driver and Customer. Navigation and actions follow the role matrix.</div></div></li>
      <li class="demo-step"><span class="demo-step-num">2</span><div><div class="demo-step-title">Create a shipment</div><div class="demo-step-sub">Supplier portal → Submit shipment, or Customer portal → Book a delivery. The engine checks SKU stock, free capacity and distance before reserving stock.</div></div></li>
      <li class="demo-step"><span class="demo-step-num">3</span><div><div class="demo-step-title">Manage inventory</div><div class="demo-step-sub">Warehouse → Inventory watchlist shows low-stock SKUs. Reorder replenishes a hub; allocation queue shows stock vs. capacity.</div></div></li>
      <li class="demo-step"><span class="demo-step-num">4</span><div><div class="demo-step-title">Be the driver</div><div class="demo-step-sub">Driver app → open the next stop, scan the parcel and confirm delivery with a signature. POD and receipt are generated immediately.</div></div></li>
      <li class="demo-step"><span class="demo-step-num">5</span><div><div class="demo-step-title">Dispatch and optimise</div><div class="demo-step-sub">Dispatcher → Smart dispatch and Optimise routes. Compare distance, fuel, labour and cost per stop.</div></div></li>
      <li class="demo-step"><span class="demo-step-num">6</span><div><div class="demo-step-title">Handle an exception</div><div class="demo-step-sub">Open EX-1043, start triage, choose a resolution and close the case. The customer is notified at each step.</div></div></li>
      <li class="demo-step"><span class="demo-step-num">7</span><div><div class="demo-step-title">Show the architecture</div><div class="demo-step-sub">System architecture maps the deck’s layers, integrations, NFR targets, role matrix and validation coverage.</div></div></li>
    </ol>
    <div class="section-label" style="margin-top:16px">Requirement coverage</div>
    <div class="req-list">
      <div class="req-row">${icon('check')}<span><b>Functional scope</b> — place/track orders, stock + capacity allocation, scan, route planning, notifications, exceptions, POD &amp; receipts.</span></div>
      <div class="req-row">${icon('check')}<span><b>Actors / RBAC</b> — Customer, Warehouse Manager, Dispatcher, Driver and Operations Admin with different navigation.</span></div>
      <div class="req-row">${icon('check')}<span><b>Architecture</b> — presentation, application services, data &amp; audit layers with GPS, notification and payment integrations.</span></div>
      <div class="req-row">${icon('check')}<span><b>Project goals</b> — eliminate manual tracking, reduce transport/labour cost, minimise delay.</span></div>
    </div>`,
    footer: `<button class="btn ghost" data-act="close-modal">Close</button><button class="btn primary" data-act="nav" data-view="${currentRole().home}">${icon('user')}Open ${esc(currentRole().label)} workspace</button>`
  });
}

function resetModal() {
  showModal({
    title: 'Reset the demo?',
    subtitle: 'All orders, alerts, documents and audit events will return to the seeded state.',
    iconName: 'refresh',
    size: 'narrow',
    body: `<div class="notice warn">${icon('alert')}<div>This clears everything saved in this browser for the prototype. It cannot be undone.</div></div>`,
    footer: `<button class="btn ghost" data-act="close-modal">Keep my data</button><button class="btn danger" data-act="reset-confirm">${icon('refresh')}Reset demo</button>`
  });
}

/* -------------------------------------------------------------------------
   Events
   ------------------------------------------------------------------------- */

function refreshOrdersTable() {
  const tbody = $('#orders-tbody');
  if (!tbody) return;
  tbody.innerHTML = ordersRowsHTML();
  const count = $('#orders-count');
  if (count) count.textContent = `· ${filteredOrders().length}`;
}

function refreshAuditTable() {
  const tbody = $('#audit-tbody');
  if (!tbody) return;
  tbody.innerHTML = auditRowsHTML();
  const count = $('#audit-count');
  if (count) count.textContent = `· ${filteredAudit().length}`;
}

function handleAction(actionEl) {
  const act = actionEl.dataset.act;
  const id = actionEl.dataset.id;
  const value = actionEl.dataset.value;

  switch (act) {
    case 'nav':
      navigate(actionEl.dataset.view);
      break;
    case 'toggle-sidebar': {
      const sidebar = $('.sidebar');
      if (sidebar) { sidebar.classList.toggle('open'); S.sidebarOpen = sidebar.classList.contains('open'); }
      break;
    }
    case 'open-order':
      if (id) openOrderDrawer(id);
      break;
    case 'close-drawer':
      closeDrawer();
      break;
    case 'drawer-tab':
      if (S.drawer) { S.drawer.tab = actionEl.dataset.tab; renderDrawer(); }
      break;
    case 'new-order':
      newOrderModal(S.view === 'supplier' ? S.supplier : null);
      break;
    case 'book-delivery':
      newOrderModal(null, { mode: 'customer' });
      break;
    case 'driver-navigate':
      driverNavigate(id);
      break;
    case 'driver-call':
      driverCall(id);
      break;
    case 'reorder-stock':
      reorderStock(actionEl.dataset.warehouse, actionEl.dataset.sku);
      break;
    case 'scan-open':
      scanModal();
      break;
    case 'scan-mode':
      setScanMode(actionEl.dataset.mode);
      break;
    case 'sample-code': {
      const input = $('#scan-code');
      if (input) input.value = actionEl.dataset.code;
      break;
    }
    case 'run-scan':
      runScan();
      break;
    case 'allocate-one': {
      const order = getOrder(id);
      if (!order) break;
      const result = allocateOrder(order);
      if (!result) { toast('No hub has enough stock and safe capacity right now.', 'error'); break; }
      save();
      renderAll();
      toast(`${order.id} allocated to ${result.warehouse.code} · ${result.distance.toFixed(1)} km`);
      break;
    }
    case 'allocate-all': {
      const allocated = allocatePending();
      renderAll();
      toast(allocated.length ? `${allocated.length} order${allocated.length === 1 ? '' : 's'} allocated by proximity` : 'No pending orders to allocate', allocated.length ? 'success' : 'warn');
      break;
    }
    case 'advance-order':
      advanceOrder(id);
      break;
    case 'open-signature':
      signatureModal(id || null);
      break;
    case 'clear-signature':
      clearSignature();
      break;
    case 'report-exception':
    case 'new-exception':
    case 'report-issue':
      exceptionModal(id || null);
      break;
    case 'advance-exception':
      advanceException(id);
      break;
    case 'select-vehicle':
      S.fleetVehicle = id;
      if (S.view !== 'fleet') S.view = 'fleet';
      renderAll();
      break;
    case 'start-route':
      startRoute(id);
      break;
    case 'optimise-routes':
      optimiseRoutes();
      break;
    case 'smart-dispatch':
      smartDispatch();
      break;
    case 'toggle-alerts':
      toggleAlertsPanel();
      break;
    case 'close-alerts':
      closeAlerts();
      break;
    case 'mark-alerts-read':
      markAllAlertsRead();
      break;
    case 'open-alert':
      openAlert(id);
      break;
    case 'export-audit':
      exportAuditCSV();
      break;
    case 'doc-filter':
      S.docFilter = value;
      renderView();
      break;
    case 'view-doc':
      if (id) docPreviewModal(id);
      break;
    case 'download-doc':
      downloadDoc(id);
      break;
    case 'delete-doc':
      confirmDeleteDocModal(id);
      break;
    case 'confirm-delete-doc':
      deleteDocument(id);
      closeModal();
      break;
    case 'upload-doc':
      uploadModal(id || null);
      break;
    case 'open-portal':
      if (id) S.portalOrder = id;
      navigate('portal');
      break;
    case 'portal-refresh': {
      const select = $('#portal-order-select');
      if (select) S.portalOrder = select.value;
      renderView();
      toast(`Tracking ${S.portalOrder} · live status loaded`);
      break;
    }
    case 'request-change': {
      const order = getOrder(S.portalOrder);
      if (!order) break;
      const kind = actionEl.dataset.kind || 'Delivery change';
      logAudit('Customer request', order.id, kind, 'Order', 'Customer portal');
      pushAlert(order, 'SMS', `NexusLogix · ${order.id}`, `${order.id}: Your request (${kind.toLowerCase()}) has been received. Our team will confirm shortly.`, now());
      save();
      toast(`Request sent · ${kind.toLowerCase()} · driver and dispatch notified`);
      break;
    }
    case 'demo-guide':
      demoGuideModal();
      break;
    case 'reset-demo':
      resetModal();
      break;
    case 'reset-confirm':
      resetDemo();
      break;
    case 'close-modal':
      closeModal();
      break;
    default:
      break;
  }
}

function handleClick(event) {
  const actionEl = event.target.closest ? event.target.closest('[data-act]') : null;
  if (actionEl) {
    // Checkboxes and file inputs handle their own toggle; the change event does the work.
    if (actionEl.tagName !== 'INPUT') event.preventDefault();
    handleAction(actionEl);
    return;
  }
  if (event.target.classList && event.target.id === 'modal-overlay') closeModal();
  else if (event.target.classList && event.target.id === 'drawer-overlay') closeDrawer();
  else if (event.target.classList && event.target.id === 'alerts-overlay') closeAlerts();
}

function handleInput(event) {
  const target = event.target;
  if (target.id === 'orders-search') {
    S.ordersSearch = target.value;
    refreshOrdersTable();
  } else if (target.id === 'audit-search') {
    S.auditSearch = target.value;
    refreshAuditTable();
  }
}

function handleChange(event) {
  const target = event.target;
  if (target.id === 'orders-status') {
    S.ordersStatus = target.value;
    refreshOrdersTable();
  } else if (target.id === 'audit-category') {
    S.auditCategory = target.value;
    refreshAuditTable();
  } else if (target.id === 'portal-order-select') {
    S.portalOrder = target.value;
    renderView();
  } else if (target.id === 'supplier-select') {
    S.supplier = target.value;
    renderView();
  } else if (target.id === 'role-select') {
    switchRole(target.value);
  } else if (target.id === 'up-file') {
    const label = $('#up-file-name');
    if (label) label.textContent = target.files && target.files[0] ? target.files[0].name : '';
  } else if (target.dataset && target.dataset.act === 'toggle-notify') {
    const order = getOrder(S.portalOrder);
    if (!order) return;
    const channel = target.dataset.channel;
    order.notify[channel] = target.checked;
    logAudit('Notification preference', order.id, `${channel.toUpperCase()} alerts ${target.checked ? 'enabled' : 'disabled'}`, 'Order', 'Customer portal');
    save();
    toast(`${target.checked ? 'Enabled' : 'Disabled'} ${channel.toUpperCase()} tracking updates`);
  }
}

async function handleSubmit(event) {
  const form = event.target;
  if (!['new-order-form', 'exception-form', 'resolution-form', 'pod-form', 'upload-form'].includes(form.id)) return;
  event.preventDefault();
  if (!form.checkValidity()) { form.reportValidity(); return; }

  if (form.id === 'new-order-form') {
    const data = Object.fromEntries(new FormData(form).entries());
    const fromCustomerPortal = data.channel === 'Customer portal';
    const fromSupplierPortal = !fromCustomerPortal && S.view === 'supplier';
    const { order, result } = createOrder(data);
    closeModal();
    S.view = fromCustomerPortal ? 'portal' : fromSupplierPortal ? 'supplier' : 'orders';
    if (fromSupplierPortal) S.supplier = data.supplier;
    if (fromCustomerPortal) S.portalOrder = order.id;
    renderAll();
    if (!fromCustomerPortal) openOrderDrawer(order.id);
    if (result) {
      const stockNote = order.sku ? ` · ${Math.max(0, stockFor(result.warehouse.id, order.sku))} ${order.sku} left` : '';
      toast(`${order.id} created · auto-allocated to ${result.warehouse.code} (${result.distance.toFixed(1)} km)${stockNote}`);
    } else {
      toast(`${order.id} created · no hub has enough stock and capacity, left pending`, 'warn');
    }
    return;
  }

  if (form.id === 'exception-form') {
    const data = Object.fromEntries(new FormData(form).entries());
    const created = createException(data.orderId, data.type, data.notes);
    if (created.error) { toast(created.error, 'error'); return; }
    closeModal();
    renderAll();
    toast(`${created.exception.id} opened · customer notified · shipment paused`);
    return;
  }

  if (form.id === 'resolution-form') {
    const data = Object.fromEntries(new FormData(form).entries());
    setExceptionResolution(data.exceptionId, data.resolution);
    return;
  }

  if (form.id === 'pod-form') {
    const data = Object.fromEntries(new FormData(form).entries());
    const order = getOrder(data.orderId);
    if (!order) return;
    if (!S.signatureInk) { toast('Please add a signature before saving.', 'warn'); return; }
    const canvas = $('#sig-canvas');
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    addDocument({
      orderId: order.id,
      type: 'POD',
      name: `POD signature — ${order.id}.png`,
      dataUrl,
      mime: 'image/png',
      size: Math.round(dataUrl.length * 0.75),
      actor: 'Operations console'
    });
    if (data.markDelivered === 'on' && order.status !== 'Delivered' && order.status !== 'Exception') {
      setOrderStatus(order, 'Delivered', `Signed POD captured · ${data.signer}`);
    }
    save();
    closeModal();
    renderAll();
    toast(`POD saved for ${order.id}${data.markDelivered === 'on' ? ' · shipment delivered' : ''}`);
    return;
  }

  if (form.id === 'upload-form') {
    if (form.dataset.busy === '1') return;
    const fileInput = $('#up-file');
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;
    if (!file) { toast('Choose a file to upload.', 'warn'); return; }
    if (file.size > 2 * 1024 * 1024) { toast('File is larger than 2 MB.', 'error'); return; }
    form.dataset.busy = '1';
    const orderId = new FormData(form).get('orderId');
    const type = new FormData(form).get('type');
    try {
      let dataUrl;
      let size = file.size;
      let mime = file.type || 'application/octet-stream';
      if (file.type.startsWith('image/')) {
        const compressed = await shrinkImage(file);
        dataUrl = compressed.dataUrl;
        mime = 'image/jpeg';
        size = Math.round(dataUrl.length * 0.75);
      } else {
        dataUrl = await fileToDataURL(file);
      }
      addDocument({ orderId, type, name: file.name, dataUrl, mime, size, actor: 'Operations console' });
      save();
      closeModal();
      renderAll();
      toast(`${file.name} attached to ${orderId}`);
    } catch (err) {
      console.error(err);
      toast('Could not read that file. Try another image or PDF.', 'error');
    } finally {
      form.dataset.busy = '0';
    }
  }
}

function handleKeydown(event) {
  if (event.key !== 'Escape') return;
  if ($('#modal-root') && $('#modal-root').innerHTML) { closeModal(); return; }
  if (S.alertsOpen) { closeAlerts(); return; }
  if (S.drawer) closeDrawer();
}

function bindEvents() {
  document.addEventListener('click', handleClick);
  document.addEventListener('input', handleInput);
  document.addEventListener('change', handleChange);
  document.addEventListener('submit', handleSubmit);
  document.addEventListener('keydown', handleKeydown);
}

/* -------------------------------------------------------------------------
   Toasts
   ------------------------------------------------------------------------- */

function toast(message, type = 'success') {
  const root = $('#toast-root');
  if (!root) return;
  while (root.children.length >= 4) root.firstElementChild.remove();
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const iconName = type === 'error' || type === 'warn' ? 'alert' : 'check';
  el.innerHTML = `${icon(iconName)}<div>${esc(message)}</div>`;
  root.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 280);
  }, 4200);
}

/* -------------------------------------------------------------------------
   Boot
   ------------------------------------------------------------------------- */

function init() {
  loadDB();
  if (!getOrder(S.portalOrder)) {
    const first = DB.orders.find((o) => o.status !== 'Delivered') || DB.orders[0];
    if (first) S.portalOrder = first.id;
  }
  if (!getVehicle(S.fleetVehicle)) S.fleetVehicle = DB.vehicles[0]?.id || '';
  bindEvents();
  renderAll();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

