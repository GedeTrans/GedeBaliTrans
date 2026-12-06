window.GEDE_BALI_SITE_DATA = {
  settings: {
    whatsapp: '6287830373084',
    whatsappAdmins: [
      {
        id: 'wa-admin-1',
        name: 'Admin Utama (Reservasi & Tour)',
        number: '6287830373084',
        role: 'Fast Response 24 Jam',
        active: true
      }
    ],
    tagline: 'Melangkah Demi Masa Depan',
    logo: 'logo.png',
    adminPin: '1234',
    carDeliveryFee: 50000,
    motoDeliveryFee: 35000,
    visitorsTotal: 12480,
    visitorsToday: 148
  },
  categories: {
    tour: {
      id: 'tour',
      name: 'Paket Tour Travel',
      icon: 'fa-map-location-dot',
      active: true
    },
    car: {
      id: 'car',
      name: 'Rental Mobil',
      icon: 'fa-car',
      active: true
    },
    motor: {
      id: 'motor',
      name: 'Rental Motor',
      icon: 'fa-motorcycle',
      active: true
    },
    shuttle: {
      id: 'shuttle',
      name: 'Antar Jemput Kantor / Anak Sekolah',
      icon: 'fa-school',
      active: true
    }
  },
  items: [
    {
      id: 'tour-ubud-kintamani',
      category: 'tour',
      name: 'Tour Ubud & Kintamani Full Day',
      desc: 'Paket wisata 1 hari menjelajahi Tegalalang Rice Terrace, Tirta Empul / Ubud Art Market, dan panorama Gunung & Danau Kintamani. Termasuk mobil ber-AC, BBM, dan driver lokal berpengalaman.',
      durationLabel: '1 Hari (10 Jam)',
      price: 650000,
      images: [
        'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85',
        'https://images.unsplash.com/photo-1555400038-63f5ba51797a?auto=format&fit=crop&w=900&q=85'
      ]
    },
    {
      id: 'tour-uluwatu-sunset',
      category: 'tour',
      name: 'Tour Uluwatu, Pantai Melasti & Sunset',
      desc: 'Paket wisata selatan Bali mengunjungi Pantai Melasti, tebing kapur Uluwatu, dan wisata kuliner Jimbaran. Nyaman untuk keluarga atau pasangan dengan jadwal fleksibel.',
      durationLabel: '1 Hari (10 Jam)',
      price: 600000,
      images: [
        'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=85',
        'https://images.unsplash.com/photo-1573790387438-4da90504ce39?auto=format&fit=crop&w=900&q=85'
      ]
    },
    {
      id: 'car-avanza',
      category: 'car',
      name: 'Toyota Avanza / Xenia MPV',
      desc: 'MPV keluarga favorit di Bali berkapasitas hingga 6 penumpang, kabin lega, AC dingin, dan irit BBM. Cocok untuk liburan keluarga, perjalanan bisnis, maupun sewa bulanan.',
      durationLabel: '1 Hari',
      price: 350000,
      priceHour: 60000,
      priceDay: 350000,
      priceWeek: 2100000,
      priceMonth: 6200000,
      images: [
        'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=85',
        'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=85'
      ]
    },
    {
      id: 'car-innova-reborn',
      category: 'car',
      name: 'Toyota Innova Reborn',
      desc: 'Unit premium dengan suspensi empuk dan kabin luas untuk perjalanan jarak jauh maupun tamu VIP di Bali. Tersedia opsi antar unit ke Bandara Ngurah Rai, hotel, atau rumah.',
      durationLabel: '1 Hari',
      price: 600000,
      priceHour: 95000,
      priceDay: 600000,
      priceWeek: 3700000,
      priceMonth: 11500000,
      images: [
        'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=85',
        'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=900&q=85'
      ]
    },
    {
      id: 'car-brio',
      category: 'car',
      name: 'Honda Brio Satya City Car',
      desc: 'Mobil lincah dan hemat bahan bakar untuk menjelajahi kawasan Kuta, Seminyak, Canggu, Sanur, dan Denpasar. Praktis untuk solo traveler atau pasangan.',
      durationLabel: '1 Hari',
      price: 275000,
      priceHour: 50000,
      priceDay: 275000,
      priceWeek: 1650000,
      priceMonth: 4900000,
      images: [
        'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=900&q=85'
      ]
    },
    {
      id: 'motor-nmax',
      category: 'motor',
      name: 'Yamaha NMAX 155 Connected',
      desc: 'Skutik maxi bertenaga dan nyaman untuk perjalanan dalam kota maupun wisata Bali. Sudah dilengkapi 2 helm bersih, jas hujan, dan perawatan rutin.',
      durationLabel: '1 Hari',
      price: 120000,
      priceHour: 25000,
      priceDay: 120000,
      priceWeek: 700000,
      priceMonth: 1850000,
      images: [
        'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=85',
        'https://images.unsplash.com/photo-1568772585407-9361bd9bf3a8?auto=format&fit=crop&w=900&q=85'
      ]
    },
    {
      id: 'motor-vario-scoopy',
      category: 'motor',
      name: 'Honda Vario 125 / Scoopy Matic',
      desc: 'Motor matic irit BBM dan mudah dikendarai di gang maupun jalan ramai Denpasar, Badung, dan Canggu. Cocok untuk harian, mingguan, maupun bulanan.',
      durationLabel: '1 Hari',
      price: 85000,
      priceHour: 20000,
      priceDay: 85000,
      priceWeek: 490000,
      priceMonth: 1350000,
      images: [
        'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=900&q=85'
      ]
    },
    {
      id: 'shuttle-sekolah-kantor',
      category: 'shuttle',
      name: 'Antar Jemput Rutin Anak Sekolah & Kantor',
      desc: 'Layanan antar jemput terjadwal pulang-pergi untuk pelajar sekolah atau karyawan kantor di area Denpasar, Badung, dan sekitarnya. Dilengkapi peta titik jemput & titik antar.',
      durationLabel: '1 Bulan Rutin',
      price: 150000,
      priceHour: 50000,
      priceDay: 150000,
      priceWeek: 850000,
      priceMonth: 2200000,
      images: [
        'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=85'
      ]
    },
    {
      id: 'shuttle-bandara',
      category: 'shuttle',
      name: 'Antar Jemput Bandara Ngurah Rai',
      desc: 'Layanan penjemputan dan pengantaran bandara tepat waktu menuju Kuta, Seminyak, Canggu, Sanur, Nusa Dua, Denpasar, maupun Ubud.',
      durationLabel: 'Sekali Jalan / Drop',
      price: 175000,
      priceHour: 75000,
      priceDay: 175000,
      priceWeek: 1050000,
      priceMonth: 3200000,
      images: [
        'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=900&q=85'
      ]
    }
  ],
  portfolios: [
    {
      id: 'pf-1',
      title: 'Trip Keluarga Kintamani & Ubud',
      category: 'Paket Tour Travel',
      clientName: 'Keluarga Putu Adi',
      location: 'Denpasar - Kintamani',
      date: '2026-11-18',
      desc: 'Pendampingan wisata keluarga seharian dengan armada bersih ber-AC, rute fleksibel, dan waktu foto santai.',
      images: [
        'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85'
      ]
    },
    {
      id: 'pf-2',
      title: 'Sewa Bulanan Unit & Antar Jemput Rutin',
      category: 'Antar Jemput & Rental',
      clientName: 'Mitra Operasional Bali',
      location: 'Badung & Denpasar',
      date: '2026-11-25',
      desc: 'Penyerahan unit terawat serta layanan antar jemput rutin tepat waktu sesuai titik koordinat pelanggan.',
      images: [
        'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=85'
      ]
    }
  ],
  reviews: [
    {
      name: 'Made Wirawan',
      service: 'Paket Tour Travel',
      rating: 5,
      comment: 'Driver ramah, mobil bersih dan dingin, perjalanan ke Kintamani dan Ubud jadi sangat nyaman.'
    },
    {
      name: 'Ni Luh Sari',
      service: 'Antar Jemput Kantor / Anak Sekolah',
      rating: 5,
      comment: 'Jemputan tepat waktu dan mudah menentukan titik lokasi di peta. Sangat membantu aktivitas harian.'
    }
  ]
};
