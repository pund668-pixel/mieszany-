import React, { useState, useEffect } from 'react';
import { Search, Flame, Award, ShoppingCart, Share2, Star, Eye, Check } from 'lucide-react';
import { MenuItem, CartItem } from '../types';
import { useLanguage } from './LanguageContext';
import { ReviewSection } from './ReviewSection';

interface MenuListProps {
  onAddToCart: (item: CartItem) => void;
}

export const MenuList: React.FC<MenuListProps> = ({ onAddToCart }) => {
  const { t } = useLanguage();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Momo');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected dish details modal state
  const [activeDetailsItem, setActiveDetailsItem] = useState<MenuItem | null>(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<{ name: string; extraPrice: number }[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [sharedCode, setSharedCode] = useState(false);

  // Reviews score card map for dishes
  const [reviewStats, setReviewStats] = useState<Record<string, { count: number; avg: number }>>({});

  const fetchMenuAndStats = async () => {
    try {
      setLoading(true);
      const [mRes, rRes] = await Promise.all([
        fetch('/api/menu').then(res => res.json()),
        fetch('/api/reviews').then(res => res.json())
      ]);

      setMenuItems(mRes);

      // Compute statistics
      const stats: Record<string, { count: number; sum: number }> = {};
      rRes.forEach((r: any) => {
        if (!stats[r.dishId]) stats[r.dishId] = { count: 0, sum: 0 };
        stats[r.dishId].count += 1;
        stats[r.dishId].sum += r.rating;
      });

      const processedStats: Record<string, { count: number; avg: number }> = {};
      Object.keys(stats).forEach(dId => {
        processedStats[dId] = {
          count: stats[dId].count,
          avg: Number((stats[dId].sum / stats[dId].count).toFixed(1))
        };
      });
      setReviewStats(processedStats);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenuAndStats();
  }, []);

  const categories = ["Momo", "Kebab & Rolls", "Nepali Food", "Combo Meals", "Drinks", "Desserts", "Pizza", "Burger"];

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = item.category === selectedCategory;
    const itemSearchText = `${item.name} ${item.namePl} ${item.description} ${item.descriptionPl}`.toLowerCase();
    const matchesSearch = itemSearchText.includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenDetails = (item: MenuItem) => {
    setActiveDetailsItem(item);
    setQuantity(1);
    setSharedCode(false);

    // Default configuration for options
    if (item.options && item.options.length > 0) {
      const sizeOpt = item.options.find(o => o.name === 'Size' || o.name === 'Steamer Size' || o.name === 'Quantity' || o.name === 'Base selection' || o.name === 'Style' || o.name === 'Toss Option');
      if (sizeOpt && sizeOpt.choices.length > 0) {
        setSelectedSize(sizeOpt.choices[0].name);
      } else {
        setSelectedSize('');
      }
    } else {
      setSelectedSize('');
    }
    setSelectedOptions([]);
  };

  const handleAddToCartWithConfigurations = () => {
    if (!activeDetailsItem) return;

    onAddToCart({
      menuItem: activeDetailsItem,
      quantity,
      selectedSize: selectedSize || undefined,
      selectedOptions: selectedOptions.length > 0 ? selectedOptions : undefined
    });

    setActiveDetailsItem(null);
  };

  // Toggle multiple optional toppings/features
  const handleToggleOptionChoice = (optionChoice: { name: string; extraPrice: number }) => {
    const exists = selectedOptions.some(o => o.name === optionChoice.name);
    if (exists) {
      setSelectedOptions(prev => prev.filter(o => o.name !== optionChoice.name));
    } else {
      setSelectedOptions(prev => [...prev, optionChoice]);
    }
  };

  const getComputedItemPrice = () => {
    if (!activeDetailsItem) return 0;
    let base = activeDetailsItem.price;

    // Adjust for size
    if (activeDetailsItem.options && selectedSize) {
      const sizeOpt = activeDetailsItem.options.find(o => o.name === 'Size' || o.name === 'Steamer Size' || o.name === 'Quantity' || o.name === 'Base selection' || o.name === 'Style' || o.name === 'Toss Option');
      const choice = sizeOpt?.choices.find(c => c.name === selectedSize);
      if (choice) {
        base += choice.extraPrice;
      }
    }

    // Add general items
    const optionsSum = selectedOptions.reduce((sum, o) => sum + o.extraPrice, 0);
    return (base + optionsSum) * quantity;
  };

  const handleCopyShareLink = (dish: MenuItem) => {
    const text = t(
      `Check out ${dish.name} at Mieszany Mieszany (Złota 44, Warsaw)! Epic Polish Kebab and handcrafted Nepalese Momo!`,
      `Sprawdź ${dish.namePl} w Mieszany Mieszany (Złota 44, Warszawa)! Genialna fuzja polskiego kebaba i nepalskich momo!`
    );
    navigator.clipboard.writeText(`${window.location.origin}/#menu?id=${dish.id}`);
    setSharedCode(true);
    setTimeout(() => setSharedCode(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Search Bar and Categories Tabs */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-zinc-900/40 p-4 rounded-2xl border border-white/5">
        {/* Horizontal scrollable category filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none flex-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2.5 rounded-xl text-xs font-mono uppercase font-bold tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-amber-500 text-black border border-amber-400 font-extrabold shadow-lg shadow-amber-500/10'
                  : 'bg-zinc-900 border border-white/5 text-zinc-400 hover:text-white hover:border-zinc-700'
              }`}
            >
              {cat === 'Momo' ? '🥟 Momo' :
               cat === 'Kebab & Rolls' ? '🌯 Kebab & Rolls' :
               cat === 'Nepali Food' ? '🍲 Nepali Food' :
               cat === 'Combo Meals' ? '🍱 Combos & Kids' :
               cat === 'Drinks' ? '🍹 Drinks' :
               cat === 'Desserts' ? '🍮 Desserts' :
               cat === 'Pizza' ? '🍕 Pizza' : '🍔 Burger'}
            </button>
          ))}
        </div>

        {/* Live Search input */}
        <div className="relative md:w-64">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("Filter gourmet options...", "Szukaj w karcie dań...")}
            className="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 font-sans"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-zinc-900/30 border border-white/5 rounded-2xl h-80 animate-pulse"></div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-zinc-905/30 rounded-2xl border border-white/5 space-y-2">
          <p className="text-sm font-mono text-zinc-500 uppercase">{t("No dishes found on track", "Nie znaleziono dań")}</p>
          <p className="text-xs text-zinc-600 font-sans">{t("Try adjusting your keyword filter.", "Zmień kryteria wyszukiwania.")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredItems.map((dish) => {
            const stats = reviewStats[dish.id];
            return (
              <div
                key={dish.id}
                className="group relative bg-gradient-to-br from-zinc-900/90 to-black rounded-2xl border border-white/5 hover:border-amber-500/20 shadow-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl flex flex-col justify-between"
              >
                {/* Visual Badges container */}
                <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
                  {dish.isPopular && (
                    <span className="bg-amber-500 text-black text-[9px] font-extrabold uppercase font-mono tracking-wider px-2 py-0.5 rounded-full border border-amber-400 shadow flex items-center gap-1">
                      <Award className="w-2.5 h-2.5" />
                      {t("Popular", "Bestseller")}
                    </span>
                  )}
                  {dish.isSpicy && (
                    <span className="bg-red-500 text-white text-[9px] font-extrabold uppercase font-mono tracking-wider px-2 py-0.5 rounded-full border border-red-400 shadow flex items-center gap-1">
                      <Flame className="w-2.5 h-2.5 fill-white animate-pulse" />
                      {t("Spicy", "Ostre")}
                    </span>
                  )}
                </div>

                {/* Media frame */}
                <div 
                  onClick={() => handleOpenDetails(dish)}
                  className="relative h-48 w-full overflow-hidden bg-zinc-950 cursor-pointer"
                >
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent opacity-80" />
                  
                  {/* Reviews summary floating overlay */}
                  {stats && (
                    <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur px-2 py-0.5 rounded-full border border-white/10 flex items-center gap-1">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <span className="text-[10px] text-white font-mono font-bold leading-none">{stats.avg} ({stats.count})</span>
                    </div>
                  )}

                  {/* Eye hover guide */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30 backdrop-blur-xs">
                    <div className="bg-amber-500 text-black px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider shadow-lg flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-black" />
                      {t("View Details & Reviews", "Szczegóły i Opinie")}
                    </div>
                  </div>
                </div>

                {/* Metadata details */}
                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <h3 className="text-white text-base font-bold font-mono group-hover:text-amber-400 transition-colors">
                      {dish.namePl}
                    </h3>
                    <h4 className="text-zinc-500 text-xs font-mono lowercase">
                      {dish.name}
                    </h4>
                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed mt-1">
                      {t(dish.description, dish.descriptionPl)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <span className="text-amber-400 text-lg font-extrabold font-mono font-bold">
                      {dish.price.toFixed(1)} <span className="text-xs font-normal">PLN</span>
                    </span>

                    <button
                      onClick={() => handleOpenDetails(dish)}
                      className="bg-amber-500 hover:bg-amber-600 text-black px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1 group-hover:scale-105 cursor-pointer border border-amber-400"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      {t("Configure", "Wybierz")}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DISH CONFIG DETAILS AND REVIEWS MODAL */}
      {activeDetailsItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div 
            className="bg-zinc-950 border border-amber-500/30 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 shadow-2xl relative animate-in zoom-in-95 duration-200"
            id="dish-details-modal"
          >
            {/* Left Column: Image & Settings */}
            <div className="p-6 space-y-4 border-r border-amber-500/10">
              <button 
                onClick={() => setActiveDetailsItem(null)}
                className="absolute top-4 right-4 md:right-auto md:left-4 z-20 bg-black/80 text-white rounded-full p-1.5 border border-white/25 hover:bg-amber-500 hover:text-black hover:border-amber-500 transition-all cursor-pointer"
              >
                ✕
              </button>

              <div className="relative h-52 sm:h-64 rounded-xl overflow-hidden mt-1 select-none">
                <img 
                  src={activeDetailsItem.image} 
                  alt={activeDetailsItem.name} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold font-mono text-white tracking-tight leading-snug">
                  {activeDetailsItem.namePl}
                </h3>
                <h4 className="text-zinc-500 text-xs font-mono mt-0.5">{activeDetailsItem.name}</h4>
                <p className="text-xs text-zinc-300 leading-normal mt-2">
                  {t(activeDetailsItem.description, activeDetailsItem.descriptionPl)}
                </p>
              </div>

              {/* Dynamic Size & Option Selector */}
              {activeDetailsItem.options && activeDetailsItem.options.map((option) => (
                <div key={option.name} className="space-y-2 border-t border-white/5 pt-3">
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest font-mono">
                    {option.name === 'Size' ? t("Choose size", "Wybierz wielkość") : 
                    option.name === 'Meat Choice' ? t("Meat Selection", "Rodzaj mięsa") : 
                    option.name === 'Steamer Size' ? t("Steamer Size", "Liczba pierożków") : option.name}:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {option.choices.map((choice) => {
                      const isSelected = selectedSize === choice.name;
                      return (
                        <button
                          key={choice.name}
                          type="button"
                          onClick={() => setSelectedSize(choice.name)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all border cursor-pointer ${
                            isSelected 
                              ? 'bg-amber-500/20 text-amber-400 border-amber-500' 
                              : 'bg-zinc-900 border-white/5 text-zinc-400 hover:border-zinc-700'
                          }`}
                        >
                          {choice.name} {choice.extraPrice !== 0 && `(${choice.extraPrice > 0 ? '+' : ''}${choice.extraPrice} zł)`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Extras checkbox lists (Simulated toppings) */}
              <div className="space-y-2 border-t border-white/5 pt-3">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest font-mono">
                  ➕ {t("Optional Add-ons", "Dobierz Dodatki (Opcjonalne)")}:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: t("Extra Garlic Sauce", "Dodatkowy sos czosnkowy"), extraPrice: 2 },
                    { name: t("Crispy Cheese Overlay", "Dodatkowy ciągnący ser"), extraPrice: 2 },
                    { name: t("Extra Kebab Meat Portion", "Podwójne mięso Kebab"), extraPrice: 4 },
                    { name: t("Artisanal Salads Top-up", "Więcej surówek"), extraPrice: 2.5 }
                  ].map((addOn) => {
                    const isSelected = selectedOptions.some(o => o.name === addOn.name);
                    return (
                      <button
                        key={addOn.name}
                        type="button"
                        onClick={() => handleToggleOptionChoice(addOn)}
                        className={`flex justify-between items-center px-2.5 py-1.5 rounded-lg text-left text-[11px] font-sans border transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/50' 
                            : 'bg-zinc-900/60 border-white/5 text-zinc-400 hover:border-zinc-800'
                        }`}
                      >
                        <span>{addOn.name}</span>
                        <span className="font-mono text-[10px] text-zinc-500">+{addOn.extraPrice} zł</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity config and cart push */}
              <div className="border-t border-white/5 pt-4 flex items-center justify-between gap-4">
                <div className="flex items-center bg-zinc-900 border border-white/10 rounded-xl p-1">
                  <button 
                    onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                    className="w-8 h-8 flex items-center justify-center text-white text-base hover:bg-zinc-800 rounded-lg cursor-pointer font-bold select-none"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-mono font-bold text-sm text-white select-none">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(prev => prev + 1)}
                    className="w-8 h-8 flex items-center justify-center text-white text-base hover:bg-zinc-800 rounded-lg cursor-pointer font-bold select-none"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCartWithConfigurations}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-black py-2.5 rounded-xl font-mono font-bold text-xs uppercase flex items-center justify-center gap-1.5 border border-amber-400 cursor-pointer hover:scale-103 transition-all"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{t("Add", "Dodaj")} | {(getComputedItemPrice()).toFixed(1)} PLN</span>
                </button>
              </div>

              {/* Deep Social Share links block */}
              <div className="flex items-center justify-between border-t border-white/5 pt-3">
                <span className="text-[10px] font-bold text-zinc-500 uppercase font-mono">
                  {t("Invite Friends for Momo", "Zaproś znajomych na ucztę")}
                </span>
                <button
                  onClick={() => handleCopyShareLink(activeDetailsItem)}
                  className="text-amber-400 hover:text-amber-300 flex items-center gap-1 text-xs font-mono cursor-pointer"
                >
                  {sharedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-400" />
                      <span className="text-green-400">{t("Copied URL!", "Skopiowano link!")}</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{t("Copy share link", "Kopiuj odnośnik")}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Column: Reviews Board */}
            <div className="p-6 bg-zinc-950/60 overflow-y-auto">
              <ReviewSection dishId={activeDetailsItem.id} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
