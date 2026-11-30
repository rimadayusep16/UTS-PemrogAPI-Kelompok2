const kategoriRepo = require("../repositories/kategoriRepository");

class KategoriController {
  async getAll(req, res, next) {
    try {
      const rows = await kategoriRepo.findAll();
      return res.status(200).json({
        status: "success",
        message: "Daftar kategori berhasil diambil",
        count: rows.length,
        data: rows,
      });
    } catch (err) {
      next(err);
    }
  }

  async getById(req, res, next) {
    try {
      const kategori = await kategoriRepo.findById(req.params.id);
      if (!kategori) {
        return res.status(404).json({
          status: "error",
          message: `Kategori dengan id ${req.params.id} tidak ditemukan`,
        });
      }
      return res.status(200).json({
        status: "success",
        message: "Detail kategori berhasil diambil",
        data: kategori,
      });
    } catch (err) {
      next(err);
    }
  }

  async create(req, res, next) {
    try {
      const data = await kategoriRepo.create(req.body);
      return res.status(201).json({
        status: "success",
        message: "Kategori berhasil ditambahkan",
        data,
      });
    } catch (err) {
      if (err.code === "23505") {
        return res.status(409).json({
          status: "error",
          message: "nama_kategori sudah terdaftar",
        });
      }
      next(err);
    }
  }

  async remove(req, res, next) {
    try {
      const terhapus = await kategoriRepo.remove(req.params.id);
      if (!terhapus) {
        return res.status(404).json({
          status: "error",
          message: `Kategori dengan id ${req.params.id} tidak ditemukan`,
        });
      }
      return res.status(204).send();
    } catch (err) {
      if (err.code === "23503") {
        return res.status(409).json({
          status: "error",
          message: "Kategori tidak bisa dihapus karena masih digunakan oleh produk",
        });
      }
      next(err);
    }
  }
}

module.exports = new KategoriController();