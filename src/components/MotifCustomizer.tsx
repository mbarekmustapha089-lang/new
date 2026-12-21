import React, { useRef, useState } from 'react';
import { Car, Check, Circle, Heart, Home, Minus, Plus, Shirt, Square, Triangle, Trash2, Upload } from 'lucide-react';
import { CARD_UNIT_PRICE, SCENT_OPTIONS, SHAPE_OPTIONS, formatEuro } from '../data/products';
import { TranslationBundle } from '../i18n/translations';
import { CartItem, CountryMotifId, HangerShapeId, LanguageCode } from '../types/shop';
import { CountryMotifArtwork } from './CountryMotifArtwork';

interface MotifCustomizerProps {
  lang: LanguageCode;
  t: TranslationBundle;
  selectedMotifId: CountryMotifId;
  onSelectMotifId: (id: CountryMotifId) => void;
  onAddToCart: (item: Omit<CartItem, 'cartItemId'>) => void;
}

const SHAPE_ICONS: Record<HangerShapeId, React.ReactNode> = {
  viereck: <Square className="w-3.5 h-3.5" />,
  auto: <Car className="w-3.5 h-3.5" />,
  haus: <Home className="w-3.5 h-3.5" />,
  herz: <Heart className="w-3.5 h-3.5" />,
  trikot: <Shirt className="w-3.5 h-3.5" />,
  rund: <Circle className="w-3.5 h-3.5" />,
  dreieck: <Triangle className="w-3.5 h-3.5" />,
};

