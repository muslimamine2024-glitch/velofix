let cart = [];
let products = [];


async function loadSettings() {
    try {
        const res = await fetch('/api/settings');
        const settings = await res.json();
        
        // تحديث الألوان
        document.documentElement.style.setProperty('--primary-color', settings.colors.primary || '#0a192f');
        document.documentElement.style.setProperty('--secondary-color', settings.colors.secondary || '#E74C3C');
        document.documentElement.style.setProperty('--accent-color', settings.colors.accent || '#F1C40F');
        
        // تحديث النصوص
        document.getElementById('site-name').innerText = settings.siteName || 'VeloFix';
        document.getElementById('site-slogan').innerText = settings.slogan || 'Bicycle Parts & Accessories-قطع غيار وملحقات الدراجات';
        
        // تحديث وسائل التواصل
        updateContactMethods(settings.contact);
    } catch (err) {
        showToast("فشل تحميل الإعدادات", "error");
    }
}

function updateContactMethods(contact) {
    const container = document.getElementById('contact-methods');
    container.innerHTML = `
        <div class="contact-item">
            <h3>📞 اتصل بنا</h3>
            <p><a href="tel:${contact.phone}">${contact.phone}</a></p>
        </div>
        <div class="contact-item">
            <h3>📱 واتساب</h3>
            <p><a href="https://wa.me/${contact.whatsapp.replace(/\D/g,'')}" target="_blank">أرسل رسالة عبر واتساب</a></p>
        </div>
        <div class="contact-item">
            <h3>📧 البريد الإلكتروني</h3>
            <p><a href="mailto:${contact.email}">${contact.email}</a></p>
        </div>
        <div class="contact-item">
            <h3>📘 فيسبوك</h3>
            <p><a href="${contact.facebook}" target="_blank">صفحتنا على فيسبوك</a></p>
        </div>
        <div class="contact-item">
            <h3>📷 إنستغرام</h3>
            <p><a href="${contact.instagram}" target="_blank">@VeloFix.ma</a></p>
        </div>
    `;
}

function renderProducts() {
    const container = document.getElementById('products-list');
    container.innerHTML = '';

    if (!products || products.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:#e74c3c; font-size:1.2rem;">لا توجد منتجات حالياً</p>';
        return;
    }

    products.forEach(product => {
        const status = (product.status || '').trim();
        const isAvailable = status === 'متوفر';

        const card = document.createElement('div');
card.className = 'product-card';
card.style.width = '100%'; // ضمان العرض الكامل
        
        let priceDisplay = '';
        if (isAvailable) {
            priceDisplay = product.discount ? 
                `<div class="original-price">${product.price} د.ت</div>
                 <div class="discounted-price">${product.discount} د.ت</div>` : 
                `<div class="price">${product.price} د.ت</div>`;
        } else {
            priceDisplay = `<div style="color:#e74c3c; font-weight:bold; font-size:1.1rem;">غير متوفر</div>`;
        }

        card.innerHTML = `
            <img src="${product.image || 'images/placeholder.png'}" alt="${product.name}" class="product-img">
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div>${priceDisplay}</div>
                ${isAvailable ? 
                    `<button class="add-to-cart" data-id="${product.id}">أضف إلى السلة</button>` : 
                    `<button class="add-to-cart disabled" disabled>غير متوفر</button>`}
            </div>
        `;
        container.appendChild(card);
    });

    document.querySelectorAll('.add-to-cart').forEach(btn => {
        if (!btn.disabled) {
            btn.addEventListener('click', addToCart);
        }
    });
}

function addToCart(e) {
    const id = e.target.getAttribute('data-id');
    const product = products.find(p => p.id == id);
    if (!product) {
        showToast("المنتج غير متوفر", "warning");
        return;
    }
    cart.push(product);
    updateCartCount();
    showToast("تمت الإضافة إلى السلة!", "success");
}

function updateCartCount() {
    document.getElementById('cart-count').innerText = cart.length;
}

