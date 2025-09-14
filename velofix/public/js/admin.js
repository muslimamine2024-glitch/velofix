// ============ المتغيرات العامة ============
let products = [];
let orders = [];

// ============ تسجيل الدخول ============
async function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
        const res = await fetch('/api/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await res.json();

        if (data.success) {
            document.getElementById('login-form').style.display = 'none';
            document.getElementById('admin-panel').style.display = 'block';
            showToast("مرحبًا في لوحة التحكم!", "success");
            loadAdminData();
        } else {
            showToast("اسم المستخدم أو كلمة المرور غير صحيحة", "error");
        }
    } catch (err) {
        showToast("فشل الاتصال بالخادم", "error");
        console.error(err);
    }
}

// ============ تسجيل الخروج ============
function logout() {
    document.getElementById('admin-panel').style.display = 'none';
    document.getElementById('login-form').style.display = 'block';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    showToast("تم تسجيل الخروج", "info");
}

// ============ تحميل كل البيانات ============
async function loadAdminData() {
    try {
        // تحميل المنتجات
        const productsRes = await fetch('/api/products');
        if (!productsRes.ok) throw new Error("فشل تحميل المنتجات");
        products = await productsRes.json();
        renderProductsTable();

        // تحميل الطلبات
        const ordersRes = await fetch('/api/orders');
        if (!ordersRes.ok) throw new Error("فشل تحميل الطلبات");
        orders = await ordersRes.json();
        renderOrdersTable();

        // تحميل الإعدادات
        const settingsRes = await fetch('/api/settings');
        if (!settingsRes.ok) throw new Error("فشل تحميل الإعدادات");
        const settings = await settingsRes.json();
        fillSettingsForm(settings);

    } catch (err) {
        showToast("فشل تحميل البيانات", "error");
        console.error(err);
    }
    // بدء التحديث التلقائي للطلبيات
startAutoRefresh();
}

