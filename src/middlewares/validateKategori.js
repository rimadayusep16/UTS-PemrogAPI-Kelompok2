function validateKategori(req, res, next) {
  const { nama_kategori, deskripsi } = req.body || {};
  const errors = [];

  if (typeof nama_kategori !== "string" || nama_kategori.trim() === "") {
    errors.push("nama_kategori wajib diisi dan tidak boleh kosong");
  }

  if (deskripsi !== undefined && deskripsi !== null && typeof deskripsi !== "string") {
    errors.push("deskripsi harus berupa teks");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      status: "error",
      message: "Validasi kategori gagal",
      errors,
    });
  }

  req.body = {
    nama_kategori: nama_kategori.trim(),
    deskripsi:
      typeof deskripsi === "string" && deskripsi.trim() !== ""
        ? deskripsi.trim()
        : null,
  };

  next();
}

module.exports = validateKategori;