/**
 * Modul Notifikasi Email Customer & Admin - GEDE BALI Trans
 */

class GedeBaliEmailNotifier {
  constructor(config = {}) {
    this.brand = config.brandName || "GEDE BALI Trans";
    this.emailCfg = config.emailNotification || {};
  }

  isConfigured() {
    return Boolean(
      this.emailCfg.enabled &&
      this.emailCfg.emailjsPublicKey &&
      !this.emailCfg.emailjsPublicKey.startsWith("YOUR_") &&
      this.emailCfg.emailjsServiceId &&
      !this.emailCfg.emailjsServiceId.startsWith("YOUR_") &&
      this.emailCfg.emailjsTemplateId &&
      !this.emailCfg.emailjsTemplateId.startsWith("YOUR_")
    );
  }

  async sendOrderNotification(orderData, statusLabel = "Pesanan Dikonfirmasi Admin") {
    const emailTujuan = (orderData.emailCustomer || "").trim();
    if (!emailTujuan || !emailTujuan.includes("@")) {
      return { sent: false, reason: "Email tidak valid" };
    }

    const templateParams = {
      to_email: emailTujuan,
      to_name: orderData.nama || "Pelanggan",
      brand_name: this.brand,
      order_number: orderData.noOrder || "-",
      order_date: orderData.tanggalOrderFormatted || orderData.tanggalOrder || "-",
      service_name: orderData.jenisLayanan || "-",
      total_price: orderData.hargaFormatted || formatRupiah(orderData.harga),
      estimation_time: orderData.estimasiFormatted || `${orderData.tanggalMulai || '-'} s/d ${orderData.tanggalSelesai || '-'}`,
      pickup_address: orderData.alamatGabungan || orderData.alamat || "Ambil sendiri / Sesuai kesepakatan",
      booking_code: orderData.kodeBook || "-",
      order_status: statusLabel
    };

    if (!this.isConfigured()) {
      return { sent: false, fallback: true, params: templateParams };
    }

    try {
      const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: this.emailCfg.emailjsServiceId,
          template_id: this.emailCfg.emailjsTemplateId,
          user_id: this.emailCfg.emailjsPublicKey,
          template_params: templateParams
        })
      });
      return { sent: response.ok, params: templateParams };
    } catch (e) {
      return { sent: false, error: e.message };
    }
  }

  async sendFromAdminPanel(orderData, customStatus = "Pesanan Anda telah dikonfirmasi oleh Admin GEDE BALI Trans.") {
    const res = await this.sendOrderNotification(orderData, customStatus);
    if (res.sent) return res;

    const subject = encodeURIComponent(`[${this.brand}] Notifikasi Pesanan ${orderData.noOrder || ""}`);
    const body = encodeURIComponent(
      `Halo ${orderData.nama || "Kak"},\n\n` +
      `Berikut update status pesanan Anda di ${this.brand}:\n\n` +
      `No Order : ${orderData.noOrder || "-"}\n` +
      `Jenis Layanan : ${orderData.jenisLayanan || "-"}\n` +
      `Harga : ${formatRupiah(orderData.harga)}\n` +
      `Jadwal / Estimasi : ${orderData.tanggalMulai || "-"} s/d ${orderData.tanggalSelesai || "-"}\n` +
      (orderData.kodeBook ? `Kode Book : ${orderData.kodeBook}\n` : "") +
      `Status : ${customStatus}\n\n` +
      `Terima kasih,\nAdmin ${this.brand}`
    );
    window.open(`mailto:${encodeURIComponent(orderData.emailCustomer)}?subject=${subject}&body=${body}`, "_blank");
    return { sent: true, fallbackMailto: true };
  }
}
