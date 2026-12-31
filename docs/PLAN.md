# كسب — خطة الداشبورد وموديل البيانات والاستضافة

## 1) الوضع الحالي

النسخة اللي في الزيب ستاتيك بالكامل: HTML/CSS/JS من غير أي مكتبات، وكل المحتوى بيتقرأ من ملفات JSON
في `/data`. الكارت والـ checkout شغالين على المتصفح (localStorage) عشان تقدر تجرب الفلو كامل،
بس مفيش باك إند ولا دفع ولا شحن حقيقي.

الخطوة الجاية إن نفس الـ JSON ده يبقى هو شكل الـ API، والموقع يقرأ من الداتابيز بدل الملفات.

## 2) موديل البيانات

الجداول الأساسية (Postgres / D1 / Supabase كلهم شغالين بنفس الشكل):

```
categories        id, slug, position, image, is_active
category_text     category_id, locale, name, blurb
brands            id, slug, name, logo
products          id, slug, sku, category_id, brand_id, status(draft|active|archived),
                  price, compare_at, cost, stock, low_stock_at, badge, is_featured,
                  created_at, updated_at
product_text      product_id, locale, name, tagline, description
product_images    id, product_id, path, alt, position
product_specs     id, product_id, position, label_ar, label_en, value_ar, value_en
inventory_moves   id, product_id, delta, reason(purchase|sale|return|adjust), order_id, created_at
orders            id, number, status, customer_id, gov_id, address, notes,
                  payment_method, subtotal, shipping, total, created_at, updated_at
order_items       id, order_id, product_id, name_snapshot, price_snapshot, qty
customers         id, phone (unique), name, email, created_at
governorates      id, name_ar, name_en, shipping_fee, eta_min_days, eta_max_days
content_blocks    key (hero.title, home.band.title, footer.about ...), locale, value
pages             slug, title_ar, title_en, body (blocks)
settings          key, value (json)
users             id, email, name, role(owner|admin|ops|content|viewer), password_hash
media             id, path, width, height, byte_size, alt, created_at
```

ملاحظات على التصميم:

- **الترجمة في جدول منفصل** (`*_text`) عشان نضيف لغة تالتة من غير migrations.
- **snapshot في `order_items`**: الاسم والسعر بيتنسخوا وقت الطلب، فتغيير سعر المنتج بكرة مش بيغيّر فاتورة قديمة.
- **المخزون حركات مش رقم**: `products.stock` كاش، و`inventory_moves` هو المصدر (تعديل يدوي، بيع، مرتجع).
- **`content_blocks`** هي اللي بتخلي كل كلمة في الصفحة قابلة للتعديل من الداشبورد (هيرو، بانر، الوعود، الفوتر).
- **status** على المنتج بدل الحذف، عشان الروابط القديمة تفضل شغالة (redirect لو archived).

## 3) الداشبورد

### الأقسام

1. **المنتجات** — إضافة/تعديل، صور متعددة، مواصفات، سعر قبل/بعد، نشر أو مسودة، بحث وفلاتر.
2. **المخزون** — تعديل سريع للكمية، تنبيه "آخر ٥ قطع"، سجل الحركات.
3. **الطلبات** — خط سير: جديد ← مؤكد ← اتجهز ← اتشحن ← اتسلم / مرتجع. طباعة بوليصة، تسجيل تحصيل الدفع عند الاستلام.
4. **الأقسام والماركات** — ترتيب بالسحب، صورة القسم، إظهار/إخفاء.
5. **محتوى الصفحة** — تحرير نصوص الهيرو والبانر والوعود وصفحات الشحن والاستبدال.
6. **الشحن** — سعر لكل محافظة، حد الشحن المجاني، مدة التوصيل.
7. **الكوبونات** — نسبة أو مبلغ، حد أدنى، تاريخ انتهاء، عدد استخدامات.
8. **العملاء** — قائمة، تاريخ الطلبات، ملاحظات.
9. **التقارير** — مبيعات يومية، الأكثر مبيعًا، متوسط قيمة الطلب، مخزون منخفض.
10. **الإعدادات** — بيانات المتجر، رقم الواتساب، طرق الدفع، المستخدمين والصلاحيات.

### الصلاحيات

- `owner` كل حاجة.
- `ops` الطلبات والمخزون بس.
- `content` المحتوى والصور والأقسام.
- `viewer` قراءة.

