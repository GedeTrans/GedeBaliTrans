const DEFAULT_DATA = {
  brand: {
    nameMain: "GEDE BALI",
    nameAccent: "Trans",
    tagline: "Melangkah Demi Masa Depan",
    logoUrl: "logo.png"
  },
  admins: [
    { id: "admin-1", name: "Admin Gede (Operasional & Tour)", whatsapp: "6287830373084", email: "admin@gedebalitrans.com", active: true }
  ],
  calendarNotificationConfig: {
    channel: "whatsapp", // "whatsapp" | "email" | "both"
    adminEmail: "admin@gedebalitrans.com",
    adminWhatsApp: "6287830373084",
    leadTimeMinutes: 1440
  },
  orders: [
    {
      id: "ORD-20261206-001",
      createdAt: "2026-12-06 09:15 WITA",
      customerName: "Komang Adi",
      customerPhone: "081239881122",
      serviceName: "Toyota Avanza Veloz",
      categoryId: "car",
      scheduleStart: "2026-12-08 08:00",
      totalAmount: 750000,
      notifChannel: "whatsapp"
    },
    {
      id: "ORD-20261206-002",
      createdAt: "2026-12-06 14:40 WITA",
      customerName: "Putu Ayu",
      customerPhone: "085738119900",
      serviceName: "Paket Tour Ubud & Kintamani",
      categoryId: "tour",
      scheduleStart: "2026-12-10 07:30",
      totalAmount: 850000,
      notifChannel: "both"
    }
  ],
  categories: [
    { id: "tour", name: "Tour Travel", icon: "fa-map-location-dot" },
    { id: "car", name: "Rental Mobil", icon: "fa-car" },
    { id: "motor", name: "Rental Motor", icon: "fa-motorcycle" },
    { id: "shuttle", name: "Antar Jemput Kantor / Anak Sekolah", icon: "fa-school" }
  ],
  items: [
    {
      id: "tour-ubud-kintamani",
      categoryId: "tour",
      name: "Paket Tour Ubud & Kintamani",
      basePrice: 850000,
      priceUnitLabel: "paket / hari",
      rates: { hour: 150000, day: 850000, week: 5600000, month: 22000000 },
      deliveryFee: 0,
      supportsDelivery: false,
      isShuttleMap: false,
      images: [
        "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1555400038-63f5ba51797a?auto=format&fit=crop&w=900&q=80"
      ],
      desc: "Trip 1 hari full day mengunjungi Tegalalang Rice Terrace, Tirta Empul, dan panorama Gunung & Danau Batur Kintamani dengan mobil ber-AC nyaman."
    },
    {
      id: "tour-uluwatu-sunset",
      categoryId: "tour",
      name: "Paket Tour Bali Selatan & Uluwatu",
      basePrice: 750000,
      priceUnitLabel: "paket / hari",
      rates: { hour: 135000, day: 750000, week: 4900000, month: 19500000 },
      deliveryFee: 0,
      supportsDelivery: false,
      isShuttleMap: false,
      images: [
        "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80"
      ],
      desc: "Eksplorasi pantai eksotis Bali Selatan, GWK, dan sunset Pura Luhur Uluwatu dengan jadwal fleksibel sesuai kebutuhan wisata Anda."
    },
    {
      id: "car-avanza-veloz",
      categoryId: "car",
      name: "Toyota Avanza Veloz",
      basePrice: 450000,
      priceUnitLabel: "hari",
      rates: { hour: 75000, day: 450000, week: 2800000, month: 9800000 },
      deliveryFee: 50000,
      supportsDelivery: true,
      isShuttleMap: false,
      images: [
        "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80"
      ],
      desc: "MPV 7-seater luas, irit BBM, kabin dingin, dan sangat nyaman untuk perjalanan keluarga maupun kebutuhan operasional harian di Bali."
    },
    {
      id: "car-innova-reborn",
      categoryId: "car",
      name: "Toyota Innova Reborn",
      basePrice: 650000,
      priceUnitLabel: "hari",
      rates: { hour: 110000, day: 650000, week: 4200000, month: 14500000 },
      deliveryFee: 50000,
      supportsDelivery: true,
      isShuttleMap: false,
      images: [
        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80"
      ],
      desc: "Pilihan premium dan bertenaga untuk perjalanan jauh, tamu VIP, maupun wisata keluarga dengan suspensi empuk dan kabin lapang."
    },
    {
      id: "motor-nmax-155",
      categoryId: "motor",
      name: "Yamaha NMAX 155",
      basePrice: 135000,
      priceUnitLabel: "hari",
      rates: { hour: 25000, day: 135000, week: 850000, month: 2950000 },
      deliveryFee: 25000,
      supportsDelivery: true,
      isShuttleMap: false,
      images: [
        "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80"
      ],
      desc: "Skutik maxi nyaman dengan bagasi lega dan posisi berkendara santai untuk menjelajah Canggu, Seminyak, Sanur, dan Ubud."
    },
    {
      id: "motor-vario-160",
      categoryId: "motor",
      name: "Honda Vario 160",
      basePrice: 110000,
      priceUnitLabel: "hari",
      rates: { hour: 20000, day: 110000, week: 680000, month: 2400000 },
      deliveryFee: 25000,
      supportsDelivery: true,
      isShuttleMap: false,
      images: [
        "https://images.unsplash.com/photo-1568772585407-9361bd9bf3a8?auto=format&fit=crop&w=900&q=80"
      ],
      desc: "Lincah, responsif, dan hemat bahan bakar untuk mobilitas harian cepat di area Denpasar, Badung, dan sekitarnya."
    },
    {
      id: "shuttle-kantor-sekolah",
      categoryId: "shuttle",
      name: "Antar Jemput Kantor & Anak Sekolah",
      basePrice: 1200000,
      priceUnitLabel: "bulan",
      rates: { hour: 65000, day: 150000, week: 550000, month: 1200000 },
      deliveryFee: 0,
      supportsDelivery: false,
      isShuttleMap: true,
      images: [
        "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80"
      ],
      desc: "Layanan antar jemput rutin berangkat & pulang kantor atau anak sekolah dengan titik jemput dan titik antar yang bisa dipetakan langsung."
    }
  ],
  portfolio: [
    {
      title: "Trip Wisata Kintamani & Ubud",
      category: "Paket Tour Travel",
      date: "Desember 2026",
      image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80",
      summary: "Pengantaran rombongan wisata dengan jadwal fleksibel, foto dokumentasi destinasi, dan armada terawat."
    },
    {
      title: "Sewa Mobil & Motor Harian/Bulanan",
      category: "Rental Mobil & Motor",
      date: "Desember 2026",
      image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80",
      summary: "Serah terima unit bersih tepat waktu dengan opsi pengantaran ke lokasi maupun pengambilan langsung."
    },
    {
      title: "Antar Jemput Rutin Kantor & Sekolah",
      category: "Antar Jemput Rutin",
      date: "Desember 2026",
      image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80",
      summary: "Layanan antar jemput terjadwal pagi dan sore dengan titik jemput & antar akurat di wilayah Denpasar dan Badung."
    }
  ],
  gallery: [
    {
      title: "Armada MPV Keluarga Siap Jalan",
      category: "Rental Mobil",
      image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80",
      desc: "Kabin bersih, AC dingin, dan pengecekan rutin sebelum diserahkan kepada pelanggan."
    },
    {
      title: "Armada Skutik Wisata Bali",
      category: "Rental Motor",
      image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80",
      desc: "Nyaman dan praktis untuk menjelajah spot wisata dan pantai di Bali."
    },
    {
      title: "Destinasi Wisata Alam & Budaya",
      category: "Paket Tour Travel",
      image: "https://images.unsplash.com/photo-1555400038-63f5ba51797a?auto=format&fit=crop&w=900&q=80",
      desc: "Rute wisata favorit dengan pengemudi ramah dan berpengalaman."
    }
  ],
  reviews: [
    {
      name: "Made Wirawan",
      service: "Rental Mobil",
      rating: 5,
      comment: "Mobil bersih, wangi, dan proses booking-nya mudah sekali. Sangat membantu perjalanan keluarga di Bali.",
      date: "5 Des 2026"
    },
    {
      name: "Ni Luh Sari",
      service: "Antar Jemput Kantor / Anak Sekolah",
      rating: 5,
      comment: "Sangat tepat waktu untuk antar jemput anak sekolah dan kantor. Titik jemput dan antar jelas.",
      date: "3 Des 2026"
    },
    {
      name: "Raka Pratama",
      service: "Paket Tour Travel",
      rating: 5,
      comment: "Paket tour ke Ubud dan Kintamani seru sekali, harga jelas, dan pelayanan responsif.",
      date: "1 Des 2026"
    }
  ],
  stats: {
    visitors: 12480,
    today: 148,
    bookings: 3290
  }
};
