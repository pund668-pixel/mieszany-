import React, { useState, useEffect } from 'react';
import { ShieldCheck, Clock, Award, MapPin, Sparkles, CheckCircle, ChevronRight, Phone } from 'lucide-react';
import { Order } from '../types';
import { useLanguage } from './LanguageContext';

interface LiveTrackingProps {
  order: Order;
  onNewOrder: () => void;
}

export const LiveTracking: React.FC<LiveTrackingProps> = ({ order: initialOrder, onNewOrder }) => {
  const { t } = useLanguage();
  const [order, setOrder] = useState<Order>(initialOrder);

  // Poll status from server to demonstrate real-time mechanics
  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/orders`);
        if (res.ok) {
          const allOrders = await res.json();
          const matched = allOrders.find((o: Order) => o.id === order.id);
          if (matched) {
            setOrder(matched);
          }
        }
      } catch (err) {
        console.error("Failed to poll order tracking details:", err);
      }
    }, 4000); // Poll every 4 seconds

    return () => clearInterval(timer);
  }, [order.id]);

  // Determine active step index
  const getStepIndex = () => {
    switch (order.status) {
      case 'pending': return 0;
      case 'preparing': return 1;
      case 'on_the_way': return 2;
      case 'delivered':
      case 'completed': return 3;
      default: return 0;
    }
  };

  const steps = [
    { title: t("Order Registered", "Zamówienie Przyjęte"), desc: t("Verifying kitchen specs...", "Weryfikacja składników...") },
    { title: t("Cooking Kebab & Momo", "Wypiekanie i Parzenie"), desc: t("Chef is preparing fusion spices...", "Kucharz rozgrzewa piece i parowniki...") },
    { title: t("Warsaw Delivery Transit", "Kurier w Samochodzie"), desc: t("Out for fast Warsaw delivery!", "Pyszne jedzenie pędzi do Ciebie!") },
    { title: t("Arrived Safely!", "Dostarczono! Smacznego!"), desc: t("Enjoy your mixed meal!", "Odbierz jedzenie i daj nam znać, jak smakowało!") }
  ];

  const activeIndex = getStepIndex();

  // Loyalty calculations
  const spentPLN = Math.floor(order.summary.total);
  const pointsEarned = spentPLN; // 1 PLN = 1 point
  const totalPointsAccrued = pointsEarned + 120; // Simulated historic balance

  let tierName = 'Bronze Smakosz';
  let tierColor = 'text-amber-600';
  if (totalPointsAccrued > 400) {
    tierName = 'Himalayan Royalty ✨';
    tierColor = 'text-amber-400';
  } else if (totalPointsAccrued > 200) {
    tierName = 'Golden Kebab Master 🌯';
    tierColor = 'text-amber-500';
  } else if (totalPointsAccrued > 100) {
    tierName = 'Silver Momo Connoisseur 🥟';
    tierColor = 'text-zinc-300';
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 px-2 sm:px-4 py-6">
      {/* Dynamic tracking header */}
      <div className="bg-zinc-900 border border-amber-500/10 rounded-2xl p-6 text-center space-y-3 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl -z-10 pointer-events-none" />

        <div className="inline-flex bg-green-500/15 border border-green-500/30 text-green-400 py-1 px-3 rounded-full text-xs font-mono font-bold tracking-wider animate-pulse uppercase">
          📡 {t("Live Order Status Tracking", "Śledzenie Zamówienia Na Żywo")}
        </div>

        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold font-mono text-white">
            {t("Order Tracking", "Status Dostawy")}: <span className="text-amber-500 font-mono tracking-widest">{order.id}</span>
          </h2>
          <p className="text-zinc-500 text-xs font-sans">
            {t("Calculated Warsaw ETA: 25 - 40 minutes. Polling active core...", "Przewidywany czas dostawy: 25 - 40 minut. Odświeżanie automatyczne...")}
          </p>
        </div>

        {/* Visual progress bar steps */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-6 text-left relative z-10 select-none">
          {steps.map((st, sIdx) => {
            const isCompleted = sIdx < activeIndex;
            const isActive = sIdx === activeIndex;

            return (
              <div 
                key={sIdx} 
                className={`p-3.5 rounded-xl border transition-all ${
                  isActive 
                    ? 'bg-amber-500/10 border-amber-500' 
                    : isCompleted 
                      ? 'bg-zinc-900/60 border-green-500/30' 
                      : 'bg-zinc-950/40 border-white/5 opacity-40'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest">
                    STEP 0{sIdx + 1}
                  </span>
                  {isCompleted ? (
                    <CheckCircle className="w-4 h-4 text-green-500 fill-green-500/10" />
                  ) : isActive ? (
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                  ) : null}
                </div>
                <h4 className={`text-xs font-bold leading-tight font-mono ${isActive ? 'text-amber-500' : isCompleted ? 'text-zinc-300' : 'text-zinc-600'}`}>
                  {st.title}
                </h4>
                <p className="text-[10px] text-zinc-500 mt-1 leading-normal font-sans">{st.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Loyalty point rewards tracker banner */}
      <div className="bg-gradient-to-r from-zinc-900 to-black rounded-2xl border border-white/5 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-left">
          <div className="w-12 h-12 bg-amber-500/10 rounded-xl border border-amber-500/20 text-amber-500 flex items-center justify-center animate-pulse shrink-0">
            <Award className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-mono font-bold text-zinc-400 block tracking-widest">
              🥇 {t("Mieszany Loyalty Program", "Program Lojalnościowy")}
            </span>
            <h4 className="text-white text-sm font-bold font-mono">
              {t("You Earned", "Zyskałeś")} <span className="text-amber-400 font-bold">{pointsEarned}</span> {t("Loyalty Rewards Points!", "punktów lojalnościowych!")}
            </h4>
            <p className="text-[10px] text-zinc-400">
              {t("Spent", "Suma")}: {order.summary.total.toFixed(0)} PLN = {pointsEarned} pts. {t("Your Tier", "Twój status")}: <strong className={tierColor}>{tierName}</strong>
            </p>
          </div>
        </div>

        <div className="bg-black/40 py-2 px-4 rounded-xl text-center border border-white/5">
          <span className="text-[9px] text-zinc-500 uppercase block font-mono">{t("Total points balance", "Łączny stan konta")}</span>
          <span className="text-amber-400 font-mono font-bold text-lg">{totalPointsAccrued} XP</span>
        </div>
      </div>

      {/* Receipt Summary panel */}
      <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6 space-y-4">
        <h3 className="font-mono text-xs uppercase text-amber-400 tracking-wider">
          📄 {t("Your Receipt Summary", "Podsumowanie zamówienia")}
        </h3>

        <div className="space-y-2 border-b border-white/5 pb-4">
          {order.items.map((it, i) => (
            <div key={i} className="flex justify-between text-xs font-sans text-zinc-300">
              <span>
                {it.quantity}x <strong className="text-white font-medium">{it.namePl}</strong>
                {it.selectedSize && <span className="text-zinc-500 text-[10px] ml-1">[{it.selectedSize}]</span>}
              </span>
              <span className="font-mono text-zinc-400">{(it.price * it.quantity).toFixed(1)} zł</span>
            </div>
          ))}
        </div>

        <div className="space-y-1.5 text-xs font-mono text-zinc-400">
          <div className="flex justify-between">
            <span>{t("Receipt Subtotal", "Suma częściowa")}</span>
            <span>{order.summary.subtotal.toFixed(2)} PLN</span>
          </div>
          <div className="flex justify-between">
            <span>{t("Warsaw Transit fee", "Dostawa")}</span>
            <span>{order.summary.deliveryFee === 0 ? t("FREE", "Darmowa") : `${order.summary.deliveryFee.toFixed(2)} PLN`}</span>
          </div>
          {order.summary.discount > 0 && (
            <div className="flex justify-between text-emerald-400 font-bold">
              <span>{t("Redeemed coupon discount", "Naliczony rabat")}</span>
              <span>- {order.summary.discount.toFixed(2)} PLN</span>
            </div>
          )}
          <div className="flex justify-between text-white font-bold text-sm border-t border-white/5 pt-2 mt-2">
            <span>{t("Final Checkout Sum", "Suma łączna")}</span>
            <span className="text-amber-400">{order.summary.total.toFixed(2)} PLN</span>
          </div>
        </div>

        <div className="bg-black/50 p-3.5 rounded-xl border border-white/5 grid grid-cols-2 gap-4 text-xs font-sans text-zinc-400 leading-normal">
          <div>
            <strong className="text-white block mb-0.5 uppercase tracking-wider text-[10px] font-mono">{t("Transit Address", "Adres dostawy")}</strong>
            {order.address || t("Dine-In Reservation", "Stolik w lokalu")}
          </div>
          <div>
            <strong className="text-white block mb-0.5 uppercase tracking-wider text-[10px] font-mono">{t("Need assistance?", "Potrzebujesz pomocy?")}</strong>
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-amber-500" />
              <span className="font-semibold text-white">+48 732 623 867</span>
            </span>
          </div>
        </div>

        <button
          onClick={onNewOrder}
          className="w-full bg-amber-500 hover:bg-amber-600 text-black py-3.5 rounded-xl font-mono font-bold text-xs uppercase flex items-center justify-center gap-1.5 border border-amber-400 cursor-pointer"
        >
          <span>{t("Check menu & order foods again", "Wróć do menu i zamów ponownie")}</span>
          <ChevronRight className="w-4 h-4 text-black" />
        </button>
      </div>
    </div>
  );
};
