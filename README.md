# API UTS — Manajemen Kategori & Produk (`db_uts`)

REST API berbasis **Node.js**, **Express 5**, dan **PostgreSQL** (`pg`) untuk mengelola data **Kategori** dan **Produk**. Proyek ini mengimplementasikan validasi payload, relasi antar-tabel (*foreign key*), *soft delete* & *restore* pada produk, *hard delete* pada kategori, serta penanganan error HTTP yang konsisten.

---

## 1. Cara Menjalankan Server

### Prasyarat
- **Node.js** dan **npm**
- **PostgreSQL** aktif

### Langkah Setup & Menjalankan Server

1. **Instalasi dependensi**
   Jalankan perintah berikut pada direktori utama proyek (`api-uts`):
   ```bash
   npm install
   ```
   Dependensi yang terpasang sesuai `package.json`: `express`, `pg`, `dotenv`, serta `nodemon` (*devDependency*).

2. **Konfigurasi file `.env` dari `.env.example`**
   Salin file `.env.example` menjadi `.env`:
   ```bash
   # Windows PowerShell
   Copy-Item .env.example .env
   ```
   Sesuaikan isi `.env` dengan kredensial PostgreSQL lokal Anda (jangan gunakan kredensial produksi atau membagikan isi `.env` karena file ini diabaikan oleh `.gitignore`):
   ```env
   PORT=3000
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=<user_postgres_anda>
   DB_PASSWORD=<password_postgres_anda>
   DB_NAME=db_uts
   ```

3. **Pembuatan Database & Import Skema / Seed Data**
   Buat database `db_uts` di PostgreSQL, lalu jalankan `sql/schema.sql` dan `sql/seed.sql`:
   ```bash
   psql -U postgres -c "CREATE DATABASE db_uts;"
   psql -U postgres -d db_uts -f sql/schema.sql
   psql -U postgres -d db_uts -f sql/seed.sql
   ```
   - `sql/schema.sql` membuat tabel `kategori` dan `produk` beserta constraint-nya.
   - `sql/seed.sql` mengisi 3 kategori awal (`Elektronik`, `Perlengkapan Rumah`, `Alat Tulis`) dan 5 produk awal (`PRD-001` s.d. `PRD-005`) dengan `ON CONFLICT DO NOTHING`.

4. **Menjalankan Server**
   - Mode pengembangan (*auto-reload* dengan `nodemon`):
     ```bash
     npm run dev
     ```
   - Mode standar (`node`):
     ```bash
     npm start
     # atau
     node src/server.js
     ```
   Server akan berjalan pada `http://localhost:3000` (atau sesuai `PORT` di `.env`) dan mencetak:
   ```text
   Server berjalan di http://localhost:3000
   ```

5. **Mengecek Koneksi ke Database**
   Aplikasi menggunakan `pg.Pool` di `src/config/db.js` tanpa endpoint `/health` terpisah. Untuk memverifikasi koneksi ke database `db_uts`:
   - Cek langsung melalui `psql`:
     ```bash
     psql -U postgres -d db_uts -c "\dt"
     psql -U postgres -d db_uts -c "SELECT id, nama_kategori FROM kategori; SELECT id, kode_produk, nama_produk, deleted_at FROM produk;"
     ```
   - Uji endpoint API saat server berjalan:
     ```bash
     curl http://localhost:3000/api/kategori
     curl http://localhost:3000/api/produk
     ```
     Koneksi database berhasil apabila server merespons `200 OK` dengan `"status": "success"` dan menampilkan data seed (`count: 3` untuk kategori, `count: 5` untuk produk).

---

## 2. Rancangan Tabel dan Relasinya

Database `db_uts` didefinisikan pada `sql/schema.sql` dengan relasi **One-to-Many (1:N)**: satu data pada tabel induk `kategori` dapat memiliki banyak data pada tabel turunan `produk`, sedangkan setiap `produk` wajib merujuk ke satu `kategori`.

```text
kategori (Tabel Induk)                produk (Tabel Turunan)
┌──────────────────────────┐          ┌──────────────────────────────────┐
│ id (PK, SERIAL)          │◄─── 1:N ─┤ kategori_id (FK, INTEGER NOT NULL)│
│ nama_kategori (UNIQUE)   │          │ id (PK, SERIAL)                  │
│ deskripsi                │          │ kode_produk (UNIQUE)             │
│ created_at               │          │ nama_produk                      │
└──────────────────────────┘          │ harga (CHECK > 0)                │
                                      │ stok (DEFAULT 0, CHECK >= 0)     │
                                      │ created_at                       │
                                      │ deleted_at (NULL = aktif)        │
                                      └──────────────────────────────────┘
```

