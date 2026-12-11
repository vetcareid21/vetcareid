require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
let API_KEY = process.env.VETCARE_API_KEY || "vc_live_68831b6bd9d9e1ecfb8e0729cd3ae8cfa0497b00db23e455";

const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const UPLOAD_DIR = path.join(__dirname, "public", "uploads");

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const INITIAL_DB = {
  store: {
    name: "Vetcare.id",
    whatsapp: process.env.STORE_WHATSAPP || "6281234567890",
    announcement: "Selamat datang di Vetcare.id · Kebutuhan obat & kesehatan hewan dalam satu tempat",
    aboutText: "Vetcare.id hadir sebagai toko online untuk kebutuhan obat, vitamin, nutrisi, dan perlengkapan perawatan hewan. Kami membantu pelanggan menemukan informasi produk dengan lebih mudah sebelum melakukan pemesanan."
  },
  products: [
    {
      id: "prod-1",
      name: "Vita Chick (Vitamin Pertumbuhan Unggas)",
      category: "Unggas",
      unit: "Sachet 100 g",
      price: 18500,
      stock: 35,
      requiresRx: false,
      regNo: "Contoh Katalog — Sesuaikan Izin Edar",
      image: "",
      description: "Suplemen multivitamin dan asam amino untuk membantu pertumbuhan anak ayam, mencegah stres setelah vaksinasi, dan menjaga daya tahan tubuh unggas."
    },
    {
      id: "prod-2",
      name: "Obat Cacing Spektrum Luas Ternak",
      category: "Ternak",
      unit: "Bolus / Strip 4 Kaplet",
      price: 42000,
      stock: 18,
      requiresRx: true,
      regNo: "Contoh Katalog — Perlu Arahan Dokter Hewan",
      image: "",
      description: "Membantu membasmi cacing saluran pencernaan dan cacing hati pada sapi, kambing, dan domba. Gunakan sesuai dosis berat badan."
    },
    {
      id: "prod-3",
      name: "Tetes Telinga & Antijamur Kucing/Anjing",
      category: "Hewan Kesayangan",
      unit: "Botol 15 ml",
      price: 55000,
      stock: 14,
      requiresRx: true,
      regNo: "Contoh Katalog — Perlu Arahan Dokter Hewan",
      image: "",
      description: "Membantu mengatasi infeksi bakteri dan jamur ringan pada telinga hewan kesayangan."
    }
  ]
};

function readDb() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2));
    return JSON.parse(JSON.stringify(INITIAL_DB));
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

function writeDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname, "public")));

// Multer for image upload
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, UPLOAD_DIR),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, "prod-" + Date.now() + "-" + crypto.randomBytes(4).toString("hex") + ext);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Hanya file gambar yang diperbolehkan."));
  }
});

// Auth middleware
function requireApiKey(req, res, next) {
  const headerKey = req.headers["x-api-key"] || (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!headerKey || headerKey !== API_KEY) {
    return res.status(401).json({ error: "API Key tidak valid atau tidak disertakan." });
  }
  next();
}

// Public routes
app.get("/api/health", (_, res) => res.json({ status: "ok", service: "Vetcare.id API" }));

app.get("/api/store", (_, res) => {
  const db = readDb();
  res.json(db.store);
});

app.get("/api/products", (req, res) => {
  const db = readDb();
  let list = db.products;
  const { category, q } = req.query;
  if (category && category !== "Semua") {
    list = list.filter(p => p.category === category);
  }
  if (q) {
    const term = String(q).toLowerCase();
    list = list.filter(p =>
      p.name.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term) ||
      (p.description || "").toLowerCase().includes(term)
    );
  }
  res.json(list);
});

// Owner protected routes
app.post("/api/auth/verify", requireApiKey, (_, res) => {
  res.json({ valid: true });
});

app.put("/api/store", requireApiKey, (req, res) => {
  const db = readDb();
  db.store = {
    name: req.body.name || db.store.name,
    whatsapp: req.body.whatsapp !== undefined ? String(req.body.whatsapp) : db.store.whatsapp,
    announcement: req.body.announcement !== undefined ? String(req.body.announcement) : db.store.announcement,
    aboutText: req.body.aboutText !== undefined ? String(req.body.aboutText) : db.store.aboutText
  };
  writeDb(db);
  res.json(db.store);
});

app.post("/api/upload", requireApiKey, upload.single("photo"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "File foto tidak ditemukan." });
  res.json({ url: "/uploads/" + req.file.filename });
});

app.post("/api/products", requireApiKey, (req, res) => {
  const db = readDb();
  const item = {
    id: "prod-" + Date.now(),
    name: String(req.body.name || "").trim(),
    category: req.body.category || "Unggas",
    unit: String(req.body.unit || ""),
    price: Math.max(0, Number(req.body.price) || 0),
    stock: Math.max(0, Number(req.body.stock) || 0),
    requiresRx: Boolean(req.body.requiresRx),
    regNo: String(req.body.regNo || ""),
    image: String(req.body.image || ""),
    description: String(req.body.description || "")
  };
  if (!item.name) return res.status(400).json({ error: "Nama produk wajib diisi." });
  db.products.unshift(item);
  writeDb(db);
  res.status(201).json(item);
});

app.put("/api/products/:id", requireApiKey, (req, res) => {
  const db = readDb();
  const idx = db.products.findIndex(p => p.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: "Produk tidak ditemukan." });
  const prev = db.products[idx];
  db.products[idx] = {
    ...prev,
    name: req.body.name !== undefined ? String(req.body.name).trim() : prev.name,
    category: req.body.category !== undefined ? req.body.category : prev.category,
    unit: req.body.unit !== undefined ? String(req.body.unit) : prev.unit,
    price: req.body.price !== undefined ? Math.max(0, Number(req.body.price) || 0) : prev.price,
    stock: req.body.stock !== undefined ? Math.max(0, Number(req.body.stock) || 0) : prev.stock,
    requiresRx: req.body.requiresRx !== undefined ? Boolean(req.body.requiresRx) : prev.requiresRx,
    regNo: req.body.regNo !== undefined ? String(req.body.regNo) : prev.regNo,
    image: req.body.image !== undefined ? String(req.body.image) : prev.image,
    description: req.body.description !== undefined ? String(req.body.description) : prev.description
  };
  writeDb(db);
  res.json(db.products[idx]);
});

app.delete("/api/products/:id", requireApiKey, (req, res) => {
  const db = readDb();
  const before = db.products.length;
  db.products = db.products.filter(p => p.id !== req.params.id);
  if (db.products.length === before) return res.status(404).json({ error: "Produk tidak ditemukan." });
  writeDb(db);
  res.json({ deleted: true, id: req.params.id });
});

app.listen(PORT, () => {
  console.log(`Vetcare.id berjalan di http://localhost:${PORT}`);
});
