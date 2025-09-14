// server/server.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// قراءة/كتابة ملف البيانات
function readData() {
    const filePath = path.join(__dirname, 'data.json');
    
    try {
        if (!fs.existsSync(filePath)) {
            console.log('📂 الملف غير موجود — سيتم إنشاؤه...');
            initializeData();
            return readData();
        }

        const rawData = fs.readFileSync(filePath, 'utf8');
        const data = JSON.parse(rawData);
        
        console.log('✅ تم قراءة البيانات بنجاح من:', filePath);
        console.log('📦 عدد المنتجات:', data.products.length);
        
        return data;
        
    } catch (err) {
        console.error('❌ فشل القراءة:', err.message);
        console.error('📂 المسار:', filePath);
        throw err;
    }
}

function writeData(data) {
    try {
        const filePath = path.join(__dirname, 'data.json');
        const jsonData = JSON.stringify(data, null, 2);
        
        fs.writeFileSync(filePath, jsonData, 'utf8');
        
        console.log('✅ تم الحفظ بنجاح في:', filePath);
        console.log('📦 عدد المنتجات الحالي:', data.products.length);
        
    } catch (err) {
        console.error('❌ فشل الحفظ:', err.message);
        console.error('📂 المسار الحالي:', __dirname);
        throw err;
    }
}

// بيانات افتراضية إذا لم يكن الملف موجوداً
if (!fs.existsSync(path.join(__dirname, 'data.json'))) {
    const initialData = {
        settings: {
            siteName: "VeloFix",
            slogan: "إصلاح دراجتك... بسرعة وثقة!",
            logo: "/images/logo.png",
            colors: {
                primary: "#e74c3c",
                secondary: "#3498db",
                accent: "#2ecc71"
            },
            contact: {
                phone: "+21612345678",
                whatsapp: "+21612345678",
                facebook: "https://facebook.com/velofix",
                instagram: "https://instagram.com/velofix",
                email: "contact@velofix.com"
            }
        },
        products: [],
        orders: [],
        analytics: {
            visits: 0
        },
        admin: {
            username: "admin",
            password: "admin123"
        }
    };
    writeData(initialData);
    function initializeData() {
    const initialData = {
        settings: {
            siteName: "VeloFix",
            slogan: "Bicycle Parts & Accessories-قطع غيار وملحقات الدراجات",
            logo: "/images/logo.png",
            colors: {
                primary: "#0a192f",
                secondary: "#E74C3C",
                accent: "#F1C40F"
            },
            contact: {
                phone: "0612345678",
                whatsapp: "212612345678",
                facebook: "https://facebook.com/VeloFix.ma",
                instagram: "https://instagram.com/VeloFix.ma",
                email: "support@velofix.ma"
            }
        },
        products: [
            {
                id: "1",
                name: "فرامل قرصية هيدروليك",
                price: "85.000",
                discount: "75.000",
                image: "https://via.placeholder.com/300x200?text=Brake",
                status: "متوفر"
            },
            {
                id: "2",
                name: "إطار أمامي 26 بوصة",
                price: "45.000",
                image: "https://via.placeholder.com/300x200?text=Tire",
                status: "متوفر"
            },
            {
                id: "3",
                name: "سلسلة دراجة جبلية",
                price: "30.000",
                discount: "25.000",
                image: "https://via.placeholder.com/300x200?text=Chain",
                status: "متوفر"
            }
        ],
        orders: [],
        analytics: {
            visits: 0
        },
        admin: {
            username: "admin",
            password: "admin123"
        }
    };
    writeData(initialData);
}
}

// API: الإعدادات
app.get('/api/settings', (req, res) => {
    const data = readData();
    // زيادة عدد الزيارات
    data.analytics.visits = (data.analytics.visits || 0) + 1;
    writeData(data);
    res.json(data.settings);
});

// API: المنتجات
app.get('/api/products', (req, res) => {
    const data = readData();
    res.json(data.products.filter(p => p.status === 'متوفر'));
});

