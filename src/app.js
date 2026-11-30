 const express = require("express");
const kategoriRoutes = require("./routes/kategoriRoutes");
const produkRoutes = require("./routes/produkRoutes");
const parseId = require("./middlewares/parseId");
const produkCtrl = require("./controllers/produkController");

const app = express();

app.use(express.json());

// Handler khusus jika body JSON tidak valid / rusak
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      status: "error",
      message: "Format JSON pada body permintaan tidak valid",
    });
  }
  next(err);
});

app.use("/api/kategori", kategoriRoutes);
app.get("/api/kategori/:id/produk", parseId, produkCtrl.getByKategori);
app.use("/api/produk", produkRoutes);

// Handler 404 jika URL / route tidak ditemukan
app.use((req, res) => {
  return res.status(404).json({
    status: "error",
    message: "Route tidak ditemukan",
  });
});

// Error handler terpusat (500)
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  return res.status(500).json({
    status: "error",
    message: "Terjadi kesalahan pada server",
  });
});

module.exports = app;