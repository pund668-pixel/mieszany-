import React, { useState } from 'react';
import { Calendar, Clock, Users, MessageSquare, Check, ArrowRight } from 'lucide-react';
import { useLanguage } from './LanguageContext';

export const ReservationSection: React.FC = () => {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('18:00');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [reservationCode, setReservationCode] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !date || !time) return;

    setLoading(true);
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, guests, date, time, notes })
      });

      if (res.ok) {
        const data = await res.json();
        setReservationCode(data.id);
        setSuccess(true);
        // Clear fields
        setName('');
        setEmail('');
        setPhone('');
        setNotes('');
        setGuests(2);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const times = ["12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00"];

  return (
    <div id="reservation-card" className="relative bg-zinc-950/80 backdrop-blur-md rounded-2xl border border-amber-500/20 shadow-2xl p-6 sm:p-8 overflow-hidden">
      {/* Background radial highlight */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

      <div className="max-w-xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex bg-amber-500/10 text-amber-400 px-3 py-1 rounded-full text-xs font-mono border border-amber-500/20 uppercase tracking-wider">
            🔱 {t("Table Reservation", "Rezerwacja Stolika")}
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold font-mono text-white tracking-tight">
            {t("Secure a VIP Table", "Zarezerwuj Stolik")}
          </h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto font-sans">
            {t(
              "Dine in luxury with our fusion cuisine. No reservations fees! Get instant SMS & email validation.",
              "Zasmakuj luksusu z naszą kuchnią fusion. Brak opłat rezerwacyjnych! Natychmiastowe potwierdzenie."
            )}
          </p>
        </div>

        {success ? (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-6 text-center space-y-4 animate-in zoom-in-95 duration-300">
            <div className="w-12 h-12 rounded-full bg-amber-500 text-black flex items-center justify-center mx-auto border border-amber-400">
              <Check className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-white font-bold text-sm">
                {t("Table Reservation Submitted!", "Rezerwacja wysłana pomyślnie!")}
              </h4>
              <p className="text-zinc-400 text-xs">
                {t(
                  "We have received your requested date. Our team is preparing your table.",
                  "Otrzymaliśmy Twoje zgłoszenie. Nasz zespół przygotowuje dla Ciebie stolik."
                )}
              </p>
            </div>
            <div className="bg-black/50 py-2.5 px-4 rounded-lg inline-block border border-white/5">
              <span className="text-[10px] text-zinc-500 uppercase font-mono block">
                {t("Reservation PIN", "Kod Rezerwacji")}
              </span>
              <span className="text-amber-400 font-mono font-bold text-lg tracking-widest">{reservationCode}</span>
            </div>
            <button
              onClick={() => setSuccess(false)}
              className="text-amber-400 font-mono text-xs block mx-auto underline hover:text-amber-300"
            >
              {t("Make another reservation", "Zarezerwuj kolejny stolik")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest font-mono mb-1.5">
                  {t("FullName", "Imię i Nazwisko")} *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Raju Pun"
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest font-mono mb-1.5">
                  {t("Phone Number", "Numer Telefonu")} *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +48 732 623 867"
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest font-mono mb-1.5">
                  {t("Email Address", "Adres Email")}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. guest@example.com"
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest font-mono mb-1.5">
                  {t("Guests Count", "Liczba Gości")}
                </label>
                <div className="relative">
                  <Users className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500" />
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 appearance-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                      <option key={num} value={num} className="bg-zinc-950 text-white">
                        {num} {num === 1 ? t("Guest", "Osoba") : t("Guests", "Osoby")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest font-mono mb-1.5">
                  {t("Date Selection", "Wybierz Datę")} *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500 pointer-events-none" />
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest font-mono mb-1.5">
                  {t("Time Slot", "Wybierz Godzinę")} *
                </label>
                <div className="relative">
                  <Clock className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500 pointer-events-none" />
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 appearance-none"
                  >
                    {times.map((tSlot) => (
                      <option key={tSlot} value={tSlot} className="bg-zinc-950 text-white">
                        {tSlot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest font-mono mb-1.5">
                {t("Special Requests / Dietary Specs", "Życzenia Specjalne / Diety")}
              </label>
              <div className="relative">
                <MessageSquare className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500" />
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t("e.g. Chef, make it really spicy! Or Table near window for anniversary...", "np. Uwielbiam potrawy pikantne! Stolik przy oknie dla dwojga.")}
                  rows={2}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 resize-none font-sans"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-500/50 text-black font-extrabold uppercase font-mono py-3.5 rounded-xl text-xs tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                  <span>{t("Processing Reservation...", "Procesowanie rezerwacji...")}</span>
                </>
              ) : (
                <>
                  <span>{t("Reserve Table (No Booking Fees)", "Rezerwuj bez opłat")}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-black" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
