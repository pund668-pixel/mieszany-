import React, { useState, useEffect } from 'react';
import { 
  LanguageProvider, useLanguage 
} from './components/LanguageContext';
import { MenuList } from './components/MenuList';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ReservationSection } from './components/ReservationSection';
import { Chatbot } from './components/Chatbot';
import { LiveTracking } from './components/LiveTracking';
import { AdminPanel } from './components/AdminPanel';
import { MenuItem, CartItem, Order, Coupon } from './types';
import { 
  Flame, Phone, Clock, MapPin, Heart, Share2, Star, 
  ShoppingCart, Shield, LogIn, LogOut, User, Menu as MenuIcon, X, Send, Eye, Award
} from 'lucide-react';

function AppContent() {
  const { t, language, setLanguage } = useLanguage();

  // Navigation states
  const [activeTab, setActiveTab] = useState<'home' | 'menu' | 'reservation' | 'about' | 'contact' | 'admin'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Cart States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Checkout and Active Track States
  const [activeCheckout, setActiveCheckout] = useState(false);
  const [activeTrackedOrder, setActiveTrackedOrder] = useState<Order | null>(null);

  // User Auth & Profiles States
  const [user, setUser] = useState<{ name: string; email: string } | null>(() => {
    const saved = localStorage.getItem('mieszany_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  
  // Favorites list state (Item IDs)
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('mieszany_favs');
    return saved ? JSON.parse(saved) : [];
  });

  // Admin and Configuration structures
  const [adminConfig, setAdminConfig] = useState({
    deliveryFee: 5,
    freeDeliveryMin: 60,
    bannerText: '✨ FUSION CRUSH: Nepali Spiced Momo & Turkish Authentic Kebab under one roof!',
    bannerTextPl: '✨ FUZJA SMAKÓW: Nepalskie Momo na parze i oryginalny Turecki Kebab pod jednym dachem!',
    showBanner: true
  });

  // Fetch configs on launch
  const fetchConfigs = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        setAdminConfig(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchConfigs();
  }, [activeTab]);

  // Sync favorites
  const handleToggleFavorite = (itemId: string) => {
    let updated;
    if (favorites.includes(itemId)) {
      updated = favorites.filter(id => id !== itemId);
    } else {
      updated = [...favorites, itemId];
    }
    setFavorites(updated);
    localStorage.setItem('mieszany_favs', JSON.stringify(updated));
  };

  // Cart operations
  const handleAddToCart = (item: CartItem) => {
    setCart(prev => {
      // Find if item with same configuration exists
      const existingIdx = prev.findIndex(i => 
        i.menuItem.id === item.menuItem.id && 
        i.selectedSize === item.selectedSize &&
        JSON.stringify(i.selectedOptions) === JSON.stringify(item.selectedOptions)
      );

      if (existingIdx !== -1) {
        const copy = [...prev];
        copy[existingIdx].quantity += item.quantity;
        return copy;
      }
      return [...prev, item];
    });
    setCartOpen(true);
  };

  const handleUpdateQuantity = (index: number, q: number) => {
    setCart(prev => prev.map((item, idx) => idx === index ? { ...item, quantity: q } : item));
  };

  const handleRemoveCartItem = (index: number) => {
    setCart(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleOrderSuccess = (newOrder: Order) => {
    setCart([]); // Clear cart
    setActiveCheckout(false);
    setActiveTrackedOrder(newOrder);
    setActiveTab('home'); // Redirect back home where live tracker renders!
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUserLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authName || !authEmail) return;
    const session = { name: authName, email: authEmail };
    setUser(session);
    localStorage.setItem('mieszany_user', JSON.stringify(session));
    setShowAuthModal(false);
  };

  const handleUserLogout = () => {
    setUser(null);
    localStorage.removeItem('mieszany_user');
  };

  return (
    <div className="bg-black text-gray-100 min-h-screen font-sans selection:bg-amber-500 selection:text-black">
      {/* 1. TOP LIVE ANNOUNCEMENT BANNER */}
      {adminConfig.showBanner && (
        <div id="anno-banner" className="bg-amber-500 text-black py-2.5 px-4 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider text-center relative z-40 shadow-md">
          {t(adminConfig.bannerText, adminConfig.bannerTextPl)}
        </div>
      )}

      {/* 2. NAVIGATION BAR */}
      <nav className="sticky top-0 z-30 bg-black/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Logo from screenshots style with golden crown/momo shape */}
            <div className="w-10 h-10 bg-gradient-to-tr from-amber-500 to-amber-600 rounded-xl flex items-center justify-center border border-amber-400/35 flex-shrink-0 animate-pulse">
              <span className="text-black font-extrabold font-mono text-base tracking-widest">MM</span>
            </div>
            <div>
              <span className="font-mono text-base font-black tracking-tight text-white block uppercase leading-none">
                MIESZANY MIESZANY
              </span>
              <span className="text-[10px] font-mono text-amber-500 tracking-wide uppercase leading-none mt-1 block">
                🌶️ KEBAB & PIEROŻKI MOMO
              </span>
            </div>
          </div>

          {/* Desktop Menu links */}
          <div className="hidden lg:flex items-center gap-1">
            {[
              { id: 'home', title: t("Home", "Główna") },
              { id: 'menu', title: t("Online Menu", "Karta Dań") },
              { id: 'reservation', title: t("Table Booking", "Rezerwacje") },
              { id: 'about', title: t("About Us", "O Nas") },
              { id: 'contact', title: t("Visit Us", "Kontakt") },
              { id: 'admin', title: t("Control Panel", "Zarządzanie") }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setActiveTrackedOrder(null); // Return to standard views
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  activeTab === tab.id 
                    ? 'text-amber-500 bg-amber-500/5' 
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900/40'
                }`}
              >
                {tab.title}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {/* Language Switch */}
            <div className="bg-zinc-900 border border-white/10 rounded-lg p-1 flex font-mono text-[9px] font-bold select-none">
              <button 
                onClick={() => setLanguage('pl')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${language === 'pl' ? 'bg-amber-500 text-black font-extrabold' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                PL
              </button>
              <button 
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${language === 'en' ? 'bg-amber-500 text-black font-extrabold' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                EN
              </button>
            </div>

            {/* Profile Sign-in buttons */}
            {user ? (
              <div className="flex items-center gap-2">
                <div 
                  className="hidden sm:flex flex-col text-right font-mono text-[10px] select-none text-zinc-400"
                  title={user.email}
                >
                  <span className="text-white font-bold max-w-[100px] truncate">{user.name}</span>
                  <span className="text-amber-500">⭐ {favorites.length} {t("Favs", "Ulubione")}</span>
                </div>
                <button
                  onClick={handleUserLogout}
                  className="bg-zinc-900 hover:bg-red-500/20 text-zinc-400 hover:text-red-400 border border-white/5 p-2 rounded-xl transition-all cursor-pointer"
                  title={t("Log Out", "Wyloguj")}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="bg-amber-500 hover:bg-amber-600 text-black py-2 px-3.5 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 border border-amber-400 shadow-lg shadow-amber-500/10 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t("Login", "Zaloguj")}</span>
              </button>
            )}

            {/* Cart trigger button */}
            <button
              onClick={() => setCartOpen(true)}
              className="relative bg-zinc-900 hover:bg-zinc-800 text-white p-2.5 rounded-xl border border-white/10 transition-all cursor-pointer flex items-center gap-1"
            >
              <ShoppingCart className="w-4.5 h-4.5 text-amber-500" />
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white font-bold font-mono text-[10px] w-5 h-5 rounded-full flex items-center justify-center scale-95 border-2 border-black">
                  {cart.reduce((sum, i) => sum + i.quantity, 0)}
                </span>
              )}
            </button>

            {/* Mobile menu hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 text-zinc-400 hover:text-white bg-zinc-900 border border-white/10 rounded-xl lg:hidden cursor-pointer"
            >
              <MenuIcon className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* Mobile menu drop overlays */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/5 bg-black/95 py-3 px-4 space-y-1 block animate-in fade-in slide-in-from-top duration-200">
            {[
              { id: 'home', title: t("Home", "Główna") },
              { id: 'menu', title: t("Online Menu", "Karta Dań") },
              { id: 'reservation', title: t("Table Booking", "Rezerwacje") },
              { id: 'about', title: t("About Us", "O Nas") },
              { id: 'contact', title: t("Visit Us", "Kontakt") },
              { id: 'admin', title: t("Control Panel", "Zarządzanie") }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setActiveTrackedOrder(null);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left py-2 px-3 text-sm font-mono uppercase tracking-wider font-bold rounded-lg transition-colors cursor-pointer ${
                  activeTab === tab.id 
                    ? 'text-amber-500 bg-amber-500/5' 
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {tab.title}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* MAIN RENDER PAGES SWITCH */}
      <main className="relative select-none">
        
        {/* Render Live tracker automatically inside active header if active tracked order exists! */}
        {activeTrackedOrder ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <LiveTracking 
              order={activeTrackedOrder} 
              onNewOrder={() => setActiveTrackedOrder(null)} 
            />
          </div>
        ) : (
          <>
            {/* VIEW A: HOME PAGE */}
            {activeTab === 'home' && (
              <div className="space-y-16 pb-16">
                {/* LARGE PREMIUM HERO BANNER */}
                <div className="relative h-[85vh] flex items-center justify-center text-center overflow-hidden">
                  {/* High quality gorgeous background */}
                  <div className="absolute inset-0 bg-zinc-950">
                    <img 
                      src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=1600" 
                      alt="Delicioius roasted meat" 
                      className="w-full h-full object-cover opacity-35"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent" />
                  </div>

                  <div className="max-w-4xl mx-auto px-4 space-y-6 relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-500 select-none">
                    <div className="inline-flex bg-amber-500/10 text-amber-500 px-4 py-1.5 rounded-full text-xs font-mono font-bold border border-amber-500/20 uppercase tracking-widest">
                      🍁 FUSION CULINARY ARTISTRY
                    </div>

                    <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold font-mono tracking-tight text-white leading-tight">
                      MIESZANY <span className="text-amber-500">MIESZANY</span>
                    </h1>

                    <p className="text-sm sm:text-base text-zinc-400 font-sans max-w-2xl mx-auto leading-relaxed">
                      {t(
                        "Welcome to Warsaw's ultimate food hybrid! Indulge in our flame-crisped Turkish Kebab Rolls, delicious thick pocket breads, and Kapsalons fused side-by-side with genuine artisan Nepalese Steamed Momo dumplings and chili spaghetti.",
                        "Witamy w kultowym lokalu Warszawy! Rozsmakuj się w chrupiących tureckich Pita Rollach, aromatycznych kebabach w bułce oraz zapiekanych kapsalonach połączonych z ręcznie lepionymi nepalskimi pierożkami Momo."
                      )}
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
                      <button
                        onClick={() => setActiveTab('menu')}
                        className="bg-amber-500 hover:bg-amber-600 text-black py-4 px-8 rounded-xl font-mono font-bold text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2 border border-amber-400 w-full sm:w-auto text-center justify-center"
                      >
                        <ShoppingCart className="w-4 h-4 text-black" />
                        <span>{t("Order Online Catalog", "Zamów Kebab & Momo")}</span>
                      </button>

                      <button
                        onClick={() => {
                          const el = document.getElementById('reservation-card');
                          if (el) {
                            el.scrollIntoView({ behavior: 'smooth' });
                          } else {
                            setActiveTab('reservation');
                          }
                        }}
                        className="bg-zinc-900 hover:bg-zinc-800 text-white border border-white/10 py-4 px-8 rounded-xl font-mono font-bold text-xs uppercase tracking-widest transition-all cursor-pointer w-full sm:w-auto text-center justify-center"
                      >
                        <span>{t("Book a VIP Table", "Zarezerwuj Stolik")}</span>
                      </button>
                    </div>

                    {/* Quick features cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-10 text-left font-mono">
                      {[
                        { title: t("Fast Dispatch", "Dostawa 35 min"), desc: t("Free over 60 PLN", "Gratis od 60 zł") },
                        { title: t("Handcrafted", "Prawdziwe Momo"), desc: t("Nepalese holy herbs", "Nepalskie zioła") },
                        { title: t("Authentic Turkish", "Turecki Kebab"), desc: t("Freshly baked bread", "Pieczone pieczywo") },
                        { title: t("Support Live", "Pomoc Asystenta"), desc: t("Smart AI Concierge AI", "Host AI całą dobę") }
                      ].map((item, idx) => (
                        <div key={idx} className="bg-zinc-900/40 p-3 rounded-xl border border-white/5 space-y-1">
                          <h4 className="text-white text-xs font-bold font-mono uppercase tracking-wide">{item.title}</h4>
                          <p className="text-[10px] text-zinc-500 leading-none">{item.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* FEATURED SPECIAL OFFERS */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                  <div className="text-center space-y-2">
                    <span className="text-amber-500 font-mono text-xs uppercase tracking-widest font-bold">💎 {t("Crush Your Hunger", "Gorące Okazje")}</span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight">
                      {t("Special Combos & Offers", "Zestawy Promocyjne Mieszany")}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 select-none">
                    <div className="bg-gradient-to-br from-zinc-900 to-black p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden group hover:border-amber-500/20 transition-all">
                      <div className="absolute top-0 right-0 bg-red-500 text-white font-mono text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-bl-xl shadow">
                        {t("15% Off Code: MOMOLOVE", "15% Zniżki Kod: MOMOLOVE")}
                      </div>
                      <img 
                        src="https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=400" 
                        alt="Nepali Momos" 
                        className="w-32 h-32 rounded-xl object-cover border border-white/10 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="space-y-2 text-left">
                        <span className="text-[10px] uppercase font-mono text-amber-500 font-bold tracking-wider">Momo Himalayan Special</span>
                        <h3 className="text-lg font-bold text-white font-mono leading-none">{t("Legendarne Momo na parze", "Legendary Steamed Momos")}</h3>
                        <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                          {t("Get 10 or 15 pieces of handcrafted Nepalese dumplings stuffed with chicken or cheese spinach. Perfect sesame sauce dip!", "Skosztuj legendarnego dipu sezamowo-pomidorowego z parującymi, świeżymi pierożkami.")}
                        </p>
                        <button 
                          onClick={() => setActiveTab('menu')}
                          className="text-amber-400 hover:text-amber-300 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                        >
                          <span>{t("Claim Discount", "Wypróbuj w Menu")}</span>
                          <span className="text-xs">→</span>
                        </button>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-zinc-900 to-black p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden group hover:border-amber-500/20 transition-all">
                      <div className="absolute top-0 right-0 bg-amber-500 text-black font-mono text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-bl-xl shadow">
                        {t("Free Delivery Warsaw", "Darmowy Transport Warszawa")}
                      </div>
                      <img 
                        src="https://images.unsplash.com/photo-1626700051175-6518c4793f4f?auto=format&fit=crop&q=80&w=400" 
                        alt="Pita Roll" 
                        className="w-32 h-32 rounded-xl object-cover border border-white/10 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="space-y-2 text-left">
                        <span className="text-[10px] uppercase font-mono text-amber-500 font-bold tracking-wider">Kebab & Rolls</span>
                        <h3 className="text-lg font-bold text-white font-mono leading-none">{t("Duża Pita Roll z surówkami", "Giant Pita Roll with Salads")}</h3>
                        <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                          {t("Freshly custom wrapped with mixed chicken & beef kebab. Crisp carrots, cabbage and peppers. Unlocks free delivery above 60 PLN!", "Ulubiony roll Polaków! Świeże marchewki, sałaty, chrupiące papryki ze specjalnym sosem czosnkowym.")}
                        </p>
                        <button 
                          onClick={() => setActiveTab('menu')}
                          className="text-amber-400 hover:text-amber-300 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                        >
                          <span>{t("Browse Rolls", "Zamów Teraz")}</span>
                          <span className="text-xs">→</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ACTIVE CORE MENU PREVIEW */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                  <div className="text-center space-y-2">
                    <span className="text-amber-500 font-mono text-xs uppercase tracking-widest font-bold">🛒 {t("Authentic Culinary Cards", "Zamawiaj w Koszyku")}</span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight">
                      {t("Explore the Mieszany Karta Dań", "Nasza Karta Dań")}
                    </h2>
                  </div>

                  <MenuList onAddToCart={handleAddToCart} />
                </div>

                {/* TABLE BOOKING SECTION DIRECT EMBED */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                  <ReservationSection />
                </div>

                {/* CUSTOMER REVIEWS BOARD SUMMARY */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                  <div className="text-center space-y-2">
                    <span className="text-amber-500 font-mono text-xs uppercase tracking-widest font-bold">👑 {t("Guest Love", "Nasi Goście nas uwielbiają")}</span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight">
                      {t("Reviews and Accolades", "Co o nas mówią?")}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 font-sans text-left">
                    {[
                      { name: "Magda G. - Kuchenny Rewolucjonista", text: t("Steamed Momo and Kapsalon together is completely insane! The sesame sauce smells heavenly and the chili spaghetti has real heat. Pure class!", "Parzone Momo i Kapsalon razem to czysty obłęd! Sos sezamowy pachnie nieziemsko, a spaghetti z chilli ma prawdziwego kopa. Klasa!") },
                      { name: "Raju Pun - Warsaw Student", text: t("Pita Roll is giant and very affordable. Traditional importing of Sok peach is delicious. Highly recommend!", "Pita roll jest potężny i tani. Tradycyjnie importowane tureckie soki brzoskwiniowe są pyszne. Gorąco polecam!") },
                      { name: "Janina Kowalska", text: t("Fastest food delivery platform in Warsaw! The AI Host helped me customize my order for group birthday event in seconds.", "Najszybsza dostawa jedzenia w Warszawie! Asystent AI pomógł mi dostosować zamówienie na urodziny grupy w kilka sekund.") }
                    ].map((review, i) => (
                      <div key={i} className="bg-zinc-900 border border-white/5 rounded-2xl p-5 space-y-3 relative">
                        <div className="flex gap-1">
                          {Array.from({ length: 5 }).map((_, st) => (
                            <Star key={st} className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          ))}
                        </div>
                        <p className="text-xs text-zinc-300 italic">"{review.text}"</p>
                        <span className="block text-[10px] font-mono tracking-wider font-bold text-zinc-400 uppercase">{review.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* VIEW B: CARD MENU ONLY */}
            {activeTab === 'menu' && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <div className="text-center space-y-2">
                  <span className="text-amber-500 font-mono text-xs uppercase tracking-widest font-bold">🌯 🥟 {t("Instant Ordering Catalogue", "Błyskawiczne Zamówienia")}</span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold font-mono text-white tracking-tight">
                    {t("Original menu card", "Oryginalne Menu Mieszany")}
                  </h1>
                </div>
                <MenuList onAddToCart={handleAddToCart} />
              </div>
            )}

            {/* VIEW C: RESERVATION ONLY */}
            {activeTab === 'reservation' && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <ReservationSection />
              </div>
            )}

            {/* VIEW D: ABOUT US */}
            {activeTab === 'about' && (
              <div className="max-w-4xl mx-auto px-4 py-10 space-y-6 leading-relaxed font-sans text-zinc-300 text-sm">
                <h1 className="text-3xl font-mono font-bold text-white tracking-tight uppercase text-center mb-6">
                  {t("The Mieszany Mieszany story", "Nasza Historia")}
                </h1>
                
                <div className="p-6 bg-zinc-900 border border-white/5 rounded-2xl space-y-4">
                  <p>
                    {t(
                      "Mieszany Mieszany was born from a unique culinary dream in Warsaw, Poland. Under the guidance of Chef Raju Pun, we asked a bold question: What if we fuse the beloved flame-fried kebab wraps and melting cheese Kapsalons of Polish-Turkish street food culture with the ancient, mountain-rooted recipes of handcrafted Nepalese Momo dumplings?",
                      "Mieszany Mieszany narodził się z wyjątkowego kulinarnego marzenia w Warszawie pod okiem Szefa Kuchni Raju Puna. Postawiliśmy śmiałe pytanie: A co jeśli połączymy uwielbiane, soczyste kebaby w bułce i zapiekane kapsalony z serem z tradycyjną, górską sztuką lepienia nepalskich pierożków Momo na parze?"
                    )}
                  </p>
                  <p>
                    {t(
                      "To achieve complete authenticity, we custom-bake our Pita pocket breads daily, source our mountain spices directly from the foothills of the Himalayas, and craft our tangy tomato-sesame momo companion salad fresh with every order. No shortcuts, no fake mixes - just pure, honest, legendary flavor.",
                      "Aby zapewnić pełną autentyczność, codziennie wypiekamy nasze chlebki pita, sprowadzamy oryginalne zioła bezpośrednio u stóp Himalajów, oraz przyrządzamy kultowy sos pomidorowo-sezamowy świeżo przy każdym zamówieniu."
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-zinc-900 border border-white/5 p-4 rounded-xl text-center space-y-1">
                    <span className="text-2xl block text-amber-500 font-mono font-black">100%</span>
                    <span className="text-white text-xs font-mono font-bold uppercase">{t("Fresh ingredients", "Świeże Składniki")}</span>
                  </div>
                  <div className="bg-zinc-900 border border-white/5 p-4 rounded-xl text-center space-y-1">
                    <span className="text-2xl block text-amber-500 font-mono font-black">20,000+</span>
                    <span className="text-white text-xs font-mono font-bold uppercase">{t("Loyal Food Lovers Warsaw", "Zadowolonych Gości")}</span>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW E: VISIT US & CONTACT */}
            {activeTab === 'contact' && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
                <div className="text-center space-y-2">
                  <span className="text-amber-500 font-mono text-xs uppercase tracking-widest font-bold">📍 {t("Złota 44, Warsaw, Poland", "Złota 44, Warszawa")}</span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold font-mono text-white tracking-tight">
                    {t("Visit Us or Call", "Kontakt i Lokalizacja")}
                  </h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Info Panel and WhatsApp triggers */}
                  <div className="bg-zinc-900 border border-white/5 p-6 rounded-2xl space-y-6 text-left text-zinc-300">
                    <div className="space-y-4">
                      <h3 className="text-xl font-bold font-mono text-white tracking-tight uppercase leading-none">
                        {t("Opening Hours", "Godziny Otwarcia")}
                      </h3>
                      <div className="space-y-1 font-mono text-xs">
                        <div className="flex justify-between border-b border-white/5 pb-1">
                          <span>{t("Monday - Thursday", "Poniedziałek - Czwartek")}</span>
                          <span className="text-amber-500">11:00 - 22:30</span>
                        </div>
                        <div className="flex justify-between border-b border-white/5 pb-1">
                          <span>{t("Friday - Saturday", "Piątek - Sobota")}</span>
                          <span className="text-amber-500">11:05 - 00:00</span>
                        </div>
                        <div className="flex justify-between pb-1">
                          <span>{t("Sunday", "Niedziela")}</span>
                          <span className="text-amber-500">12:00 - 22:00</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-xl font-bold font-mono text-white tracking-tight uppercase leading-none">
                        {t("Direct Phone Channels", "Telefony i Szybkie Zamówienia")}
                      </h3>
                      <p className="text-xs font-sans">
                        {t("Prefer to order manually or have any caterings inquiries? Connect directly with Raju Pun via WhatsApp chat or mobile line!", "Wolisz tradycyjne zamówienia? Skontaktuj się ze Szefem Raju bezpośrednio przez telefon lub WhatsApp!")}
                      </p>

                      <div className="flex flex-wrap gap-2.5">
                        <a 
                          href="tel:+48732623867"
                          className="bg-zinc-800 hover:bg-zinc-700 text-white py-2.5 px-4 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5"
                        >
                          <Phone className="w-4 h-4 text-amber-500" />
                          <span>+48 732 623 867</span>
                        </a>

                        <a 
                          href="https://wa.me/48732623867?text=Hej! Chcialbym zamówić niesamowite Momo na parze i Pita Rolla!"
                          target="_blank"
                          referrerPolicy="no-referrer"
                          className="bg-green-500 hover:bg-green-600 text-black py-2.5 px-4 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 border border-green-400"
                        >
                          {/* Use phone as WhatsApp icon indicator */}
                          <Send className="w-4 h-4" />
                          <span>WhatsApp Order</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Google Maps Placement (Warsaw Center) */}
                  <div className="h-96 rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative">
                    <iframe 
                      title="Mieszany Mieszany Warsaw location maps"
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2443.433299380963!2d21.0028!3d52.2317!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x471ecc8c00000001%3A0x600c000000000000!2sZ%C5%82ota%2044%2C%2000-120%20Warszawa!5e0!3m2!1sen!2spl!4v1622115177098!5m2!1sen!2spl" 
                      className="w-full h-full border-0 grayscale invert opacity-80"
                      allowFullScreen={false} 
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* VIEW F: REDIRECT CONTROL DASHBOARD */}
            {activeTab === 'admin' && (
              <div className="animate-in fade-in duration-300">
                <AdminPanel />
              </div>
            )}
          </>
        )}
      </main>

      {/* FOOTER BRANDS ACCREDITATION */}
      <footer className="bg-black/90 border-t border-white/5 py-10 mt-16 text-center text-xs text-zinc-500 font-sans leading-normal">
        <div className="max-w-7xl mx-auto px-4 space-y-3">
          <p className="font-mono text-white text-xs uppercase tracking-widest font-bold">
            MIESZANY MIESZANY © 2026
          </p>
          <p className="max-w-sm mx-auto text-[11px] text-zinc-600">
            {t(
              "Fresh handcrafted Nepalese Himalayan momo dumplings & Turkish kebab flame rolls served side-by-side at Złota 44, Warsaw, Poland.",
              "Świeże nepalskie pierożki momo i aromatyczne tureckie kebaby robione na parze i grillu pod jednym adresem - Złota 44, Warszawa."
            )}
          </p>
          <div className="text-[10px] text-zinc-600 font-mono">
            {t("Crafted for Raju Pun. Delivery line: +48 732 623 867", "Stworzone dla Raju Pun. Infolinia dostawy: +48 732 623 867")}
          </div>
        </div>
      </footer>

      {/* FLOAT FLOATING INTERACTIVE ACTIVE ASYLUM AI CONCIERGE */}
      <Chatbot />

      {/* GLOBAL LAYOVER MODALS */}

      {/* Cart Drawer */}
      <CartDrawer 
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        deliveryFee={adminConfig.deliveryFee}
        freeDeliveryMin={adminConfig.freeDeliveryMin}
        onCheckOut={() => {
          setCartOpen(false);
          setActiveCheckout(true);
        }}
      />

      {/* Checkout and payments processor */}
      {activeCheckout && (
        <CheckoutModal 
          cart={cart}
          deliveryFee={adminConfig.deliveryFee}
          freeDeliveryMin={adminConfig.freeDeliveryMin}
          onClose={() => setActiveCheckout(false)}
          onOrderSuccess={handleOrderSuccess}
        />
      )}

      {/* Auth register dialog popup */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-amber-500/20 rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-2xl relative">
            <button 
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-zinc-500"
            >
              ✕
            </button>
            <div className="space-y-1">
              <h3 className="text-lg font-bold font-mono text-white">👤 {t("Join Mieszany Club", "Zaloguj się")}</h3>
              <p className="text-zinc-500 text-[11px]">
                {t("Earn loyalty point multipliers with every single steam momo or kebab!", "Zbieraj punkty lojalnościowe przy każdym zamówieniu.")}
              </p>
            </div>
            <form onSubmit={handleUserLogin} className="space-y-3">
              <div>
                <label className="block text-[10px] text-zinc-400 font-mono uppercase mb-1">{t("First Name", "Imię")} *</label>
                <input 
                  type="text" 
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="e.g. Raju Pun"
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-zinc-400 font-mono uppercase mb-1">{t("Email Address", "Email")} *</label>
                <input 
                  type="email" 
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="rajupun002@gmail.com"
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-600 text-black py-2.5 rounded-xl font-mono text-xs font-bold uppercase transition-all"
              >
                💾 {t("Register / Authenticate", "Zaloguj / Zarejestruj")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