تسجيل الدخول: إيميل + كلمة سر، وجلسة بكوكي HttpOnly. لو على Cloudflare، **Cloudflare Access** بيوفر
تسجيل دخول بالإيميل على الداشبورد من غير ما نبني نظام مستخدمين (مجاني لحد ٥٠ مستخدم).

### المراحل

- **المرحلة ١ (١–٢ أسبوع):** باك إند + داشبورد المنتجات والطلبات + رفع الصور + نشر. كفاية تبيع.
- **المرحلة ٢:** مخزون بحركات، كوبونات، تقارير، إشعار واتساب/إيميل لكل طلب جديد.
- **المرحلة ٣:** تقييمات، مفضلة، مقارنة، شراء كضيف، تحليلات.

## 4) الباك إند

| الخيار | التكلفة | ملاحظات |
| --- | --- | --- |
| **Cloudflare Workers + D1 + R2** | مجاني في البداية | الحساب موجود أصلاً عند محمد (الموقع شغال على Workers). D1 قاعدة SQLite، R2 للصور. أنسب اختيار. |
| Supabase | مجاني | Postgres كامل + Auth + Storage، لو عايز SQL تقليدي وأدوات جاهزة. |
| Medusa / Strapi | مجاني لكن محتاج سيرفر | حل جاهز للتجارة، بس تقيل ومحتاج صيانة وشهرية بالدولار. |

التوصية: **Workers + D1**. الموقع الستاتيك على Pages، والـ API على Worker، والصور على R2.

## 5) الاستضافة — لازم تشتغل من مصر

**التوصية:**

1. **الموقع:** Cloudflare Pages — مجاني، **مش محتاج كارت**، CDN قوي، ودومين مخصص ببلاش.
   رفع عن طريق GitHub أو `wrangler pages deploy`.
2. **الدومين:** Hostinger مصر — بيقبل **فوري** وبالجنيه المصري، ومحمد اشترى منه sheta.me قبل كده.
3. **الداتابيز والصور:** Cloudflare D1 + R2 — الحد المجاني كفاية لأول سنة.

**البديل لو عايز كل حاجة في مكان واحد:** استضافة Hostinger (خطة Business) بالجنيه، فيها إيميل ودومين
وقاعدة MySQL، بس أبطأ من Cloudflare ومحتاجة تجديد سنوي.

**حاجات مرفوضة:** Vercel / Netlify أحياناً بتطلب كارت للتحقق، وده مش متاح (محمد قال إن حسابه المصري مقفول
للدفع الدولي). أي خدمة بالدولار هتحتاج كارت.

### الحسابات والصلاحيات المطلوبة

| الحاجة | إيه اللي محتاجينه |
| --- | --- |
| Cloudflare | API token بصلاحية **Pages:Edit + Workers:Edit + D1:Edit + Zone:DNS:Edit** للدومين. محمد أدى توكن قبل كده لـ Workers+D1، محتاجين نوسّعه. |
| Hostinger | الدومين بس. تغيير الـ nameservers لـ Cloudflare (أو CNAME) — إحنا نقدر نعملها لو عندنا دخول، أو هو بضغطة. |
| GitHub (اختياري) | ريبو للنشر التلقائي. |
| الإيميل | mhmdshta@proton.me — للتسجيل في الخدمات. |

## 6) الدفع

- **المرحلة ١:** دفع عند الاستلام + تحويل إنستاباي (يدوي، تأكيد على واتساب). صفر رسوم وصفر تعقيد.
- **المرحلة ٢:** **Paymob** أو **Fawry** — بوابة مصرية بالجنيه، بتدعم كارت ومحفظة وفوري.
  محتاجة سجل تجاري وبطاقة بنكية للتاجر، فمش هنقدر نجهزها من غير أوراق محمد.

## 7) اللي محتاج قرار من محمد

1. الدومين: kasb.eg؟ (لازم يتشيك ويتشرى من Hostinger).
2. مين هيدخل الداشبورد غيرك (لو حد هيساعد في الطلبات).
3. أول ٢٠ منتج حقيقي ومصادرهم (موردين؟ أسعار؟).

---

# إضافة: دورة الحسابات الكاملة (تحديث ٣١ ديسمبر)

