// ============================================================
// KONFIGURASI UTAMA (Ubah Nomor WhatsApp & Akun Admin di sini)
// ============================================================
const CONFIG = {
    whatsappNumber: "6287830373084", // Gunakan format 628xxx tanpa tanda + atau spasi
    adminUsername: "Admin",
    adminPassword: "Ari123"
};

// DATA AWAL DEFAULT (Akan tampil saat pertama kali website dibuka)
const defaultProducts = [
    {
        id: 1,
        name: "Paket Tour Nusa Penida Barat (1 Hari)",
        category: "tour",
        price: 650000,
        unit: "/ Pax (Min. 2 Orang)",
        image: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=800&q=80",
        desc: "Tiket Fastboat PP, Mobil Private AC di Nusa Penida, Kelingking Beach, Broken Beach, Angel's Billabong, Crystal Bay & Makan Siang."
    },
    {
        id: 2,
        name: "Toyota All New Avanza / Veloz",
        category: "mobil",
        price: 350000,
        unit: "/ 24 Jam (Lepas Kunci)",
        image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        desc: "Kapasitas 7 Penumpang, Transmisi Matic/Manual, AC Double Blower, Audio Bluetooth, Kondisi Bersih & Wangi."
    },
    {
        id: 3,
        name: "Toyota Innova Reborn",
        category: "mobil",
        price: 650000,
        unit: "/ 12 Jam (Include Sopir & BBM)",
        image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
        desc: "Kenyamanan premium untuk keluarga & VIP. Sudah termasuk jasa driver profesional berbahasa Indonesia/Inggris dan BBM."
    },
    {
        id: 4,
        name: "Yamaha NMAX 155 Connected",
        category: "motor",
        price: 130000,
        unit: "/ 24 Jam",
        image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80",
        desc: "Motor matic bongsor nyaman untuk jarak jauh. Termasuk 2 Helm SNI bersih, jas hujan, dan phone holder."
    },
    {
        id: 5,
        name: "Honda Vario 160 ABS",
        category: "motor",
        price: 95000,
        unit: "/ 24 Jam",
        image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80",
        desc: "Lincah dan irit bahan bakar untuk keliling Canggu, Seminyak, hingga Ubud. Termasuk 2 Helm SNI & Jas Hujan."
    }
];

// INISIALISASI DATA DARI LOCALSTORAGE
let products = JSON.parse(localStorage.getItem('gbt_products')) || defaultProducts;
let currentFilter = 'all';

function saveToStorage() {
    localStorage.setItem('gbt_products', JSON.stringify(products));
}

function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(angka);
}

function getCategoryLabel(cat) {
    if (cat === 'tour') return 'Paket Tour';
    if (cat === 'mobil') return 'Rental Mobil';
    if (cat === 'motor') return 'Rental Motor';
    return cat;
}

