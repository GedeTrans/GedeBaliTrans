// =========================================================================
// SINKRONISASI LOGO POJOK KIRI ATAS (GB) & BACKGROUND WEBSITE DARI ADMIN
// =========================================================================

function applyBrandAndBackground(settings) {
  const cfg = settings || (typeof CONFIG !== "undefined" ? CONFIG.DEFAULT_SETTINGS : {});

  // 1. Terapkan Logo di Pojok Kiri Atas (semua elemen .brand-avatar)
  const logoMode = cfg.top_logo_mode || "text";
  const logoText = (cfg.top_logo_text || "GB").trim().slice(0, 4) || "GB";
  const logoImgUrl = (cfg.top_logo_url || "").trim();

  document.querySelectorAll(".brand-avatar").forEach((slot) => {
    if (logoMode === "image" && logoImgUrl) {
      slot.innerHTML = `<img src="${logoImgUrl}" alt="Logo GEDE BALI TRANS" />`;
    } else {
      slot.textContent = logoText;
    }
  });

  // 2. Terapkan Background Website (preset dark atau foto kustom)
  const bgPreset = cfg.site_bg_preset || "dark-red-glow";
  const bgPhoto = (cfg.hero_bg_url || "").trim();

  if (bgPreset === "custom-image" && bgPhoto) {
    document.documentElement.style.setProperty("--site-bg-image", `url('${bgPhoto}')`);
    document.body.setAttribute("data-site-bg", "custom-image");
  } else {
    document.documentElement.style.removeProperty("--site-bg-image");
    document.body.setAttribute("data-site-bg", bgPreset);
  }

  // 3. Jika ada frame hero di index.html, terapkan juga background foto jika diisi
  const heroFrame = document.getElementById("heroShieldFrame");
  if (heroFrame) {
    if (bgPhoto) {
      heroFrame.style.setProperty("--hero-bg-photo", `url('${bgPhoto}')`);
    } else {
      heroFrame.style.setProperty("--hero-bg-photo", "none");
    }
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  // Terapkan langsung dari cache localStorage agar tidak berkedip
  try {
    const cached = localStorage.getItem("gbt_settings");
    if (cached) {
      applyBrandAndBackground(JSON.parse(cached));
    }
  } catch (e) {}

  // Lalu sinkronkan dengan DB (Supabase / localStorage)
  if (typeof DB !== "undefined" && DB.getSettings) {
    const latest = await DB.getSettings();
    applyBrandAndBackground(latest);
  }
});
