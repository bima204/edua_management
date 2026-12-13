import { runMigrations } from './database.js';

runMigrations()
  .then(() => {
    console.log('[MIGRATE] Seluruh migrasi selesai.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('[MIGRATE] Gagal menjalankan migrasi:', err.message);
    process.exit(1);
  });
