import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Star } from 'lucide-react';
import { BOTTLE_PRODUCTS, COUNTRY_MOTIFS } from '../data/products';
import { TranslationBundle } from '../i18n/translations';
import { OperationType, db, handleFirestoreError, signInWithGoogle } from '../lib/firebase';
import { LanguageCode, ProductReview } from '../types/shop';

interface ReviewsSectionProps {
  user: User | null;
  reviews: ProductReview[];
  lang: LanguageCode;
  t: TranslationBundle;
  hasPurchased: boolean;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({
  user,
  reviews,
  lang,
  t,
  hasPurchased,
}) => {
  const allProductOptions = [
    ...COUNTRY_MOTIFS.map((m) => ({ id: m.productId, title: m.countryNames[lang] })),
    ...BOTTLE_PRODUCTS.map((b) => ({ id: b.id, title: b.name[lang] })),
  ];

  const [selectedProductId, setSelectedProductId] = useState(allProductOptions[0].id);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || comment.trim().length < 3) return;

    const chosen =
      allProductOptions.find((p) => p.id === selectedProductId) ?? allProductOptions[0];
    const reviewId = `rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    setSubmitting(true);
    try {
      await setDoc(doc(db, 'reviews', reviewId), {
        reviewId,
        userId: user.uid,
        authorName: (user.displayName || 'Verifizierter Kunde').slice(0, 80),
        productId: chosen.id,
        productTitle: chosen.title.slice(0, 120),
        rating,
        comment: comment.trim().slice(0, 800),
        language: lang,
        verifiedPurchase: hasPurchased,
        createdAt: serverTimestamp(),
      });
      setComment('');
      setRating(5);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reviews/${reviewId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="bewertungen" className="py-16 md:py-20 border-t border-[#E4DAC9] bg-[#F1EAE0]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#4D4237] tracking-tight">
              {t.reviews.title}
            </h2>
            <p className="mt-2 text-base text-[#786B5D]">{t.reviews.subtitle}</p>
          </div>

          <div className="flex items-center gap-6 bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl px-6 py-4 self-start">
            <div>
              <p className="text-xs text-[#786B5D]">{t.reviews.averageRating}</p>
              <p className="font-display text-3xl font-semibold text-[#4D4237] tabular-nums">
                {avgRating} / 5
              </p>
            </div>
            <div className="h-8 w-px bg-[#E2D8C7]" />
            <div>
              <p className="text-xs text-[#786B5D]">{t.reviews.totalReviews}</p>
              <p className="font-display text-3xl font-semibold text-[#4D4237] tabular-nums">
                {reviews.length}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Write review */}
          <div className="lg:col-span-4 bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-6 h-fit">
            <h3 className="font-display text-2xl font-semibold text-[#4D4237] mb-4">
              {t.reviews.writeReview}
            </h3>

            {!user ? (
              <div className="space-y-4">
                <p className="text-sm text-[#786B5D]">{t.reviews.signInToReview}</p>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#64765F] text-[#FDFBF7] text-sm font-medium hover:bg-[#566752]"
                >
                  {t.checkout.signInGoogle}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs text-[#786B5D] mb-1">
                    {t.reviews.selectProduct}
                  </label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F6F1E7] border border-[#DFD5C5] rounded-xl text-[#4D4237]"
                  >
                    {allProductOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs text-[#786B5D] mb-1.5">
                    {t.reviews.ratingLabel}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1.5 rounded-lg hover:bg-[#F3ECE0]"
                        aria-label={`${star} Sterne`}
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= rating
                              ? 'fill-[#C59B4E] text-[#C59B4E]'
                              : 'text-[#CFC3B0]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <textarea
                    required
                    minLength={3}
                    maxLength={800}
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={t.reviews.commentPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F6F1E7] border border-[#DFD5C5] rounded-xl text-[#4D4237] placeholder:text-[#A39686] focus:outline-none focus:ring-2 focus:ring-[#8FA289]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#64765F] text-[#FDFBF7] text-sm font-medium hover:bg-[#566752] disabled:opacity-60"
                >
                  {t.reviews.submitReview}
                </button>
              </form>
            )}
          </div>

          {/* Reviews Grid */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            {reviews.length === 0 ? (
              <div className="md:col-span-2 bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-8 text-center text-sm text-[#786B5D]">
                Sei die erste Person, die eine Produktbewertung veröffentlicht.
              </div>
            ) : (
              reviews.map((rev) => (
                <article
                  key={rev.reviewId}
                  className="bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-4 h-4 ${
                              idx < rev.rating
                                ? 'fill-[#C59B4E] text-[#C59B4E]'
                                : 'text-[#DFD5C5]'
                            }`}
                          />
                        ))}
                      </div>
                      {rev.verifiedPurchase && (
                        <span className="text-xs text-[#64765F] font-medium">
                          {t.reviews.verified}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#786B5D] mb-2">{rev.productTitle}</p>
                    <p className="text-sm text-[#4D4237] leading-relaxed">{rev.comment}</p>
                  </div>

                  <div className="pt-3 border-t border-[#EFE7D8] flex items-center justify-between text-xs text-[#786B5D]">
                    <span className="font-medium text-[#4D4237]">{rev.authorName}</span>
                    {rev.createdAtIso && (
                      <span>{new Date(rev.createdAtIso).toLocaleDateString('de-DE')}</span>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
