import React, { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { BOTTLE_PRODUCTS, COUNTRY_MOTIFS, SCENT_OPTIONS, formatEuro } from '../data/products';
import { TranslationBundle } from '../i18n/translations';
import { CartItem, CountryMotifId, LanguageCode } from '../types/shop';
import { CountryMotifArtwork } from './CountryMotifArtwork';
import { ProductImage } from './ProductImage';

interface CatalogSectionProps {
  lang: LanguageCode;
  t: TranslationBundle;
  onAddToCart: (item: Omit<CartItem, 'cartItemId'>) => void;
  onSelectMotifForStudio: (motifId: CountryMotifId) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  lang,
  t,
  onAddToCart,
  onSelectMotifForStudio,
}) => {
  const [filter, setFilter] = useState<'all' | 'cards' | 'bottles'>('all');
  const [selectedScents, setSelectedScents] = useState<Record<string, string>>({});
  const [recentlyAdded, setRecentlyAdded] = useState<string | null>(null);

  const getScentLabel = (scentId: string) => {
    const found = SCENT_OPTIONS.find((s) => s.id === scentId) ?? SCENT_OPTIONS[0];
    return found.names[lang];
  };

  const triggerAddedFeedback = (id: string) => {
    setRecentlyAdded(id);
    window.setTimeout(() => {
      setRecentlyAdded((prev) => (prev === id ? null : prev));
    }, 1200);
  };

  const showCards = filter === 'all' || filter === 'cards';
  const showBottles = filter === 'all' || filter === 'bottles';

  return (
    <section id="kollektion" className="py-16 md:py-20 border-t border-[#E4DAC9]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header + Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#4D4237] tracking-tight">
              {t.catalog.sectionTitle}
            </h2>
            <p className="mt-2 text-base text-[#786B5D] leading-relaxed">
              {t.catalog.sectionSubtitle}
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-[#EDE5D6] rounded-xl border border-[#DFD5C5] self-start"
            role="tablist"
          >
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                filter === 'all'
                  ? 'bg-[#FDFBF7] text-[#4D4237] shadow-sm'
                  : 'text-[#786B5D] hover:text-[#4D4237]'
              }`}
            >
              {t.catalog.tabAll}
            </button>
            <button
              type="button"
              onClick={() => setFilter('cards')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                filter === 'cards'
                  ? 'bg-[#FDFBF7] text-[#4D4237] shadow-sm'
                  : 'text-[#786B5D] hover:text-[#4D4237]'
              }`}
            >
              {t.catalog.tabCards}
            </button>
            <button
              type="button"
              onClick={() => setFilter('bottles')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                filter === 'bottles'
                  ? 'bg-[#FDFBF7] text-[#4D4237] shadow-sm'
                  : 'text-[#786B5D] hover:text-[#4D4237]'
              }`}
            >
              {t.catalog.tabBottles}
            </button>
          </div>
        </div>

        {/* 0,70 € Country Motif Cards */}
        {showCards && (
          <div id="laender-motive" className="mb-14">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {COUNTRY_MOTIFS.map((motif) => {
                const chosenScentId = selectedScents[motif.productId] || motif.scentDefault;
                const chosenScentName = getScentLabel(chosenScentId);
                const isAdded = recentlyAdded === motif.productId;
                const isSoldOut = motif.id !== 'deutschland';

                return (
                  <article
                    key={motif.productId}
                    className="group bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-6 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div>
                      <div className="bg-[#F3ECE0] rounded-xl aspect-[4/3] flex items-center justify-center mb-5 overflow-hidden">
                        {motif.imageUrl ? (
                          <ProductImage
                            src={motif.imageUrl}
                            alt={`${motif.countryNames[lang]} – personalisierter Auto-Duftanhänger mit Ländermotiv`}
                            className="w-full h-full object-contain p-3 mix-blend-multiply"
                          />
                        ) : (
                          <CountryMotifArtwork
                            motifId={motif.id}
                            scentName={chosenScentName}
                            compact
                          />
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#786B5D] mb-1.5">
                        <span>{isSoldOut ? 'Ausverkauft' : t.catalog.cardBadge}</span>
                      </div>

                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-display text-xl font-semibold text-[#4D4237]">
                          {motif.countryNames[lang]}
                        </h3>
                        <span className="text-base font-semibold text-[#64765F] tabular-nums whitespace-nowrap">
                          {formatEuro(motif.unitPrice)}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-[#786B5D]">
                        {motif.motifSubtitle[lang]}
                      </p>

                      <div className="mt-4">
                        <label
                          htmlFor={`scent-${motif.productId}`}
                          className="block text-xs text-[#786B5D] mb-1.5"
                        >
                          {t.catalog.selectScent}
                        </label>
                        <select
                          id={`scent-${motif.productId}`}
                          value={chosenScentId}
                          onChange={(e) =>
                            setSelectedScents((prev) => ({
                              ...prev,
                              [motif.productId]: e.target.value,
                            }))
                          }
                          className="w-full px-3 py-2 text-sm bg-[#F6F1E7] border border-[#DFD5C5] rounded-xl text-[#4D4237] focus:outline-none focus:ring-2 focus:ring-[#8FA289]"
                        >
                          {SCENT_OPTIONS.map((scent) => (
                            <option key={scent.id} value={scent.id}>
                              {scent.names[lang]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#EFE7D8] flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => {
                          if (isSoldOut) return;
                          onAddToCart({
                            productId: motif.productId,
                            category: 'hanging_card',
                            title: motif.countryNames[lang],
                            motifId: motif.id,
                            scent: chosenScentName,
                            unitPrice: motif.unitPrice,
                            quantity: 10,
                            imageUrl: motif.imageUrl,
                          });
                          triggerAddedFeedback(motif.productId);
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl bg-[#64765F] text-[#FDFBF7] hover:bg-[#566752] transition-colors whitespace-nowrap disabled:bg-[#D8D0C4] disabled:text-[#786B5D] disabled:cursor-not-allowed disabled:hover:bg-[#D8D0C4]"
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>{t.catalog.added}</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4" />
                            <span>{isSoldOut ? 'Ausverkauft' : t.catalog.addToCart}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => {
                          if (isSoldOut) return;
                          onSelectMotifForStudio(motif.id);
                          document
                            .getElementById('konfigurator')
                            ?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="px-3.5 py-2.5 text-xs font-medium rounded-xl bg-[#EDE5D6] text-[#4D4237] hover:bg-[#E2D7C3] transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Studio
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* 9,90 € Bottle Perfumes */}
        {showBottles && (
          <div id="flaschenduefte">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {BOTTLE_PRODUCTS.map((bottle) => {
                const defaultBottleScent = SCENT_OPTIONS[0].id;
                const chosenBottleScentId = selectedScents[bottle.id] || defaultBottleScent;
                const chosenBottleScentName = getScentLabel(chosenBottleScentId);
                const isAdded = recentlyAdded === bottle.id;
                return (
                  <article
                    key={bottle.id}
                    className="group bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-5 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div>
                      <div className="bg-[#F3ECE0] rounded-xl aspect-[4/3] overflow-hidden mb-4">
                        <ProductImage
                          src={bottle.imageUrl}
                          alt={`${bottle.name[lang]} – Autoduft im 10-ml-Glasflakon`}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#786B5D] mb-1.5">
                        <span>{bottle.tag[lang]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{bottle.volumeMl} ml</span>
                      </div>

                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold text-[#4D4237] leading-snug">
                          {bottle.name[lang]}
                        </h3>
                        <span className="text-base font-semibold text-[#64765F] tabular-nums whitespace-nowrap">
                          {formatEuro(bottle.unitPrice)}
                        </span>
                      </div>

                      <p className="mt-1.5 text-xs text-[#786B5D] leading-relaxed">
                        {bottle.description[lang]}
                      </p>

                      <div className="mt-4">
                        <label
                          htmlFor={`scent-${bottle.id}`}
                          className="block text-xs text-[#786B5D] mb-1.5"
                        >
                          {t.catalog.selectScent}
                        </label>
                        <select
                          id={`scent-${bottle.id}`}
                          value={chosenBottleScentId}
                          onChange={(e) =>
                            setSelectedScents((prev) => ({
                              ...prev,
                              [bottle.id]: e.target.value,
                            }))
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F6F1E7] border border-[#DFD5C5] rounded-xl text-[#4D4237] focus:outline-none focus:ring-2 focus:ring-[#8FA289]"
                        >
                          {SCENT_OPTIONS.map((scent) => (
                            <option key={scent.id} value={scent.id}>
                              {scent.names[lang]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart({
                          productId: bottle.id,
                          category: 'bottle_perfume',
                          title: bottle.name[lang],
                          scent: chosenBottleScentName,
                          unitPrice: bottle.unitPrice,
                          quantity: 10,
                          imageUrl: bottle.imageUrl,
                        });
                        triggerAddedFeedback(bottle.id);
                      }}
                      className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl bg-[#64765F] text-[#FDFBF7] hover:bg-[#566752] transition-colors whitespace-nowrap"
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>{t.catalog.added}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          <span>{t.catalog.addToCart}</span>
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
