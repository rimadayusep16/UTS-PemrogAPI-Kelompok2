function checkFields(body, { requireAll }) {
  const errors = [];
  const data = body && typeof body === "object" ? body : {};
  const cleaned = {};

  if (requireAll || Object.prototype.hasOwnProperty.call(data, "kategori_id")) {
    const val = data.kategori_id;
    if (!Number.isInteger(val) || val < 1) {
      errors.push("kategori_id harus berupa bilangan bulat >= 1");
    } else {
      cleaned.kategori_id = val;
    }
  }

  if (requireAll || Object.prototype.hasOwnProperty.call(data, "kode_produk")) {
    const val = data.kode_produk;
    if (typeof val !== "string" || val.trim() === "") {
      errors.push("kode_produk wajib diisi dan tidak boleh kosong");
    } else {
      cleaned.kode_produk = val.trim();
    }
  }

  if (requireAll || Object.prototype.hasOwnProperty.call(data, "nama_produk")) {
    const val = data.nama_produk;
    if (typeof val !== "string" || val.trim() === "") {
      errors.push("nama_produk wajib diisi dan tidak boleh kosong");
    } else {
      cleaned.nama_produk = val.trim();
    }
  }

  if (requireAll || Object.prototype.hasOwnProperty.call(data, "harga")) {
    const val = data.harga;
    if (!Number.isInteger(val) || val <= 0) {
      errors.push("harga harus berupa bilangan bulat > 0");
    } else {
      cleaned.harga = val;
    }
  }

  if (requireAll || Object.prototype.hasOwnProperty.call(data, "stok")) {
    const val = data.stok;
    if (!Number.isInteger(val) || val < 0) {
      errors.push("stok harus berupa bilangan bulat >= 0");
    } else {
      cleaned.stok = val;
    }
  }

  return { errors, cleaned };
}

function validateProduk(req, res, next) {
  const { errors, cleaned } = checkFields(req.body, { requireAll: true });

  if (errors.length > 0) {
    return res.status(400).json({
      status: "error",
      message: "Validasi produk gagal",
      errors,
    });
  }

  req.body = cleaned;
  next();
}

function validateProdukPatch(req, res, next) {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const allowed = ["kategori_id", "kode_produk", "nama_produk", "harga", "stok"];
  const keys = Object.keys(body).filter((k) => allowed.includes(k));

  if (keys.length === 0) {
    return res.status(400).json({
      status: "error",
      message: "Body PATCH tidak boleh kosong",
      errors: ["Minimal satu field produk harus dikirim untuk diperbarui"],
    });
  }

  const { errors, cleaned } = checkFields(body, { requireAll: false });

  if (errors.length > 0) {
    return res.status(400).json({
      status: "error",
      message: "Validasi PATCH produk gagal",
      errors,
    });
  }

  req.body = cleaned;
  next();
}

module.exports = {
  validateProduk,
  validateProdukPatch,
};