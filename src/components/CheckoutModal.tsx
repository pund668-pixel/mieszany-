import React, { useState, useEffect } from 'react';
import { CreditCard, Check, ShieldCheck, Ticket, AlertCircle, ArrowRight } from 'lucide-react';
import { CartItem, Order, Coupon, TableReservation } from '../types';
import { useLanguage } from './LanguageContext';

interface CheckoutModalProps {
  cart: CartItem[];
  deliveryFee: number;
  freeDeliveryMin: number;
  onClose: () => void;
  onOrderSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  cart,
  deliveryFee,
  freeDeliveryMin,
  onClose,
  onOrderSuccess
}) => {
  const { t } = useLanguage();

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [type, setType] = useState<'delivery' | 'pickup' | 'dine-in'>('delivery');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card' | 'blik' | 'apple_google_pay' | 'transfer'>('blik');

  // Credit Card Form Fields
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  // Discount Codes
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccessMsg, setCouponSuccessMsg] = useState('');

  const [submitting, setSubmitting] = useState(false);

  // Computations
  const subtotal = cart.reduce((sum, item) => {
    let price = item.menuItem.price;
    if (item.menuItem.options && item.selectedSize) {
      const sizeOpt = item.menuItem.options.find(o => o.name === 'Size' || o.name === 'Steamer Size' || o.name === 'Quantity' || o.name === 'Base selection' || o.name === 'Style' || o.name === 'Toss Option');
      const choice = sizeOpt?.choices.find(c => c.name === item.selectedSize);
      if (choice) price += choice.extraPrice;
    }
    const extrasPrice = item.selectedOptions ? item.selectedOptions.reduce((acc, opt) => acc + opt.extraPrice, 0) : 0;
    return sum + ((price + extrasPrice) * item.quantity);
  }, 0);

  const isFreeDelivery = subtotal >= freeDeliveryMin || type !== 'delivery';
  const finalDeliveryFee = isFreeDelivery ? 0 : deliveryFee;

  const discountPercent = appliedCoupon ? appliedCoupon.discountPercent : 0;
  const discountAmount = subtotal * (discountPercent / 100);
  const total = subtotal + finalDeliveryFee - discountAmount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponError('');
    setCouponSuccessMsg('');

    try {
      const res = await fetch('/api/coupons');
      if (res.ok) {
        const coupons: Coupon[] = await res.json();
        const found = coupons.find(c => c.code === couponCode.toUpperCase().trim());
        if (found) {
          setAppliedCoupon(found);
          setCouponSuccessMsg(t(
            `🎉 Code applied! ${found.discountPercent}% off applied.`,
            `🎉 Kod zaakceptowany! Naliczono ${found.discountPercent}% zniżki.`
          ));
        } else {
          setCouponError(t("Invalid or expired coupon code.", "Nieprawidłowy lub przeterminowany kod rabatowy."));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || (type === 'delivery' && !address)) return;

    setSubmitting(true);

    const orderPayload = {
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      items: cart.map(item => {
        let price = item.menuItem.price;
        if (item.menuItem.options && item.selectedSize) {
          const sOpt = item.menuItem.options.find(o => o.name === 'Size' || o.name === 'Steamer Size' || o.name === 'Quantity' || o.name === 'Base selection' || o.name === 'Style' || o.name === 'Toss Option');
          const choice = sOpt?.choices.find(c => c.name === item.selectedSize);
          if (choice) price += choice.extraPrice;
        }
        return {
          menuItemId: item.menuItem.id,
          name: item.menuItem.name,
          namePl: item.menuItem.namePl,
          quantity: item.quantity,
          price: price,
          selectedSize: item.selectedSize,
          selectedOptions: item.selectedOptions
        };
      }),
      summary: {
        subtotal,
        deliveryFee: finalDeliveryFee,
        discount: discountAmount,
        total
      },
      type,
      address: type === 'delivery' ? address : undefined,
      deliveryInstructions: instructions || undefined,
      paymentMethod,
      status: 'pending'
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      if (res.ok) {
        const createdOrder: Order = await res.json();
        onOrderSuccess(createdOrder);
      }
    } catch (err) {
      console.error("Order error", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div 
        className="bg-zinc-950 border border-amber-500/20 rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto grid grid-cols-1 lg:grid-cols-5 shadow-2xl relative animate-in zoom-in-95 duration-200"
        id="checkout-modal-container"
      >
        {/* Left Columns form info */}
        <form onSubmit={handlePlaceOrder} className="lg:col-span-3 p-6 space-y-4 border-r border-amber-500/10">
          <button 
            type="button" 
            onClick={onClose}
            className="absolute top-4 right-4 text-zinc-500 hover:text-white"
          >
            ✕
          </button>

          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-bold font-mono text-white flex items-center gap-2">
              📋 {t("Complete Your Details", "Dokończ Zamówienie")}
            </h3>
            <p className="text-zinc-500 text-xs font-sans">
              {t("Enter transport details and authenticate transaction.", "Wprowadź szczegóły dostawy oraz płatności.")}
            </p>
          </div>

          {/* Selector of transit type */}
          <div className="grid grid-cols-3 gap-2 bg-zinc-900/60 p-1 rounded-xl border border-white/5 font-mono text-xs font-bold uppercase select-none">
            {(['delivery', 'pickup', 'dine-in'] as const).map(mType => (
              <button
                key={mType}
                type="button"
                onClick={() => setType(mType)}
                className={`py-2 rounded-lg transition-all text-center cursor-pointer ${
                  type === mType 
                    ? 'bg-amber-500 text-black font-extrabold' 
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {mType === 'delivery' ? t("Delivery", "Dostawa") : mType === 'pickup' ? t("Pickup", "Odbiór") : t("Dine-in", "W lokalu")}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Your Name", "Imię i Nazwisko")} *</label>
              <input 
                type="text" 
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jan Kowalski"
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Phone Number", "Numer Telefonu")} *</label>
              <input 
                type="tel" 
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+48 732 623 867"
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Email Address", "Adres Email")}</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rajupun002@gmail.com"
              className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Delivery Warsaw Address Details */}
          {type === 'delivery' && (
            <div className="animate-in fade-in duration-200">
              <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Delivery Warsaw Address", "Adres Dostawy (Warszawa i okolice)")} *</label>
              <input 
                type="text" 
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Złota 44, Warsaw, Floor 33"
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          )}

          <div>
            <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">{t("Courier Notepad Instructions", "Instrukcje kurierskie / komentarz")}</label>
            <textarea 
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder={t("e.g. Ring block bell 22, leave at reception.", "np. Zadzwoń pod domofon 12, zostaw u ochroniarza.")}
              rows={2}
              className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 resize-none font-sans"
            />
          </div>

          {/* Secure Stripe payments panel choice */}
          <div className="space-y-2 border-t border-white/5 pt-4">
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest font-mono">
              💳 {t("Select Payment Gateway", "Wybierz Sposób Płatności")}:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { id: 'blik', name: 'BLIK', info: 'Fast mobile keys' },
                { id: 'card', name: t("Debit Card", "Karta Płatności"), info: 'Secure via Stripe' },
                { id: 'apple_google_pay', name: 'Apple / Google Pay', info: 'Instant touch pay' },
                { id: 'transfer', name: t("Bank Link", "Przelew"), info: 'Fast online transfers' },
                { id: 'cod', name: t("On Delivery (COD)", "Za pobraniem"), info: 'Cash or card on arrival' }
              ].map((pay) => (
                <button
                  key={pay.id}
                  type="button"
                  onClick={() => setPaymentMethod(pay.id as any)}
                  className={`px-3 py-2.5 rounded-xl border flex flex-col justify-between items-start text-left cursor-pointer transition-all ${
                    paymentMethod === pay.id 
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500' 
                      : 'bg-zinc-900/40 border-white/5 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <span className="text-xs font-mono font-bold leading-tight uppercase">{pay.name}</span>
                  <span className="text-[9px] text-zinc-500 mt-0.5 leading-none">{pay.info}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Stripe Simulated fields if Card selected */}
          {paymentMethod === 'card' && (
            <div className="p-4 bg-zinc-900/60 rounded-xl border border-white/5 space-y-3 mt-4 animate-in slide-in-from-bottom duration-200">
              <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-300 font-mono">
                <CreditCard className="w-4 h-4 text-amber-500 animate-pulse" />
                <span>SECURE PAYMENT VIA STRIPE GATEWAY</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[9px] text-zinc-500 font-mono uppercase mb-0.5">Card Number</label>
                  <input
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4000 1234 5678 9010"
                    maxLength={19}
                    className="w-full bg-black border border-white/10 rounded-lg p-2 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] text-zinc-500 font-mono uppercase mb-0.5">Exp Code</label>
                  <input
                    type="text"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="MM/YY"
                    maxLength={5}
                    className="w-full bg-black border border-white/10 rounded-lg p-2 text-xs text-white font-mono text-center"
                  />
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Right Columns items summary */}
        <div className="lg:col-span-2 p-6 bg-zinc-950/40 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="text-xs font-mono font-bold uppercase text-amber-400 tracking-wider">
              📦 {t("Order Summary", "Podsumowanie Zamówienia")}
            </h4>

            {/* List items */}
            <div className="space-y-3 max-h-[25vh] overflow-y-auto pr-1 custom-scrollbar">
              {cart.map((item, idx) => {
                let p = item.menuItem.price;
                if (item.menuItem.options && item.selectedSize) {
                  const sOpt = item.menuItem.options.find(o => o.name === 'Size' || o.name === 'Steamer Size' || o.name === 'Quantity' || o.name === 'Base selection' || o.name === 'Style' || o.name === 'Toss Option');
                  const choice = sOpt?.choices.find(c => c.name === item.selectedSize);
                  if (choice) p += choice.extraPrice;
                }
                const extras = item.selectedOptions ? item.selectedOptions.reduce((sum, o) => sum + o.extraPrice, 0) : 0;
                const unitPrice = p + extras;

                return (
                  <div key={idx} className="flex justify-between items-start text-xs border-b border-white/5 pb-2">
                    <div className="space-y-0.5">
                      <span className="font-semibold text-zinc-100">{item.quantity}x {item.menuItem.namePl}</span>
                      {item.selectedSize && <span className="block text-[10px] text-zinc-500">{item.selectedSize}</span>}
                      {item.selectedOptions && item.selectedOptions.length > 0 && (
                        <span className="block text-[10px] text-amber-400/80 leading-snug">
                          + {item.selectedOptions.map(o => o.name).join(", ")}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-zinc-300">{(unitPrice * item.quantity).toFixed(1)} zł</span>
                  </div>
                );
              })}
            </div>

            {/* Coupons Form */}
            <div className="border-t border-white/5 pt-4 space-y-2 select-none">
              <label className="block text-[10px] text-zinc-400 uppercase font-mono">{t("Promo Coupons", "Masz Kod Rabatowy?")}</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder={t("e.g. MIESZANY10", "np. MOMOLOVE")}
                  className="bg-zinc-900 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none flex-1 font-mono uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="bg-zinc-800 hover:bg-amber-500 text-zinc-300 hover:text-black hover:font-bold px-3 py-1.5 rounded-lg text-xs font-mono uppercase cursor-pointer"
                >
                  {t("Apply", "Dodaj")}
                </button>
              </div>

              {couponError && <p className="text-[10px] text-red-400 flex items-center gap-1 mt-1 font-mono"><AlertCircle className="w-3 h-3" /> {couponError}</p>}
              {couponSuccessMsg && <p className="text-[10px] text-green-400 flex items-center gap-1 mt-1 font-mono">{couponSuccessMsg}</p>}
            </div>
          </div>

          {/* Computations totals */}
          <div className="border-t border-white/5 pt-4 space-y-4">
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between text-zinc-400">
                <span>{t("Subtotal Cost", "Suma częściowa")}</span>
                <span>{subtotal.toFixed(2)} PLN</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>{t("Delivery Moscow Warsaw", "Koszt Dostawy")}</span>
                <span>{finalDeliveryFee === 0 ? t("FREE", "Darmowa") : `${finalDeliveryFee.toFixed(2)} PLN`}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-emerald-400">
                  <span>{t("Discount", "Zniżka")} ({appliedCoupon.discountPercent}%)</span>
                  <span>- {discountAmount.toFixed(2)} PLN</span>
                </div>
              )}
              <div className="flex justify-between text-white font-bold text-lg border-t border-white/5 pt-2">
                <span>{t("Final Total", "Do zapłaty")}</span>
                <span className="text-amber-400">{total.toFixed(2)} PLN</span>
              </div>
            </div>

            <div className="bg-emerald-500/5 text-emerald-400 text-[10px] rounded-xl border border-emerald-500/25 p-3 flex items-start gap-1.5">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5 animate-pulse" />
              <div>
                <span className="font-bold uppercase block tracking-wider text-[9px] font-mono">
                  {t("Stripe Verified payment", "Płatność Stripe Bezpieczna")}
                </span>
                <span>
                  {t(
                    "Your payment credentials are processed securely using modern SSL handshakes.",
                    "Twoje dane transakcji są szyfrowane i zabezpieczone nowoczesnym certyfikatem SSL."
                  )}
                </span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={submitting || cart.length === 0}
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-500/30 text-black py-4 rounded-xl font-mono font-bold text-xs uppercase flex items-center justify-center gap-2 border border-amber-400 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{submitting ? t("Processing Checkout...", "Zamawianie...") : t("Confirm & Authorize Payment", "Autoryzuj Płatność")}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
