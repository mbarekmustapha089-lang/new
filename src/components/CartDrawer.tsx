import React, { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
  formatEuro,
} from '../data/products';
import { TranslationBundle } from '../i18n/translations';
import { CartItem } from '../types/shop';
import { CountryMotifArtwork } from './CountryMotifArtwork';
import { ProductImage } from './ProductImage';

const QuantityInput: React.FC<{
  quantity: number;
  minimum: number;
  onCommit: (quantity: number) => void;
}> = ({ quantity, minimum, onCommit }) => {
  const [draft, setDraft] = useState(String(quantity));
  useEffect(() => setDraft(String(quantity)), [quantity]);
  const commit = () => {
    const parsed = Number.parseInt(draft, 10);
    const next = Number.isFinite(parsed) ? Math.max(minimum, parsed) : quantity;
    setDraft(String(next));
    if (next !== quantity) onCommit(next);
  };
  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      value={draft}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => setDraft(event.target.value.replace(/[^0-9]/g, ''))}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          commit();
          event.currentTarget.blur();
        }
      }}
      className="w-16 px-1 text-center text-xs font-medium tabular-nums bg-transparent text-[#4D4237] focus:outline-none"
      aria-label="Menge eingeben"
    />
  );
};

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  t: TranslationBundle;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  t,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  if (!isOpen) return null;

  const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const qualifiesFree = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shipping = subtotal === 0 || qualifiesFree ? 0 : STANDARD_SHIPPING_COST;
  const total = subtotal + shipping;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={t.cart.title}>
      {/* Soft warm backdrop */}
      <div
        className="fixed inset-0 bg-[#4D4237]/25 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FAF6EE] border-l border-[#DFD5C5] h-full flex flex-col justify-between shadow-xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E5DCCB] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#64765F]" />
            <h2 className="font-display text-2xl font-semibold text-[#4D4237]">
              {t.cart.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Warenkorb schließen"
            className="p-2 rounded-xl text-[#786B5D] hover:text-[#4D4237] hover:bg-[#EDE5D6] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="px-6 py-3.5 bg-[#F2ECE0] border-b border-[#E5DCCB]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#4D4237] mb-2">
            <Truck className="w-4 h-4 text-[#64765F] shrink-0" />
            <span>
              {qualifiesFree
                ? t.cart.freeShippingUnlocked
                : t.cart.freeShippingRemaining.replace('{amount}', formatEuro(remaining))}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#DFD5C5] overflow-hidden">
            <div
              className="h-full bg-[#64765F] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#B8A58B] mb-3" />
              <p className="font-display text-xl font-semibold text-[#4D4237]">
                {t.cart.emptyTitle}
              </p>
              <p className="mt-1 text-sm text-[#786B5D] max-w-xs">
                {t.cart.emptyDesc}
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.cartItemId}
                className="bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-4 flex gap-4 items-center"
              >
                <div className="w-16 h-16 rounded-xl bg-[#F3ECE0] overflow-hidden flex items-center justify-center shrink-0">
                  {item.imageUrl ? (
                    <ProductImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="scale-[0.42] origin-center">
                      <CountryMotifArtwork
                        motifId={item.motifId ?? 'deutschland'}
                        shape={item.shapeId}
                        customImageUrl={item.customImagePreview}
                        compact
                      />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#4D4237] truncate">
                      {item.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.cartItemId)}
                      aria-label={t.cart.remove}
                      className="text-[#9E8F7D] hover:text-[#B55B52] p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#786B5D] truncate">{item.scent}</p>
                  {item.customLabel && (
                    <p className="text-xs text-[#64765F] truncate mt-0.5">
                      „{item.customLabel}“
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#DFD5C5] rounded-lg bg-[#F6F1E7]">
                      <button
                        type="button"
                        disabled={item.quantity <= (item.category === 'hanging_card' && item.motifId === 'custom' ? 1000 : 1)}
                        onClick={() => onUpdateQty(item.cartItemId, -1)}
                        className="p-1.5 text-[#4D4237] hover:bg-[#EDE5D6] rounded-l-lg disabled:opacity-40 disabled:cursor-not-allowed"
                        aria-label="Menge verringern"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <QuantityInput
                        quantity={item.quantity}
                        minimum={item.category === 'hanging_card' && item.motifId === 'custom' ? 1000 : 1}
                        onCommit={(next) => onUpdateQty(item.cartItemId, next - item.quantity)}
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartItemId, 1)}
                        className="p-1.5 text-[#4D4237] hover:bg-[#EDE5D6] rounded-r-lg"
                        aria-label="Menge erhöhen"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-[#4D4237] tabular-nums">
                      {formatEuro(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary Footer */}
        {cart.length > 0 && (
          <div className="px-6 py-5 bg-[#FDFBF7] border-t border-[#E5DCCB] space-y-3">
            <div className="flex justify-between text-sm text-[#786B5D]">
              <span>{t.cart.subtotal}</span>
              <span className="tabular-nums">{formatEuro(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-[#786B5D]">
              <span>{t.cart.shipping}</span>
              <span className="tabular-nums font-medium text-[#64765F]">
                {shipping === 0 ? t.cart.shippingFree : formatEuro(shipping)}
              </span>
            </div>
            <div className="pt-2 border-t border-[#EFE7D8] flex justify-between items-baseline">
              <div>
                <span className="text-base font-semibold text-[#4D4237]">{t.cart.total}</span>
                <span className="block text-[11px] text-[#786B5D]">{t.cart.vatIncluded}</span>
              </div>
              <span className="text-xl font-semibold text-[#4D4237] tabular-nums">
                {formatEuro(total)}
              </span>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full py-3.5 px-6 rounded-xl bg-[#64765F] text-[#FDFBF7] text-sm font-semibold hover:bg-[#566752] transition-colors"
            >
              {t.cart.checkoutBtn}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
