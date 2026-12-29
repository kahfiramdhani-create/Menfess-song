# Surat Berlagu

1. Pasang Node.js (versi LTS).
2. Buat proyek di supabase.com, buka SQL Editor, jalankan isi supabase.sql.
3. Salin .env.local.example menjadi .env.local, isi URL dan service_role key.
   Jangan bagikan atau commit key ini.
4. Di folder proyek: `npm install` lalu `npm run dev`, buka http://localhost:3000

Moderasi: di Table Editor Supabase, centang `hidden` atau hapus baris.
Surat otomatis tersembunyi setelah 5 laporan.

Sebelum dibuka untuk umum: batasi jumlah kiriman dan laporan per pengguna
(belum ada di versi ini).
