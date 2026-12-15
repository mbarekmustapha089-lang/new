import React from 'react';
import { Plus } from 'lucide-react';
import {
  BOTTLE_PRODUCTS,
  COUNTRY_MOTIFS,
  FREE_SHIPPING_THRESHOLD,
  SCENT_OPTIONS,
  formatEuro,
} from '../data/products';
import { TranslationBundle } from '../i18n/translations';
import { CartItem, CountryMotifId, LanguageCode } from '../types/shop';
import { ProductImage } from './ProductImage';

interface PersonalizedRecommendationsProps {
  lang: LanguageCode;
  t: TranslationBundle;
  cart: CartItem[];
  subtotal: number;
  selectedMotifId: CountryMotifId;
  onAddToCart: (item: Omit<CartItem, 'cartItemId'>) => void;
}

export const PersonalizedRecommendations: React.FC<PersonalizedRecommendationsProps> = ({
  lang,
  t,
  cart,
  subtotal,
  selectedMotifId,
  onAddToCart,
}) => {
  const needsForFreeShipping = subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD;

  // Pick 3 personalized items based on user context
  const recommendedBottles = BOTTLE_PRODUCTS.filter(
    (b) => !cart.some((c) => c.productId === b.id)
  ).slice(0, 2);

  const fallbackBottles =
    recommendedBottles.length >= 2 ? recommendedBottles : BOTTLE_PRODUCTS.slice(0, 2);

  const matchingMotif =
    COUNTRY_MOTIFS.find((m) => m.id === selectedMotifId) ?? COUNTRY_MOTIFS[0];

  const complementaryMotif =
    COUNTRY_MOTIFS.find(
      (m) => m.id !== matchingMotif.id && !cart.some((c) => c.productId === m.productId)
    ) ?? COUNTRY_MOTIFS[1];

  const defaultScentName =
    SCENT_OPTIONS.find((s) => s.id === complementaryMotif.scentDefault)?.names[lang] ??
    SCENT_OPTIONS[0].names[lang];

  return (
    <section className="py-14 border-t border-[#E4DAC9]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-8">
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#4D4237]">
            {t.recommendations.title}
          </h2>
          <p className="mt-1.5 text-sm text-[#786B5D]">
            {needsForFreeShipping ? t.recommendations.reasonCartBoost : t.recommendations.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {fallbackBottles.map((bottle) => (
            <div
              key={bottle.id}
              className="bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-4 flex items-center gap-4"
            >
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F3ECE0] shrink-0">
                <ProductImage
                  src={bottle.imageUrl}
                  alt={bottle.name[lang]}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-[#786B5D] truncate">
                  {t.recommendations.reasonCountryMatch}
                </p>
                <h3 className="font-display text-base font-semibold text-[#4D4237] truncate mt-0.5">
                  {bottle.name[lang]}
                </h3>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#64765F] tabular-nums">
                    {formatEuro(bottle.unitPrice)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onAddToCart({
                        productId: bottle.id,
                        category: 'bottle_perfume',
                        title: bottle.name[lang],
                        scent: SCENT_OPTIONS[0].names[lang],
                        unitPrice: bottle.unitPrice,
                        quantity: 1,
                        imageUrl: bottle.imageUrl,
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#EDE5D6] text-[#4D4237] hover:bg-[#E2D6C3] transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.catalog.addToCart}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Complementary Country Hanger */}
          <div className="bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-4 flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl bg-[#F3ECE0] flex items-center justify-center shrink-0 border border-[#DFD5C5]">
              <span className="font-display text-lg font-semibold text-[#4D4237]">
                {complementaryMotif.countryNames[lang].slice(0, 2).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-[#786B5D] truncate">
                {t.recommendations.reasonDefault}
              </p>
              <h3 className="font-display text-base font-semibold text-[#4D4237] truncate mt-0.5">
                {complementaryMotif.countryNames[lang]}
              </h3>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#64765F] tabular-nums">
                  {formatEuro(complementaryMotif.unitPrice)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onAddToCart({
                      productId: complementaryMotif.productId,
                      category: 'hanging_card',
                      title: complementaryMotif.countryNames[lang],
                      motifId: complementaryMotif.id,
                      scent: defaultScentName,
                      unitPrice: complementaryMotif.unitPrice,
                      quantity: 5,
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#EDE5D6] text-[#4D4237] hover:bg-[#E2D6C3] transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>5x</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
