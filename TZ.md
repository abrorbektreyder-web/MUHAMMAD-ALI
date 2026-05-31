# TEXNIK TOPSHIRIQ (TZ) — "SHERZODBEK SHIRINLIKLARI"

Ushbu hujjat "Sherzodbek Shirinliklari" kandolat fabrikasining zamonaviy, avtomatlashtirilgan va yuqori darajada animatsiyalangan veb-saytini yaratish uchun texnik va funksional talablarni belgilaydi.

---

## 1. Loyiha Kontseptsiyasi

### 1.1 Muammo va Texnik Yechim
Hozirgi vaqtda buyurtmalar faqat telefon va tarqatuvchi agentlar orqali qo'lda qabul qilinadi. Bu jarayon vaqt talab etadi va xatolarga yo'l qo'yishi mumkin. Veb-sayt ushbu jarayonni raqamlashtiradi: do'konlar va iste'molchilar buyurtmani sayt orqali kalkulyator yordamida hisoblab, to'g'ridan-to'g'ri Telegram botga yuborishadi.

### 1.2 Maqsadli Auditoriya (Segment)
- **O'rta segment**: Sifatli, hamyonbop shirinliklar. Har qanday oila va o'rta toifadagi do'konlar uchun mo'ljallangan.
- **Asosiy maqsad**: Kundalik oilaviy choyxo'rlik va doimiy iste'mol uchun mahsulotlar ("Mehr bilan pishirilgan, har kungi choy ustida").

---

## 2. Texnologik Stack (Pro Selection)

Nima uchun quyidagi texnologiyalar tanlandi:
- **Frontend Core**: `React.js` (Vite + TypeScript yordamida).
  - *Nima uchun?* Buyurtma kalkulyatori, jonli kuzatuvchi (stepper) va Telegram integratsiyasi kabi interaktiv holatlarni (state) juda tez va xatolarsiz boshqaradi.
- **Styling**: `Vanilla CSS (Modern Custom Styles)`.
  - *Nima uchun?* Silliq animatsiyalar, scroll-zoom effekti, o'z o'qi atrofida aylanuvchi pechenye animatsiyalarini hech qanday tayyor kutubxonasiz, eng yengil va mukammal tarzda yozish imkonini beradi.
