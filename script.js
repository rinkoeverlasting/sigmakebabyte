// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Global State
let currentPage = 'home';
let isAdmin = false;
let menuItems = [];
let orders = [];
let orderCounter = 1;

const ADMIN_PASSWORD = 'Eonna';

// Initialize App
function initializeApp() {
    loadFromLocalStorage();
    setupNavigation();
    setupOrderForm();
    setupAdminForms();
    renderMenu();
    renderOrderMenu();
    renderHistory();
    loadBackgroundImage();
    
    if (!menuItems.length) {
        setDefaultMenu();
    }
}

// Local Storage Functions
function loadFromLocalStorage() {
    const savedMenu = localStorage.getItem('kebaByte_menu');
    const savedOrders = localStorage.getItem('kebaByte_orders');
    const savedCounter = localStorage.getItem('kebaByte_orderCounter');
    
    if (savedMenu) menuItems = JSON.parse(savedMenu);
    if (savedOrders) orders = JSON.parse(savedOrders);
    if (savedCounter) orderCounter = parseInt(savedCounter);
}

function saveToLocalStorage() {
    localStorage.setItem('kebaByte_menu', JSON.stringify(menuItems));
    localStorage.setItem('kebaByte_orders', JSON.stringify(orders));
    localStorage.setItem('kebaByte_orderCounter', orderCounter.toString());
}

// Set Default Menu
function setDefaultMenu() {
    menuItems = [
        {
            id: 1,
            name: 'Kebab Smoked Beef',
            price: 15000,
            description: 'Kebab dengan isian daging smoked beef yang lezat, sayuran segar, dan saus spesial.',
            image: 'https://placehold.co/400x300/FF8C00/FFFFFF?text=Kebab+Smoked+Beef'
        },
        {
            id: 2,
            name: 'Kebab Sosis',
            price: 15000,
            description: 'Kebab dengan isian sosis berkualitas, sayuran segar, dan saus pilihan.',
            image: 'https://placehold.co/400x300/FFA500/FFFFFF?text=Kebab+Sosis'
        },
        {
            id: 3,
            name: 'Kebab Spesial',
            price: 18000,
            description: 'Kebab spesial dengan topping lengkap, keju mozzarella, dan bumbu rahasia KebaByte.',
            image: 'https://placehold.co/400x300/FF6500/FFFFFF?text=Kebab+Spesial'
        }
    ];
    saveToLocalStorage();
}

// Navigation Functions
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetPage = this.getAttribute('data-page');
            
            if (targetPage === 'admin' && !isAdmin) {
                // Show admin login
                showPage(targetPage);
                document.getElementById('adminLogin').style.display = 'block';
                document.getElementById('adminDashboard').style.display = 'none';
            } else {
                navigateToPage(targetPage);
            }
        });
    });
}

function navigateToPage(targetPage) {
    const currentPageElement = document.querySelector('.page.active');
    const targetPageElement = document.getElementById(targetPage);
    const currentNavLink = document.querySelector('.nav-link.active');
    const targetNavLink = document.querySelector(`[data-page="${targetPage}"]`);
    
    if (currentPageElement && targetPageElement && currentPageElement !== targetPageElement) {
        // Determine slide direction
        const pages = ['home', 'order', 'history', 'help', 'admin'];
        const currentIndex = pages.indexOf(currentPage);
        const targetIndex = pages.indexOf(targetPage);
        
        const slideClass = targetIndex > currentIndex ? 'slide-out-left' : 'slide-out-right';
        
        // Slide out current page
        currentPageElement.classList.add(slideClass);
        
        setTimeout(() => {
            currentPageElement.classList.remove('active', slideClass);
            targetPageElement.classList.add('active');
            
            // Update nav
            if (currentNavLink) currentNavLink.classList.remove('active');
            if (targetNavLink) targetNavLink.classList.add('active');
            
            currentPage = targetPage;
        }, 400);
    }
}

function showPage(page) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(p => p.classList.remove('active'));
    document.getElementById(page).classList.add('active');
    
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    document.querySelector(`[data-page="${page}"]`).classList.add('active');
    
    currentPage = page;
}

