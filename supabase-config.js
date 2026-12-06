// Konfigurasi Supabase untuk GEDE BALI Trans (Mode Dinamis)
// Isi SUPABASE_URL dan SUPABASE_ANON_KEY dari dashboard Supabase Anda.
// Jika masih kosong, website otomatis berjalan menggunakan data.js & localStorage agar tetap berfungsi penuh.
window.GEDE_BALI_SUPABASE_CONFIG = {
  url: 'https://pwzlakcwhpqfqnpvotpv.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB3emxha2N3aHBxZnFucHZvdHB2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0NzIyMzIsImV4cCI6MjExMjA0ODIzMn0.KnFGwoQ_K4ePArXtNj6d8sCcKoH5ES82U70CgXAwLmk',
  tables: {
    settings: 'site_settings',
    categories: 'categories',
    items: 'items',
    reviews: 'reviews',
    inquiries: 'booking_inquiries'
  },
  storageBucket: 'gallery-media'
};
