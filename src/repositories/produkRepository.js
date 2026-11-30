const pool = require("../config/db");

class ProdukRepository {
  async findAll() {
    const sql = `
      SELECT * FROM produk
      WHERE deleted_at IS NULL
      ORDER BY id ASC
    `;
    const { rows } = await pool.query(sql);
    return rows;
  }

  async findById(id) {
    const sql = `
      SELECT * FROM produk
      WHERE id = $1 AND deleted_at IS NULL
    `;
    const { rows } = await pool.query(sql, [id]);
    return rows[0] || null;
  }

  async findByKategoriId(kategoriId) {
    const sql = `
      SELECT * FROM produk
      WHERE kategori_id = $1 AND deleted_at IS NULL
      ORDER BY id ASC
    `;
    const { rows } = await pool.query(sql, [kategoriId]);
    return rows;
  }

  async create({ kategori_id, kode_produk, nama_produk, harga, stok }) {
    const sql = `
      INSERT INTO produk (kategori_id, kode_produk, nama_produk, harga, stok)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const { rows } = await pool.query(sql, [
      kategori_id,
      kode_produk,
      nama_produk,
      harga,
      stok,
    ]);
    return rows[0];
  }

  async replace(id, { kategori_id, kode_produk, nama_produk, harga, stok }) {
    const sql = `
      UPDATE produk
      SET kategori_id = $1,
          kode_produk = $2,
          nama_produk = $3,
          harga = $4,
          stok = $5
      WHERE id = $6 AND deleted_at IS NULL
      RETURNING *
    `;
    const { rows } = await pool.query(sql, [
      kategori_id,
      kode_produk,
      nama_produk,
      harga,
      stok,
      id,
    ]);
    return rows[0] || null;
  }

  async updatePartial(id, body) {
    const allowed = ["kategori_id", "kode_produk", "nama_produk", "harga", "stok"];
    const keys = Object.keys(body).filter((k) => allowed.includes(k));

    const setClause = keys.map((k, idx) => `${k} = $${idx + 1}`).join(", ");
    const values = [...keys.map((k) => body[k]), id];

    const sql = `
      UPDATE produk
      SET ${setClause}
      WHERE id = $${keys.length + 1} AND deleted_at IS NULL
      RETURNING *
    `;
    const { rows } = await pool.query(sql, values);
    return rows[0] || null;
  }

  async softDelete(id) {
    const sql = `
      UPDATE produk
      SET deleted_at = NOW()
      WHERE id = $1 AND deleted_at IS NULL
      RETURNING id
    `;
    const { rowCount } = await pool.query(sql, [id]);
    return rowCount > 0;
  }

  async restore(id) {
    const sql = `
      UPDATE produk
      SET deleted_at = NULL
      WHERE id = $1 AND deleted_at IS NOT NULL
      RETURNING *
    `;
    const { rows } = await pool.query(sql, [id]);
    return rows[0] || null;
  }
}

module.exports = new ProdukRepository();