export const MotifCustomizer: React.FC<MotifCustomizerProps> = ({
  lang,
  t,
  onSelectMotifId,
  onAddToCart,
}) => {
  const [selectedShape, setSelectedShape] = useState<HangerShapeId>('viereck');
  const [selectedScentId, setSelectedScentId] = useState<string>(SCENT_OPTIONS[0].id);
  const [customImageUrl, setCustomImageUrl] = useState<string>('');
  const [customImageScale, setCustomImageScale] = useState<number>(1);
  const [quantity, setQuantity] = useState<number>(1000);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const minQuantity = 1000;
  const effectiveQuantity = Math.max(minQuantity, quantity);

  const selectedScent = SCENT_OPTIONS.find((s) => s.id === selectedScentId) ?? SCENT_OPTIONS[0];
  const selectedShapeObj = SHAPE_OPTIONS.find((s) => s.id === selectedShape) ?? SHAPE_OPTIONS[0];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomImageUrl(reader.result);
        setCustomImageScale(1);
        onSelectMotifId('custom');
        setQuantity((q) => Math.max(1000, q));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveGraphic = () => {
    setCustomImageUrl('');
    setCustomImageScale(1);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAddCustom = () => {
    const finalQty = Math.max(minQuantity, quantity);
    setQuantity(finalQty);

    onAddToCart({
      productId: `card-custom-${selectedShape}`,
      category: 'hanging_card',
      title: `Eigenes Grafik-Motiv · ${selectedShapeObj.names[lang]}`,
      motifId: 'custom',
      shapeId: selectedShape,
      scent: selectedScent.names[lang],
      customImagePreview: customImageUrl || undefined,
      customImageScale,
      unitPrice: 499 / 1000,
      quantity: finalQty,
    });

    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <section id="konfigurator" className="py-16 md:py-20 border-t border-[#E4DAC9] bg-[#F1EAE0]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#4D4237] tracking-tight">
            {t.customizer.title}
          </h2>
          <p className="mt-2 text-base text-[#786B5D] leading-relaxed">
            {t.customizer.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Live Preview (no scent name or unit price displayed) */}
          <div className="lg:col-span-5 bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-8 flex flex-col items-center justify-between">
            <span className="text-xs text-[#786B5D] self-start">
              {t.customizer.previewLabel}
            </span>

            <div className="my-auto py-6 flex flex-col items-center w-full">
              <CountryMotifArtwork
                motifId="custom"
                shape={selectedShape}
                customImageUrl={customImageUrl}
                customImageScale={customImageScale}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="lg:col-span-7 bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-6 md:p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="text-sm font-semibold text-[#4D4237] mb-3">
                {t.customizer.chooseMotif}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {SHAPE_OPTIONS.map((shape) => {
                  const isActive = selectedShape === shape.id;
                  return (
                    <button
                      key={shape.id}
                      type="button"
                      onClick={() => {
                        setSelectedShape(shape.id);
                        onSelectMotifId('custom');
                        setQuantity((q) => Math.max(minQuantity, q));
                      }}
                      className={`inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-[#64765F] text-[#FDFBF7] border-[#64765F]'
                          : 'bg-[#F6F1E7] text-[#4D4237] border-[#DFD5C5] hover:bg-[#EDE5D6]'
                      }`}
                    >
                      {SHAPE_ICONS[shape.id]}
                      <span>{shape.names[lang]}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs font-medium text-[#64765F]">
                Dein Logo wird genau an das gewählte Motiv angepasst.
              </p>
            </div>

            {/* Custom Graphic Upload */}
            <div>
              <span className="block text-xs font-medium text-[#786B5D] mb-1.5">
                {t.customizer.uploadGraphic}
              </span>
              <div className="flex items-stretch gap-2">
                <label className="flex-1 flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-medium bg-[#F6F1E7] border border-dashed border-[#C7B8A2] rounded-xl text-[#4D4237] hover:bg-[#EDE5D6] cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 text-[#64765F]" />
                  <span className="truncate">
                    {customImageUrl ? 'Grafik hochgeladen' : 'PNG / JPG wählen'}
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  disabled={!customImageUrl}
                  onClick={handleRemoveGraphic}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-xl border border-[#DFD5C5] bg-[#F6F1E7] text-[#4D4237] hover:bg-[#F5E5E3] hover:border-[#B55B52] hover:text-[#B55B52] transition-colors whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#F6F1E7] disabled:hover:border-[#DFD5C5] disabled:hover:text-[#4D4237]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.customizer.removeGraphic}</span>
                </button>
              </div>
              {customImageUrl && (
                <div className="mt-4 rounded-xl border border-[#E2D8C7] bg-[#F6F1E7] p-3">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <label htmlFor="logo-scale" className="text-xs font-medium text-[#4D4237]">Logo verkleinern / vergrößern</label>
                    <span className="text-xs text-[#786B5D]">{Math.round(customImageScale * 100)}%</span>
                  </div>
                  <input id="logo-scale" type="range" min="0.5" max="2" step="0.05" value={customImageScale} onChange={(e) => setCustomImageScale(Number(e.target.value))} className="w-full accent-[#64765F]" />
                  <div className="flex justify-between text-[10px] text-[#786B5D]"><span>Kleiner</span><span>Größer</span></div>
                </div>
              )}
            </div>

            {/* Scent Blend */}
            <div>
              <p className="text-sm font-semibold text-[#4D4237] mb-3">
                {t.customizer.chooseScent}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SCENT_OPTIONS.map((scent) => (
                  <button
                    key={scent.id}
                    type="button"
                    onClick={() => setSelectedScentId(scent.id)}
                    className={`px-3 py-2 text-xs font-medium rounded-xl border text-left transition-colors ${
                      selectedScentId === scent.id
                        ? 'bg-[#EAE1D2] text-[#4D4237] border-[#64765F]'
                        : 'bg-[#F6F1E7] text-[#786B5D] border-[#DFD5C5] hover:text-[#4D4237]'
                    }`}
                  >
                    {scent.names[lang]}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity + Submit */}
            <div className="pt-4 border-t border-[#EFE7D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-[#786B5D]">
                  {t.customizer.quantityLabel}
                </span>
                <div className="inline-flex items-center border border-[#DFD5C5] rounded-xl bg-[#F6F1E7]">
                  <button
                    type="button"
                    disabled={quantity <= minQuantity}
                    onClick={() => setQuantity((q) => Math.max(minQuantity, q - 1))}
                    aria-label="Menge verringern"
                    className="p-2.5 text-[#4D4237] hover:bg-[#EDE5D6] rounded-l-xl disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number"
                    min={minQuantity}
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!Number.isNaN(val)) {
                        setQuantity(Math.max(0, val));
                      }
                    }}
                    onBlur={() =>
                      setQuantity((q) => Math.max(minQuantity, q || minQuantity))
                    }
                    className="w-14 text-center text-sm font-medium bg-transparent text-[#4D4237] tabular-nums focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(minQuantity, q + 1))}
                    aria-label="Menge erhöhen"
                    className="p-2.5 text-[#4D4237] hover:bg-[#EDE5D6] rounded-r-xl"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddCustom}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium rounded-xl bg-[#64765F] text-[#FDFBF7] hover:bg-[#566752] transition-colors whitespace-nowrap"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>
                      Zum Warenkorb · 499 €
                    </span>
                  </>
                ) : (
                  <span>
                    Zum Warenkorb · 499 €
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