// Menu Rendering
function renderMenu() {
    const menuGrid = document.getElementById('menuGrid');
    
    if (!menuItems.length) {
        menuGrid.innerHTML = '<div class="empty-state"><p>Belum ada menu tersedia.</p></div>';
        return;
    }
    
    menuGrid.innerHTML = menuItems.map(item => `
        <div class="menu-card">
            <img src="${item.image}" alt="${item.name}" class="menu-image">
            <h3>${item.name}</h3>
            <p class="menu-price">Rp ${item.price.toLocaleString('id-ID')}</p>
            <p class="menu-description">${item.description}</p>
        </div>
    `).join('');
}

function renderOrderMenu() {
    const orderMenuList = document.getElementById('orderMenuList');
    
    if (!menuItems.length) {
        orderMenuList.innerHTML = '<div class="empty-state"><p>Belum ada menu tersedia.</p></div>';
        return;
    }
    
    orderMenuList.innerHTML = menuItems.map(item => `
        <div class="order-menu-item" data-id="${item.id}">
            <div class="menu-info">
                <h4>${item.name}</h4>
                <p class="price">Rp ${item.price.toLocaleString('id-ID')}</p>
            </div>
            <div class="quantity-control">
                <button type="button" class="qty-btn minus" data-id="${item.id}">−</button>
                <span class="qty-display" data-id="${item.id}">0</span>
                <button type="button" class="qty-btn plus" data-id="${item.id}">+</button>
            </div>
        </div>
    `).join('');
    
    // Setup quantity controls
    setupQuantityControls();
}

function setupQuantityControls() {
    const plusButtons = document.querySelectorAll('.qty-btn.plus');
    const minusButtons = document.querySelectorAll('.qty-btn.minus');
    
    plusButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            const display = document.querySelector(`.qty-display[data-id="${id}"]`);
            const menuItem = document.querySelector(`.order-menu-item[data-id="${id}"]`);
            let qty = parseInt(display.textContent);
            qty++;
            display.textContent = qty;
            
            if (qty > 0) {
                menuItem.classList.add('selected');
            }
            
            updateOrderSummary();
        });
    });
    
    minusButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            const display = document.querySelector(`.qty-display[data-id="${id}"]`);
            const menuItem = document.querySelector(`.order-menu-item[data-id="${id}"]`);
            let qty = parseInt(display.textContent);
            
            if (qty > 0) {
                qty--;
                display.textContent = qty;
                
                if (qty === 0) {
                    menuItem.classList.remove('selected');
                }
                
                updateOrderSummary();
            }
        });
    });
}

function updateOrderSummary() {
    const summaryElement = document.getElementById('orderSummary');
    const totalElement = document.getElementById('totalPrice');
    const quantities = document.querySelectorAll('.qty-display');
    
    let summaryHTML = '';
    let total = 0;
    
    quantities.forEach(qtyDisplay => {
        const qty = parseInt(qtyDisplay.textContent);
        if (qty > 0) {
            const id = parseInt(qtyDisplay.getAttribute('data-id'));
            const item = menuItems.find(m => m.id === id);
            if (item) {
                const subtotal = item.price * qty;
                total += subtotal;
                summaryHTML += `
                    <div class="summary-item">
                        <span>${item.name} x ${qty}</span>
                        <span>Rp ${subtotal.toLocaleString('id-ID')}</span>
                    </div>
                `;
            }
        }
    });
    
    summaryElement.innerHTML = summaryHTML || '<p style="color: #999;">Belum ada item dipilih</p>';
    totalElement.textContent = `Rp ${total.toLocaleString('id-ID')}`;
}

