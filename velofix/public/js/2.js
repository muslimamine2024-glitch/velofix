// public/js/admin.js

let products = [];
let orders = [];

// تسجيل الدخول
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
            loadAdminData(); // 👈 مهم جدًا: تحميل البيانات بعد الدخول
        } else {
            showToast("اسم المستخدم أو كلمة المرور غير صحيحة", "error");
        }
    } catch (err) {
        showToast("فشل الاتصال بالخادم", "error");
    }
}

function logout() {
    document.getElementById('admin-panel').style.display = 'none';
    document.getElementById('login-form').style.display = 'block';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
}

// تحميل كل البيانات بعد الدخول
async function loadAdminData() {
    try {
        // تحميل المنتجات
        const productsRes = await fetch('/api/products');
        products = await productsRes.json();
        renderProductsTable();

        // تحميل الطلبات
        const ordersRes = await fetch('/api/orders');
        orders = await ordersRes.json();
        renderOrdersTable();

        // تحميل الإعدادات
        const settingsRes = await fetch('/api/settings');
        const settings = await settingsRes.json();
        fillSettingsForm(settings);

    } catch (err) {
        showToast("فشل تحميل البيانات", "error");
        console.error(err);
    }
}

// عرض المنتجات في الجدول
function renderProductsTable() {
    const tbody = document.getElementById('products-tbody');
    tbody.innerHTML = '';

    products.forEach(product => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><img src="${product.image || 'images/placeholder.png'}" alt="${product.name}" style="width:50px; height:50px; object-fit:cover;"></td>
            <td>${product.name}</td>
            <td>${product.price} د.ت</td>
            <td>${product.discount || '—'} د.ت</td>
            <td>${product.status}</td>
            <td>
                <button class="btn" onclick="editProduct('${product.id}')">تعديل</button>
            <button class="btn btn-danger" onclick="deleteProduct('${product.id}')">حذف</button>
        `;
        tbody.appendChild(tr);
    });
}

// عرض الطلبات في الجدول
function renderOrdersTable() {
    const tbody = document.getElementById('orders-tbody');
    tbody.innerHTML = '';

    orders.forEach(order => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${order.name}</td>
            <td>${order.items.map(i => i.name).join(', ')}</td>
            <td>${order.total} د.ت</td>
            <td>${order.status}</td>
            <td>
                <button class="btn" onclick="updateOrderStatus('${order.id}', 'تم التأكيد')">تأكيد</button>
                <button class="btn" onclick="updateOrderStatus('${order.id}', 'تم التسليم')">تسليم</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ملء نموذج الإعدادات
function fillSettingsForm(settings) {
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

// حفظ الإعدادات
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
        await fetch('/api/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(settings)
        });
        showToast("تم حفظ الإعدادات بنجاح!", "success");
    } catch (err) {
        showToast("فشل حفظ الإعدادات", "error");
    }
});

// حذف منتج
async function deleteProduct(id) {
    if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;

    try {
        const res = await fetch(`/api/products/${id}`, {
            method: 'DELETE'
        });

        if (!res.ok) throw new Error("فشل الحذف");

        showToast("تم حذف المنتج بنجاح", "success");
        await loadAdminData(); // 👈 مهم: إعادة تحميل البيانات فورًا

    } catch (err) {
        showToast("فشل الحذف", "error");
        console.error(err);
    }
}

// 👇 ربط الدالة عالميًا ليتعرف عليها HTML
window.deleteProduct = deleteProduct;

// تعديل حالة الطلب
async function updateOrderStatus(id, status) {
    try {
        await fetch(`/api/orders/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        showToast(`تم تحديث الحالة إلى: ${status}`, "success");
        loadAdminData();
    } catch (err) {
        showToast("فشل التحديث", "error");
    }
}

// فتح نافذة إضافة/تعديل منتج
function openAddProductModal(isEdit = false, product = null) {
    document.getElementById('modal-title').innerText = isEdit ? "تعديل منتج" : "إضافة منتج جديد";
    const form = document.getElementById('product-form');
    form.reset();

    if (isEdit && product) {
        document.getElementById('product-id').value = product.id;
        document.getElementById('product-name').value = product.name;
        document.getElementById('product-price').value = product.price;
        document.getElementById('product-discount').value = product.discount || '';
        document.getElementById('product-image').value = product.image || '';
        document.getElementById('product-status').value = product.status;
    } else {
        document.getElementById('product-id').value = '';
    }

    document.getElementById('product-modal').style.display = 'flex';
}

// إغلاق النافذة
function closeModal() {
    document.getElementById('product-modal').style.display = 'none';
}

// حفظ المنتج (جديد أو معدّل)
document.getElementById('product-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // جمع البيانات يدويًا
    const productData = {
        id: document.getElementById('product-id')?.value || null,
        name: document.getElementById('product-name').value,
        price: document.getElementById('product-price').value,
        discount: document.getElementById('product-discount').value || null,
        image: document.getElementById('product-image').value || null,
        status: document.getElementById('product-status').value
    };

    // التحقق من الحقول المطلوبة
    if (!productData.name || !productData.price || !productData.status) {
        showToast("يرجى ملء الحقول المطلوبة", "warning");
        return;
    }

    try {
        let url = '/api/products';
        let method = 'POST';

        if (productData.id) {
            url += '/' + productData.id;
            method = 'PUT';
        }

        const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });

        if (!res.ok) throw new Error("فشل الحفظ");

        showToast("تم الحفظ بنجاح!", "success");
        closeModal();
        await loadAdminData(); // إعادة تحميل البيانات

    } catch (err) {
        console.error(err);
        showToast("فشل الحفظ", "error");
    }

});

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
    });
});

// إغلاق المودال عند النقر خارجه
window.onclick = function(event) {
    const modal = document.getElementById('product-modal');
    if (event.target === modal) {
        closeModal();
    }
};

// دالة الإشعارات (مبنية على نظامك الحالي)
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.innerText = message;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 3000);
}
function editProduct(id) {
    const product = products.find(p => p.id == id);
    if (product) {
        openAddProductModal(true, product);
    }
} 
س
// ربط الأزرار بالوظائف
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.updateOrderStatus = updateOrderStatus;

