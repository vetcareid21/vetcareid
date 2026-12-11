# Panduan Publish Online & Pengelolaan Vetcare.id

## 1. API Key Pemilik Anda
Gunakan API Key berikut untuk masuk ke **Panel Pemilik** di website maupun untuk mengakses REST API secara langsung:

`vc_live_68831b6bd9d9e1ecfb8e0729cd3ae8cfa0497b00db23e455`

> **Penting:** Jangan bagikan API Key ini ke publik. Anda dapat mengubahnya kapan saja melalui file `.env` (variabel `VETCARE_API_KEY`) atau di dashboard hosting Anda.

---

## 2. Cara Menjalankan di Komputer Lokal
1. Pastikan **Node.js** (versi 18+) sudah terpasang.
2. Buka terminal di folder hasil ekstrak `Vetcare_id_online_ready`.
3. Jalankan:
   ```bash
   npm install
   npm start
   ```
4. Buka browser dan akses `http://localhost:3000`.

---

## 3. Cara Publish Online (Agar Bisa Diakses Semua Orang)
Anda dapat mengunggah folder ini ke layanan hosting Node.js seperti **Render.com**, **Railway.app**, atau **VPS (Niagahoster / Biznet / DigitalOcean)**:

### Opsi A: Render.com atau Railway.app (Paling Mudah)
1. Upload folder ini ke repositori GitHub pribadi Anda (**jangan** sertakan file `.env` ke GitHub publik; masukkan `VETCARE_API_KEY` lewat menu **Environment Variables** di dashboard Render/Railway).
2. Buat layanan **Web Service** baru dan hubungkan ke repositori tersebut.
3. Isi konfigurasi:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment Variables:**
     - `VETCARE_API_KEY` = `vc_live_68831b6bd9d9e1ecfb8e0729cd3ae8cfa0497b00db23e455`
     - `STORE_WHATSAPP` = `62812xxxxxxxx` (nomor WA toko Anda)
4. Setelah deploy selesai, Anda akan mendapatkan link publik (misalnya `https://vetcare-id.onrender.com`) atau menghubungkannya ke domain `vetcare.id` Anda.

---

## 4. Cara Mengedit Produk, Foto, dan Harga
1. Buka website Anda, klik tombol **Kelola Toko** di pojok kanan atas (atau **Login Pemilik** di footer).
2. Masukkan **API Key** Anda.
3. Di dalam Panel Pemilik, Anda dapat:
   - **Tambah Produk Baru** (nama, kategori, harga, stok, deskripsi, izin edar, status resep, dan **unggah foto produk** dari HP/laptop).
   - **Edit Cepat Harga & Stok** langsung di tabel, atau klik **Edit** untuk mengganti foto dan detail lengkap.
   - **Atur Nomor WhatsApp Toko** di tab **Pengaturan Toko**.

---

## 5. Dokumentasi REST API
- `GET /api/products` — Mengambil semua produk (publik).
- `POST /api/products` — Menambah produk baru (wajib header `x-api-key`).
- `PUT /api/products/:id` — Mengubah harga, stok, foto, atau detail produk (wajib header `x-api-key`).
- `DELETE /api/products/:id` — Menghapus produk (wajib header `x-api-key`).
- `POST /api/upload` — Mengunggah file foto (`multipart/form-data`, field `photo`, wajib header `x-api-key`).