- **Backend / Telegram API**: To'g'ridan-to'g'ri `Telegram Bot API` (fetch so'rovlari orqali).
  - *Nima uchun?* Kichik fabrika uchun ortiqcha server xarajatlarisiz, buyurtmalarni egasiga zudlik bilan Telegram orqali yuborishning eng tezkor va arzon yechimi.

---

## 3. Tizim Arxitekturasi va Ma'lumotlar Oqimi

```mermaid
graph TD
    A[Mijoz / Do'kon] -->|Saytga kiradi| B(Scroll-Zoom Hero Sahifa)
    B -->|Mahsulotlar bilan tanishadi| C(2 Asosiy Shirinlik)
    C -->|Hajmni tanlaydi| D(Smart Kalkulyator)
    D -->|Buyurtmani tasdiqlaydi| E[Telegram Bot API]
    E -->|Tezkor xabar| F((Sherzodbek Telegram Boti))
    F -->|Buyurtmani yetkazish| G[Asaka Shahar Dehqon Bozori]
```

---

## 4. Loyiha Funksional Talablari va Checklist (Bajariladigan Ishlar)

Quyida barcha bajarilishi kerak bo'lgan ishlar ro'yxati keltirilgan. Ishlar yakunlangach, tegishli qism `[x]` qilib belgilanadi.

### [ ] Phase 1: Loyiha Foundation (Baza)
- [ ] 1.1 Loyihani React + Vite + TypeScript yordamida bo'sh papkada yaratish.
- [ ] 1.2 Loyiha strukturasini shakllantirish (components, assets, styles).
- [ ] 1.3 `index.html` ga Google Fonts (Outfit va Playfair Display) ulanishi va sarlavhalarni o'zgartirish.
- [ ] 1.4 Global CSS o'zgaruvchilarini (Warm Cocoa & Gold Luxe ranglar palitrasi) yaratish.

### [ ] Phase 2: Premium UI / Animatsiyalar (Wow-Effekt)
- [ ] 2.1 **Scroll-Zoom Hero**: Scroll qilganda fon rasmi (maxsus prannik va un/bug'doy tasviri) `scale` bo'lib yaqinlashishi va matnlar yo'qolishi.
- [ ] 2.2 **Aylanuvchi dekorativ elementlar**: Sahifaning burchaklarida cheksiz aylanuvchi oltin zarralar, yulduzchalar va sekin aylanuvchi shirinliklar (pure CSS rotation).
- [ ] 2.3 **Glassmorphism interfeysi**: Kalkulyator va formalar uchun yarim shaffof oynasimon orqa fon va neonli chiziqlar.

### [ ] Phase 3: Mahsulotlar Fokus (Sherzodbek Shirinliklari)
- [ ] 3.1 Faqatgina 2 ta maxsus mahsulotni ko'rsatuvchi premium blok:
  - **Sherzodbek Asal Prannigi** (Maxsus retsept, shifobaxsh asal va bug'doydan).
  - **Sherzodbek Shokoladli Shirinligi** (Kundalik choy usti uchun ajoyib ta'm).
- [ ] 3.2 Mahsulotlar uchun sun'iy intellekt (generate_image) orqali og'izdan suv keltiruvchi premium rasmlar yaratish.
- [ ] 3.3 Har bir mahsulot uchun ingredientlar, kaloriya va to'yimlilik ko'rsatkichlari (infografika).

### [ ] Phase 4: Smart Kalkulyator (B2B / B2C)
- [ ] 4.1 Iste'molchilar (Retail) va Do'konlar (Wholesale) uchun alohida rejimli kalkulyator.
- [ ] 4.2 Og'irlik (kg) yoki quti soniga qarab real-vaqtda narx va tayyorlanish muddatini hisoblaydigan formula.
- [ ] 4.3 Qadoqlash turini tanlash (oddiy, sovg'abop quti, eko-paket).

### [ ] Phase 5: Telegram Bot Integratsiyasi (Avtomatlashtirish)
- [ ] 5.1 Telegram API orqali to'g'ridan-to'g'ri xabar yuborish funksiyasini yozish.
- [ ] 5.2 Xabarni go'zal formatda yuborish (Xaridor ismi, telefoni, buyurtmasi, yetkazib berish manzili va narxi).
- [ ] 5.3 Adminlar uchun yashirin yoki maxsus sozlash paneli (Bot Token va Chat ID kiritib test qilib ko'rish uchun).

### [ ] Phase 6: Jonli Buyurtma Tracker (Kuzatuvchi)
- [ ] 6.1 Mijoz buyurtma bergandan keyin beriladigan maxsus ID orqali buyurtma holatini tekshirish sahifasi.
- [ ] 6.2 Animated Stepper: `Xamir qorish` -> `Pishirish` -> `Qadoqlash` -> `Kuryerga berildi` -> `Yetkazildi` bosqichlari.

### [ ] Phase 7: Aloqa va Joylashuv
- [ ] 7.1 **Manzil**: Asaka Shahar Dehqon Bozori. Saytda chiroyli 3D uslubdagi interaktiv lokatsiya kartasi.
- [ ] 7.2 **Aloqa**: Tel `+998 95 264 56 64` raqamiga to'g'ridan-to'g'ri qo'ng'iroq qilish tugmalari.
- [ ] 7.3 Qayta qo'ng'iroq (Callback) so'rovini qoldirish va uni Telegram botga yuborish.

---

## 5. Xavfsizlik va Kengayuvchanlik
1. **Input Validation**: Mijoz telefon raqami faqat O'zbekiston formatida (+998...) kiritilishi majburiy qilinadi.
2. **Spamdan Himoya**: Telegram botga ketma-ket xabarlar yuborishni cheklash (Rate limiting).
3. **Responsive Design**: Sayt mobil telefonlar va planshetlarda xatosiz, birinchi darajali yuklanish tezligi bilan ishlaydi.
