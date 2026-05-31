import { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Calculator, 
  Clock, 
  MapPin, 
  Phone, 
  Settings, 
  Check, 
  RotateCcw, 
  Sun, 
  Moon, 
  Send, 
  Info, 
  Sparkles, 
  Package, 
  Users,
  ChevronRight,
  TrendingUp,
  Heart,
  Truck,
  X,
  Menu
} from 'lucide-react';
import './App.css';

interface Order {
  id: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  productType: 'prannik' | 'sweet';
  productName: string;
  weight: number;
  packaging: string;
  packagingName: string;
  totalPrice: number;
  status: 'qabul_qilindi' | 'xamir_qorish' | 'pishirish' | 'qadoqlash' | 'kuryerda' | 'yetkazildi';
  statusPercent: number;
  timestamp: string;
  type: 'retail' | 'wholesale';
}

function App() {
  // Theme State
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Mobile Menu State
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Order Settings & Lists
  const [ordersList, setOrdersList] = useState<Order[]>(() => {
    const saved = localStorage.getItem('sherzodbek_orders');
    if (saved) return JSON.parse(saved);
    // Default demo order for instant tracker testing
    return [
      {
        id: 'SH-7894',
        clientName: 'Azizbek Karimov',
        clientPhone: '+998 90 123 45 67',
        clientAddress: 'Asaka shahar, Bobur ko\'chasi 12-uy',
        productType: 'prannik',
        productName: 'Sherzodbek Asal Prannigi',
        weight: 15,
        packaging: 'gift',
        packagingName: 'Sovg\'abop yog\'och quti',
        totalPrice: 600000,
        status: 'pishirish',
        statusPercent: 50,
        timestamp: '2026-05-31 15:30',
        type: 'retail'
      }
    ];
  });

  // Save orders list
  useEffect(() => {
    localStorage.setItem('sherzodbek_orders', JSON.stringify(ordersList));
  }, [ordersList]);

  // Theme Sync
  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light-theme');
    } else {
      document.documentElement.classList.remove('light-theme');
    }
  }, [theme]);

  // Capture scroll position for smooth high-performance CSS Parallax Zoom
  useEffect(() => {
    const handleScroll = () => {
      document.documentElement.style.setProperty('--scroll-y', window.scrollY.toString());
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Calculator States
  const [activeTab, setActiveTab] = useState<'retail' | 'wholesale'>('retail');
  const [selectedProduct, setSelectedProduct] = useState<'prannik' | 'sweet'>('prannik');
  const [weight, setWeight] = useState<number>(activeTab === 'retail' ? 3 : 50);
  const [packaging, setPackaging] = useState<'standard' | 'gift' | 'eco'>('standard');
  
  // Checkout States
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [orderSuccess, setOrderSuccess] = useState<Order | null>(null);
  const [isSending, setIsSending] = useState(false);

  // Tracker States
  const [trackingIdInput, setTrackingIdInput] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(ordersList[0] || null);
  const [trackingError, setTrackingError] = useState(false);

  // Callback States
  const [callbackName, setCallbackName] = useState('');
  const [callbackPhone, setCallbackPhone] = useState('');
  const [callbackSuccess, setCallbackSuccess] = useState(false);

  // Modals
  const [selectedDetailProduct, setSelectedDetailProduct] = useState<'prannik' | 'sweet' | null>(null);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  // Telegram Config (Stored locally for owner testing!)
  const [telegramToken, setTelegramToken] = useState(() => localStorage.getItem('tg_bot_token') || '');
  const [telegramChatId, setTelegramChatId] = useState(() => localStorage.getItem('tg_chat_id') || '');
  const [demoTelegramAlert, setDemoTelegramAlert] = useState<any | null>(null);

  // Sync Telegram config to localStorage
  const saveTelegramConfig = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('tg_bot_token', telegramToken);
    localStorage.setItem('tg_chat_id', telegramChatId);
    alert('Telegram bot sozlamalari muvaffaqiyatli saqlandi!');
    setShowAdminPanel(false);
  };

  // Adjust default weight on tab change
  const handleTabChange = (tab: 'retail' | 'wholesale') => {
    setActiveTab(tab);
    setWeight(tab === 'retail' ? 3 : 50);
  };

  // CONSTANTS & PRICES
  const PRANNIK_BASE_PRICE = 35000; // UZS per kg
  const SWEET_BASE_PRICE = 40000; // UZS per kg

  const getPricingInfo = () => {
    const basePrice = selectedProduct === 'prannik' ? PRANNIK_BASE_PRICE : SWEET_BASE_PRICE;
    let unitPrice = basePrice;
    let discountPercent = 0;

    // Wholesale discounts (HBS Scale Optimization)
    if (activeTab === 'wholesale') {
      if (weight >= 200) {
        discountPercent = 15;
      } else if (weight >= 100) {
        discountPercent = 10;
      } else if (weight >= 50) {
        discountPercent = 5;
      }
      unitPrice = basePrice * (1 - discountPercent / 100);
    }

    // Packaging cost
    let packagingCostPerKg = 0;
    let packagingFlatCost = 0;
    let packagingName = 'Oddiy quti';
    
    if (packaging === 'gift') {
      packagingFlatCost = 15000; // Sovg'abop yog'och quti flat cost
      packagingName = 'Sovg\'abop yog\'och quti';
    } else if (packaging === 'eco') {
      packagingCostPerKg = 2000; // Eko paket per kg
      packagingName = 'Eko-paket';
    }

    const subtotal = unitPrice * weight;
    const packagingTotal = (packagingCostPerKg * weight) + packagingFlatCost;
    const deliveryCost = activeTab === 'wholesale' ? 0 : (weight >= 5 ? 0 : 15000); // wholesale delivery is free, retail free for >=5kg
    const total = subtotal + packagingTotal + deliveryCost;

    // Production time calculation
    let days = 1;
    if (weight > 200) days = 4;
    else if (weight > 100) days = 3;
    else if (weight > 20) days = 2;

    return {
      unitPrice,
      discountPercent,
      subtotal,
      packagingTotal,
      packagingName,
      deliveryCost,
      total,
      days
    };
  };

  const pricing = getPricingInfo();

  // Telegram Send helper
  const sendTelegramNotification = async (message: string) => {
    if (!telegramToken || !telegramChatId) {
      // Demo Mock Alert if bot is not configured
      setDemoTelegramAlert(message);
      return false;
    }
    
    try {
      const url = `https://api.telegram.org/bot${telegramToken}/sendMessage`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text: message,
          parse_mode: 'HTML'
        })
      });
      return response.ok;
    } catch (err) {
      console.error('Telegram notification error:', err);
      return false;
    }
  };

  // Submit Order Logic
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !clientPhone || !clientAddress) {
      alert('Iltimos, barcha maydonlarni to\'ldiring!');
      return;
    }

    setIsSending(true);
    const newOrderId = `SH-${Math.floor(1000 + Math.random() * 9000)}`;
    const productTitle = selectedProduct === 'prannik' ? 'Sherzodbek Asal Prannigi' : 'Sherzodbek Shokoladli Shirinligi';
    
    const newOrder: Order = {
      id: newOrderId,
      clientName,
      clientPhone,
      clientAddress,
      productType: selectedProduct,
      productName: productTitle,
      weight,
      packaging,
      packagingName: pricing.packagingName,
      totalPrice: pricing.total,
      status: 'qabul_qilindi',
      statusPercent: 15,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      type: activeTab
    };

    // Format professional Telegram alert message
    const emojiType = activeTab === 'wholesale' ? ' B2B DO\'KON' : ' CHAKANA MIJOZ';
    const tgMessage = `
<b> Yangi Buyurtma Olingan! (${newOrderId})</b>
--------------------------------------------
<b>Xaridor turi:</b> ${emojiType}
<b>Mijoz:</b> ${clientName}
<b>Telefon:</b> ${clientPhone}
<b>Manzil:</b> ${clientAddress}

<b>Mahsulot:</b> ${productTitle}
<b>Hajmi:</b> ${weight} kg
<b>Qadoqlash:</b> ${pricing.packagingName}
<b>Yetkazib berish muddati:</b> ${pricing.days} kun ichida
<b>Umumiy summa:</b> ${pricing.total.toLocaleString()} UZS

<i>Veb-sayt orqali avtomatlashtirilgan tizim.</i>
    `;

    await sendTelegramNotification(tgMessage);

    // Save to list
    const updatedList = [newOrder, ...ordersList];
    setOrdersList(updatedList);
    setOrderSuccess(newOrder);
    setTrackedOrder(newOrder); // Auto set for tracking
    
    // Clear Form
    setClientName('');
    setClientPhone('');
    setClientAddress('');
    setIsSending(false);
  };

  // Submit Callback
  const handleCallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!callbackName || !callbackPhone) {
      alert('Iltimos, ismingiz va telefoningizni kiriting!');
      return;
    }

    setIsSending(true);
    const tgMessage = `
<b> Qayta Qo'ng'iroq So'rovi!</b>
--------------------------------------------
<b>Ismi:</b> ${callbackName}
<b>Telefon:</b> ${callbackPhone}
<b>Lokatsiya:</b> Asaka dehqon bozori mijozlari
    `;

    await sendTelegramNotification(tgMessage);
    setCallbackSuccess(true);
    setCallbackName('');
    setCallbackPhone('');
    setIsSending(false);

    setTimeout(() => {
      setCallbackSuccess(false);
    }, 5000);
  };

  // Track Order By ID
  const handleTrackOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingIdInput) return;

    const trimmedInput = trackingIdInput.trim().toUpperCase();
    const found = ordersList.find(o => o.id === trimmedInput);

    if (found) {
      setTrackedOrder(found);
      setTrackingError(false);
    } else {
      setTrackingError(true);
      setTrackedOrder(null);
    }
  };

  const getStatusDetails = (status: Order['status']) => {
    switch (status) {
      case 'qabul_qilindi':
        return { label: 'Qabul qilindi', desc: 'Buyurtmangiz tizimda muvaffaqiyatli ro\'yxatga olindi.', percent: 15 };
      case 'xamir_qorish':
        return { label: 'Xamir qorish', desc: 'Maxsus shifobaxsh asal va bug\'doydan tayyorlangan xamir qorilmoqda.', percent: 35 };
      case 'pishirish':
        return { label: 'Pishirish', desc: 'Qizigan pechlarda maxsus haroratda shirinliklaringiz pishirilmoqda.', percent: 55 };
      case 'qadoqlash':
        return { label: 'Qadoqlash', desc: 'Mahsulotlar sanitariya qoidalariga rioya qilingan holda go\'zal qadoqlanmoqda.', percent: 75 };
      case 'kuryerda':
        return { label: 'Kuryerga berildi', desc: 'Kuryerimiz buyurtmangizni manzilingiz tomon olib ketmoqda.', percent: 90 };
      case 'yetkazildi':
        return { label: 'Yetkazildi', desc: 'Buyurtma muvaffaqiyatli topshirildi. Yoqimli ishtaha!', percent: 100 };
    }
  };

  return (
    <>
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="container nav-container">
          <a href="#" className="logo">
            <ShoppingBag size={24} className="text-gold" />
            Sherzodbek <span>Shirinliklari</span>
          </a>
          <div className="nav-links">
            <a href="#products" className="nav-link">Mahsulotlar</a>
            <a href="#calculator" className="nav-link">Kalkulyator</a>
            <a href="#tracker" className="nav-link">Buyurtmani Kuzatish</a>
            <a href="#about" className="nav-link">Biz haqimizda</a>
            <a href="#contacts" className="nav-link">Aloqa</a>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button 
              className="theme-toggle" 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Theme toggle"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              className="theme-toggle mobile-menu-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Mobile Menu Toggle"
              style={{ border: 'none', background: 'none', cursor: 'pointer' }}
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <a href="#calculator" className="btn-primary" style={{ padding: '8px 20px', fontSize: '13px' }}>
              <Calculator size={16} /> Hisoblash
            </a>
          </div>
        </div>
      </nav>

      {/* MOBILE NAV OVERLAY */}
      <div className={`mobile-nav-overlay ${isMobileMenuOpen ? 'active' : ''}`}>
        <a href="#products" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Mahsulotlar</a>
        <a href="#calculator" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Kalkulyator</a>
        <a href="#tracker" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Buyurtmani Kuzatish</a>
        <a href="#about" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Biz haqimizda</a>
        <a href="#contacts" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Aloqa</a>
      </div>

      {/* HERO SECTION WITH ZOOM PARALLAX */}
      <header className="hero">
        <div 
          className="hero-parallax-bg" 
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=1200&q=80')` }}
        ></div>
        <div className="hero-overlay"></div>
        
        {/* Floating Rotating Sweet Decorations */}
        <div className="floating-decor decor-sweet-1">
          <img src="https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=120&q=80" alt="Cookie Decoration" style={{ width: '100%', height: '100%', borderRadius: '50%', border: '2px solid var(--caramel-gold)', objectFit: 'cover', animation: 'spin-slow 20s linear infinite' }} />
        </div>
        <div className="floating-decor decor-sweet-2">
          <img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=120&q=80" alt="Chocolate Sweet Decoration" style={{ width: '100%', height: '100%', borderRadius: '50%', border: '2px solid var(--caramel-gold)', objectFit: 'cover', animation: 'spin-reverse 25s linear infinite' }} />
        </div>
        <div className="floating-decor decor-sweet-3">
          <Sparkles size={40} className="text-gold" style={{ animation: 'float-gentle 5s ease-in-out infinite' }} />
        </div>

        <div className="container hero-content">
          <div className="hero-badge">
            <Sparkles size={16} /> Maxsus Retsept Asosida Mehr Bilan
          </div>
          <h1 className="hero-title">Oilangiz Uchun Shirinliklar</h1>
          <p className="hero-desc">
            Sifatli ingredientlar, shifobaxsh asal va yillar davomida sayqallangan maxsus retseptlar. Kundalik shirin choyxo'rlik va bayramlaringiz uchun to'g'ri tanlov!
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="#calculator" className="btn-primary">
              <Calculator size={20} /> Buyurtma Hisoblash
            </a>
            <a href="https://t.me/sherzodbek_shirinliklari" target="_blank" rel="noreferrer" className="btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', borderColor: '#0088cc', color: '#0088cc' }}>
              <Send size={18} style={{ transform: 'rotate(-30deg)' }} /> Telegram orqali aloqa
            </a>
          </div>
        </div>
      </header>

      {/* PRODUCTS SECTION (2 HIGHLIGHT PRODUCTS) */}
      <section id="products" className="products-section">
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Bizning Masterpislari</span>
            <h2 className="section-title">Sherzodbek Premium Shodliklari</h2>
            <p className="section-desc">
              Har kuni 100% yangi va tabiiy masalliqlardan, Asaka shahridagi fabrikamizda pishiriladigan shohona shirinliklarimiz bilan tanishing.
            </p>
          </div>

          <div className="products-grid">
            {/* Product 1: Honey Gingerbread */}
            <div className="product-card glass-panel">
              <span className="product-tag">Eng Xaridorgir</span>
              <div className="product-img-wrapper">
                <img 
                  src="https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80" 
                  alt="Sherzodbek Asal Prannigi" 
                  className="product-img"
                />
              </div>
              <div className="product-info">
                <h3 className="product-title">Sherzodbek Asal Prannigi</h3>
                <p className="product-desc">
                  Maxsus shifobaxsh Andijon tog' asali va bug'doy unidan pishirilgan, sirti yaltiroq oltin sir bilan qoplangan an'anaviy yumshoq pranniklar. Ichida mayin shakar va dolchin isi anqiydi.
                </p>
                <div className="nutrition-badges">
                  <div className="nutrition-badge">
                    <span>Kaloriya</span>
                    <span>340 kkal</span>
                  </div>
                  <div className="nutrition-badge">
                    <span>Uglevod</span>
                    <span>68 g</span>
                  </div>
                  <div className="nutrition-badge">
                    <span>Yaroqlilik</span>
                    <span>30 kun</span>
                  </div>
                </div>
              </div>
              <div className="product-footer">
                <div>
                  <span className="product-price-label">Narxi (1 kg)</span>
                  <div className="product-price">{PRANNIK_BASE_PRICE.toLocaleString()} UZS</div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }} onClick={() => setSelectedDetailProduct('prannik')}>
                    <Info size={16} /> Ingredientlar
                  </button>
                  <button className="btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }} onClick={() => {
                    setSelectedProduct('prannik');
                    const element = document.getElementById('calculator');
                    element?.scrollIntoView({ behavior: 'smooth' });
                  }}>
                    Sotib Olish
                  </button>
                </div>
              </div>
            </div>

            {/* Product 2: Chocolate Sweet */}
            <div className="product-card glass-panel">
              <span className="product-tag">Shokoladli Jodu</span>
              <div className="product-img-wrapper">
                <img 
                  src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80" 
                  alt="Sherzodbek Shokoladli Shirinligi" 
                  className="product-img"
                />
              </div>
              <div className="product-info">
                <h3 className="product-title">Sherzodbek Shokoladli Shirinligi</h3>
                <p className="product-desc">
                  To'q shokoladli yumshoq xamirdan tayyorlangan, shokoladli kukun va krisplar bilan bezatilgan, og'izda eriydigan premium desert. Har qanday choyxo'rlikning haqiqiy ziynati.
                </p>
                <div className="nutrition-badges">
                  <div className="nutrition-badge">
                    <span>Kaloriya</span>
                    <span>395 kkal</span>
                  </div>
                  <div className="nutrition-badge">
                    <span>Uglevod</span>
                    <span>54 g</span>
                  </div>
                  <div className="nutrition-badge">
                    <span>Yaroqlilik</span>
                    <span>15 kun</span>
                  </div>
                </div>
              </div>
              <div className="product-footer">
                <div>
                  <span className="product-price-label">Narxi (1 kg)</span>
                  <div className="product-price">{SWEET_BASE_PRICE.toLocaleString()} UZS</div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }} onClick={() => setSelectedDetailProduct('sweet')}>
                    <Info size={16} /> Ingredientlar
                  </button>
                  <button className="btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }} onClick={() => {
                    setSelectedProduct('sweet');
                    const element = document.getElementById('calculator');
                    element?.scrollIntoView({ behavior: 'smooth' });
                  }}>
                    Sotib Olish
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SMART CALCULATOR SECTION */}
      <section id="calculator" className="calc-section">
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Xarid Boshqaruvi</span>
            <h2 className="section-title">Aqlli Buyurtma Kalkulyatori</h2>
            <p className="section-desc">
              Mahsulot miqdori va qadoqlash turini belgilang. Tizim siz uchun narxlar va yetkazib berish muddatlarini real vaqtda avtomatlashtirilgan tarzda hisoblab beradi.
            </p>
          </div>

          <div className="calc-grid">
            {/* Left Box: Form selectors */}
            <div className="calc-form-wrapper glass-panel">
              {/* Tabs B2C vs B2B */}
              <div className="calc-tabs">
                <button 
                  className={`calc-tab ${activeTab === 'retail' ? 'active' : ''}`}
                  onClick={() => handleTabChange('retail')}
                >
                  <Users size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                  Oddiy Xaridor (Chakana)
                </button>
                <button 
                  className={`calc-tab ${activeTab === 'wholesale' ? 'active' : ''}`}
                  onClick={() => handleTabChange('wholesale')}
                >
                  <Package size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                  Do'kon Egasi (Ulgurji)
                </button>
              </div>

              <form onSubmit={handlePlaceOrder}>
                {/* 1. Select Product */}
                <div className="form-group">
                  <span className="form-label">1. Shirinlik Turini Tanlang</span>
                  <div className="card-selectors">
                    <div 
                      className={`card-selector ${selectedProduct === 'prannik' ? 'active' : ''}`}
                      onClick={() => setSelectedProduct('prannik')}
                    >
                      <div className="card-selector-title">Sherzodbek Asal Prannigi</div>
                      <div className="card-selector-subtitle">{PRANNIK_BASE_PRICE.toLocaleString()} UZS / kg</div>
                    </div>
                    <div 
                      className={`card-selector ${selectedProduct === 'sweet' ? 'active' : ''}`}
                      onClick={() => setSelectedProduct('sweet')}
                    >
                      <div className="card-selector-title">Sherzodbek Shokoladli</div>
                      <div className="card-selector-subtitle">{SWEET_BASE_PRICE.toLocaleString()} UZS / kg</div>
                    </div>
                  </div>
                </div>

                {/* 2. Select Weight / Volume */}
                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', marginBottom: '8px' }}>
                    <span className="form-label" style={{ margin: 0 }}>2. Kerakli Miqdorni Tanlang (KG)</span>
                  </div>
                  <div className="range-slider-wrapper">
                    <input 
                      type="range" 
                      min={activeTab === 'retail' ? 1 : 20} 
                      max={activeTab === 'retail' ? 30 : 500} 
                      value={weight}
                      onChange={(e) => setWeight(parseInt(e.target.value))}
                      className="range-slider"
                    />
                    <div className="range-val">{weight} kg</div>
                  </div>
                  {activeTab === 'wholesale' && (
                    <p style={{ fontSize: '13px', color: 'var(--caramel-gold)', marginTop: '8px', fontWeight: 600 }}>
                      * Ulgurji xaridorlarga: 50kg dan 5%, 100kg dan 10%, 200kg dan 15% chegirma bor!
                    </p>
                  )}
                </div>

                {/* 3. Select Packaging */}
                <div className="form-group">
                  <span className="form-label">3. Qadoqlash Turi</span>
                  <div className="card-selectors" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                    <div 
                      className={`card-selector ${packaging === 'standard' ? 'active' : ''}`}
                      onClick={() => setPackaging('standard')}
                      style={{ padding: '12px', textAlign: 'center' }}
                    >
                      <div className="card-selector-title" style={{ fontSize: '14px' }}>Oddiy quti</div>
                      <div className="card-selector-subtitle">Tekin</div>
                    </div>
                    <div 
                      className={`card-selector ${packaging === 'gift' ? 'active' : ''}`}
                      onClick={() => setPackaging('gift')}
                      style={{ padding: '12px', textAlign: 'center' }}
                    >
                      <div className="card-selector-title" style={{ fontSize: '14px' }}>Sovg'abop</div>
                      <div className="card-selector-subtitle">+15 000 UZS</div>
                    </div>
                    <div 
                      className={`card-selector ${packaging === 'eco' ? 'active' : ''}`}
                      onClick={() => setPackaging('eco')}
                      style={{ padding: '12px', textAlign: 'center' }}
                    >
                      <div className="card-selector-title" style={{ fontSize: '14px' }}>Eko-paket</div>
                      <div className="card-selector-subtitle">+2 000 UZS/kg</div>
                    </div>
                  </div>
                </div>

                <div className="receipt-divider" style={{ margin: '30px 0 20px' }}></div>

                {/* 4. Customer Details Form */}
                <span className="form-label" style={{ marginBottom: '16px' }}>4. Aloqa va Yetkazish Ma'lumotlari</span>
                <div className="form-group">
                  <input 
                    type="text" 
                    placeholder="Ismingiz (masalan: Sherzod)" 
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="input-control"
                    required
                  />
                </div>
                <div className="form-group">
                  <input 
                    type="tel" 
                    placeholder="Telefon raqamingiz (+998 ...)" 
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="input-control"
                    required
                  />
                </div>
                <div className="form-group">
                  <textarea 
                    placeholder="Yetkazish manzili (Masalan: Asaka dehqon bozori, 5-do'kon)" 
                    value={clientAddress}
                    onChange={(e) => setClientAddress(e.target.value)}
                    className="input-control"
                    style={{ minHeight: '80px', resize: 'vertical' }}
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn-primary" 
                  style={{ width: '100%', padding: '16px', borderRadius: '14px', justifyContent: 'center', marginTop: '10px' }}
                  disabled={isSending}
                >
                  {isSending ? 'Buyurtma yuborilmoqda...' : 'Tezkor Buyurtma Berish'} 
                  {!isSending && <Send size={18} />}
                </button>
              </form>
            </div>

            {/* Right Box: Dynamic Receipt Info */}
            <div className="calc-receipt glass-panel">
              <div>
                <div className="receipt-header">
                  <h3 className="receipt-title">Buyurtma Tafsilotlari</h3>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                    Faqat sifatli va tabiiy mahsulotlar
                  </p>
                </div>
                
                <div className="receipt-row">
                  <span>Mahsulot:</span>
                  <span>{selectedProduct === 'prannik' ? 'Sherzodbek Asal Prannigi' : 'Sherzodbek Shokoladli'}</span>
                </div>
                <div className="receipt-row">
                  <span>Kerakli hajm:</span>
                  <span>{weight} kg</span>
                </div>
                <div className="receipt-row">
                  <span>Baza narxi:</span>
                  <span>{(selectedProduct === 'prannik' ? PRANNIK_BASE_PRICE : SWEET_BASE_PRICE).toLocaleString()} UZS / kg</span>
                </div>

                {pricing.discountPercent > 0 && (
                  <div className="receipt-row" style={{ color: '#22c55e' }}>
                    <span>Chegirma ({pricing.discountPercent}%):</span>
                    <span>- {((selectedProduct === 'prannik' ? PRANNIK_BASE_PRICE : SWEET_BASE_PRICE) * weight * pricing.discountPercent / 100).toLocaleString()} UZS</span>
                  </div>
                )}

                <div className="receipt-row">
                  <span>Qadoqlash ({pricing.packagingName}):</span>
                  <span>{pricing.packagingTotal === 0 ? 'Bepul' : `${pricing.packagingTotal.toLocaleString()} UZS`}</span>
                </div>

                <div className="receipt-row">
                  <span>Yetkazib berish (Asakada):</span>
                  <span>{pricing.deliveryCost === 0 ? 'Bepul' : `${pricing.deliveryCost.toLocaleString()} UZS`}</span>
                </div>

                <div className="receipt-row" style={{ marginTop: '12px' }}>
                  <span><Clock size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Tayyorlanish muddati:</span>
                  <span style={{ color: 'var(--caramel-gold)' }}>{pricing.days} kun ichida</span>
                </div>
              </div>

              <div>
                <div className="receipt-divider"></div>
                <div className="receipt-total">
                  <span>Umumiy Summa:</span>
                  <span>{pricing.total.toLocaleString()} UZS</span>
                </div>
                
                <div style={{ background: 'rgba(212, 163, 115, 0.05)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)', fontSize: '13px' }}>
                  <p style={{ display: 'flex', gap: '8px', color: 'var(--text-muted)' }}>
                    <Info size={22} className="text-gold" style={{ flexShrink: 0 }} />
                    Mijozlar buyurtmani tasdiqlashi bilanoq barcha ma'lumotlar avtomatlashtirilgan tizim orqali fabrikamiz rahbarining Telegram botiga tezkor xabar bo'lib tushadi.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ORDER SUCCESS MODAL */}
      {orderSuccess && (
        <div className="admin-panel-overlay active" onClick={() => setOrderSuccess(null)}>
          <div className="admin-panel active glass-panel" onClick={(e) => e.stopPropagation()} style={{ border: '2px solid #22c55e', textAlign: 'center' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(34, 197, 94, 0.15)', border: '2px solid #22c55e', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <Check size={32} style={{ color: '#22c55e' }} />
            </div>
            <h3 className="receipt-title" style={{ color: 'var(--text-heading)', marginBottom: '8px' }}>Yuborildi!</h3>
            <p style={{ fontSize: '15px', color: 'var(--text)', marginBottom: '20px' }}>
              Hurmatli xaridor, buyurtmangiz muvaffaqiyatli qabul qilindi. Tafsilotlar avtomatlashtirilgan botimiz orqali fabrika egasiga yuborildi.
            </p>
            <div style={{ background: 'rgba(212, 163, 115, 0.05)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)', marginBottom: '24px', textAlign: 'left' }}>
              <div className="receipt-row">
                <span>Kuzatuv Kodi (ID):</span>
                <span style={{ color: 'var(--caramel-gold)', fontWeight: 800 }}>{orderSuccess.id}</span>
              </div>
              <div className="receipt-row">
                <span>Mijoz:</span>
                <span>{orderSuccess.clientName}</span>
              </div>
              <div className="receipt-row">
                <span>Telefon:</span>
                <span>{orderSuccess.clientPhone}</span>
              </div>
              <div className="receipt-row">
                <span>Jami Summa:</span>
                <span>{orderSuccess.totalPrice.toLocaleString()} UZS</span>
              </div>
            </div>
            
            <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => {
              setOrderSuccess(null);
              const element = document.getElementById('tracker');
              element?.scrollIntoView({ behavior: 'smooth' });
            }}>
              Jonli Kuzatishni Boshlash <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* TRACKER SECTION */}
      <section id="tracker" className="tracker-section">
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Real-Vaqt Tizimi</span>
            <h2 className="section-title">Buyurtmalarni Jonli Kuzatish</h2>
            <p className="section-desc">
              Sizga berilgan 6 xonali buyurtma kodini kiritib (masalan: <b>SH-7894</b>), buyurtmangiz tayyorlanish jarayonining barcha bosqichlarini real vaqtda kuzatib boring.
            </p>
          </div>

          <div className="tracker-wrapper glass-panel">
            <form onSubmit={handleTrackOrder} className="tracker-input-row">
              <input 
                type="text" 
                placeholder="Buyurtma ID sini kiriting (masalan: SH-7894)"
                value={trackingIdInput}
                onChange={(e) => setTrackingIdInput(e.target.value)}
                className="input-control"
                style={{ flexGrow: 1 }}
                required
              />
              <button type="submit" className="btn-primary" style={{ padding: '14px 28px', borderRadius: '12px' }}>
                Kuzatish
              </button>
            </form>

            {trackingError && (
              <p style={{ color: '#ef4444', textAlign: 'center', marginBottom: '20px', fontWeight: 500 }}>
                * Bunday buyurtma ID topilmadi! Iltimos, kodni tekshirib qayta kiriting.
              </p>
            )}

            {trackedOrder && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '30px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h4 style={{ fontSize: '18px', color: 'var(--text-heading)' }}>Buyurtma #{trackedOrder.id}</h4>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      {trackedOrder.productName} ({trackedOrder.weight} kg)
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Mijoz:</span>
                    <p style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{trackedOrder.clientName}</p>
                  </div>
                </div>

                {/* Animated Stepper */}
                <div className="stepper">
                  {/* Stepper Progress bar */}
                  <div 
                    className="stepper-progress"
                    style={{ 
                      width: window.innerWidth <= 580 ? '4px' : `${getStatusDetails(trackedOrder.status)?.percent}%`,
                      height: window.innerWidth <= 580 ? `${getStatusDetails(trackedOrder.status)?.percent}%` : '4px'
                    }}
                  ></div>

                  {/* Step 1: Received */}
                  <div className={`step ${trackedOrder.statusPercent >= 15 ? 'completed' : ''} ${trackedOrder.status === 'qabul_qilindi' ? 'active' : ''}`}>
                    <div className="step-icon">
                      {trackedOrder.statusPercent > 15 ? <Check size={16} /> : '1'}
                    </div>
                    <span className="step-label">Qabul qilindi</span>
                  </div>

                  {/* Step 2: Kneading */}
                  <div className={`step ${trackedOrder.statusPercent >= 35 ? 'completed' : ''} ${trackedOrder.status === 'xamir_qorish' ? 'active' : ''}`}>
                    <div className="step-icon">
                      {trackedOrder.statusPercent > 35 ? <Check size={16} /> : '2'}
                    </div>
                    <span className="step-label">Xamir qorish</span>
                  </div>

                  {/* Step 3: Baking */}
                  <div className={`step ${trackedOrder.statusPercent >= 55 ? 'completed' : ''} ${trackedOrder.status === 'pishirish' ? 'active' : ''}`}>
                    <div className="step-icon">
                      {trackedOrder.statusPercent > 55 ? <Check size={16} /> : '3'}
                    </div>
                    <span className="step-label">Pishirish</span>
                  </div>

                  {/* Step 4: Packaging */}
                  <div className={`step ${trackedOrder.statusPercent >= 75 ? 'completed' : ''} ${trackedOrder.status === 'qadoqlash' ? 'active' : ''}`}>
                    <div className="step-icon">
                      {trackedOrder.statusPercent > 75 ? <Check size={16} /> : '4'}
                    </div>
                    <span className="step-label">Qadoqlash</span>
                  </div>

                  {/* Step 5: Courier */}
                  <div className={`step ${trackedOrder.statusPercent >= 90 ? 'completed' : ''} ${trackedOrder.status === 'kuryerda' ? 'active' : ''}`}>
                    <div className="step-icon">
                      {trackedOrder.statusPercent > 90 ? <Check size={16} /> : '5'}
                    </div>
                    <span className="step-label">Kuryerda</span>
                  </div>

                  {/* Step 6: Delivered */}
                  <div className={`step ${trackedOrder.statusPercent >= 100 ? 'completed' : ''} ${trackedOrder.status === 'yetkazildi' ? 'active' : ''}`}>
                    <div className="step-icon">
                      {trackedOrder.statusPercent >= 100 ? <Check size={16} /> : '6'}
                    </div>
                    <span className="step-label">Yetkazildi</span>
                  </div>
                </div>

                <div style={{ background: 'rgba(212, 163, 115, 0.04)', border: '1px solid var(--border)', padding: '20px', borderRadius: '16px', marginTop: '30px', display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <Truck size={32} className="text-gold" style={{ flexShrink: 0 }} />
                  <div>
                    <h5 style={{ fontSize: '15px', color: 'var(--text-heading)', fontWeight: 700 }}>
                      Bosqich holati: {getStatusDetails(trackedOrder.status)?.label}
                    </h5>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      {getStatusDetails(trackedOrder.status)?.desc}
                    </p>
                  </div>
                </div>

                {/* Simulated Order Stage Advancer (For demonstration!) */}
                <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
                  <button 
                    className="btn-secondary" 
                    style={{ padding: '8px 16px', fontSize: '12px', opacity: 0.6 }}
                    onClick={() => {
                      const stages: Order['status'][] = ['qabul_qilindi', 'xamir_qorish', 'pishirish', 'qadoqlash', 'kuryerda', 'yetkazildi'];
                      const percents = [15, 35, 55, 75, 90, 100];
                      const currentIdx = stages.indexOf(trackedOrder.status);
                      const nextIdx = (currentIdx + 1) % stages.length;
                      
                      const updatedOrder = {
                        ...trackedOrder,
                        status: stages[nextIdx],
                        statusPercent: percents[nextIdx]
                      };
                      
                      // Update lists
                      setTrackedOrder(updatedOrder);
                      setOrdersList(ordersList.map(o => o.id === trackedOrder.id ? updatedOrder : o));
                    }}
                  >
                    <RotateCcw size={14} /> Namoyish: Holatni o'zgartirish
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ABOUT US & BENEFITS SECTION */}
      <section id="about" className="calc-section" style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: 'rgba(212, 163, 115, 0.02)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Sifat va Mehr</span>
            <h2 className="section-title">Sherzodbek Shirinliklari Farqi</h2>
            <p className="section-desc">
              Har bir prannik ortida oilaviy qadriyatlar, Andijon asali va yuzlab tajribali pishiriq ustalarimizning halol mehnati yotadi.
            </p>
          </div>

          <div className="products-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
            <div className="product-card glass-panel" style={{ padding: '30px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(212, 163, 115, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <Heart size={24} className="text-gold" />
              </div>
              <h3 style={{ fontSize: '18px', fontFamily: 'var(--font-sans)', fontWeight: 700, marginBottom: '10px' }}>Maxsus Tabiiy Retsept</h3>
              <p style={{ fontSize: '14px' }}>
                Hech qanday sun'iy konservantlar yoki zararli kimyoviy bo'yoqlardan foydalanilmaydi. Faqat tog' asali va toza un.
              </p>
            </div>

            <div className="product-card glass-panel" style={{ padding: '30px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(212, 163, 115, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <TrendingUp size={24} className="text-gold" />
              </div>
              <h3 style={{ fontSize: '18px', fontFamily: 'var(--font-sans)', fontWeight: 700, marginBottom: '10px' }}>Asakada yetakchi</h3>
              <p style={{ fontSize: '14px' }}>
                Uzoq yillik savdo tajribasi, doimiy sifat nazorati va do'konlarga o'z vaqtida professional yetkazib berish xizmati.
              </p>
            </div>

            <div className="product-card glass-panel" style={{ padding: '30px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(212, 163, 115, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <Clock size={24} className="text-gold" />
              </div>
              <h3 style={{ fontSize: '18px', fontFamily: 'var(--font-sans)', fontWeight: 700, marginBottom: '10px' }}>Doimiy Yangi (Svejiy)</h3>
              <p style={{ fontSize: '14px' }}>
                Fabrikamizda har kuni erta tongdan pishirish boshlanadi va kunning yarmiga qadar tayyor mahsulotlar peshtaxtalarga chiqadi.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACTS & MAP SECTION */}
      <section id="contacts" className="calc-section">
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Biz bilan Aloqa</span>
            <h2 className="section-title">Asaka Shahar Dehqon Bozori</h2>
            <p className="section-desc">
              Mahsulotlarimizni raster do'kondan sotib oling yoki yetkazib berish bo'yicha bog'laning. Veb-sayt orqali to'g'ridan-to'g'ri aloqa tizimi.
            </p>
          </div>

          <div className="calc-grid">
            {/* Left box: Map mock & contact details */}
            <div className="calc-receipt glass-panel" style={{ padding: '40px', justifyContent: 'flex-start' }}>
              <h3 className="receipt-title" style={{ marginBottom: '16px' }}>Bizning Manzil va Kontaktlar</h3>
              
              <div style={{ display: 'flex', gap: '14px', marginBottom: '20px' }}>
                <MapPin size={22} className="text-gold" style={{ flexShrink: 0 }} />
                <div>
                  <h5 style={{ fontSize: '15px', color: 'var(--text-heading)', fontWeight: 600 }}>Savdo nuqtamiz:</h5>
                  <p style={{ fontSize: '14px' }}>Asaka shahar, Dehqon Bozori, Shirinliklar qatori</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px', marginBottom: '20px' }}>
                <Phone size={22} className="text-gold" style={{ flexShrink: 0 }} />
                <div>
                  <h5 style={{ fontSize: '15px', color: 'var(--text-heading)', fontWeight: 600 }}>Telefon raqamimiz:</h5>
                  <p style={{ fontSize: '16px', fontWeight: 700, color: 'var(--caramel-gold)' }}>+998 95 264 56 64</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px', marginBottom: '20px' }}>
                <Clock size={22} className="text-gold" style={{ flexShrink: 0 }} />
                <div>
                  <h5 style={{ fontSize: '15px', color: 'var(--text-heading)', fontWeight: 600 }}>Ish vaqtimiz:</h5>
                  <p style={{ fontSize: '14px' }}>Har kuni 08:00 dan 18:00 gacha</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px', marginBottom: '30px' }}>
                <Send size={22} className="text-gold" style={{ flexShrink: 0, transform: 'rotate(-30deg)' }} />
                <div>
                  <h5 style={{ fontSize: '15px', color: 'var(--text-heading)', fontWeight: 600 }}>Telegram orqali bog'lanish:</h5>
                  <a 
                    href="https://t.me/sherzodbek_shirinliklari" 
                    target="_blank" 
                    rel="noreferrer" 
                    style={{ fontSize: '16px', fontWeight: 700, color: '#0088cc', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    @sherzodbek_shirinliklari
                  </a>
                </div>
              </div>

              {/* Styled Mock Map with exact localization */}
              <div style={{ width: '100%', height: '200px', borderRadius: '16px', overflow: 'hidden', border: '2px solid var(--border)', position: 'relative' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: '#251b14', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '20px' }}>
                  <MapPin size={36} className="text-gold" style={{ animation: 'float-gentle 3s infinite' }} />
                  <p style={{ fontWeight: 700, color: '#ffffff', marginTop: '8px', fontSize: '14px' }}>ASAKA SHAHAR DEHQON BOZORI</p>
                  <p style={{ fontSize: '11px', color: 'var(--caramel-gold)', marginTop: '4px' }}>
                    Sherzodbek Shirinliklari Savdo Nuqtasi
                  </p>
                  <a 
                    href="https://maps.google.com/?q=Asaka+Dehqon+Bozori" 
                    target="_blank" 
                    rel="noreferrer"
                    className="btn-primary" 
                    style={{ padding: '6px 14px', fontSize: '11px', marginTop: '12px', boxShadow: 'none' }}
                  >
                    Google Xaritada Ko'rish
                  </a>
                </div>
              </div>
            </div>

            {/* Right box: Call request form */}
            <div className="calc-form-wrapper glass-panel">
              <h3 className="receipt-title" style={{ marginBottom: '8px', fontSize: '24px' }}>Qayta Qo'ng'iroq So'rovi</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '24px' }}>
                Agar savollaringiz yoki ulgurji hamkorlik bo'yicha takliflaringiz bo'lsa, raqamingizni qoldiring. Rahbarimiz siz bilan shaxsan bog'lanadi!
              </p>

              <form onSubmit={handleCallbackSubmit}>
                <div className="form-group">
                  <span className="form-label">Ismingiz</span>
                  <input 
                    type="text" 
                    placeholder="Ismingizni kiriting" 
                    value={callbackName}
                    onChange={(e) => setCallbackName(e.target.value)}
                    className="input-control"
                    required
                  />
                </div>
                <div className="form-group">
                  <span className="form-label">Telefon raqamingiz</span>
                  <input 
                    type="tel" 
                    placeholder="+998 (__) ___ __ __" 
                    value={callbackPhone}
                    onChange={(e) => setCallbackPhone(e.target.value)}
                    className="input-control"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn-primary" 
                  style={{ width: '100%', padding: '16px', borderRadius: '12px', justifyContent: 'center' }}
                  disabled={isSending}
                >
                  {isSending ? 'Yuborilmoqda...' : 'Aloqa So\'rovini Qoldirish'} <Send size={18} />
                </button>
              </form>

              {callbackSuccess && (
                <div style={{ marginTop: '20px', background: 'rgba(34, 197, 94, 0.12)', border: '1px solid #22c55e', color: '#22c55e', padding: '16px', borderRadius: '12px', fontSize: '14px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <Check size={18} />
                  Aloqa so'rovingiz qabul qilindi va Telegram orqali rahbarimizga tezkor yuborildi!
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-logo-desc">
              <a href="#" className="footer-logo">
                Sherzodbek <span>Shirinliklari</span>
              </a>
              <p style={{ fontSize: '14px' }}>
                Asaka shahridagi maxsus retsept va yuqori gigiyena standartlari asosida pishiriladigan milliy va zamonaviy shirinliklar fabrikasi. Har bir oila uchun shirin shodlik.
              </p>
            </div>
            <div>
              <h4 className="footer-title">Sayt Navigatsiyasi</h4>
              <ul className="footer-links">
                <li><a href="#products">Mahsulotlar</a></li>
                <li><a href="#calculator">Kalkulyator</a></li>
                <li><a href="#tracker">Buyurtmani Kuzatish</a></li>
                <li><a href="#about">Biz haqimizda</a></li>
              </ul>
            </div>
            <div>
              <h4 className="footer-title">Hamkorlik va Aloqa</h4>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                Ulgurji xaridorlar va distribyutorlar uchun doimiy hamkorlik eshiklari ochiq.
              </p>
              <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--caramel-gold)', marginBottom: '16px' }}>
                Tel: +998 95 264 56 64
              </p>
              <a 
                href="https://t.me/sherzodbek_shirinliklari" 
                target="_blank" 
                rel="noreferrer" 
                className="btn-primary" 
                style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '8px', 
                  padding: '10px 20px', 
                  fontSize: '13px', 
                  background: '#0088cc', 
                  borderColor: '#0088cc',
                  boxShadow: '0 4px 15px rgba(0, 136, 204, 0.3)',
                  width: 'auto'
                }}
              >
                <Send size={14} style={{ transform: 'rotate(-30deg)' }} /> Telegramda Yozish
              </a>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; 2026 "SHERZODBEK SHIRINLIKLARI" MChJ. Barcha huquqlar himoyalangan.</p>
            <div className="social-links">
              <a href="https://t.me/sherzodbek_shirinliklari" target="_blank" rel="noreferrer" className="social-link" title="Telegram">
                <Send size={16} />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* FLOATING TELEGRAM AUTOMATION COG (FOR DEMO/TESTING SETTINGS) */}
      <button 
        className="admin-settings-trigger" 
        onClick={() => setShowAdminPanel(true)}
        title="Telegram Bot Integratsiyasini Sozlash"
      >
        <Settings size={22} style={{ animation: 'spin-slow 10s linear infinite' }} />
        {/* Pulsing red dot if Telegram bot is not configured yet */}
        {(!telegramToken || !telegramChatId) && (
          <span style={{ position: 'absolute', top: '2px', right: '2px', width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444', border: '2px solid white', animation: 'pulse-glow 1.5s infinite' }}></span>
        )}
      </button>

      {/* ADMIN TELEGRAM CONFIG MODAL */}
      <div className={`admin-panel-overlay ${showAdminPanel ? 'active' : ''}`} onClick={() => setShowAdminPanel(false)}>
        <div className="admin-panel glass-panel ${showAdminPanel ? 'active' : ''}" onClick={(e) => e.stopPropagation()}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '20px', color: 'var(--text-heading)' }}>Telegram Integratsiyasini Sozlash</h3>
            <button className="theme-toggle" onClick={() => setShowAdminPanel(false)}>
              <X size={20} />
            </button>
          </div>
          
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Fabrikangizning shaxsiy Telegram botini bu yerga ulashingiz mumkin. Bot ulanganidan so'ng, saytdan berilgan barcha buyurtmalar *haqiqiy vaqt rejimida* sizning Telegram guruhingiz yoki botingizga tushadi!
          </p>

          <form onSubmit={saveTelegramConfig}>
            <div className="form-group">
              <span className="form-label">Telegram Bot Token</span>
              <input 
                type="text" 
                placeholder="Masalan: 123456789:ABCdefGhI..." 
                value={telegramToken}
                onChange={(e) => setTelegramToken(e.target.value)}
                className="input-control"
              />
            </div>
            <div className="form-group">
              <span className="form-label">Telegram Chat ID (yoki Guruh ID)</span>
              <input 
                type="text" 
                placeholder="Masalan: 987654321 yoki -10012345678" 
                value={telegramChatId}
                onChange={(e) => setTelegramChatId(e.target.value)}
                className="input-control"
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button type="button" className="btn-secondary" style={{ flexGrow: 1, justifyContent: 'center' }} onClick={() => setShowAdminPanel(false)}>
                Bekor Qilish
              </button>
              <button type="submit" className="btn-primary" style={{ flexGrow: 1, justifyContent: 'center' }}>
                Saqlash
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* DEMO TELEGRAM ALERT MESSAGE POPUP (Runs if no real Telegram bot is configured yet) */}
      {demoTelegramAlert && (
        <div className="admin-panel-overlay active" onClick={() => setDemoTelegramAlert(null)}>
          <div className="admin-panel active glass-panel" onClick={(e) => e.stopPropagation()} style={{ border: '2px solid #0088cc' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', color: '#0088cc', display: 'flex', gap: '8px', alignItems: 'center' }}>
                <Send size={18} /> Telegram Avtomatizatsiyasi (Demo)
              </h3>
              <button className="theme-toggle" onClick={() => setDemoTelegramAlert(null)}>
                <X size={20} />
              </button>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Sizda Telegram Bot sozlanmaganligi sababli, tizim avtomatlashtirilgan tarzda yuborgan <b>Haqiqiy Xabar ko'rinishi</b> quyidagicha bo'ldi:
            </p>
            <pre style={{ background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '10px', fontSize: '12px', overflowX: 'auto', textAlign: 'left', border: '1px solid var(--border)', fontFamily: 'monospace', color: 'var(--text)' }}>
              {demoTelegramAlert}
            </pre>
            <p style={{ fontSize: '11px', color: 'var(--caramel-gold)', marginTop: '16px', fontWeight: 600 }}>
              * Maslahat: Haqiqiy bot tokeningiz bo'lsa, pastdagi ko'k rangli Settings (sozlash) tugmasini bosib uni osongina ulab sinab ko'rishingiz mumkin!
            </p>
            <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '20px', background: '#0088cc' }} onClick={() => setDemoTelegramAlert(null)}>
              Tushunarli
            </button>
          </div>
        </div>
      )}

      {/* PRODUCT DETAILED INGREDIENTS MODAL */}
      {selectedDetailProduct && (
        <div className="admin-panel-overlay active" onClick={() => setSelectedDetailProduct(null)}>
          <div className="admin-panel active glass-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '22px', color: 'var(--text-heading)' }}>
                {selectedDetailProduct === 'prannik' ? 'Sherzodbek Asal Prannigi' : 'Sherzodbek Shokoladli Deserti'}
              </h3>
              <button className="theme-toggle" onClick={() => setSelectedDetailProduct(null)}>
                <X size={20} />
              </button>
            </div>

            <span className="form-label" style={{ marginBottom: '8px' }}>Ingredientlar Tarkibi</span>
            <p style={{ fontSize: '14px', marginBottom: '20px' }}>
              {selectedDetailProduct === 'prannik' 
                ? 'Tog\' shifobaxsh asali, yuqori sifatli bug\'doy uni, tuxum sarig\'i, shakar sirasi, dolchin, tabiiy sariyog\', baking soda, mehr va baraka.' 
                : 'Premium to\'q kakao kukuni, sutli shokolad droplari, sariyog\', bug\'doy uni, qaymoq sirasi, vanilin ekstrakti, shakar.'}
            </p>

            <span className="form-label" style={{ marginBottom: '12px' }}>To'yimlilik Ko'rsatkichlari (Har 100g da)</span>
            
            {/* CSS Simulated Bar chart for healthy carbs/fat/protein ratios */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                  <span>Uglevodlar (Carbs)</span>
                  <span style={{ fontWeight: 700 }}>{selectedDetailProduct === 'prannik' ? '68 g' : '54 g'}</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'var(--border)', borderRadius: '5px', overflow: 'hidden' }}>
                  <div style={{ width: selectedDetailProduct === 'prannik' ? '68%' : '54%', height: '100%', background: 'var(--caramel-gold)', borderRadius: '5px' }}></div>
                </div>
              </div>
              
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                  <span>Yog\'lar (Fats)</span>
                  <span style={{ fontWeight: 700 }}>{selectedDetailProduct === 'prannik' ? '5.4 g' : '18.2 g'}</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'var(--border)', borderRadius: '5px', overflow: 'hidden' }}>
                  <div style={{ width: selectedDetailProduct === 'prannik' ? '12%' : '38%', height: '100%', background: '#f59e0b', borderRadius: '5px' }}></div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                  <span>Oqsillar (Proteins)</span>
                  <span style={{ fontWeight: 700 }}>{selectedDetailProduct === 'prannik' ? '4.8 g' : '6.5 g'}</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'var(--border)', borderRadius: '5px', overflow: 'hidden' }}>
                  <div style={{ width: selectedDetailProduct === 'prannik' ? '10%' : '15%', height: '100%', background: '#3b82f6', borderRadius: '5px' }}></div>
                </div>
              </div>
            </div>

            <div style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '12px', borderRadius: '12px', fontSize: '12px', color: '#f87171' }}>
              <b>* Allergiya haqida ogohlantirish:</b> Mahsulot tarkibida glyuten (un) va asal bor. Asalga allergiyasi bor odamlarga tavsiya etilmaydi.
            </div>

            <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '24px' }} onClick={() => setSelectedDetailProduct(null)}>
              Yopish
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