function openCart() {
    document.getElementById('cart-modal').classList.add('show');
    renderCartItems();
}

function closeCartModal() {
    document.getElementById('cart-modal').classList.remove('show');
}

function renderCartItems() {
    const container = document.getElementById('cart-items');
    container.innerHTML = '';
    
    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding:20px; color:#f39c12;">السلة فارغة</p>';
        document.getElementById('cart-total').innerText = '0 د.ت';
        return;
    }

    let total = 0;
    cart.forEach((item, index) => {
        const price = parseFloat(item.discount || item.price);
        total += price;
        
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div class="product-details">
                <div class="product-name">${item.name}</div>
                <div>${price.toFixed(3)} د.ت</div>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${index})">✕</button>
        `;
        container.appendChild(div);
    });
    
    document.getElementById('cart-total').innerText = total.toFixed(3) + ' د.ت';
}

function removeFromCart(index) {
    cart.splice(index, 1);
    renderCartItems();
    updateCartCount();
    showToast("تم الحذف من السلة", "info");
}

function confirmOrder() {
    const name = document.getElementById('customer-name').value;
    const phone = document.getElementById('customer-phone').value;
    const address = document.getElementById('customer-address').value;
    const email = document.getElementById('customer-mail').value;

    if (!name || !phone || !address) {
        showToast("يرجى ملء جميع الحقول المطلوبة", "warning");
        return;
    }

    if (cart.length === 0) {
        showToast("السلة فارغة!", "warning");
        return;
    }

    const order = {
        name,
        phone,
        address,
        email,
        items: cart.map(item => ({
            name: item.name,
            price: item.discount || item.price
        })),
        total: document.getElementById('cart-total').innerText.replace(' د.ت', ''),
        status: 'جديدة',
        date: new Date().toISOString()
    };

    fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
    })
    .then(res => {
        if (res.ok) {
            showThankYouModal();
            cart = [];
            updateCartCount();
            document.getElementById('cart-modal').classList.remove('show');
            // Reset form
            document.getElementById('customer-name').value = '';
            document.getElementById('customer-phone').value = '';
            document.getElementById('customer-address').value = '';
            document.getElementById('customer-mail').value = '';
            showToast("تم إرسال طلبك بنجاح!", "success");
        } else {
            throw new Error("فشل الإرسال");
        }
    })
    .catch(err => {
        showToast("حدث خطأ أثناء إرسال الطلب", "error");
    });
}

function showThankYouModal() {
    const modal = document.getElementById('thank-you-modal');
    modal.classList.add('show');
    setTimeout(() => {
        modal.classList.remove('show');
    }, 3000);
}

// القائمة الجانبية
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) {
        console.error("❌ القائمة الجانبية غير موجودة");
        return;
    }
    sidebar.classList.toggle('open');
    console.log("✅ تم تبديل حالة القائمة الجانبية");
}

function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
}

function goToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        window.scrollTo({
            top: section.offsetTop - 80,
            behavior: 'smooth'
        });
    }
}
async function loadProducts() {
    try {
        const res = await fetch('/api/products');
        products = await res.json();
        renderProducts();
    } catch (err) {
        showToast("فشل تحميل المنتجات", "error");
    }
}
// ضبط الحجم عند تغيير الشاشة
window.addEventListener('resize', () => {
    // يمكنك إضافة منطق لضبط الحجم إذا لزم
});
// عند التحميل
window.addEventListener('load', () => {
    loadSettings();
    loadProducts();
    // تحديث تلقائي كل 30 ثانية (اختياري)
setInterval(loadProducts, 30000);
   });
    
// إغلاق القائمة عند النقر خارجها
window.onclick = function(event) {
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menu-toggle');
    
    if (event.target !== menuToggle && !sidebar.contains(event.target)) {
        sidebar.classList.remove('open');
    }

};
window.toggleSidebar = toggleSidebar;