### Tabel Induk: `kategori`
| Kolom | Tipe Data | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | Identitas unik kategori |
| `nama_kategori` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | Nama kategori (tidak boleh duplikat) |
| `deskripsi` | `VARCHAR(200)` | `NULL` | Keterangan opsional kategori |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT NOW()` | Waktu pembuatan data |

### Tabel Turunan: `produk`
| Kolom | Tipe Data | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | Identitas unik produk |
| `kategori_id` | `INTEGER` | `NOT NULL`, `REFERENCES kategori(id)` | *Foreign key* menuju `kategori.id` |
| `kode_produk` | `VARCHAR(20)` | `NOT NULL`, `UNIQUE` | Kode unik produk (mis. `PRD-001`) |
| `nama_produk` | `VARCHAR(100)` | `NOT NULL` | Nama produk |
| `harga` | `INTEGER` | `NOT NULL`, `CHECK (harga > 0)` | Harga produk (bilangan bulat positif) |
| `stok` | `INTEGER` | `NOT NULL`, `DEFAULT 0`, `CHECK (stok >= 0)` | Jumlah stok (bilangan bulat `>= 0`) |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT NOW()` | Waktu pembuatan data |
| `deleted_at` | `TIMESTAMP` | `NULL` | Penanda *soft delete* (`NULL` berarti aktif) |

---

## 3. Daftar Endpoint Beserta Contoh Body

Base URL: `http://localhost:3000`

### A. Endpoint Utama — Kategori (`/api/kategori`)

| Method | Path | Fungsi | Status Sukses |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/kategori` | Mengambil semua kategori (`ORDER BY id ASC`) | `200 OK` |
| `GET` | `/api/kategori/:id` | Mengambil detail kategori berdasarkan `id` | `200 OK` |
| `GET` | `/api/kategori/:id/produk` | Mengambil daftar produk aktif (`deleted_at IS NULL`) pada kategori tertentu (`S04`) | `200 OK` |
| `POST` | `/api/kategori` | Menambahkan kategori baru (`S01`, `S13`) | `201 Created` |
| `DELETE` | `/api/kategori/:id` | Menghapus kategori secara permanen / *hard delete* (`S14`) | `204 No Content` |

**Contoh Request Body `POST /api/kategori`:**
```json
{
  "nama_kategori": "Kategori UTS",
  "deskripsi": "Kategori uji alur utama"
}
```
> `nama_kategori` wajib berupa string tidak kosong. `deskripsi` bersifat opsional (jika kosong/spasi, disimpan sebagai `null`).

---

### B. Endpoint Utama — Produk (`/api/produk`)

| Method | Path | Fungsi | Status Sukses |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/produk` | Mengambil semua produk aktif (`deleted_at IS NULL`) (`S08`) | `200 OK` |
| `GET` | `/api/produk/:id` | Mengambil detail satu produk aktif (`S03`, `S11`) | `200 OK` |
| `POST` | `/api/produk` | Menambahkan produk baru (`S02`) | `201 Created` |
| `PUT` | `/api/produk/:id` | Mengganti/memperbarui seluruh field produk aktif (`S05`) | `200 OK` |
| `PATCH` | `/api/produk/:id` | Memperbarui sebagian field produk aktif (`S06`) | `200 OK` |
| `DELETE` | `/api/produk/:id` | Menghapus produk secara *soft delete* dengan mengisi `deleted_at = NOW()` (`S07`) | `204 No Content` |
| `PATCH` | `/api/produk/:id/restore` | Memulihkan produk yang ter-soft-delete (`deleted_at = NULL`) (`S10`) | `200 OK` |

**Contoh Request Body `POST /api/produk`:**
```json
{
  "kategori_id": 1,
  "kode_produk": "PRD-101",
  "nama_produk": "Produk Uji UTS",
  "harga": 50000,
  "stok": 10
}
```

**Contoh Request Body `PUT /api/produk/:id` (wajib mengirim seluruh field):**
```json
{
  "kategori_id": 1,
  "kode_produk": "PRD-PUT-101",
  "nama_produk": "Produk Diperbarui PUT",
  "harga": 75000,
  "stok": 20
}
```

**Contoh Request Body `PATCH /api/produk/:id` (pembaruan parsial, minimal 1 field):**
```json
{
  "stok": 40
}
```

> Endpoint `GET`, `DELETE`, dan `PATCH /api/produk/:id/restore` tidak memerlukan request body.

---