محمد طلب إن المتجر يبقى فيه تسجيل ودخول للعملاء، وصفحة حساب، وسجل طلبات، وعناوين محفوظة،
ودخول منفصل للإدارة بصلاحيات. ده بيغيّر ٤ حاجات في الخطة.

## ١) جداول جديدة في موديل البيانات

```
users              id, email (unique), phone, name, password_hash, email_verified_at,
                   phone_verified_at, created_at, last_login_at, status
sessions           id (token hash), user_id, created_at, expires_at, ip, user_agent, revoked_at
addresses          id, user_id, label, recipient, phone, gov_id, line1, line2, notes,
                   is_default, created_at
email_tokens       id, user_id, purpose (verify|reset), token_hash, expires_at, used_at
admin_users        id, email, name, password_hash, role(owner|admin|ops|content|viewer), status
audit_log          id, actor_type, actor_id, action, entity, entity_id, before, after, created_at
```

تعديلات على الموجود:

- `orders.customer_id` بيبقى nullable: الشراء كضيف مسموح، والطلب بيتنسب للحساب لو الإيميل/الموبايل مطابق.
- `orders.access_token` — عشان صفحة "تم الطلب" تفتح من اللينك حتى لو مش مسجل دخول.
- `customers` القديم بيتشال ويتحول لـ `users`.

## ٢) الفلو

- **تسجيل:** إيميل + باسورد (٨ حروف على الأقل) → إيميل تأكيد → الحساب جاهز.
  اختياري: تأكيد الموبايل بعد كده.
- **دخول:** إيميل + باسورد، جلسة كوكي HttpOnly مدتها ٣٠ يوم، مع "نسيت الباسورد" عن طريق إيميل.
- **صفحة الحساب** (`/account`): بياناتي، طلباتي (وحالة كل طلب)، عناويني، تغيير الباسورد، تسجيل خروج.
- **العناوين:** أكتر من عنوان، واحد افتراضي، والـ checkout بيملاهم أوتوماتيك لو داخل.
- **الشراء كضيف:** شغال زي دلوقتي، ولو عمل حساب بنفس الإيميل بعدين، طلباته القديمة بتظهرله.
- **الإدارة:** دخول منفصل على `/admin` بجدول `admin_users` مش `users`، والصلاحيات زي ما هي في الخطة فوق،
  وكمان `audit_log` لأي تعديل على منتج أو طلب أو سعر.

## ٣) اللي بيتم بناؤه فعليًا (تقني)

- تشفير الباسورد: PBKDF2-SHA256 بـ ٢١٠ ألف لفة عن طريق WebCrypto (شغال على Workers من غير مكتبات)،
  أو Argon2id لو رحنا Supabase.
- الجلسات: توكن عشوائي ٣٢ بايت، بيتخزن **hash** منه بس، وكوكي `HttpOnly; Secure; SameSite=Lax`.
- CSRF: كل POST بيتأكد من `Origin` + توكن مزدوج في الفورم.
- Rate limit: ٥ محاولات دخول كل ١٥ دقيقة لكل إيميل + IP (D1 أو Cloudflare KV).
- إيميلات التأكيد والاستعادة: **Resend** (٣٠٠٠ إيميل/شهر مجانًا) أو Cloudflare Email Workers.
- مفيش OAuth (جوجل/فيسبوك) في المرحلة الأولى؛ بيتضاف بعدين لو عايز.

## ٤) التأثير على المراحل

- **المرحلة ١ (المتجر)** — زي ما هي، وبتضاف لها **١.٥ (الحسابات)**: تسجيل/دخول/حساب/عناوين/سجل طلبات،
  قبل ما الداشبورد يتبني، لأن الداشبورد بيحتاج نظام المستخدمين والصلاحيات أصلاً.
- **المرحلة ٢ (الداشبورد)** — بتزيد شاشة "المستخدمين" و`audit_log`.
- **الواجهة** — زرار حساب في الهيدر، وشاشتين جديدتين (دخول/تسجيل) وصفحة حساب، وتعديل الـ checkout
  إنه يقرأ من العنوان الافتراضي.

## ٥) اللي مش هيتعمل دلوقتي

- تسجيل دخول بجوجل/فيسبوك، تأكيد موبايل بـ SMS (مكلف)، برنامج ولاء، محفظة.
