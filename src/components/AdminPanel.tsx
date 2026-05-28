import React, { useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell 
} from 'recharts';
import { 
  DollarSign, ShoppingBag, Calendar, Users, Edit3, Trash2, Plus, 
  Settings, Check, Send, Award, Bell, Percent, ChevronRight, Printer
} from 'lucide-react';
import { MenuItem, Order, TableReservation, Coupon } from '../types';
import { useLanguage } from './LanguageContext';

export const AdminPanel: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'analytics' | 'orders' | 'menu' | 'settings' | 'coupons'>('analytics');
  
  // Data States
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<TableReservation[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [configs, setConfigs] = useState({
    deliveryFee: 5,
    freeDeliveryMin: 60,
    bannerText: '',
    bannerTextPl: '',
    showBanner: true
  });

  // Action / Edit states
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [notifText, setNotifText] = useState('');
  const [notifSent, setNotifSent] = useState(false);
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);

  // Form states for adding/editing menu items
  const [formName, setFormName] = useState('');
  const [formNamePl, setFormNamePl] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formDescPl, setFormDescPl] = useState('');
  const [formPrice, setFormPrice] = useState(25);
  const [formCategory, setFormCategory] = useState('Momo');
  const [formImage, setFormImage] = useState('');
  const [formPopular, setFormPopular] = useState(false);
  const [formSpicy, setFormSpicy] = useState(false);

  // Coupon form states
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState(10);
  const [newCouponDesc, setNewCouponDesc] = useState('');
  const [newCouponDescPl, setNewCouponDescPl] = useState('');

  const [loading, setLoading] = useState(true);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [rMenu, rOrders, rRes, rConfig, rCoupons] = await Promise.all([
        fetch('/api/menu').then(res => res.json()),
        fetch('/api/orders').then(res => res.json()),
        fetch('/api/reservations').then(res => res.json()),
        fetch('/api/settings').then(res => res.json()),
        fetch('/api/coupons').then(res => res.json())
      ]);

      setMenu(rMenu);
      setOrders(rOrders);
      setReservations(rRes);
      setConfigs(rConfig);
      setCoupons(rCoupons);
    } catch (err) {
      console.error("Error reading admin server metrics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        // Refresh local state lists
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: status as any } : o));
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleUpdateReservationStatus = async (resId: string, status: string) => {
    try {
      const res = await fetch(`/api/reservations/${resId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setReservations(prev => prev.map(r => r.id === resId ? { ...r, status: status as any } : r));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMenuItem = async (itemId: string) => {
    if (!confirm(t("Are you sure you want to delete this dish?", "Czy na pewno chcesz usunąć to danie?"))) return;
    try {
      const res = await fetch(`/api/menu/${itemId}`, { method: 'DELETE' });
      if (res.ok) {
        setMenu(prev => prev.filter(i => i.id !== itemId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: formName,
      namePl: formNamePl,
      description: formDesc,
      descriptionPl: formDescPl,
      price: Number(formPrice),
      category: formCategory,
      image: formImage || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600",
      isPopular: formPopular,
      isSpicy: formSpicy
    };

    try {
      if (editingItem) {
        const res = await fetch(`/api/menu/${editingItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const updated = await res.json();
          setMenu(prev => prev.map(item => item.id === editingItem.id ? updated : item));
          setEditingItem(null);
        }
      } else {
        const res = await fetch('/api/menu', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const created = await res.json();
          setMenu(prev => [...prev, created]);
          setIsAddingNew(false);
        }
      }
      // Reset form fields
      resetForm();
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormNamePl('');
    setFormDesc('');
    setFormDescPl('');
    setFormPrice(25);
    setFormCategory('Momo');
    setFormImage('');
    setFormPopular(false);
    setFormSpicy(false);
  };

  const handleStartEdit = (item: MenuItem) => {
    setEditingItem(item);
    setIsAddingNew(false);
    setFormName(item.name);
    setFormNamePl(item.namePl);
    setFormDesc(item.description);
    setFormDescPl(item.descriptionPl);
    setFormPrice(item.price);
    setFormCategory(item.category);
    setFormImage(item.image);
    setFormPopular(item.isPopular);
    setFormSpicy(item.isSpicy);
  };

  const handleSaveConfigs = async () => {
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(configs)
      });
      if (res.ok) {
        alert(t("Configs saved successfully!", "Konfiguracja zapisana pomyślnie!"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode) return;

    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: newCouponCode.toUpperCase().trim(),
          discountPercent: Number(newCouponDiscount),
          description: newCouponDesc,
          descriptionPl: newCouponDescPl
        })
      });

      if (res.ok) {
        const created = await res.json();
        setCoupons(prev => [...prev, created]);
        setNewCouponCode('');
        setNewCouponDesc('');
        setNewCouponDescPl('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCoupon = async (code: string) => {
    try {
      const res = await fetch(`/api/coupons/${code}`, { method: 'DELETE' });
      if (res.ok) {
        setCoupons(prev => prev.filter(c => c.code !== code));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerPushNotification = () => {
    if (!notifText.trim()) return;
    setNotifSent(true);
    setTimeout(() => {
      setNotifSent(false);
      setNotifText('');
    }, 4000);
  };

  // Calculations for dashboard
  const totalSales = orders
    .filter(o => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.summary.total, 0);

  // Group sales by date for simple charts
  const getSalesData = () => {
    const dates: Record<string, number> = {};
    orders
      .filter(o => o.status !== 'cancelled')
      .forEach(o => {
        const dateStr = new Date(o.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        dates[dateStr] = (dates[dateStr] || 0) + o.summary.total;
      });

    // Fallback if no sales yet
    if (Object.keys(dates).length === 0) {
      return [
        { date: "May 24", amount: 151 },
        { date: "May 25", amount: 260 },
        { date: "May 26", amount: 480 },
        { date: "May 27", amount: totalSales || 180 }
      ];
    }

    return Object.entries(dates).map(([date, amount]) => ({ date, amount })).reverse();
  };

  const getCategorySalesData = () => {
    const categories: Record<string, number> = {};
    orders
      .filter(o => o.status !== 'cancelled')
      .forEach(o => {
        o.items.forEach(itm => {
          // Find category
          const menuItem = menu.find(m => m.id === itm.menuItemId);
          const cat = menuItem?.category || 'Momo';
          categories[cat] = (categories[cat] || 0) + (itm.price * itm.quantity);
        });
      });

    if (Object.keys(categories).length === 0) {
      return [
        { name: 'Kebab & Rolls', value: 120 },
        { name: 'Momo', value: 240 },
        { name: 'Nepali Food', value: 95 },
        { name: 'Drinks', value: 40 }
      ];
    }

    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  };

  const listCategories = ["Pizza", "Burger", "Kebab & Rolls", "Momo", "Nepali Food", "Combo Meals", "Drinks", "Desserts"];

  return (
    <div className="bg-zinc-950 min-h-screen text-gray-100 p-4 sm:p-6 lg:p-8 space-y-6">
      {/* simulated push notification slider */}
      {notifSent && (
        <div className="fixed top-6 right-6 z-50 bg-amber-500 text-black px-4 py-3 rounded-xl border border-amber-400 shadow-2xl font-mono text-xs flex items-center gap-3 animate-bounce max-w-sm">
          <Bell className="w-5 h-5 text-black animate-swing shrink-0" />
          <div>
            <span className="font-bold block uppercase tracking-wider text-[10px]">
              📢 {t("Push Notification Broadcast", "Rozesłano Powiadomienie PUSH")}
            </span>
            <span>{notifText}</span>
          </div>
        </div>
      )}

      {/* Admin Panel Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-amber-500/10 pb-5 gap-4">
        <div>
          <div className="inline-flex bg-red-500/15 border border-red-500/30 text-red-500 py-1 px-2.5 rounded-full text-[10px] font-mono uppercase font-bold tracking-wider mb-2">
            ⚙️ {t("Control Tower Panel", "Panel Zarządzania Restauracją")}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-mono text-white flex items-center gap-2">
            Mieszany Mieszany <span className="text-amber-500 font-normal">Backoffice</span>
          </h2>
        </div>

        {/* Dynamic push notification broadcaster inside admin header */}
        <div className="bg-zinc-900 border border-white/5 p-3 rounded-xl flex items-center gap-2 w-full sm:w-auto max-w-sm">
          <input 
            type="text" 
            value={notifText}
            onChange={(e) => setNotifText(e.target.value)}
            placeholder={t("Broadcast coupon code push...", "Wyślij kod rabatowy w powiadomieniu...")}
            className="bg-black border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
          />
          <button 
            onClick={triggerPushNotification}
            className="bg-amber-500 hover:bg-amber-600 text-black px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all cursor-pointer inline-flex items-center gap-1 shrink-0"
          >
            <Send className="w-3 h-3" />
            {t("Push", "Wyślij")}
          </button>
        </div>
      </div>

      {/* Tabs navigation menu */}
      <div className="flex overflow-x-auto whitespace-nowrap bg-zinc-900/60 p-1 rounded-xl border border-white/5 scrollbar-none">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex-1 py-2.5 px-4 text-xs font-mono uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'analytics' ? 'bg-amber-500 text-black font-extrabold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          📈 {t("Analytics", "Analityka")}
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex-1 py-2.5 px-4 text-xs font-mono uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'orders' ? 'bg-amber-500 text-black font-extrabold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          📦 {t("Orders", "Zamówienia")} ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('menu')}
          className={`flex-1 py-2.5 px-4 text-xs font-mono uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'menu' ? 'bg-amber-500 text-black font-extrabold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          🍔 {t("Dish Manager", "Spiżarnia")} ({menu.length})
        </button>
        <button
          onClick={() => setActiveTab('coupons')}
          className={`flex-1 py-2.5 px-4 text-xs font-mono uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'coupons' ? 'bg-amber-500 text-black font-extrabold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          🎫 {t("Coupons", "Kupony")}
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex-1 py-2.5 px-4 text-xs font-mono uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'settings' ? 'bg-amber-500 text-black font-extrabold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          ⚙️ {t("Configs", "Ustawienia")}
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 animate-pulse space-y-2">
          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="font-mono text-zinc-500 text-xs uppercase">{t("Calibrating control indicators...", "Kalibracja wskaźników...")}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* TAB 1: ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              {/* Bento Grid Analytics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-zinc-900 border border-white/5 rounded-xl p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-mono text-zinc-400 tracking-wider">
                      {t("Total Sales", "Przychód łączny")}
                    </span>
                    <DollarSign className="w-4 h-4 text-amber-500" />
                  </div>
                  <h4 className="text-2xl font-bold font-mono text-white">{totalSales.toFixed(1)} PLN</h4>
                  <span className="text-[10px] text-green-500 font-mono">📈 +12.3% {t("vs last week", "vs poprz. tydzień")}</span>
                </div>

                <div className="bg-zinc-900 border border-white/5 rounded-xl p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-mono text-zinc-400 tracking-wider">
                      {t("Processed Orders", "Zamówienia zarejestrowane")}
                    </span>
                    <ShoppingBag className="w-4 h-4 text-amber-500" />
                  </div>
                  <h4 className="text-2xl font-bold font-mono text-white">{orders.length}</h4>
                  <span className="text-[10px] text-green-500 font-mono">📈 +8.7% {t("today", "dzisiaj")}</span>
                </div>

                <div className="bg-zinc-900 border border-white/5 rounded-xl p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-mono text-zinc-400 tracking-wider">
                      {t("Active Bookings", "Rezerwacje stolików")}
                    </span>
                    <Calendar className="w-4 h-4 text-amber-500" />
                  </div>
                  <h4 className="text-2xl font-bold font-mono text-white">
                    {reservations.filter(r => r.status === 'confirmed').length}
                  </h4>
                  <span className="text-[10px] text-zinc-400 font-mono">👤 {reservations.length} {t("requested total", "wszystkich zgłoszeń")}</span>
                </div>

                <div className="bg-zinc-900 border border-white/5 rounded-xl p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-mono text-zinc-400 tracking-wider">
                      {t("Promo Coupons", "Kupony aktywne")}
                    </span>
                    <Percent className="w-4 h-4 text-amber-500" />
                  </div>
                  <h4 className="text-2xl font-bold font-mono text-white">{coupons.length}</h4>
                  <span className="text-[10px] text-zinc-400 font-mono">{t("Active codes", "Aktywnych haseł")}</span>
                </div>
              </div>

              {/* Graphics charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Sales Chart */}
                <div className="bg-zinc-900 border border-white/15 p-5 rounded-2xl space-y-4">
                  <h3 className="font-mono text-xs uppercase text-amber-400 tracking-wider">
                    📈 {t("Daily Revenue flow (PLN)", "Dzienny przepływ gotówki (PLN)")}
                  </h3>
                  <div className="h-64 mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={getSalesData()}>
                        <defs>
                          <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="date" stroke="#71717a" style={{ fontSize: 10, fontFamily: 'monospace' }} />
                        <YAxis stroke="#71717a" style={{ fontSize: 10, fontFamily: 'monospace' }} />
                        <Tooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', fontSize: 11, color: '#fff' }} />
                        <Area type="monotone" dataKey="amount" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Category volume chart */}
                <div className="bg-zinc-900 border border-white/15 p-5 rounded-2xl space-y-4">
                  <h3 className="font-mono text-xs uppercase text-amber-400 tracking-wider">
                    📊 {t("Revenue distribution by category (PLN)", "Przychód według kategorii dań (PLN)")}
                  </h3>
                  <div className="h-64 mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={getCategorySalesData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="name" stroke="#71717a" style={{ fontSize: 10, fontFamily: 'monospace' }} />
                        <YAxis stroke="#71717a" style={{ fontSize: 10, fontFamily: 'monospace' }} />
                        <Tooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', fontSize: 11, color: '#fff' }} />
                        <Bar dataKey="value" fill="#f59e0b" radius={[4, 4, 0, 0]}>
                          {getCategorySalesData().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#f59e0b' : '#d97706'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Reservations lists */}
              <div className="bg-zinc-900 border border-white/10 rounded-2xl p-5 space-y-4">
                <h3 className="font-mono text-xs uppercase text-amber-400 tracking-wider">
                  🛎️ {t("Latest Table Reservations", "Najnowsze rezerwacje stolików")}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-zinc-400 uppercase font-mono text-[10px]">
                        <th className="py-2.5 px-3">PIN</th>
                        <th className="py-2.5 px-3">{t("Full Name", "Imię i Nazwisko")}</th>
                        <th className="py-2.5 px-3">{t("Guests", "Pasażerowie/Goście")}</th>
                        <th className="py-2.5 px-3">{t("Date/Time", "Data i Godzina")}</th>
                        <th className="py-2.5 px-3">{t("Request details", "Życzenia")}</th>
                        <th className="py-2.5 px-3">{t("Status Badge", "Status")}</th>
                        <th className="py-2.5 px-3 text-right">{t("Quick Action", "Akcja")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservations.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-4 text-zinc-500 italic">
                            {t("No booking requests received.", "Brak zgłoszonych rezerwacji.")}
                          </td>
                        </tr>
                      ) : (
                        reservations.map((res) => (
                          <tr key={res.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                            <td className="py-3 px-3 font-mono font-bold text-amber-400">{res.id}</td>
                            <td className="py-3 px-3 font-semibold text-white">
                              {res.name}
                              <span className="block text-[10px] text-zinc-500 leading-none mt-1">{res.phone}</span>
                            </td>
                            <td className="py-3 px-3 font-mono font-medium">{res.guests} os.</td>
                            <td className="py-3 px-3 font-mono">{res.date} @ {res.time}</td>
                            <td className="py-3 px-3 text-zinc-400 max-w-[200px] truncate" title={res.notes}>{res.notes || '-'}</td>
                            <td className="py-3 px-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-mono font-bold ${
                                res.status === 'confirmed' ? 'bg-green-500/20 text-green-400' :
                                res.status === 'cancelled' ? 'bg-red-500/20 text-red-500' : 'bg-amber-500/20 text-amber-500'
                              }`}>
                                {res.status}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  onClick={() => handleUpdateReservationStatus(res.id, 'confirmed')}
                                  className="bg-green-500 text-black p-1 rounded hover:bg-green-400 cursor-pointer"
                                  title={t("Confirm Reservation", "Zatwierdź")}
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleUpdateReservationStatus(res.id, 'cancelled')}
                                  className="bg-red-500 text-white p-1 rounded hover:bg-red-400 cursor-pointer"
                                  title={t("Cancel Reservation", "Anuluj")}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ORDERS MANAGER */}
          {activeTab === 'orders' && (
            <div className="bg-zinc-900 border border-white/10 rounded-2xl p-5 space-y-4">
              <h3 className="font-mono text-xs uppercase text-amber-400 tracking-wider">
                📦 {t("Customer Orders Console", "Konsola Zamówień Klientów")} ({orders.length})
              </h3>
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <div className="text-center py-8 text-zinc-500 italic">
                    {t("No orders placed yet.", "Brak zarejestrowanych zamówień.")}
                  </div>
                ) : (
                  orders.map((ord) => (
                    <div 
                      key={ord.id} 
                      className="bg-black/50 border border-white/5 rounded-xl p-4 flex flex-col lg:flex-row justify-between gap-4 hover:border-amber-500/20 transition-all"
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-amber-400 text-sm">{ord.id}</span>
                          <span className="text-[11px] text-zinc-500 font-mono">
                            {new Date(ord.createdAt).toLocaleString()}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-mono font-bold ${
                            ord.type === 'delivery' ? 'bg-blue-500/10 text-blue-400' :
                            ord.type === 'pickup' ? 'bg-purple-500/10 text-purple-400' : 'bg-teal-500/10 text-teal-400'
                          }`}>
                            {ord.type === 'delivery' ? t("Delivery", "Dostawa") : ord.type === 'pickup' ? t("Pickup", "Odbiór") : t("Dine-in", "W lokalu")}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-mono font-bold ${
                            ord.status === 'completed' ? 'bg-green-500/10 text-green-400' :
                            ord.status === 'preparing' ? 'bg-amber-500/10 text-amber-400' :
                            ord.status === 'on_the_way' ? 'bg-blue-500/10 text-blue-400' :
                            ord.status === 'delivered' ? 'bg-emerald-500/10 text-emerald-400' :
                            ord.status === 'cancelled' ? 'bg-red-500/10 text-red-400' : 'bg-gray-500/10 text-gray-400'
                          }`}>
                            {ord.status}
                          </span>

                          <button
                            onClick={() => setPrintingOrder(ord)}
                            className="ml-auto flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-black px-3 py-1 rounded-lg text-[10px] font-mono font-bold uppercase transition-all cursor-pointer border border-amber-400 shadow-sm"
                            title={t("Print Ticket Receipt", "Drukuj paragon / bon kuchenny")}
                          >
                            <Printer className="w-3.5 h-3.5 text-black" />
                            {t("Print Receipt", "Drukuj")}
                          </button>
                        </div>

                        {/* Customer data */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-300">
                          <div>
                            <span className="text-zinc-500 font-mono">CLIENT:</span> {ord.customerName} ({ord.customerPhone})
                          </div>
                          {ord.address && (
                            <div>
                              <span className="text-zinc-500 font-mono">ADDRESS:</span> {ord.address}
                            </div>
                          )}
                        </div>

                        {/* Items list */}
                        <div className="border-t border-white/5 pt-2 mt-2 space-y-1">
                          {ord.items.map((itm, iItem) => (
                            <div key={iItem} className="text-xs flex items-center justify-between">
                              <span className="text-white">
                                {itm.quantity}x <span className="font-medium">{itm.namePl}</span> ({itm.name})
                                {itm.selectedSize && <span className="text-zinc-500 text-[10px] ml-1">[{itm.selectedSize}]</span>}
                                {itm.selectedOptions && itm.selectedOptions.length > 0 && (
                                  <span className="text-amber-500/70 text-[10px] block ml-4">
                                    + {itm.selectedOptions.map(o => o.name).join(", ")}
                                  </span>
                                )}
                              </span>
                              <span className="font-mono text-zinc-400">{itm.price * itm.quantity} zł</span>
                            </div>
                          ))}
                        </div>

                        {ord.deliveryInstructions && (
                          <p className="text-[11px] text-amber-500 italic bg-amber-500/5 py-1 px-2.5 rounded border border-amber-500/10">
                            📣 <strong>{t("Instructions", "Instrukcja")}:</strong> {ord.deliveryInstructions}
                          </p>
                        )}
                      </div>

                      {/* Summary prices & state toggling */}
                      <div className="lg:w-64 border-t lg:border-t-0 lg:border-l border-white/5 pt-4 lg:pt-0 lg:pl-4 flex flex-col justify-between gap-3 text-right">
                        <div>
                          <div className="text-[10px] text-zinc-500 font-mono uppercase">{t("Payment", "Płatność")} / {ord.paymentMethod.toUpperCase()}</div>
                          <div className="text-lg font-bold font-mono text-white mt-1">
                            {ord.summary.total.toFixed(2)} PLN
                          </div>
                          <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
                            {t("Subtotal", "Suma")}: {ord.summary.subtotal} PLN | {t("Dostawa", "Dostawa")}: {ord.summary.deliveryFee} PLN
                          </div>
                        </div>

                        {/* Order status adjustments buttons */}
                        <div className="space-y-1">
                          <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-widest text-left lg:text-right mb-1">
                            {t("Update Order State", "Zmień Stan Zamówienia")}
                          </label>
                          <div className="flex flex-wrap gap-1 justify-end">
                            <button
                              onClick={() => handleUpdateOrderStatus(ord.id, 'preparing')}
                              className={`px-2 py-1 text-[9px] uppercase font-mono font-bold rounded cursor-pointer ${
                                ord.status === 'preparing' ? 'bg-amber-500 text-black' : 'bg-zinc-850 hover:bg-zinc-800'
                              }`}
                            >
                              {t("Prep", "Smaż")}
                            </button>
                            <button
                              onClick={() => handleUpdateOrderStatus(ord.id, 'on_the_way')}
                              className={`px-2 py-1 text-[9px] uppercase font-mono font-bold rounded cursor-pointer ${
                                ord.status === 'on_the_way' ? 'bg-blue-500 text-black' : 'bg-zinc-850 hover:bg-zinc-800'
                              }`}
                            >
                              {t("Ship", "Dostawa")}
                            </button>
                            <button
                              onClick={() => handleUpdateOrderStatus(ord.id, 'delivered')}
                              className={`px-2 py-1 text-[9px] uppercase font-mono font-bold rounded cursor-pointer ${
                                ord.status === 'delivered' ? 'bg-emerald-500 text-black' : 'bg-zinc-850 hover:bg-zinc-800'
                              }`}
                            >
                              {t("Arrived", "U klienta")}
                            </button>
                            <button
                              onClick={() => handleUpdateOrderStatus(ord.id, 'completed')}
                              className={`px-2 py-1 text-[9px] uppercase font-mono font-bold rounded cursor-pointer ${
                                ord.status === 'completed' ? 'bg-green-500 text-black' : 'bg-zinc-850 hover:bg-zinc-800'
                              }`}
                            >
                              {t("Done", "Zamknij")}
                            </button>
                            <button
                              onClick={() => handleUpdateOrderStatus(ord.id, 'cancelled')}
                              className="px-2 py-1 text-[9px] uppercase font-mono font-bold rounded bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white cursor-pointer"
                            >
                              {t("Cancel", "Skasuj")}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: DISH MANAGER */}
          {activeTab === 'menu' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
              {/* Menu items list */}
              <div className="xl:col-span-2 bg-zinc-900 border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-mono text-xs uppercase text-amber-400 tracking-wider">
                    🍔 {t("Dish Stocks Catalogue", "Katalog Serwowanych Dań")} ({menu.length})
                  </h3>
                  <button 
                    onClick={() => {
                      setEditingItem(null);
                      setIsAddingNew(true);
                      resetForm();
                    }}
                    className="bg-amber-500 hover:bg-amber-600 text-black p-2 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t("Add New Dish", "Dodaj Danie")}
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-zinc-400 uppercase font-mono text-[10px]">
                        <th className="py-2.5 px-3">{t("Food Photo / Name", "Danie i Miniatura")}</th>
                        <th className="py-2.5 px-3">{t("Category", "Kategoria")}</th>
                        <th className="py-2.5 px-3 font-mono">{t("Base Cost", "Cena bazowa")}</th>
                        <th className="py-2.5 px-3">{t("Flags", "Cechy")}</th>
                        <th className="py-2.5 px-3 text-right">{t("Operations", "Operacje")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {menu.map((dish) => (
                        <tr key={dish.id} className="border-b border-white/5 hover:bg-white/[0.01]">
                          <td className="py-2 px-3 flex items-center gap-3">
                            <img 
                              src={dish.image} 
                              alt={dish.name} 
                              className="w-10 h-10 rounded-lg object-cover border border-white/10 shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <span className="font-semibold text-white block">{dish.namePl}</span>
                              <span className="text-[10px] text-zinc-500 block leading-tight">{dish.name}</span>
                            </div>
                          </td>
                          <td className="py-2 px-3 font-medium text-amber-300">{dish.category}</td>
                          <td className="py-2 px-3 font-mono font-bold text-white">{dish.price} PLN</td>
                          <td className="py-2 px-3 space-x-1">
                            {dish.isPopular && <span className="bg-amber-500/20 text-amber-400 font-mono text-[9px] px-1.5 py-0.5 rounded font-bold">POPULAR</span>}
                            {dish.isSpicy && <span className="bg-red-500/20 text-red-400 font-mono text-[9px] px-1.5 py-0.5 rounded font-bold">🌶️ SPICY</span>}
                          </td>
                          <td className="py-2 px-3 text-right text-zinc-400">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => handleStartEdit(dish)}
                                className="p-1 rounded bg-zinc-800 hover:bg-amber-500 hover:text-black transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteMenuItem(dish.id)}
                                className="p-1 rounded bg-zinc-800 hover:bg-red-500 hover:text-white transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Add/Edit Form */}
              {(isAddingNew || editingItem) ? (
                <form 
                  onSubmit={handleSaveMenuItem} 
                  className="bg-zinc-900 border border-amber-500/20 rounded-2xl p-5 space-y-4 animate-in slide-in-from-right duration-200"
                >
                  <h3 className="font-mono text-xs uppercase text-amber-400 tracking-wider flex items-center justify-between">
                    <span>{editingItem ? t("🛠️ Edit Dish Record", "🛠️ Edytuj Pozycję Menu") : t("🍔 Create New Dish", "🍔 Nowy Rekord Menu")}</span>
                    <button 
                      type="button" 
                      onClick={() => {
                        setEditingItem(null);
                        setIsAddingNew(false);
                      }}
                      className="text-zinc-500 hover:text-white font-bold"
                    >
                      ✕
                    </button>
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Dish Name (English)", "Nazwa (Molo English)")}</label>
                      <input 
                        type="text" 
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g. Steamed Chicken Momo"
                        className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Nazwa (Polish)", "Nazwa (Molo Polski)")}</label>
                      <input 
                        type="text" 
                        required
                        value={formNamePl}
                        onChange={(e) => setFormNamePl(e.target.value)}
                        placeholder="np. Parzone Momo z kurczakiem"
                        className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-xs text-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Category", "Kategoria")}</label>
                        <select 
                          value={formCategory}
                          onChange={(e) => setFormCategory(e.target.value)}
                          className="w-full bg-black border border-white/10 rounded-lg p-2 text-xs text-white"
                        >
                          {listCategories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Price (PLN)", "Cena (PLN)")}</label>
                        <input 
                          type="number" 
                          required
                          min={1}
                          value={formPrice}
                          onChange={(e) => setFormPrice(Number(e.target.value))}
                          className="w-full bg-black border border-white/10 rounded-lg p-2 text-xs text-white font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Photo URL", "Adres URL Zdjęcia")}</label>
                      <input 
                        type="text" 
                        value={formImage}
                        onChange={(e) => setFormImage(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full bg-black border border-white/10 rounded-lg p-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Description (English)", "Opis (Polski)")}</label>
                      <textarea 
                        value={formDesc}
                        onChange={(e) => setFormDesc(e.target.value)}
                        placeholder="Juicy nepalese spiced dumplings..."
                        rows={2}
                        className="w-full bg-black border border-white/10 rounded-lg p-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Opis (Polish)", "Opis (Polski)")}</label>
                      <textarea 
                        value={formDescPl}
                        onChange={(e) => setFormDescPl(e.target.value)}
                        placeholder="Soczyste pierożki nadziewane..."
                        rows={2}
                        className="w-full bg-black border border-white/10 rounded-lg p-2 text-xs text-white"
                      />
                    </div>

                    <div className="flex gap-4 items-center">
                      <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300">
                        <input 
                          type="checkbox" 
                          checked={formPopular}
                          onChange={(e) => setFormPopular(e.target.checked)}
                          className="w-4 h-4 accent-amber-500 rounded"
                        />
                        <span>⭐ {t("Featured Tag", "Danie Wyróżnione")}</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300">
                        <input 
                          type="checkbox" 
                          checked={formSpicy}
                          onChange={(e) => setFormSpicy(e.target.checked)}
                          className="w-4 h-4 accent-red-500 rounded"
                        />
                        <span>🌶️ {t("Spicy Tag", "Pikantne")}</span>
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-amber-500 hover:bg-amber-600 text-black py-2.5 rounded-xl font-mono font-bold text-xs uppercase"
                  >
                    💾 {t("Save Dish Record", "Zapisz Pozycję")}
                  </button>
                </form>
              ) : (
                <div className="bg-zinc-900 border border-white/5 rounded-2xl p-5 text-center text-zinc-500 italic text-xs">
                  {t("Select edit on any dish parameters or click add new button to configure record fields here.", "Wybierz edycję dowolnego dania lub kliknij dodaj nową pozycję, aby skonfigurować parametry.")}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: COUPONS */}
          {activeTab === 'coupons' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
              {/* Add Coupon */}
              <div className="bg-zinc-900 border border-white/10 p-5 rounded-2xl space-y-4">
                <h3 className="font-mono text-xs uppercase text-amber-400 tracking-wider">
                  🎫 {t("Create Discount Code", "Utwórz Kod Rabatowy")}
                </h3>
                <form onSubmit={handleAddCoupon} className="space-y-3">
                  <div>
                    <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Coupon Code", "Kod rabatowy")}</label>
                    <input 
                      type="text" 
                      required
                      value={newCouponCode}
                      onChange={(e) => setNewCouponCode(e.target.value)}
                      placeholder="e.g. MONSTER15"
                      className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-xs text-white font-mono uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Discount Percent (%)", "Zniżka procentowa (%)")}</label>
                    <input 
                      type="number" 
                      min={1}
                      max={100}
                      required
                      value={newCouponDiscount}
                      onChange={(e) => setNewCouponDiscount(Number(e.target.value))}
                      className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-xs text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Description (English)", "Opis (Angielski)")}</label>
                    <input 
                      type="text" 
                      value={newCouponDesc}
                      onChange={(e) => setNewCouponDesc(e.target.value)}
                      placeholder="e.g. Get 15% off your next checkout"
                      className="w-full bg-black border border-white/10 rounded-lg p-2 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Opis (Polish)", "Opis (Polski)")}</label>
                    <input 
                      type="text" 
                      value={newCouponDescPl}
                      onChange={(e) => setNewCouponDescPl(e.target.value)}
                      placeholder="np. Zdobądź 15% zniżki przy zamówieniu"
                      className="w-full bg-black border border-white/10 rounded-lg p-2 text-xs text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-amber-500 hover:bg-amber-600 text-black py-2 rounded-xl font-mono font-bold text-xs uppercase cursor-pointer"
                  >
                    🎫 {t("Save Coupon", "Zapisz Kupon")}
                  </button>
                </form>
              </div>

              {/* coupons list */}
              <div className="md:col-span-2 bg-zinc-900 border border-white/10 rounded-2xl p-5 space-y-4">
                <h3 className="font-mono text-xs uppercase text-amber-400 tracking-wider">
                  🎫 {t("Active Coupon Databases", "Aktywne kupony rabatowe")}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {coupons.map((c) => (
                    <div 
                      key={c.code} 
                      className="bg-black/40 border border-white/5 rounded-xl p-4 flex justify-between items-center bg-gradient-to-br from-zinc-900 to-black hover:border-amber-500/20 transition-all"
                    >
                      <div className="space-y-1">
                        <span className="font-mono font-bold text-emerald-400 border border-emerald-400/30 px-2 py-0.5 rounded text-xs">
                          {c.code}
                        </span>
                        <h4 className="text-white text-lg font-bold font-mono mt-2">{c.discountPercent}% OFF</h4>
                        <p className="text-[10px] text-zinc-400 leading-normal">{t(c.description, c.descriptionPl)}</p>
                      </div>

                      <button
                        onClick={() => handleDeleteCoupon(c.code)}
                        className="bg-zinc-800 hover:bg-red-500 text-zinc-400 hover:text-white p-2 rounded-xl transition-all cursor-pointer"
                        title={t("Delete Code", "Usuń Kupon")}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-zinc-900 border border-white/10 rounded-2xl p-5 space-y-6 max-w-3xl">
              <h3 className="font-mono text-xs uppercase text-amber-400 tracking-wider">
                ⚙️ {t("Logistics Config Panel", "Konfiguracja Logistyki i Banerów")}
              </h3>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest font-mono mb-1.5">
                      {t("Base Delivery Charge (PLN)", "Bazowy Koszt Dostawy (PLN)")}
                    </label>
                    <input 
                      type="number" 
                      min={0}
                      value={configs.deliveryFee}
                      onChange={(e) => setConfigs(prev => ({ ...prev, deliveryFee: Number(e.target.value) }))}
                      className="w-full bg-black border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest font-mono mb-1.5">
                      {t("Free Delivery Threshold (PLN)", "Kwota darmowej dostawy (PLN)")}
                    </label>
                    <input 
                      type="number" 
                      min={0}
                      value={configs.freeDeliveryMin}
                      onChange={(e) => setConfigs(prev => ({ ...prev, freeDeliveryMin: Number(e.target.value) }))}
                      className="w-full bg-black border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest font-mono mb-1.5">
                    {t("Promo Banner Text (English)", "Tekst banera promocyjnego (Angielski)")}
                  </label>
                  <input 
                    type="text" 
                    value={configs.bannerText}
                    onChange={(e) => setConfigs(prev => ({ ...prev, bannerText: e.target.value }))}
                    className="w-full bg-black border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest font-mono mb-1.5">
                    {t("Tekst banera (Polish)", "Tekst banera promocyjnego (Polski)")}
                  </label>
                  <input 
                    type="text" 
                    value={configs.bannerTextPl}
                    onChange={(e) => setConfigs(prev => ({ ...prev, bannerTextPl: e.target.value }))}
                    className="w-full bg-black border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    id="showBannerCheck"
                    checked={configs.showBanner}
                    onChange={(e) => setConfigs(prev => ({ ...prev, showBanner: e.target.checked }))}
                    className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                  />
                  <label htmlFor="showBannerCheck" className="text-xs text-zinc-300 font-mono cursor-pointer select-none">
                    ✨ {t("Render Live Announcement Bar Globally", "Wyświetlaj baner ogłoszeń na stronie głównej")}
                  </label>
                </div>

                <button 
                  onClick={handleSaveConfigs}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-black py-3 rounded-xl font-mono font-bold text-xs uppercase cursor-pointer"
                >
                  💾 {t("Save Logistics Settings", "Zapisz Konfigurację")}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {printingOrder && (
        <div id="print-receipt-modal-root" className="fixed inset-0 z-50 overflow-y-auto bg-black/85 flex items-center justify-center p-4">
          <div className="bg-white text-zinc-900 p-6 rounded-2xl w-full max-w-md shadow-2xl space-y-4 font-mono relative border border-zinc-200 max-h-[95vh] overflow-y-auto">
            {/* Action buttons (hidden during printing) */}
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3 print-action-btn">
              <span className="text-xs font-bold text-zinc-500 font-sans">
                📄 {t("Kitchen Ticket Preview", "Podgląd Bonu Kuchennego")}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="bg-amber-500 hover:bg-amber-600 text-black px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1 cursor-pointer border border-amber-400"
                >
                  <Printer className="w-3.5 h-3.5 animate-pulse" />
                  {t("Print", "Drukuj")}
                </button>
                <button
                  onClick={() => setPrintingOrder(null)}
                  className="bg-zinc-200 hover:bg-zinc-300 text-zinc-800 px-3 py-1.5 rounded-lg text-xs font-sans font-bold uppercase transition-all cursor-pointer"
                >
                  {t("Close", "Zamknij")}
                </button>
              </div>
            </div>

            {/* Receipt Body */}
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <h1 className="text-xl font-black tracking-widest text-black uppercase">MIESZANY MIESZANY</h1>
                <p className="text-[10px] text-zinc-600 font-sans font-bold">Molo/Nepali fusion & dumplings</p>
                <p className="text-[10px] text-zinc-600 font-sans">Tel: +48 732 123 456</p>
                <div className="border-t border-dashed border-zinc-400 my-2"></div>
              </div>

              {/* Huge Order PIN */}
              <div className="bg-zinc-100 p-3 rounded-lg border border-dashed border-zinc-300 text-center">
                <span className="text-[10px] uppercase text-zinc-500 tracking-wider font-sans block">{t("Order PIN / ID", "KOD ZAMÓWIENIA")}</span>
                <span className="text-3xl font-black text-black tracking-wider font-mono block select-all">{printingOrder.id}</span>
              </div>

              {/* Big bold Order Type */}
              <div className="border border-black py-2.5 px-4 rounded-lg bg-black text-white font-black text-sm tracking-widest uppercase text-center">
                {printingOrder.type === 'delivery' ? `🚚 ${t("DELIVERY / DOSTAWA", "DELIVERY / DOSTAWA")}` :
                 printingOrder.type === 'pickup' ? `🥡 ${t("TAKEAWAY / NA WYNOS", "TAKEAWAY / NA WYNOS")}` :
                 `🍽️ ${t("DINE-IN / W LOKALU", "DINE-IN / W LOKALU")}`}
              </div>

              <div className="border-t border-dashed border-zinc-400 my-2"></div>

              {/* Customer Details */}
              <div className="text-left text-xs space-y-1.5">
                <div className="grid grid-cols-3 text-zinc-600 font-sans text-[10px] uppercase font-bold">
                  <span>{t("Customer", "Klient")}:</span>
                  <span className="col-span-2 text-black font-semibold font-mono">{printingOrder.customerName}</span>
                </div>
                <div className="grid grid-cols-3 text-zinc-600 font-sans text-[10px] uppercase font-bold">
                  <span>{t("Phone", "Telefon")}:</span>
                  <span className="col-span-2 text-black font-semibold font-mono">{printingOrder.customerPhone}</span>
                </div>
                {printingOrder.address && (
                  <div className="grid grid-cols-3 text-zinc-600 font-sans text-[10px] uppercase items-start font-bold">
                    <span>{t("Address", "Adres")}:</span>
                    <span className="col-span-2 text-black font-bold font-mono text-xs leading-snug">{printingOrder.address}</span>
                  </div>
                )}
                <div className="grid grid-cols-3 text-zinc-600 font-sans text-[10px] uppercase font-bold">
                  <span>{t("Time", "Czas")}:</span>
                  <span className="col-span-2 text-black font-mono">{new Date(printingOrder.createdAt).toLocaleString()}</span>
                </div>
              </div>

              <div className="border-t border-dashed border-zinc-400 my-2"></div>

              {/* Items List */}
              <div className="text-left space-y-3">
                <div className="flex justify-between text-xs font-bold font-sans text-zinc-500 uppercase pb-1 border-b border-zinc-200">
                  <span>{t("Item description", "Artykuł")}</span>
                  <span className="text-right shrink-0">{t("Price", "Suma")}</span>
                </div>
                {printingOrder.items.map((itm, idx) => (
                  <div key={idx} className="space-y-0.5 border-b border-zinc-100 pb-2">
                    <div className="flex justify-between items-start text-xs text-black">
                      <span className="font-bold pr-2 leading-tight">
                        <span className="inline-block bg-black text-white px-1.5 py-0.5 rounded text-[11px] font-black mr-2 font-mono">
                          {itm.quantity}x
                        </span>
                        {itm.namePl} <span className="text-zinc-500 text-[10px] font-normal leading-none font-sans">({itm.name})</span>
                      </span>
                      <span className="font-semibold font-mono text-zinc-800 shrink-0">{(itm.price * itm.quantity).toFixed(2)} zł</span>
                    </div>
                    {/* Size and modifiers */}
                    {itm.selectedSize && (
                      <div className="pl-10 text-[10px] text-zinc-600 font-sans">
                        • {t("Size", "Rozmiar")}: <strong className="font-semibold text-black uppercase">{itm.selectedSize}</strong>
                      </div>
                    )}
                    {itm.selectedOptions && itm.selectedOptions.length > 0 && (
                      <div className="pl-10 text-[10px] text-zinc-600 space-y-0.5 font-sans">
                        {itm.selectedOptions.map((opt, iOpt) => (
                          <div key={iOpt}>
                            • + <span className="text-black font-semibold">{opt.name}</span>
                            {opt.extraPrice > 0 && <span className="text-zinc-500 font-mono text-[9px]"> (+{opt.extraPrice} zł)</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-zinc-400 my-2"></div>

              {/* Delivery Instructions */}
              {printingOrder.deliveryInstructions && (
                <div className="bg-amber-50 border-2 border-dashed border-amber-500 p-2.5 rounded-lg text-left text-xs space-y-1 my-3">
                  <span className="font-sans font-black text-amber-800 uppercase tracking-wide text-[10px] block">
                    ⚠️ {t("KITCHEN NOTE / UWAGI KUCHENNE", "SPECJALNE WSKAZÓWKI / UWAGI")}
                  </span>
                  <p className="text-black font-semibold font-mono italic leading-relaxed text-xs">
                    "{printingOrder.deliveryInstructions}"
                  </p>
                </div>
              )}

              {/* Total prices & payment method */}
              <div className="space-y-1.5 text-right text-xs">
                <div className="flex justify-between text-zinc-600">
                  <span>{t("Subtotal", "Suma częściowa")}:</span>
                  <span className="font-mono">{printingOrder.summary.subtotal.toFixed(2)} zł</span>
                </div>
                {printingOrder.summary.deliveryFee > 0 && (
                  <div className="flex justify-between text-zinc-600">
                    <span>{t("Delivery fee", "Wysyłka")}:</span>
                    <span className="font-mono">{printingOrder.summary.deliveryFee.toFixed(2)} zł</span>
                  </div>
                )}
                {printingOrder.summary.discount > 0 && (
                  <div className="flex justify-between text-red-600 font-bold">
                    <span>{t("Discount", "Rabat")}:</span>
                    <span className="font-mono">-{printingOrder.summary.discount.toFixed(2)} zł</span>
                  </div>
                )}
                <div className="flex justify-between text-sm pt-2 font-black border-t-2 border-double border-zinc-400 text-black font-mono">
                  <span>{t("TOTAL PAID / SUMA", "RAZEM")}:</span>
                  <span>{printingOrder.summary.total.toFixed(2)} PLN</span>
                </div>
              </div>

              <div className="border-t border-dashed border-zinc-400 my-2"></div>

              {/* Payment Method Details */}
              <div className="flex justify-between items-center bg-zinc-55 rounded-lg p-2 text-[10px] font-sans border border-dashed border-zinc-200">
                <span className="text-zinc-600 uppercase font-sans font-bold">{t("Payment Status", "STAN PŁATNOŚCI")}:</span>
                <span className={`px-2 py-0.5 rounded font-black font-mono uppercase ${
                  printingOrder.paymentMethod === 'cod' 
                    ? 'bg-orange-100 text-orange-950' 
                    : 'bg-green-100 text-green-900'
                }`}>
                  {printingOrder.paymentMethod === 'cod' 
                    ? t("PAY ON DELIVERY / COD", "POBRANIE - DO ZAPŁATY") 
                    : `${t("PAID ONLINE", "ZAPŁACONO ONLINE")} (${printingOrder.paymentMethod.toUpperCase()})`}
                </span>
              </div>

              {/* Footer messages */}
              <div className="text-[9px] text-zinc-600 text-center font-sans space-y-0.5 pt-4 border-t border-dashed border-zinc-200">
                <p>*** Dziękujemy za zamówienie! ***</p>
                <p>Mieszany Mieszany Dumpling House</p>
                <p className="text-[8px] font-light">Powered by Molo Control Tower Systems</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
