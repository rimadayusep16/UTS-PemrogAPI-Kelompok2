const produkRepo = require("../repositories/produkRepository");
const kategoriRepo = require("../repositories/kategoriRepository");

class ProdukController {
  async getAll(req, res, next) {
    try {
      const rows = await produkRepo.findAll();
      return res.status(200).json({
        status: "success",
        message: "Daftar produk aktif berhasil diambil",
        count: rows.length,
        data: rows,
      });
    } catch (err) {
      next(err);
    }
  }

  async getById(req, res, next) {
    try {
      const produk = await produkRepo.findById(req.params.id);
      if (!produk) {
        return res.status(404).json({
          status: "error",
          message: `Produk dengan id ${req.params.id} tidak ditemukan`,
        });
      }
      return res.status(200).json({
        status: "success",
        message: "Detail produk berhasil diambil",
        data: produk,
      });
    } catch (err) {
      next(err);
    }
  }

  async getByKategori(req, res, next) {
    try {
      const kategori = await kategoriRepo.findById(req.params.id);
      if (!kategori) {
        return res.status(404).json({
          status: "error",
          message: `Kategori dengan id ${req.params.id} tidak ditemukan`,
        });
      }

      const rows = await produkRepo.findByKategoriId(req.params.id);
      return res.status(200).json({
        status: "success",
        message: "Daftar produk aktif berdasarkan kategori berhasil diambil",
        count: rows.length,
        data: rows,
      });
    } catch (err) {
      next(err);
    }
  }

  async create(req, res, next) {
    try {
      const data = await produkRepo.create(req.body);
      return res.status(201).json({
        status: "success",
        message: "Produk berhasil ditambahkan",
        data,
      });
    } catch (err) {
      if (err.code === "23505") {
        return res.status(409).json({
          status: "error",
          message: "kode_produk sudah digunakan",
        });
      }
      if (err.code === "23503") {
        return res.status(422).json({
          status: "error",
          message: "kategori_id tidak ditemukan pada tabel kategori",
        });
      }
      next(err);
    }
  }

  async replace(req, res, next) {
    try {
      const data = await produkRepo.replace(req.params.id, req.body);
      if (!data) {
        return res.status(404).json({
          status: "error",
          message: `Produk aktif dengan id ${req.params.id} tidak ditemukan`,
        });
      }
      return res.status(200).json({
        status: "success",
        message: "Produk berhasil diperbarui seluruhnya",
        data,
      });
    } catch (err) {
      if (err.code === "23505") {
        return res.status(409).json({
          status: "error",
          message: "kode_produk sudah digunakan",
        });
      }
      if (err.code === "23503") {
        return res.status(422).json({
          status: "error",
          message: "kategori_id tidak ditemukan pada tabel kategori",
        });
      }
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      const data = await produkRepo.updatePartial(req.params.id, req.body);
      if (!data) {
        return res.status(404).json({
          status: "error",
          message: `Produk aktif dengan id ${req.params.id} tidak ditemukan`,
        });
      }
      return res.status(200).json({
        status: "success",
        message: "Produk berhasil diperbarui",
        data,
      });
    } catch (err) {
      if (err.code === "23505") {
        return res.status(409).json({
          status: "error",
          message: "kode_produk sudah digunakan",
        });
      }
      if (err.code === "23503") {
        return res.status(422).json({
          status: "error",
          message: "kategori_id tidak ditemukan pada tabel kategori",
        });
      }
      next(err);
    }
  }

  async softDelete(req, res, next) {
    try {
      const berhasil = await produkRepo.softDelete(req.params.id);
      if (!berhasil) {
        return res.status(404).json({
          status: "error",
          message: `Produk aktif dengan id ${req.params.id} tidak ditemukan atau sudah terhapus`,
        });
      }
      return res.status(204).send();
    } catch (err) {
      next(err);
    }
  }

  async restore(req, res, next) {
    try {
      const data = await produkRepo.restore(req.params.id);
      if (!data) {
        return res.status(404).json({
          status: "error",
          message: `Produk dengan id ${req.params.id} tidak ditemukan atau tidak sedang terhapus`,
        });
      }
      return res.status(200).json({
        status: "success",
        message: "Produk berhasil dipulihkan",
        data,
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ProdukController();