import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, Send, User } from 'lucide-react';
import { Review } from '../types';
import { useLanguage } from './LanguageContext';

interface ReviewSectionProps {
  dishId: string;
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({ dishId }) => {
  const { t } = useLanguage();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = async () => {
    try {
      const res = await fetch('/api/reviews');
      if (res.ok) {
        const data = await res.json();
        // Filter reviews for this dish
        const dishReviews = data.filter((r: Review) => r.dishId === dishId);
        setReviews(dishReviews);
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [dishId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dishId,
          name: author.trim() || t("A anonymous food lover", "Anonimowy smakosz"),
          rating,
          comment: comment.trim()
        })
      });

      if (res.ok) {
        setComment('');
        setAuthor('');
        setRating(5);
        fetchReviews(); // Refresh
      }
    } catch (err) {
      console.error("Error submitting review:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const getAverageRating = () => {
    if (reviews.length === 0) return 0;
    const total = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (total / reviews.length).toFixed(1);
  };

  return (
    <div className="mt-6 border-t border-amber-500/10 pt-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold tracking-wide uppercase text-amber-400 font-mono">
          💬 {t("Guest Reviews", "Opinie Gości")} ({reviews.length})
        </h4>
        {reviews.length > 0 && (
          <div className="flex items-center gap-1 bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span className="text-xs font-bold text-amber-300">{getAverageRating()} / 5</span>
          </div>
        )}
      </div>

      {/* Reviews list */}
      {loading ? (
        <div className="text-xs text-gray-500 animate-pulse py-2">
          {t("Loading ratings...", "Ładowanie opinii...")}
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-xs text-gray-400 italic mb-4 py-1">
          {t("No reviews yet for this dish. Be the first to try!", "Brak opinii o tym daniu. Bądź pierwszym, który spróbuje!")}
        </div>
      ) : (
        <div className="space-y-4 max-h-48 overflow-y-auto pr-1 mb-6 custom-scrollbar">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-zinc-900/60 p-3 rounded-lg border border-white/5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-white flex items-center gap-1.5">
                  <User className="w-3 h-3 text-amber-500" />
                  {rev.name}
                </span>
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-2.5 h-2.5 ${
                        i < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-zinc-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed font-sans">{rev.comment}</p>
              <div className="text-[10px] text-zinc-500 text-right">
                {new Date(rev.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Write a review form */}
      <form onSubmit={handleSubmit} className="bg-white/[0.02] p-4 rounded-xl border border-white/5 space-y-3">
        <h5 className="text-xs font-semibold text-white">
          {t("Has it crushed your hunger? Write a review!", "Zaspokoiłeś głód? Oceń to danie!")}
        </h5>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">
              {t("Your Name", "Twoje Imię")}
            </label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder={t("e.g. Raju Pun", "np. Jan Kowalski")}
              className="w-full bg-zinc-900 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">
              {t("Rating", "Ocena")}
            </label>
            <div className="flex items-center gap-1 py-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setRating(i + 1)}
                  className="focus:outline-none"
                >
                  <Star
                    className={`w-5 h-5 transition-transform hover:scale-110 ${
                      i < rating ? 'text-amber-400 fill-amber-400' : 'text-zinc-700'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[10px] text-zinc-400 uppercase font-mono mb-1">
            {t("Your Comment", "Komentarz")}
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t("Taste was incredible, momo was juicy and spicy...", "Smak niesamowity, momo soczyste i wyraziste...")}
            rows={2}
            required
            className="w-full bg-zinc-900 border border-white/10 rounded p-2 text-xs text-white focus:outline-none focus:border-amber-500 resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-500/50 text-black font-semibold uppercase font-mono text-center py-2 rounded text-xs tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Send className="w-3 h-3" />
          {submitting ? t("Submitting...", "Wysyłanie...") : t("Submit Opinion", "Wyślij Opinię")}
        </button>
      </form>
    </div>
  );
};
