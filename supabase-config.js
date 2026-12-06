// Konfigurasi Supabase untuk GEDE BALI Trans (Mode Dinamis)
// Isi SUPABASE_URL dan SUPABASE_ANON_KEY dari dashboard Supabase Anda.
// Jika masih kosong, website otomatis berjalan menggunakan data.js & localStorage agar tetap berfungsi penuh.
window.GEDE_BALI_SUPABASE_CONFIG = {
  url: '',
  anonKey: '',
  tables: {
    settings: 'site_settings',
    categories: 'categories',
    items: 'items',
    reviews: 'reviews',
    inquiries: 'booking_inquiries'
  },
  storageBucket: 'gallery-media'
};