// Order Form Setup
function setupOrderForm() {
    const orderForm = document.getElementById('orderForm');
    
    orderForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const customerName = document.getElementById('customerName').value.trim();
        const deliveryAddress = document.getElementById('deliveryAddress').value.trim();
        const quantities = document.querySelectorAll('.qty-display');
        
        let orderItems = [];
        let total = 0;
        
        quantities.forEach(qtyDisplay => {
            const qty = parseInt(qtyDisplay.textContent);
            if (qty > 0) {
                const id = parseInt(qtyDisplay.getAttribute('data-id'));
                const item = menuItems.find(m => m.id === id);
                if (item) {
                    orderItems.push({
                        name: item.name,
                        price: item.price,
                        quantity: qty
                    });
                    total += item.price * qty;
                }
            }
        });
        
        if (orderItems.length === 0) {
            alert('Silakan pilih minimal satu menu!');
            return;
        }
        
        const order = {
            id: orderCounter++,
            customerName,
            deliveryAddress,
            items: orderItems,
            total,
            status: 'Dicatat',
            date: new Date().toLocaleString('id-ID')
        };
        
        orders.unshift(order);
        saveToLocalStorage();
        
        alert('Pesanan berhasil dikirim! Terima kasih telah memesan di KebaByte.');
        
        // Reset form
        orderForm.reset();
        document.querySelectorAll('.qty-display').forEach(display => {
            display.textContent = '0';
        });
        document.querySelectorAll('.order-menu-item').forEach(item => {
            item.classList.remove('selected');
        });
        updateOrderSummary();
        
        renderHistory();
        renderAdminOrders();
    });
}

// History Rendering
function renderHistory() {
    const historyList = document.getElementById('historyList');
    
    if (!orders.length) {
        historyList.innerHTML = '<div class="empty-state"><p>Belum ada riwayat pesanan.</p></div>';
        return;
    }
    
    historyList.innerHTML = orders.map(order => `
        <div class="history-card">
            <div class="history-header">
                <div>
                    <span class="order-id">Order #${order.id}</span>
                    <span class="order-date"> - ${order.date}</span>
                </div>
                <span class="status-badge status-${order.status.toLowerCase().replace(/\s/g, '-')}">${order.status}</span>
            </div>
            <div class="customer-info">
                <p><strong>Nama:</strong> ${order.customerName}</p>
                <p><strong>Kelas:</strong> ${order.deliveryAddress}</p>
            </div>
            <div class="order-items">
                <h4>Item Pesanan:</h4>
                <ul>
                    ${order.items.map(item => `
                        <li>${item.name} x ${item.quantity} - Rp ${(item.price * item.quantity).toLocaleString('id-ID')}</li>
                    `).join('')}
                </ul>
                <p style="margin-top: 0.5rem;"><strong>Total: Rp ${order.total.toLocaleString('id-ID')}</strong></p>
            </div>
        </div>
    `).join('');
}

// Admin Functions
function setupAdminForms() {
    // Login Form
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const password = document.getElementById('adminPassword').value;
        
        if (password === ADMIN_PASSWORD) {
            isAdmin = true;
            document.getElementById('adminLogin').style.display = 'none';
            document.getElementById('adminDashboard').style.display = 'block';
            renderAdminOrders();
            renderAdminMenu();
        } else {
            alert('Password salah!');
        }
        
        loginForm.reset();
    });
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', function() {
        isAdmin = false;
        document.getElementById('adminLogin').style.display = 'block';
        document.getElementById('adminDashboard').style.display = 'none';
        document.getElementById('adminPassword').value = '';
    });
    
    // Tab Switching
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            
            tabButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(targetTab + 'Tab').classList.add('active');
        });
    });
    
    // Add Menu Form
    const addMenuForm = document.getElementById('addMenuForm');
    const menuImageInput = document.getElementById('menuImage');
    
    menuImageInput.addEventListener('change', function(e) {
        handleImagePreview(e, 'menuImagePreview');
    });
    
    addMenuForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('menuName').value.trim();
        const price = parseInt(document.getElementById('menuPrice').value);
        const description = document.getElementById('menuDescription').value.trim();
        const imageFile = menuImageInput.files[0];
        
        if (imageFile) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const newMenu = {
                    id: Date.now(),
                    name,
                    price,
                    description,
                    image: e.target.result
                };
                
                menuItems.push(newMenu);
                saveToLocalStorage();
                renderMenu();
                renderOrderMenu();
                renderAdminMenu();
                
                addMenuForm.reset();
                document.getElementById('menuImagePreview').innerHTML = '';
                
                alert('Menu berhasil ditambahkan!');
            };
            reader.readAsDataURL(imageFile);
        }
    });
    
    // Background Upload Form
    const uploadBgForm = document.getElementById('uploadBackgroundForm');
    const bgImageInput = document.getElementById('backgroundImage');
    
    bgImageInput.addEventListener('change', function(e) {
        handleImagePreview(e, 'bgImagePreview');
    });
    
    uploadBgForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const imageFile = bgImageInput.files[0];
        
        if (imageFile) {
            const reader = new FileReader();
            reader.onload = function(e) {
                localStorage.setItem('kebaByte_background', e.target.result);
                loadBackgroundImage();
                alert('Background berhasil diupload!');
                uploadBgForm.reset();
                document.getElementById('bgImagePreview').innerHTML = '';
            };
            reader.readAsDataURL(imageFile);
        }
    });
}