### C. Skenario Error & Validasi (Sesuai Kode & Koleksi Postman)

| Skenario | Method & Path | Contoh Request Body | Status & Pesan Error |
| :--- | :--- | :--- | :--- |
| `N01` — `nama_kategori` kosong | `POST /api/kategori` | `{"nama_kategori": ""}` | `400 Bad Request` — `"Validasi kategori gagal"` |
| `N02` — `nama_kategori` duplikat (`23505`) | `POST /api/kategori` | `{"nama_kategori": "Elektronik", "deskripsi": "Duplikat"}` | `409 Conflict` — `"nama_kategori sudah terdaftar"` |
| `N03` — Multi-field produk tidak valid | `POST /api/produk` | `{"kategori_id": 1, "kode_produk": "PRD-ERR-1", "nama_produk": "Produk Error Ganda", "harga": -5, "stok": "banyak"}` | `400 Bad Request` — `"Validasi produk gagal"` (`errors` berisi beberapa pesan) |
| `N04` — `kategori_id` tidak ada (`23503`) | `POST /api/produk` | `{"kategori_id": 99999, "kode_produk": "PRD-FK-1", "nama_produk": "Produk Kategori 99999", "harga": 20000, "stok": 5}` | `422 Unprocessable Entity` — `"kategori_id tidak ditemukan pada tabel kategori"` |
| `N05` — `kode_produk` sudah dipakai (`23505`) | `POST /api/produk` | `{"kategori_id": 1, "kode_produk": "PRD-001", "nama_produk": "Produk Kode Kembar", "harga": 35000, "stok": 3}` | `409 Conflict` — `"kode_produk sudah digunakan"` |
| `N06` — `PUT` payload tidak lengkap | `PUT /api/produk/:id` | `{"nama_produk": "Baru"}` | `400 Bad Request` — `"Validasi produk gagal"` |
| `N07` — `PATCH` body kosong / tanpa field produk | `PATCH /api/produk/:id` | *(tanpa body / `{}`)* | `400 Bad Request` — `"Body PATCH tidak boleh kosong"` |
| `N08` — `PATCH` `kode_produk` bentrok (`23505`) | `PATCH /api/produk/:id` | `{"kode_produk": "PRD-001"}` | `409 Conflict` — `"kode_produk sudah digunakan"` |
| `N09` — Format `:id` bukan integer positif (`parseId`) | `GET /api/produk/abc` | — | `400 Bad Request` — `"ID harus berupa bilangan bulat positif"` |
| `N10` — Produk ID tidak ditemukan | `GET /api/produk/99999` | — | `404 Not Found` — `"Produk dengan id 99999 tidak ditemukan"` |
| `N11` — Soft delete ID tidak ditemukan | `DELETE /api/produk/99999` | — | `404 Not Found` — `"Produk aktif dengan id 99999 tidak ditemukan atau sudah terhapus"` |
| `N12` — Soft delete ulang pada produk yang sudah terhapus | `DELETE /api/produk/:id` | — | `404 Not Found` — `"Produk aktif dengan id <id> tidak ditemukan atau sudah terhapus"` |
| `N13` — Restore pada produk yang tidak sedang terhapus | `PATCH /api/produk/:id/restore` | — | `404 Not Found` — `"Produk dengan id <id> tidak ditemukan atau tidak sedang terhapus"` |
| `N14` — JSON body tidak valid (*trailing comma*) | `POST /api/produk` | `{"kategori_id": 1, "kode_produk": "PRD-COMMA-1", "nama_produk": "Koma Berlebih", "harga": 10000, "stok": 2,}` | `400 Bad Request` — `"Format JSON pada body permintaan tidak valid"` |
| `S09` — Akses produk yang sudah di-*soft-delete* | `GET /api/produk/:id` | — | `404 Not Found` — `"Produk dengan id <id> tidak ditemukan"` |
| `S12` — Hapus kategori yang masih punya produk (`23503`) | `DELETE /api/kategori/:id` | — | `409 Conflict` — `"Kategori tidak bisa dihapus karena masih digunakan oleh produk"` |
| `S15` — Akses kategori yang sudah di-*hard-delete* | `GET /api/kategori/:id` | — | `404 Not Found` — `"Kategori dengan id <id> tidak ditemukan"` |
| Route tidak tersedia (`app.js`) | `*` (mis. `GET /api/tidak-ada`) | — | `404 Not Found` — `"Route tidak ditemukan"` |

---

## 4. Keputusan Desain