// ============ عرض جدول المنتجات ============
function renderProductsTable() {
    const tbody = document.getElementById('products-tbody');
    tbody.innerHTML = '';

    if (!products || products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#666;">لا توجد منتجات</td></tr>';
        return;
    }

    products.forEach(product => {
        const tr = document.createElement('tr');
        
        // التحقق من وجود ID
        const id = product.id || 'غير معرف';
        const name = product.name || '—';
        const price = product.price || '—';
        const discount = product.discount || '—';
        const status = product.status || '—';
        const image = product.image || 'images/placeholder.png';

        tr.innerHTML = `
            <td><img src="${image}" alt="${name}" style="width:50px; height:50px; object-fit:cover; border-radius:4px;"></td>
            <td>${name}</td>
            <td>${price} د.ت</td>
            <td>${discount} د.ت</td>
            <td>${status}</td>
            <td>
                <button class="btn" onclick="editProduct('${id}')">تعديل</button>
                <button class="btn btn-danger" onclick="deleteProduct('${id}')">حذف</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}
async function loadProductsOnly() {
    try {
        const res = await fetch('/api/products');
        if (!res.ok) throw new Error("فشل تحميل المنتجات");
        products = await res.json();
        renderProductsTable();
        showToast("🔄 تم تحديث المنتجات", "info");
    } catch (err) {
        showToast("❌ فشل التحديث", "error");
        console.error(err);
    }
}
// تحميل الطلبيات فقط
async function loadOrdersOnly() {
    try {
        const res = await fetch('/api/orders');
        if (!res.ok) throw new Error("فشل تحميل الطلبيات");
        orders = await res.json();
        renderOrdersTable();
        showToast("🔄 تم تحديث الطلبيات", "info");
    } catch (err) {
        showToast("❌ فشل التحديث", "error");
        console.error(err);
    }
}
// ============ عرض جدول الطلبات ============
function renderOrdersTable() {
    const tbody = document.getElementById('orders-tbody');
    tbody.innerHTML = '';

    if (!orders || orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#666;">لا توجد طلبات</td></tr>';
        return;
    }

    orders.forEach(order => {
        const id = order.id || 'غير معرف';
        const name = order.name || '—';
        const items = (order.items && order.items.length > 0) ? order.items.map(i => i.name).join(', ') : '—';
        const total = order.total || '—';
        const status = order.status || 'جديدة';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${name}</td>
            <td>${items}</td>
            <td>${total} د.ت</td>
            <td><span class="status-badge status-${status}">${status}</span></td>
            <td class="order-actions" id="actions-${id}">
                ${renderOrderActions(id, status)}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ============ ملء نموذج الإعدادات ============
function fillSettingsForm(settings) {
    if (!settings) return;
    
    document.getElementById('siteName').value = settings.siteName || '';
    document.getElementById('slogan').value = settings.slogan || '';
    document.getElementById('logo').value = settings.logo || '';
    document.getElementById('primaryColor').value = settings.colors?.primary || '#0a192f';
    document.getElementById('secondaryColor').value = settings.colors?.secondary || '#3498db';
    document.getElementById('accentColor').value = settings.colors?.accent || '#2ecc71';
    document.getElementById('phone').value = settings.contact?.phone || '';
    document.getElementById('whatsapp').value = settings.contact?.whatsapp || '';
    document.getElementById('facebook').value = settings.contact?.facebook || '';
    document.getElementById('instagram').value = settings.contact?.instagram || '';
    document.getElementById('email').value = settings.contact?.email || '';
}

// ============ حفظ الإعدادات ============
document.getElementById('settings-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const settings = {
        siteName: document.getElementById('siteName').value,
        slogan: document.getElementById('slogan').value,
        logo: document.getElementById('logo').value,
        colors: {
            primary: document.getElementById('primaryColor').value,
            secondary: document.getElementById('secondaryColor').value,
            accent: document.getElementById('accentColor').value
        },
        contact: {
            phone: document.getElementById('phone').value,
            whatsapp: document.getElementById('whatsapp').value,
            facebook: document.getElementById('facebook').value,
            instagram: document.getElementById('instagram').value,
            email: document.getElementById('email').value
        }
    };

    try {
        const res = await fetch('/api/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(settings)
        });

        if (!res.ok) throw new Error("فشل الحفظ");

        showToast("تم حفظ الإعدادات بنجاح!", "success");
    } catch (err) {
        showToast("فشل حفظ الإعدادات", "error");
        console.error(err);
    }
});

// ============ حذف منتج ============
async function deleteProduct(id) {
    if (!id || id === 'غير معرف') {
        showToast("لا يمكن حذف هذا المنتج", "error");
        return;
    }

    if (!confirm("⚠️ هل أنت متأكد من حذف هذا المنتج؟")) return;

    try {
        const res = await fetch(`/api/products/${id}`, {
            method: 'DELETE'
        });

        if (!res.ok) throw new Error("فشل الحذف");

        showToast(" تم حذف المنتج بنجاح", "success");
        await loadAdminData(); // إعادة تحميل البيانات فورًا

    } catch (err) {
        showToast(" فشل الحذف", "error");
        console.error(err);
    }
}

// حذف طلبية
async function deleteOrder(id) {
    if (!id) {
        showToast("معرف الطلب غير صالح", "error");
        return;
    }

    if (!confirm("⚠️ هل أنت متأكد من حذف هذه الطلبية؟")) return;

    try {
        const res = await fetch(`/api/orders/${id}`, {
            method: 'DELETE'
        });

        if (!res.ok) throw new Error("فشل الحذف");

        showToast(" تم حذف الطلبية بنجاح", "success");
        await loadAdminData(); // إعادة تحميل البيانات فورًا

    } catch (err) {
        showToast(" فشل الحذف", "error");
        console.error(err);
    }
}

// ============ تعديل حالة الطلب ============
async function updateOrderStatus(id, status) {
    if (!id) {
        showToast("معرف الطلب غير صالح", "error");
        return;
    }

    try {
        const res = await fetch(`/api/orders/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });

        if (!res.ok) throw new Error("فشل التحديث");

        showToast(` تم تحديث الحالة إلى: ${status}`, "success");
        
        // تحديث الأزرار فورًا دون إعادة تحميل كامل الجدول
        const actionsCell = document.getElementById(`actions-${id}`);
        if (actionsCell) {
            actionsCell.innerHTML = renderOrderActions(id, status);
        }

    } catch (err) {
        showToast("❌ فشل التحديث", "error");
        console.error(err);
    }
}

// ============ فتح نافذة إضافة/تعديل منتج ============
function openAddProductModal(isEdit = false, product = null) {
    document.getElementById('modal-title').innerText = isEdit ? "تعديل منتج" : "إضافة منتج جديد";
    const form = document.getElementById('product-form');
    form.reset();

    if (isEdit && product) {
        document.getElementById('product-id').value = product.id || '';
        document.getElementById('product-name').value = product.name || '';
        document.getElementById('product-price').value = product.price || '';
        document.getElementById('product-discount').value = product.discount || '';
        document.getElementById('product-image').value = product.image || '';
        document.getElementById('product-status').value = product.status || 'متوفر';
    } else {
        document.getElementById('product-id').value = '';
    }

    document.getElementById('product-modal').style.display = 'flex';
}

// ============ إغلاق النافذة ============
function closeModal() {
    document.getElementById('product-modal').style.display = 'none';
}

// ============ حفظ المنتج (جديد أو معدّل) ============
document.getElementById('product-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('product-id').value;
    const name = document.getElementById('product-name').value;
    const price = document.getElementById('product-price').value;
    const discount = document.getElementById('product-discount').value || null;
    const image = document.getElementById('product-image').value || null;
    const status = document.getElementById('product-status').value;

    // التحقق من الحقول المطلوبة
    if (!name || !price || !status) {
        showToast("⚠️ يرجى ملء الحقول المطلوبة", "warning");
        return;
    }

    try {
        let url = '/api/products';
        let method = 'POST';

        if (id) {
            url += '/' + id;
            method = 'PUT';
        }

        const productData = {
            name,
            price,
            discount: discount === '' ? null : discount,
            image,
            status
        };

        const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });

        if (!res.ok) throw new Error("فشل الحفظ");

        showToast(" تم الحفظ بنجاح!", "success");
        closeModal();
        await loadAdminData(); // إعادة تحميل البيانات

    } catch (err) {
        showToast(" فشل الحفظ", "error");
        console.error(err);
    }
});