// ============================================================
// RENDER KATALOG PELANGGAN
// ============================================================
function renderProducts() {
    const grid = document.getElementById('productGrid');
    grid.innerHTML = '';

    const filtered = currentFilter === 'all' 
        ? products 
        : products.filter(p => p.category === currentFilter);

    if (filtered.length === 0) {
        grid.innerHTML = `<p style="grid-column:1/-1; text-align:center; color:#9ca3af;">Belum ada layanan pada kategori ini.</p>`;
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-img-wrapper">
                <span class="category-badge">${getCategoryLabel(item.category)}</span>
                <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/400x250?text=Gede+Bali+Trans'">
            </div>
            <div class="product-body">
                <h3>${item.name}</h3>
                <p class="product-desc">${item.desc}</p>
                <div class="product-footer">
                    <div class="price-box">
                        <span class="price">${formatRupiah(item.price)}</span>
                        <span class="unit">${item.unit}</span>
                    </div>
                    <button class="btn-book-wa" onclick="openBookingModal(${item.id})">
                        <i class="fab fa-whatsapp"></i> Pesan
                    </button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function filterProducts(category, btnElement) {
    currentFilter = category;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    btnElement.classList.add('active');
    renderProducts();
}

// ============================================================
// FITUR BOOKING WHATSAPP OTOMATIS
// ============================================================
function openBookingModal(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    document.getElementById('bookProductName').value = product.name;
    document.getElementById('bookProductPrice').value = `${formatRupiah(product.price)} ${product.unit}`;
    document.getElementById('bookProductCategory').value = getCategoryLabel(product.category);
    document.getElementById('bookingItemTitle').innerText = `${product.name} — ${formatRupiah(product.price)} ${product.unit}`;

    // Set default tanggal ke hari ini
    document.getElementById('custDate').valueAsDate = new Date();
    document.getElementById('bookingModal').style.display = 'block';
}

function sendToWhatsApp(e) {
    e.preventDefault();

    const prodName = document.getElementById('bookProductName').value;
    const prodPrice = document.getElementById('bookProductPrice').value;
    const prodCat = document.getElementById('bookProductCategory').value;
    const custName = document.getElementById('custName').value;
    const custDate = document.getElementById('custDate').value;
    const custDuration = document.getElementById('custDuration').value;
    const custPickup = document.getElementById('custPickup').value;
    const custNotes = document.getElementById('custNotes').value || "-";

    const message = 
`Halo *GEDE BALI TRANS*, saya ingin melakukan pemesanan:

*Kategori:* ${prodCat}
*Layanan/Unit:* ${prodName}
*Tarif:* ${prodPrice}
----------------------------------
*Nama Pemesan:* ${custName}
*Tanggal Mulai:* ${custDate}
*Durasi:* ${custDuration} Hari/Pax
*Lokasi Jemput:* ${custPickup}
*Catatan:* ${custNotes}

Mohon info ketersediaannya. Terima kasih!`;

    const waUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
    closeModal('bookingModal');
}

// ============================================================
// SISTEM LOGIN & CRUD ADMIN (TAMBAH, EDIT, HAPUS)
// ============================================================
function openLoginModal() {
    const isLoggedIn = sessionStorage.getItem('gbt_admin_logged') === 'true';
    if (isLoggedIn) {
        openAdminDashboard();
    } else {
        document.getElementById('loginError').innerText = '';
        document.getElementById('loginModal').style.display = 'block';
    }
}

function handleAdminLogin(e) {
    e.preventDefault();
    const user = document.getElementById('adminUser').value.trim();
    const pass = document.getElementById('adminPass').value.trim();

    if (user === CONFIG.adminUsername && pass === CONFIG.adminPassword) {
        sessionStorage.setItem('gbt_admin_logged', 'true');
        closeModal('loginModal');
        updateAdminNavState();
        openAdminDashboard();
    } else {
        document.getElementById('loginError').innerText = 'Username atau password salah!';
    }
}

function logoutAdmin() {
    sessionStorage.removeItem('gbt_admin_logged');
    closeModal('adminDashboardModal');
    updateAdminNavState();
}

function updateAdminNavState() {
    const btn = document.getElementById('btnAdminNav');
    if (sessionStorage.getItem('gbt_admin_logged') === 'true') {
        btn.classList.add('logged-in');
        btn.innerHTML = '<i class="fas fa-user-check"></i> Dashboard Admin';
    } else {
        btn.classList.remove('logged-in');
        btn.innerHTML = '<i class="fas fa-user-shield"></i> Admin';
    }
}

function openAdminDashboard() {
    renderAdminTable();
    document.getElementById('adminDashboardModal').style.display = 'block';
}

function renderAdminTable() {
    const tbody = document.getElementById('adminProductTable');
    tbody.innerHTML = '';

    products.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><img src="${item.image}" class="admin-thumb" onerror="this.src='https://via.placeholder.com/60x42'"></td>
            <td><strong>${item.name}</strong></td>
            <td>${getCategoryLabel(item.category)}</td>
            <td>${formatRupiah(item.price)} <small>${item.unit}</small></td>
            <td>
                <button class="btn-edit-sm" onclick="editProduct(${item.id})" title="Edit"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn-danger-sm" onclick="deleteProduct(${item.id})" title="Hapus"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Konversi gambar upload lokal ke Base64 agar tersimpan di browser
function previewUploadImage(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('prodImage').value = e.target.result;
    };
    reader.readAsDataURL(file);
}

function saveProduct(e) {
    e.preventDefault();

    const id = document.getElementById('prodId').value;
    const name = document.getElementById('prodName').value;
    const category = document.getElementById('prodCategory').value;
    const price = parseInt(document.getElementById('prodPrice').value);
    const unit = document.getElementById('prodUnit').value;
    const image = document.getElementById('prodImage').value || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80';
    const desc = document.getElementById('prodDesc').value;

    if (id) {
        // MODE EDIT
        const index = products.findIndex(p => p.id == id);
        if (index !== -1) {
            products[index] = { id: Number(id), name, category, price, unit, image, desc };
        }
    } else {
        // MODE TAMBAH BARU
        const newProduct = {
            id: Date.now(),
            name,
            category,
            price,
            unit,
            image,
            desc
        };
        products.unshift(newProduct);
    }

    saveToStorage();
    renderProducts();
    renderAdminTable();
    resetProductForm();
    alert('Data layanan berhasil disimpan!');
}

function editProduct(id) {
    const item = products.find(p => p.id === id);
    if (!item) return;

    document.getElementById('formTitle').innerText = 'Edit Layanan / Armada';
    document.getElementById('prodId').value = item.id;
    document.getElementById('prodName').value = item.name;
    document.getElementById('prodCategory').value = item.category;
    document.getElementById('prodPrice').value = item.price;
    document.getElementById('prodUnit').value = item.unit;
    document.getElementById('prodImage').value = item.image;
    document.getElementById('prodDesc').value = item.desc;

    document.getElementById('btnSaveProd').innerHTML = '<i class="fas fa-check"></i> Update Produk';
    document.getElementById('btnCancelEdit').style.display = 'inline-flex';
    document.getElementById('productForm').scrollIntoView({ behavior: 'smooth' });
}

function deleteProduct(id) {
    if (confirm('Yakin ingin menghapus layanan/armada ini?')) {
        products = products.filter(p => p.id !== id);
        saveToStorage();
        renderProducts();
        renderAdminTable();
    }
}

function resetProductForm() {
    document.getElementById('productForm').reset();
    document.getElementById('prodId').value = '';
    document.getElementById('formTitle').innerText = 'Tambah Layanan / Armada Baru';
    document.getElementById('btnSaveProd').innerHTML = '<i class="fas fa-save"></i> Simpan Produk';
    document.getElementById('btnCancelEdit').style.display = 'none';
}

// ============================================================
// UTILITAS MODAL & MOBILE MENU
// ============================================================
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function toggleMobileMenu() {
    document.getElementById('navLinks').classList.toggle('active');
}

window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
};

// JALANKAN SAAT HALAMAN DIMUAT
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateAdminNavState();
});

