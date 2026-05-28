import React from 'react';
import { ShoppingCart, Trash2, ArrowRight, Truck, Info } from 'lucide-react';
import { CartItem } from '../types';
import { useLanguage } from './LanguageContext';

interface CartDrawerProps {
  cart: CartItem[];
  onUpdateQuantity: (index: number, q: number) => void;
  onRemoveItem: (index: number) => void;
  onCheckOut: () => void;
  isOpen: boolean;
  onClose: () => void;
  deliveryFee: number;
  freeDeliveryMin: number;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onCheckOut,
  isOpen,
  onClose,
  deliveryFee,
  freeDeliveryMin
}) => {
  const { t } = useLanguage();

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => {
    let price = item.menuItem.price;

    // Adjust for size
    if (item.menuItem.options && item.selectedSize) {
      const sizeOpt = item.menuItem.options.find(o => o.name === 'Size' || o.name === 'Steamer Size' || o.name === 'Quantity' || o.name === 'Base selection' || o.name === 'Style' || o.name === 'Toss Option');
      const choice = sizeOpt?.choices.find(c => c.name === item.selectedSize);
      if (choice) price += choice.extraPrice;
    }

    // Add general items
    const extrasPrice = item.selectedOptions 
      ? item.selectedOptions.reduce((acc, opt) => acc + opt.extraPrice, 0)
      : 0;

    return sum + ((price + extrasPrice) * item.quantity);
  }, 0);

  const qualifiesForFreeDelivery = subtotal >= freeDeliveryMin;
  const chargedFee = qualifiesForFreeDelivery ? 0 : deliveryFee;
  const total = subtotal + chargedFee;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end">
      {/* Tap outer background to close */}
      <div className="absolute inset-0 -z-10" onClick={onClose} />

      <div 
        className="w-full max-w-[460px] bg-zinc-950 border-l border-amber-500/20 shadow-2xl h-full flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-300"
        id="cart-drawer-container"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-zinc-900 to-black px-6 py-4 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="w-5 h-5 text-amber-500" />
            <h3 className="text-white text-base font-bold font-mono uppercase tracking-wider">
              🛒 {t("Your Order Basket", "Twój Koszyk Zamówień")} ({cart.length})
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-2 rounded-lg transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Items lists */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-black/30">
          {cart.length === 0 ? (
            <div className="text-center py-24 space-y-4">
              <ShoppingCart className="w-12 h-12 text-zinc-700 mx-auto stroke-1" />
              <div className="space-y-1">
                <p className="font-mono text-zinc-500 uppercase text-xs">{t("Your basket is empty", "Koszyk jest pusty")}</p>
                <p className="text-[11px] text-zinc-600 font-sans">
                  {t("Fill it with Nepalese hot Dumplings & Kebabs!", "Wypełnij go pysznym kebabem i pierożkami momo!")}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Delivery progress bar check */}
              <div className="bg-zinc-900/60 p-4 rounded-xl border border-white/5 space-y-1">
                <div className="flex justify-between text-xs font-mono font-bold">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-amber-500" />
                    {qualifiesForFreeDelivery 
                      ? t("🎉 Free delivery unlocked!", "🎉 Darmowa dostawa odblokowana!") 
                      : t("🚚 Free delivery threshold", "🚚 Brak dostawy gratis")}
                  </span>
                  <span className="text-white">
                    {subtotal.toFixed(0)} / {freeDeliveryMin} PLN
                  </span>
                </div>
                {!qualifiesForFreeDelivery && (
                  <p className="text-[10px] text-zinc-400">
                    {t("Add", "Dodaj")} <strong className="text-amber-400">{(freeDeliveryMin - subtotal).toFixed(0)} PLN</strong> {t("worth of food to save on delivery fees!", "więcej potraw, aby odblokować darmowy transport!")}
                  </p>
                )}
                <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden mt-1.5">
                  <div 
                    className="bg-amber-500 h-full rounded-full transition-all duration-300" 
                    style={{ width: `${Math.min(100, (subtotal / freeDeliveryMin) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Cart contents */}
              <div className="space-y-3">
                {cart.map((item, idx) => {
                  let itemPrice = item.menuItem.price;
                  if (item.menuItem.options && item.selectedSize) {
                    const sizeOpt = item.menuItem.options.find(o => o.name === 'Size' || o.name === 'Steamer Size' || o.name === 'Quantity' || o.name === 'Base selection' || o.name === 'Style' || o.name === 'Toss Option');
                    const choice = sizeOpt?.choices.find(c => c.name === item.selectedSize);
                    if (choice) itemPrice += choice.extraPrice;
                  }
                  const extrasSum = item.selectedOptions 
                    ? item.selectedOptions.reduce((acc, o) => acc + o.extraPrice, 0)
                    : 0;

                  const calculatedUnitCost = itemPrice + extrasSum;

                  return (
                    <div 
                      key={idx} 
                      className="bg-zinc-900 border border-white/5 rounded-xl p-3 flex gap-3 hover:border-amber-500/10 transition-colors"
                    >
                      <img 
                        src={item.menuItem.image} 
                        alt={item.menuItem.name} 
                        className="w-14 h-14 rounded-lg object-cover border border-white/10 shrink-0"
                        referrerPolicy="no-referrer"
                      />

                      <div className="flex-1 flex flex-col justify-between select-none">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold font-mono text-white leading-normal">
                              {item.menuItem.namePl}
                            </span>
                            <button
                              onClick={() => onRemoveItem(idx)}
                              className="text-zinc-500 hover:text-red-400 p-0.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          
                          {item.selectedSize && (
                            <span className="bg-amber-500/10 text-amber-400 text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded mr-2 inline-block">
                              {item.selectedSize}
                            </span>
                          )}

                          {item.selectedOptions && item.selectedOptions.length > 0 && (
                            <div className="text-[10px] text-zinc-500 mt-1 pl-1 border-l border-amber-500/30">
                              + {item.selectedOptions.map(o => o.name).join(", ")}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-2.5">
                          <span className="font-mono text-sm font-bold text-white">
                            {(calculatedUnitCost * item.quantity).toFixed(1)} zł
                          </span>

                          <div className="flex items-center bg-zinc-950 border border-white/10 rounded-lg p-0.5">
                            <button 
                              onClick={() => onUpdateQuantity(idx, Math.max(1, item.quantity - 1))}
                              className="w-6 h-6 flex items-center justify-center text-xs text-white hover:bg-zinc-800 rounded font-bold cursor-pointer"
                            >
                              -
                            </button>
                            <span className="w-6 text-center font-mono text-xs text-zinc-300 font-bold">{item.quantity}</span>
                            <button 
                              onClick={() => onUpdateQuantity(idx, item.quantity + 1)}
                              className="w-6 h-6 flex items-center justify-center text-xs text-white hover:bg-zinc-800 rounded font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Footer computations */}
        {cart.length > 0 && (
          <div className="bg-zinc-900 border-t border-white/5 p-6 space-y-4">
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between text-zinc-400">
                <span>{t("Subtotal Cost", "Suma częściowa")}</span>
                <span>{subtotal.toFixed(2)} PLN</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>{t("Delivery Warsaw Fee", "Dostawa (Warszawa)")}</span>
                <span>{chargedFee === 0 ? t("FREE", "Darmowa") : `${chargedFee.toFixed(2)} PLN`}</span>
              </div>
              <div className="flex justify-between text-white font-bold text-base border-t border-white/5 pt-2">
                <span>{t("Total Amount", "Suma łączna")}</span>
                <span className="text-amber-400">{total.toFixed(2)} PLN</span>
              </div>
            </div>

            <button
              onClick={onCheckOut}
              className="w-full bg-amber-500 hover:bg-amber-600 text-black py-3.5 rounded-xl font-mono font-bold text-xs uppercase flex items-center justify-center gap-1.5 border border-amber-400 cursor-pointer"
            >
              <span>{t("Proceed to checkout", "Przejdź do kasy")}</span>
              <ArrowRight className="w-4 h-4 text-black" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