// ============ تعديل منتج ============
function editProduct(id) {
    if (!id || id === 'غير معرف') {
        showToast("لا يمكن تعديل هذا المنتج", "error");
        return;
    }

    const product = products.find(p => p.id === id);
    if (!product) {
        showToast("المنتج غير موجود", "error");
        return;
    }

    openAddProductModal(true, product);
}

// ============ التبديل بين علامات التبويب ============
// التبديل بين علامات التبويب
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        // إزالة active من الجميع
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // إخفاء كل المحتويات
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        
        // إظهار المحتوى المطلوب
        const tabId = btn.getAttribute('data-tab');
        document.getElementById(`${tabId}-tab`).classList.add('active');

        // 👇 تحديث الطلبيات عند الضغط على زر "الطلبات"
       if (tabId === 'orders') {
    loadOrdersOnly();
} else if (tabId === 'products') {
    loadProductsOnly();
}
});
});

// ============ إغلاق المودال عند النقر خارجه ============
window.onclick = function(event) {
    const modal = document.getElementById('product-modal');
    if (event.target === modal) {
        closeModal();
    }
};

// في admin.js — استبدل دالة showToast بهذا:

function showToast(message, type = 'success') {
    const existing = document.querySelector('.custom-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'custom-toast';
    toast.innerHTML = `<span>${message}</span>`;

    let bgColor;
    switch (type) {
        case 'error': bgColor = '#e74c3c'; break;
        case 'warning': bgColor = '#f39c12'; break;
        case 'info': bgColor = '#3498db'; break;
        default: bgColor = '#27ae60';
    }

    Object.assign(toast.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        background: bgColor,
        color: 'white',
        padding: '15px 25px',
        borderRadius: '8px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
        zIndex: '10000',
        fontSize: '1rem',
        fontWeight: '500',
        textAlign: 'center',
        opacity: '0',
        transform: 'translateX(100%)',
        transition: 'opacity 0.4s ease, transform 0.4s ease',
        maxWidth: '400px'
    });

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(0)';
    }, 50);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => {
            toast.remove();
        }, 400);
    }, 3000);
}

function renderOrderActions(id, status) {
    let buttons = '';

    if (status === 'جديدة') {
        buttons = `
            <button class="btn" onclick="updateOrderStatus('${id}', 'تم التأكيد')">تأكيد</button>
            <button class="btn btn-danger" onclick="deleteOrder('${id}')">حذف</button>
        `;
    } else if (status === 'تم التأكيد') {
        buttons = `
            <button class="btn" onclick="updateOrderStatus('${id}', 'تم التسليم')">تسليم</button>
            <button class="btn btn-danger" onclick="deleteOrder('${id}')">حذف</button>
        `;
    } else if (status === 'تم التسليم') {
        buttons = `
            <button class="btn btn-danger" onclick="deleteOrder('${id}')">حذف</button>
        `;
    }

    return buttons;
}
let autoRefreshInterval;

function startAutoRefresh() {
    // إيقاف أي تحديث قديم أولًا
    stopAutoRefresh();
    
    // التحديث كل 3 ثوانٍ
    autoRefreshInterval = setInterval(async () => {
        try {
            const res = await fetch('/api/orders');
            if (!res.ok) throw new Error("فشل التحديث التلقائي");
            
            const newOrders = await res.json();
            const currentOrderIds = new Set(orders.map(o => o.id));
            const newOrderIds = new Set(newOrders.map(o => o.id));
            
            // التحقق إذا كان هناك طلبات جديدة
            let hasNewOrders = false;
            for (const order of newOrders) {
                if (!currentOrderIds.has(order.id)) {
                    hasNewOrders = true;
                    break;
                }
            }
            
            // إذا كان هناك تغيير — نعيد تحميل البيانات
            if (hasNewOrders || newOrders.length !== orders.length) {
                console.log('🔄 تم اكتشاف طلب جديد — تحديث الجدول...');
                orders = newOrders;
                renderOrdersTable();
                showToast("📬 وصل طلب جديد!", "info");
            }
        } catch (err) {
            console.error("فشل التحديث التلقائي:", err);
        }
    }, 3000); // كل 3 ثوانٍ
}

function stopAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
    }
}

// إيقاف التحديث عند تسجيل الخروج
function logout() {
    stopAutoRefresh();
    document.getElementById('admin-panel').style.display = 'none';
    document.getElementById('login-form').style.display = 'block';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    showToast("تم تسجيل الخروج", "info");
}
// ============ ربط الدوال عالميًا ============
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.updateOrderStatus = updateOrderStatus;
window.deleteOrder = deleteOrder;