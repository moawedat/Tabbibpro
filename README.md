# طبيب برو - Tabbib Pro

منصة حجز المواعيد الطبية الأولى في ليبيا

## نظرة عامة

طبيب برو هو تطبيق ويب لحجز المواعيد الطبية مع الدفع الإلكتروني عبر G-Pay، موجه للعيادات الخاصة في طرابلس وبنغازي.

## الميزات

- واجهة عربية بالكامل (RTL)
- حجز متعدد الخطوات
- دفع إلكتروني عبر G-Pay (QR Code)
- تصميم متجاوب (Mobile-first)
- الوضع الليلي
- تكامل مع Formspree لتخزين الحجوزات

## المتطلبات

- استضافة تدعم PHP 7.4+ (مثل Hostinger)
- حساب تاجر G-Pay
- حساب Formspree (اختياري)

## هيكل المشروع

```
tabbibpro/
├── index.html              # الصفحة الرئيسية
├── booking.html            # صفحة الحجز
├── payment.html            # صفحة الدفع (G-Pay QR)
├── thankyou.html           # صفحة التأكيد
├── api/
│   ├── create-payment.php  # API للتواصل مع G-Pay
│   ├── config.php          # إعدادات G-Pay (محلي فقط)
│   └── config.php.example  # قالب الإعدادات
├── assets/
│   ├── css/
│   │   └── styles.css      # أنماط مخصصة
│   ├── js/
│   │   └── script.js       # مكونات Alpine.js
│   └── images/
│       ├── doctors/        # صور الأطباء
│       └── icons/          # أيقونات
├── .htaccess               # إعدادات Apache
├── .gitignore              # ملفات مستثناة
└── README.md               # هذا الملف
```

## التثبيت والنشر

### 1. إعداد حساب G-Pay للتاجر

1. اذهب إلى [gpay.ly](https://gpay.ly)
2. سجل حساب تاجر جديد
3. أكمل عملية التحقق (KYC)
4. احصل على:
   - API Key
   - Merchant Username

### 2. إعداد ملف الإعدادات

```bash
# انسخ ملف الإعدادات
cp api/config.php.example api/config.php

# عدل الملف بمعلوماتك
nano api/config.php
```

محتوى `config.php`:
```php
<?php
// للتطوير: https://gpay-staging.libyaguide.net
// للإنتاج: https://gpay.ly
define('GPAY_BASE_URL', 'https://gpay.ly');

define('GPAY_API_KEY', 'your_api_key_here');
define('GPAY_MERCHANT_USERNAME', 'your_username');
```

### 3. إعداد Formspree (اختياري)

1. اذهب إلى [formspree.io](https://formspree.io)
2. أنشئ نموذج جديد
3. انسخ Form ID
4. عدل `payment.html` وضع الـ Form ID:

```javascript
await fetch('https://formspree.io/f/YOUR_FORM_ID', {
```

### 4. النشر على Hostinger

#### عبر Git:

```bash
# في مجلد المشروع
git init
git add .
git commit -m "Initial commit"

# أضف Remote من Hostinger
git remote add hostinger ssh://username@server/~/repositories/tabbibpro.git
git push hostinger main
```

#### عبر FTP:

1. افتح File Manager في Hostinger
2. انتقل إلى `public_html`
3. ارفع جميع الملفات

### 5. إعداد النطاق

1. في لوحة Hostinger، اذهب إلى Domains
2. أضف نطاقك (مثل `tabbibpro.ly`)
3. فعّل شهادة SSL

## API الدفع (G-Pay)

### إنشاء طلب دفع

**Endpoint:** `POST /payment/create-payment-request`

**الطلب:**
```json
{
    "request_timestamp": "1741595187782",
    "amount": "50.000",
    "reference_no": "TBXXXXXX",
    "description": "حجز موعد طبي - Tabbib Pro"
}
```

**الاستجابة:**
```json
{
    "data": {
        "requester_username": "tabbibpro",
        "request_id": "8dcd8334-4928-4f46-8921-20521583ffe8",
        "reference_no": "TBXXXXXX",
        "request_time": "1741595187782",
        "amount": "50.000"
    }
}
```

### توليد QR Code

يتم توليد QR Code من البيانات التالية:
```json
{
    "requester_username": "tabbibpro",
    "request_id": "8dcd8334-...",
    "request_time": "1741595187782"
}
```

## التخصيص

### تغيير رسوم الحجز

في `assets/js/script.js`:
```javascript
const CONFIG = {
    BOOKING_FEE: 50, // بالدينار الليبي
    // ...
};
```

### تغيير ساعات العمل

في `assets/js/script.js`:
```javascript
const CONFIG = {
    START_HOUR: 10,  // 10 صباحاً
    END_HOUR: 22,    // 10 مساءً
    SLOT_DURATION: 30, // 30 دقيقة
    // ...
};
```

### إضافة أطباء جدد

في `booking.html`:
```javascript
doctors: [
    {
        id: 'doctor-id',
        name: 'د. اسم الطبيب',
        specialty: 'التخصص',
        rating: '4.9',
        color: 'bg-gradient-to-br from-blue-400 to-blue-600'
    },
    // أضف المزيد...
]
```

## الأمان

- ملف `config.php` مستثنى من Git
- رؤوس الأمان مفعلة في `.htaccess`
- الاتصال بـ G-Pay يتم من الخادم فقط
- لا يتم تخزين بيانات الدفع محلياً

## الدعم الفني

للمساعدة أو الإبلاغ عن مشاكل:
- البريد: support@tabbibpro.ly
- الهاتف: +218 91 XXX XXXX

## الترخيص

جميع الحقوق محفوظة © 2024 طبيب برو