// API: الطلبيات (للعميل)
app.post('/api/orders', (req, res) => {
    const data = readData();
    const newOrder = { id: Date.now().toString(), ...req.body };
    data.orders.push(newOrder);
    writeData(data);
    res.status(201).json(newOrder);
});

// API: تسجيل الدخول للمدير
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    const data = readData();
    if (username === data.admin.username && password === data.admin.password) {
        res.json({ success: true });
    } else {
        res.status(401).json({ success: false, message: "بيانات خاطئة" });
    }
});

// ... إضافة باقي APIs للمدير: get all products, add, edit, delete, orders, settings, analytics

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`الموقع: http://localhost:${PORT}`);
    console.log(`لوحة المدير: http://localhost:${PORT}/admin.html`);
});
app.get('/api/products', (req, res) => {
    const data = readData();
    res.json(data.products);
});

app.post('/api/products', (req, res) => {
    const data = readData();
    const newProduct = { id: Date.now().toString(), ...req.body };
    data.products.push(newProduct);
    writeData(data);
    res.status(201).json(newProduct);
});

app.put('/api/products/:id', (req, res) => {
    const data = readData();
    const index = data.products.findIndex(p => p.id === req.params.id);
    if (index !== -1) {
        data.products[index] = { ...data.products[index], ...req.body };
        writeData(data);
        res.json(data.products[index]);
    } else {
        res.status(404).json({ error: "المنتج غير موجود" });
    }
});

app.delete('/api/products/:id', (req, res) => {
    try {
        const data = readData();
        const id = req.params.id;

        const productIndex = data.products.findIndex(p => p.id === id);
        if (productIndex === -1) {
            return res.status(404).json({ error: "المنتج غير موجود" });
        }

        const deletedProduct = data.products.splice(productIndex, 1)[0];
        writeData(data);

        console.log(`🗑️ تم حذف المنتج: "${deletedProduct.name}" (ID: ${id})`);
        res.json({ message: "تم الحذف بنجاح", id: id });

    } catch (err) {
        console.error('❌ خطأ في الحذف:', err.message);
        res.status(500).json({ error: "فشل الحذف" });
    }
});

app.get('/api/orders', (req, res) => {
    const data = readData();
    res.json(data.orders);
});

app.put('/api/orders/:id', (req, res) => {
    const data = readData();
    const index = data.orders.findIndex(o => o.id === req.params.id);
    if (index !== -1) {
        data.orders[index] = { ...data.orders[index], ...req.body };
        writeData(data);
        res.json(data.orders[index]);
    } else {
        res.status(404).json({ error: "الطلب غير موجود" });
    }
});

app.get('/api/settings', (req, res) => {
    const data = readData();
    res.json(data.settings);
});

app.put('/api/settings', (req, res) => {
    const data = readData();
    data.settings = { ...data.settings, ...req.body };
    writeData(data);
    res.json(data.settings);
});

// حذف طلبية
app.delete('/api/orders/:id', (req, res) => {
    try {
        const data = readData();
        const id = req.params.id;

        const orderIndex = data.orders.findIndex(o => o.id === id);
        if (orderIndex === -1) {
            return res.status(404).json({ error: "الطلبية غير موجودة" });
        }

        data.orders.splice(orderIndex, 1);
        writeData(data);

        res.json({ message: "تم الحذف بنجاح" });

    } catch (err) {
        console.error('❌ خطأ في حذف الطلبية:', err.message);
        res.status(500).json({ error: "فشل الحذف" });
    }
});

app.post('/api/products', (req, res) => {
    const { name, price, status } = req.body;
    
    if (!name || !price || !status) {
        return res.status(400).json({ error: "الحقول المطلوبة ناقصة" });
    }

    const data = readData();
    const newProduct = { id: Date.now().toString(), ...req.body };
    data.products.push(newProduct);
    writeData(data);
    res.status(201).json(newProduct);
});