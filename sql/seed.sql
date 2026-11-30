INSERT INTO kategori (nama_kategori, deskripsi) VALUES
  ('Elektronik', 'Peralatan elektronik dan aksesoris'),
  ('Perlengkapan Rumah', 'Kebutuhan sehari-hari di rumah'),
  ('Alat Tulis', 'Buku, pena, dan perlengkapan kantor')
ON CONFLICT (nama_kategori) DO NOTHING;

INSERT INTO produk (kategori_id, kode_produk, nama_produk, harga, stok, deleted_at) VALUES
  (1, 'PRD-001', 'Mouse Wireless', 120000, 15, NULL),
  (1, 'PRD-002', 'Keyboard Mechanical', 350000, 8, NULL),
  (2, 'PRD-003', 'Botol Minum Stainless', 65000, 25, NULL),
  (2, 'PRD-004', 'Lampu Meja LED', 95000, 10, NULL),
  (3, 'PRD-005', 'Buku Catatan A5', 25000, 40, NULL)
ON CONFLICT (kode_produk) DO NOTHING;