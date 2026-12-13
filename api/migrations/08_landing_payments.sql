-- ============================================================================
-- EduA Management — Migrasi 08: Integrasi Pembayaran Company Profile / Landing Page
-- Menyimpan transaksi payment gateway (Push Webhook + Pull Sync).
-- Unique key pada order_id menjamin UPSERT aman tanpa duplikat.
-- ============================================================================

USE `edua_management`;

CREATE TABLE IF NOT EXISTS `pembayaran_online` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_id` VARCHAR(100) NOT NULL UNIQUE,
  `cabang_id` INT UNSIGNED NULL,
  `nama_pembayar` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NULL,
  `telepon` VARCHAR(40) NULL,
  `nama_paket` VARCHAR(150) NULL,
  `nominal` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `metode_pembayaran` VARCHAR(60) NULL,
  `status` ENUM('pending','paid','expired','failed','refunded') NOT NULL DEFAULT 'pending',
  `provider` VARCHAR(40) NOT NULL DEFAULT 'midtrans',
  `paid_at` DATETIME NULL,
  `raw_payload` LONGTEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_pay_online_status` (`status`),
  CONSTRAINT `fk_pay_online_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
