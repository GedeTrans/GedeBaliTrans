// =========================================================================
// MODUL SINKRONISASI SUPABASE - GEDE BALI TRANS ("melangkah demi masa depan")
// =========================================================================

const GBT_SUPABASE = (() => {
  const SUPABASE_CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
  let client = null;
  let initPromise = null;

  function hasCredentials() {
    const cfg = (typeof GBT_CONFIG !== "undefined" && GBT_CONFIG.supabase) ? GBT_CONFIG.supabase : {};
    return Boolean(
      cfg.url &&
      cfg.anonKey &&
      !String(cfg.url).includes("YOUR_PROJECT_REF") &&
      !String(cfg.anonKey).includes("YOUR_SUPABASE_ANON_KEY")
    );
  }

  function getBucketName() {
    const cfg = (typeof GBT_CONFIG !== "undefined" && GBT_CONFIG.supabase) ? GBT_CONFIG.supabase : {};
    return cfg.storageBucket || "gede-bali-trans-media";
  }

  function loadSdkScript() {
    return new Promise((resolve, reject) => {
      if (window.supabase && typeof window.supabase.createClient === "function") {
        resolve(window.supabase);
        return;
      }
      const existing = document.querySelector(`script[src="${SUPABASE_CDN}"]`);
      if (existing) {
        existing.addEventListener("load", () => resolve(window.supabase));
        existing.addEventListener("error", () => reject(new Error("Gagal memuat Supabase SDK")));
        return;
      }
      const script = document.createElement("script");
      script.src = SUPABASE_CDN;
      script.async = true;
      script.onload = () => resolve(window.supabase);
      script.onerror = () => reject(new Error("Gagal memuat Supabase SDK dari CDN"));
      document.head.appendChild(script);
    });
  }

  async function init() {
    if (client) return client;
    if (!hasCredentials()) return null;
    if (initPromise) return initPromise;

    initPromise = (async () => {
      try {
        const sbLib = await loadSdkScript();
        const cfg = GBT_CONFIG.supabase;
        client = sbLib.createClient(cfg.url, cfg.anonKey, {
          auth: { persistSession: true, autoRefreshToken: true }
        });
        return client;
      } catch (err) {
        console.warn("[GBT_SUPABASE] Mode lokal aktif:", err.message);
        return null;
      } finally {
        initPromise = null;
      }
    })();

    return initPromise;
  }

  function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(",");
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
    const binary = atob(parts[1]);
    const len = binary.length;
    const buffer = new Uint8Array(len);
    for (let i = 0; i < len; i++) buffer[i] = binary.charCodeAt(i);
    return { blob: new Blob([buffer], { type: mime }), mime };
  }

  function extFromMime(mime) {
    const map = { "image/jpeg": "jpg", "image/jpg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
    return map[mime] || "jpg";
  }

  async function uploadMedia(input, folder = "general") {
    if (!input) return "";
    if (typeof input === "string" && (input.startsWith("http://") || input.startsWith("https://") || input.startsWith("assets/"))) {
      return input;
    }

    const sb = await init();
    if (!sb) {
      if (input instanceof File) {
        return await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target.result);
          reader.readAsDataURL(input);
        });
      }
      return String(input);
    }

    let blob;
    let ext = "jpg";

    if (input instanceof File) {
      blob = input;
      ext = (input.name && input.name.includes("."))
        ? input.name.split(".").pop().toLowerCase()
        : extFromMime(input.type);
    } else if (typeof input === "string" && input.startsWith("data:")) {
      const converted = dataUrlToBlob(input);
      blob = converted.blob;
      ext = extFromMime(converted.mime);
    } else {
      return String(input);
    }

    const filePath = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const bucket = getBucketName();

    const { error: uploadError } = await sb.storage.from(bucket).upload(filePath, blob, { upsert: true });
    if (uploadError) {
      if (input instanceof File) {
        return await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target.result);
          reader.readAsDataURL(input);
        });
      }
      return typeof input === "string" ? input : "";
    }

    const { data: pubData } = sb.storage.from(bucket).getPublicUrl(filePath);
    return pubData && pubData.publicUrl ? pubData.publicUrl : "";
  }

  async function signInAdmin(email, password) {
    const sb = await init();
    if (!sb) return { ok: false, offline: true, error: "Supabase belum dikonfigurasi." };
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, offline: false, error: error.message };
    return { ok: true, user: data.user, session: data.session };
  }

  async function signOutAdmin() {
    const sb = await init();
    if (sb) await sb.auth.signOut();
  }

  async function getSession() {
    const sb = await init();
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    return data ? data.session : null;
  }

  async function pullAllData(fallbackData) {
    const sb = await init();
    const base = JSON.parse(JSON.stringify(fallbackData));
    if (!sb) return base;

    try {
      const [
        settingsRes, catsRes, servicesRes, zonesRes, adminsRes, galleryRes, testiRes, ordersRes
      ] = await Promise.all([
        sb.from("site_settings").select("*").eq("id", "default").maybeSingle(),
        sb.from("service_categories").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true }),
        sb.from("services").select("*").order("created_at", { ascending: false }),
        sb.from("delivery_zones").select("*").order("created_at", { ascending: true }),
        sb.from("wa_admins").select("*").order("created_at", { ascending: true }),
        sb.from("gallery_items").select("*").order("created_at", { ascending: false }),
        sb.from("testimonials").select("*").order("created_at", { ascending: false }),
        sb.from("orders").select("*").order("created_at", { ascending: false })
      ]);

      if (settingsRes.data) {
        base.settings = {
          brandName: settingsRes.data.brand_name || base.settings.brandName,
          tagline: settingsRes.data.tagline || base.settings.tagline,
          logoUrl: settingsRes.data.logo_url || base.settings.logoUrl,
          heroBgImage: settingsRes.data.hero_bg_image || "",
          address: settingsRes.data.address || base.settings.address,
          email: settingsRes.data.email || base.settings.email
        };
      }
      if (Array.isArray(catsRes.data) && catsRes.data.length > 0) {
        base.categories = catsRes.data.map(c => c.name);
      }
      if (Array.isArray(servicesRes.data) && servicesRes.data.length > 0) {
        base.services = servicesRes.data.map(s => ({
          id: s.id,
          title: s.title,
          category: s.category,
          priceDaily: Number(s.price_daily || 0),
          priceWeekly: Number(s.price_weekly || 0),
          priceMonthly: Number(s.price_monthly || 0),
          unitLabel: s.unit_label || "Hari",
          specs: s.specs || "",
          popular: Boolean(s.popular),
          active: Boolean(s.active),
          photos: Array.isArray(s.photos) ? s.photos : []
        }));
      }
      if (Array.isArray(zonesRes.data) && zonesRes.data.length > 0) {
        base.deliveryZones = zonesRes.data.map(z => ({ id: z.id, name: z.name, fee: Number(z.fee || 0) }));
      }
      if (Array.isArray(adminsRes.data) && adminsRes.data.length > 0) {
        base.waAdmins = adminsRes.data.map(a => ({ id: a.id, name: a.name, phone: a.phone, active: Boolean(a.active) }));
      }
      if (Array.isArray(galleryRes.data) && galleryRes.data.length > 0) {
        base.gallery = galleryRes.data.map(g => ({ id: g.id, type: g.type, title: g.title, img: g.img }));
      }
      if (Array.isArray(testiRes.data)) {
        base.testimonials = testiRes.data.map(t => ({
          id: t.id, name: t.name, origin: t.origin || "Pelanggan Bali",
          rating: Number(t.rating || 5), message: t.message, photo: t.photo || "", approved: Boolean(t.approved)
        }));
      }
      if (Array.isArray(ordersRes.data)) {
        base.orders = ordersRes.data.map(o => ({
          id: o.id, customerName: o.customer_name, customerPhone: o.customer_phone || "",
          serviceName: o.service_name, startDate: o.start_date, endDate: o.end_date,
          duration: o.duration, deliveryOption: o.delivery_option || "",
          totalPrice: o.total_price, remindedH1: Boolean(o.reminded_h1), createdAt: o.created_at
        }));
      }
      return base;
    } catch (err) {
      console.warn("[GBT_SUPABASE] Gagal pull data cloud:", err.message);
      return base;
    }
  }

  async function upsertSettings(settings) {
    const sb = await init();
    if (!sb) return false;
    const logoUrl = await uploadMedia(settings.logoUrl, "branding");
    const heroBgImage = settings.heroBgImage ? await uploadMedia(settings.heroBgImage, "branding") : "";
    const { error } = await sb.from("site_settings").upsert({
      id: "default",
      brand_name: settings.brandName || "GEDE BALI TRANS",
      tagline: settings.tagline || "melangkah demi masa depan",
      logo_url: logoUrl,
      hero_bg_image: heroBgImage,
      address: settings.address || "",
      email: settings.email || "",
      updated_at: new Date().toISOString()
    });
    return !error;
  }

  async function syncCategories(categoriesList) {
    const sb = await init();
    if (!sb) return false;
    try {
      const { data: existing } = await sb.from("service_categories").select("id, name");
      const existingNames = new Set((existing || []).map(x => x.name));
      const targetSet = new Set(categoriesList);
      for (let i = 0; i < categoriesList.length; i++) {
        const name = categoriesList[i];
        if (!existingNames.has(name)) {
          await sb.from("service_categories").insert({ name, sort_order: i });
        } else {
          await sb.from("service_categories").update({ sort_order: i }).eq("name", name);
        }
      }
      for (const row of (existing || [])) {
        if (!targetSet.has(row.name)) {
          await sb.from("service_categories").delete().eq("id", row.id);
        }
      }
      return true;
    } catch (err) {
      return false;
    }
  }

  async function upsertService(service) {
    const sb = await init();
    if (!sb) return false;
    const uploadedPhotos = [];
    for (const p of (service.photos || [])) {
      const url = await uploadMedia(p, "services");
      if (url) uploadedPhotos.push(url);
    }
    const { error } = await sb.from("services").upsert({
      id: service.id,
      title: service.title,
      category: service.category,
      price_daily: Number(service.priceDaily || 0),
      price_weekly: Number(service.priceWeekly || 0),
      price_monthly: Number(service.priceMonthly || 0),
      unit_label: service.unitLabel || "Hari",
      specs: service.specs || "",
      popular: Boolean(service.popular),
      active: Boolean(service.active),
      photos: uploadedPhotos
    });
    return !error;
  }

  async function deleteService(id) {
    const sb = await init();
    if (!sb) return false;
    const { error } = await sb.from("services").delete().eq("id", id);
    return !error;
  }

  async function syncDeliveryZones(zones) {
    const sb = await init();
    if (!sb) return false;
    try {
      const rows = zones.map(z => ({ id: z.id, name: z.name, fee: Number(z.fee || 0) }));
      await sb.from("delivery_zones").upsert(rows);
      const ids = rows.map(r => r.id);
      const { data: allRows } = await sb.from("delivery_zones").select("id");
      for (const r of (allRows || [])) {
        if (!ids.includes(r.id)) await sb.from("delivery_zones").delete().eq("id", r.id);
      }
      return true;
    } catch (err) {
      return false;
    }
  }

  async function syncWaAdmins(admins) {
    const sb = await init();
    if (!sb) return false;
    try {
      const rows = admins.map(a => ({
        id: a.id, name: a.name, phone: String(a.phone).replace(/[^0-9]/g, ""), active: Boolean(a.active)
      }));
      await sb.from("wa_admins").upsert(rows);
      const ids = rows.map(r => r.id);
      const { data: allRows } = await sb.from("wa_admins").select("id");
      for (const r of (allRows || [])) {
        if (!ids.includes(r.id)) await sb.from("wa_admins").delete().eq("id", r.id);
      }
      return true;
    } catch (err) {
      return false;
    }
  }

  async function upsertGalleryItem(item) {
    const sb = await init();
    if (!sb) return false;
    const imgUrl = await uploadMedia(item.img, "gallery");
    const { error } = await sb.from("gallery_items").upsert({
      id: item.id, type: item.type, title: item.title, img: imgUrl
    });
    return !error;
  }

  async function deleteGalleryItem(id) {
    const sb = await init();
    if (!sb) return false;
    const { error } = await sb.from("gallery_items").delete().eq("id", id);
    return !error;
  }

  async function submitPublicTestimonial(testi) {
    const sb = await init();
    if (!sb) return false;
    const photoUrl = testi.photo ? await uploadMedia(testi.photo, "testimonials") : "";
    const { error } = await sb.from("testimonials").insert({
      id: testi.id,
      name: testi.name,
      origin: testi.origin || "Pelanggan Bali",
      rating: Number(testi.rating || 5),
      message: testi.message,
      photo: photoUrl,
      approved: false
    });
    return !error;
  }

  async function updateTestimonial(testi) {
    const sb = await init();
    if (!sb) return false;
    const { error } = await sb.from("testimonials").update({
      approved: Boolean(testi.approved),
      rating: Number(testi.rating || 5),
      message: testi.message
    }).eq("id", testi.id);
    return !error;
  }

  async function deleteTestimonial(id) {
    const sb = await init();
    if (!sb) return false;
    const { error } = await sb.from("testimonials").delete().eq("id", id);
    return !error;
  }

  async function insertOrder(order) {
    const sb = await init();
    if (!sb) return false;
    const { error } = await sb.from("orders").insert({
      id: order.id,
      customer_name: order.customerName,
      customer_phone: order.customerPhone || "",
      service_name: order.serviceName,
      start_date: order.startDate,
      end_date: order.endDate,
      duration: order.duration,
      delivery_option: order.deliveryOption || "",
      total_price: order.totalPrice,
      reminded_h1: Boolean(order.remindedH1)
    });
    return !error;
  }

  return {
    hasCredentials, init, uploadMedia, signInAdmin, signOutAdmin, getSession,
    pullAllData, upsertSettings, syncCategories, upsertService, deleteService,
    syncDeliveryZones, syncWaAdmins, upsertGalleryItem, deleteGalleryItem,
    submitPublicTestimonial, updateTestimonial, deleteTestimonial, insertOrder
  };
})();
