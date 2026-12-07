/**
 * Modul Format Pesan WhatsApp Customer - GEDE BALI Trans
 * Hanya menampilkan field bersih sesuai format yang diminta tanpa link Google Calendar panjang.
 */

function formatTanggalIndo(dateString) {
  if (!dateString) return '-';
  const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const dateObj = new Date(dateString);
  if (isNaN(dateObj.getTime())) return dateString;
  
  const tgl = String(dateObj.getDate()).padStart(2, '0');
  const bln = bulan[dateObj.getMonth()];
  const thn = dateObj.getFullYear();
  return `${tgl} ${bln} ${thn}`;
}

function formatJamIndo(dateString, fallbackJam = '') {
  if (dateString && String(dateString).includes('T')) {
    const parts = String(dateString).split('T')[1];
    if (parts) return parts.slice(0, 5);
  }
  return fallbackJam || '';
}

function getNamaHariIndo(dateString) {
  if (!dateString) return '';
  const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const dateObj = new Date(dateString);
  if (isNaN(dateObj.getTime())) return '';
  return hari[dateObj.getDay()];
}

function formatRupiah(angka) {
  if (typeof angka === 'string' && angka.includes('Rp')) return angka;
  const num = Number(String(angka).replace(/[^0-9]/g, ''));
  if (isNaN(num)) return angka || 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(num);
}

function generateOrderNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(100 + Math.random() * 900);
  return `ORD-${y}${m}${d}-${rand}`;
}

/**
 * Menyusun pesan WhatsApp customer sesuai format baku GEDE BALI Trans
 */
function buildCustomerWhatsAppMessage(orderData) {
  const {
    nama,
    jenisLayanan,
    harga,
    tipeDurasi,
    tanggalMulai,
    tanggalSelesai,
    jamMulai,
    noWhatsApp,
    pakaiAntar,
    alamatAntar,
    titikJemput,
    titikTujuan,
    noOrder,
    tanggalOrder,
    emailCustomer,
    kodeBook
  } = orderData;

  const finalNoOrder = noOrder || generateOrderNumber();
  const finalTglOrder = formatTanggalIndo(tanggalOrder || new Date());
  const finalHarga = formatRupiah(harga);

  // Format Estimasi: (dari tanggal ke tanggal berapa) | jika bulanan muncul detail jam, hari, tanggal
  let teksEstimasi = '';
  const tglMulaiFmt = formatTanggalIndo(tanggalMulai);
  const tglSelesaiFmt = formatTanggalIndo(tanggalSelesai || tanggalMulai);
  const jamFmt = formatJamIndo(tanggalMulai, jamMulai);

  if (tipeDurasi && tipeDurasi.toLowerCase().includes('bulanan')) {
    const namaHari = getNamaHariIndo(tanggalMulai);
    const infoJam = jamFmt ? `Jam ${jamFmt} WITA` : '';
    teksEstimasi = `${tglMulaiFmt} s/d ${tglSelesaiFmt} (${infoJam}, Hari ${namaHari}, ${tglMulaiFmt})`.replace('(, ', '(').trim();
  } else {
    teksEstimasi = `${tglMulaiFmt} s/d ${tglSelesaiFmt}`;
  }

  // Susun Alamat jika opsi antar dipilih atau rute antar-jemput diisi
  let alamatFinal = '';
  if (pakaiAntar && alamatAntar && alamatAntar.trim() !== '') {
    alamatFinal = alamatAntar.trim();
  }
  if (titikJemput || titikTujuan) {
    const rute = [
      titikJemput ? `Jemput: ${titikJemput.trim()}` : '',
      titikTujuan ? `Tujuan: ${titikTujuan.trim()}` : ''
    ].filter(Boolean).join(' -> ');
    alamatFinal = alamatFinal ? `${alamatFinal} (${rute})` : rute;
  }

  // Urutan baris pesan persis sesuai permintaan user
  const lines = [
    `Nama : ${nama || '-'}`,
    `Jenis Layanan : ${jenisLayanan || '-'}`,
    `Harga : ${finalHarga}`,
    `Estimasi : ${teksEstimasi}`,
    `No WhatsApp : ${noWhatsApp || '-'}`
  ];

  if (alamatFinal !== '') {
    lines.push(`Alamat : ${alamatFinal}`);
  }

  lines.push(`No Order : ${finalNoOrder}`);
  lines.push(`Tanggal Order : ${finalTglOrder}`);
  lines.push(`Email customer : ${emailCustomer || '-'}`);

  if (kodeBook && kodeBook.trim() !== '') {
    lines.push(`Kode Book : ${kodeBook.trim()}`);
  }

  return {
    text: lines.join('\n'),
    noOrder: finalNoOrder,
    tanggalOrderFormatted: finalTglOrder,
    hargaFormatted: finalHarga,
    estimasiFormatted: teksEstimasi,
    alamatFinal
  };
}

async function kirimPesananKeWhatsApp(orderData) {
  const built = buildCustomerWhatsAppMessage(orderData);
  const settings = typeof GBTStore !== 'undefined' ? GBTStore.getSettings() : null;
  const fallbackAdmin = settings && settings.admins && settings.admins[0] ? settings.admins[0].phone : '6287830373084';
  const tujuan = (orderData.nomorAdminWA || fallbackAdmin).replace(/[^0-9]/g, '');

  // Simpan order ke database lokal admin agar langsung muncul di tabel Admin
  if (typeof GBTStore !== 'undefined') {
    GBTStore.addOrder({
      noOrder: built.noOrder,
      tanggalOrder: built.tanggalOrderFormatted,
      nama: orderData.nama || '-',
      noWhatsApp: orderData.noWhatsApp || '-',
      emailCustomer: orderData.emailCustomer || '-',
      jenisLayanan: orderData.jenisLayanan || '-',
      tipeDurasi: orderData.tipeDurasi || 'harian',
      tanggalMulai: orderData.tanggalMulai || '',
      tanggalSelesai: orderData.tanggalSelesai || '',
      jamMulai: orderData.jamMulai || '',
      harga: orderData.harga || 0,
      alamat: built.alamatFinal,
      kodeBook: orderData.kodeBook || '',
      status: 'Baru'
    });
  }

  // Kirim notif email otomatis ke customer jika modul email aktif
  if (typeof GedeBaliEmailNotifier !== 'undefined' && orderData.emailCustomer) {
    const emailer = new GedeBaliEmailNotifier(typeof APP_CONFIG !== 'undefined' ? APP_CONFIG : {});
    emailer.sendOrderNotification({
      ...orderData,
      noOrder: built.noOrder,
      tanggalOrderFormatted: built.tanggalOrderFormatted,
      hargaFormatted: built.hargaFormatted,
      estimasiFormatted: built.estimasiFormatted,
      alamatGabungan: built.alamatFinal
    }, "Pesanan Diterima - Menunggu Konfirmasi Admin");
  }

  const waUrl = `https://wa.me/${tujuan}?text=${encodeURIComponent(built.text)}`;
  window.open(waUrl, '_blank');
  return built.text;
}