function handleImagePreview(event, previewId) {
    const file = event.target.files[0];
    const preview = document.getElementById(previewId);
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    }
}

function loadBackgroundImage() {
    const savedBg = localStorage.getItem('kebaByte_background');
    const heroSection = document.querySelector('.hero-section');
    
    if (savedBg && heroSection) {
        heroSection.style.backgroundImage = `url(${savedBg})`;
        heroSection.style.backgroundSize = 'cover';
        heroSection.style.backgroundPosition = 'center';
    }
}

function renderAdminOrders() {
    const adminOrdersList = document.getElementById('adminOrdersList');
    
    if (!orders.length) {
        adminOrdersList.innerHTML = '<div class="empty-state"><p>Belum ada pesanan masuk.</p></div>';
        return;
    }
    
    adminOrdersList.innerHTML = orders.map(order => `
        <div class="admin-order-card">
            <div class="history-header">
                <div>
                    <span class="order-id">Order #${order.id}</span>
                    <span class="order-date"> - ${order.date}</span>
                </div>
                <span class="status-badge status-${order.status.toLowerCase().replace(/\s/g, '-')}">${order.status}</span>
            </div>
            <div class="customer-info">
                <p><strong>Nama:</strong> ${order.customerName}</p>
                <p><strong>Kelas:</strong> ${order.deliveryAddress}</p>
            </div>
            <div class="order-items">
                <h4>Item Pesanan:</h4>
                <ul>
                    ${order.items.map(item => `
                        <li>${item.name} x ${item.quantity} - Rp ${(item.price * item.quantity).toLocaleString('id-ID')}</li>
                    `).join('')}
                </ul>
                <p style="margin-top: 0.5rem;"><strong>Total: Rp ${order.total.toLocaleString('id-ID')}</strong></p>
            </div>
            <div class="order-actions">
                <button class="status-btn" style="background: #FFE4B5; color: #FF8C00;" onclick="updateOrderStatus(${order.id}, 'Dicatat')">Dicatat</button>
                <button class="status-btn" style="background: #B8E6FF; color: #0080FF;" onclick="updateOrderStatus(${order.id}, 'Dibuat')">Dibuat</button>
                <button class="status-btn" style="background: #C8FFB8; color: #00AA00;" onclick="updateOrderStatus(${order.id}, 'Sudah Dibayar')">Sudah Dibayar</button>
            </div>
        </div>
    `).join('');
}

function updateOrderStatus(orderId, newStatus) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;
        saveToLocalStorage();
        renderAdminOrders();
        renderHistory();
    }
}

function renderAdminMenu() {
    const adminMenuList = document.getElementById('adminMenuList');
    
    if (!menuItems.length) {
        adminMenuList.innerHTML = '<div class="empty-state"><p>Belum ada menu.</p></div>';
        return;
    }
    
    adminMenuList.innerHTML = menuItems.map(item => `
        <div class="admin-menu-card">
            <img src="${item.image}" alt="${item.name}" class="menu-image">
            <h4>${item.name}</h4>
            <p class="menu-price">Rp ${item.price.toLocaleString('id-ID')}</p>
            <p style="font-size: 0.9rem; color: #666;">${item.description}</p>
            <div class="menu-actions">
                <button class="btn-delete" onclick="deleteMenu(${item.id})">Hapus</button>
            </div>
        </div>
    `).join('');
}

function deleteMenu(menuId) {
    if (confirm('Yakin ingin menghapus menu ini?')) {
        menuItems = menuItems.filter(item => item.id !== menuId);
        saveToLocalStorage();
        renderMenu();
        renderOrderMenu();
        renderAdminMenu();
    }
}

// Make functions global for onclick handlers
window.updateOrderStatus = updateOrderStatus;
window.deleteMenu = deleteMenu;