### a) Alasan Memilih `PUT` dan `PATCH`
- **`PUT /api/produk/:id`** digunakan untuk **penggantian menyeluruh (*full update*)**. Pada `src/routes/produkRoutes.js`, rute `PUT` memakai middleware `validateProduk` (`requireAll: true`), sehingga klien wajib mengirim ulang seluruh lima field inti (`kategori_id`, `kode_produk`, `nama_produk`, `harga`, `stok`). Jika ada field yang kurang, middleware menolak permintaan dengan `400 Bad Request` (`N06`).
- **`PATCH /api/produk/:id`** digunakan untuk **pembaruan parsial (*partial update*)**. Rute ini memakai `validateProdukPatch` (`requireAll: false`) yang memvalidasi dan membentuk query `UPDATE` dinamis hanya untuk field yang dikirim (minimal 1 dari 5 field yang diizinkan, seperti memperbarui `stok` saja pada `S06`).
- **`PATCH /api/produk/:id/restore`** juga menggunakan `PATCH` karena operasi ini hanya melakukan perubahan parsial pada satu kolom status (`SET deleted_at = NULL`) untuk memulihkan resource yang sebelumnya di-*soft-delete*, tanpa perlu mengirim ulang seluruh data produk.

### b) Perilaku *Soft Delete* (`deleted_at`) terhadap Constraint `UNIQUE` dan *Foreign Key*
- Pada tabel `produk`, `DELETE /api/produk/:id` tidak menjalankan `DELETE FROM produk`, melainkan `UPDATE produk SET deleted_at = NOW() WHERE id = $1 AND deleted_at IS NULL`. Seluruh query baca (`findAll`, `findById`, `findByKategoriId`) dan query ubah (`replace`, `updatePartial`) menyaring `deleted_at IS NULL` sehingga data terhapus tersembunyi dari API aktif namun tetap tersimpan untuk kebutuhan *restore*.
- **Pengaruh terhadap constraint `UNIQUE` (`kode_produk`)**: Karena baris produk yang di-*soft-delete* tetap berada di tabel `produk` dan kolom `kode_produk` memiliki constraint `UNIQUE` penuh pada level tabel, nilai `kode_produk` dari produk yang sudah di-*soft-delete* tetap dianggap terpakai. Jika ada permintaan `POST`, `PUT`, atau `PATCH` dengan `kode_produk` yang sama, PostgreSQL akan melempar error `23505` dan API mengembalikan `409 Conflict` (`"kode_produk sudah digunakan"`).
- **Pengaruh terhadap *Foreign Key* (`kategori_id`)**: Karena baris produk yang di-*soft-delete* masih ada di database dengan nilai `kategori_id` yang merujuk ke `kategori(id)`, PostgreSQL tetap menganggap kategori induk tersebut masih direferensikan. Akibatnya, `DELETE /api/kategori/:id` akan tetap ditolak oleh constraint `FOREIGN KEY` (`23503`) dengan respons `409 Conflict` selama masih ada baris produk (baik aktif maupun berstatus *soft delete*) yang memakai `kategori_id` tersebut.

### c) Alasan Penerapan *Hard Delete* pada Tabel Induk (`kategori`)
- Tabel `kategori` tidak memiliki kolom `deleted_at` dan endpoint `DELETE /api/kategori/:id` menjalankan `DELETE FROM kategori WHERE id = $1` (*hard delete*).
- Pendekatan ini dipilih agar integritas referensial dikontrol langsung oleh database melalui `FOREIGN KEY (kategori_id) REFERENCES kategori(id)`:
  - Kategori yang masih memiliki produk terkait tidak dapat dihapus dan otomatis menghasilkan `409 Conflict` (`S12`).
  - Kategori sementara atau kategori master yang belum/tidak lagi dirujuk oleh baris produk mana pun dapat dihapus secara permanen dan bersih dari tabel (seperti alur `S13`–`S15`), tanpa meninggalkan data sampah pada tabel referensi.

---

## Pengujian dengan Postman

Koleksi pengujian tersedia pada file [`UTS Penograman API.postman_collection.json`](UTS%20Penograman%20API.postman_collection.json) dengan dua folder pengujian otomatis:
- **`1-Alur Utama`** (`S01`–`S15`): Menguji siklus CRUD kategori & produk, `PUT`, `PATCH`, *soft delete*, *restore*, proteksi *foreign key*, hingga *hard delete* kategori.
- **`2-Skenario Error`** (`N01`–`N14`): Menguji validasi input, pelanggaran `UNIQUE` & `FOREIGN KEY`, format `:id` tidak valid, data tidak ditemukan, dan JSON rusak.
