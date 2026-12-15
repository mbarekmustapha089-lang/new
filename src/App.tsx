import { useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { Globe, Mail, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CheckoutModal } from './components/CheckoutModal';
import { CustomerDashboard } from './components/CustomerDashboard';
import { InvoiceModal } from './components/InvoiceModal';
import { MotifCustomizer } from './components/MotifCustomizer';
import { PersonalizedRecommendations } from './components/PersonalizedRecommendations';
import { ProductImage } from './components/ProductImage';
import { ReviewsSection } from './components/ReviewsSection';
import { SupportChatWidget } from './components/SupportChatWidget';
import { SHOP_CONTACT } from './data/products';
import { LANGUAGE_LABELS, TRANSLATIONS } from './i18n/translations';
import { OperationType, auth, db, handleFirestoreError } from './lib/firebase';
import {
  CartItem,
  CountryMotifId,
  LanguageCode,
  OrderRecord,
  ProductReview,
  UserNotification,
  UserProfile,
} from './types/shop';

const CART_STORAGE_KEY = 'th_duftatelier_cart_v1';
const LANG_STORAGE_KEY = 'th_duftatelier_lang_v1';

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export default function App() {
  const [lang, setLang] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY) as LanguageCode | null;
    return saved && TRANSLATIONS[saved] ? saved : 'de';
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [showPromo, setShowPromo] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);
  const [selectedMotifId, setSelectedMotifId] = useState<CountryMotifId>('custom');
  const [dashboardTab, setDashboardTab] = useState<'orders' | 'tracking' | 'notifications' | 'profile'>('orders');

  // Firebase Auth & Data
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      // Avoid storing huge base64 custom previews in localStorage if close to quota
      const safeCart = cart.map((item) => ({
        ...item,
        customImagePreview:
          item.customImagePreview && item.customImagePreview.length < 120000
            ? item.customImagePreview
            : undefined,
      }));
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(safeCart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load user profile once on sign-in
  useEffect(() => {
    if (!authReady || !user) {
      setProfile(null);
      return;
    }
    let active = true;
    const path = `users/${user.uid}`;
    getDoc(doc(db, 'users', user.uid))
      .then((snap) => {
        if (!active) return;
        if (snap.exists()) {
          setProfile(snap.data() as UserProfile);
        } else {
          setProfile(null);
        }
      })
      .catch((err) => {
        handleFirestoreError(err, OperationType.GET, path);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  // Live orders listener
  useEffect(() => {
    if (!authReady || !user) {
      setOrders([]);
      return;
    }
    const path = 'orders';
    const q = query(collection(db, path), where('userId', '==', user.uid), limit(30));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list: OrderRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            ...(data as OrderRecord),
            createdAtIso: toIsoString(data.createdAt),
          };
        });
        list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setOrders(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, [authReady, user]);

  // Live notifications listener
  useEffect(() => {
    if (!authReady || !user) {
      setNotifications([]);
      return;
    }
    const path = 'notifications';
    const q = query(collection(db, path), where('userId', '==', user.uid), limit(30));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list: UserNotification[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            ...(data as UserNotification),
            createdAtIso: toIsoString(data.createdAt),
          };
        });
        list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setNotifications(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, [authReady, user]);

  // Public reviews listener
  useEffect(() => {
    const path = 'reviews';
    const q = query(collection(db, path), where('rating', '>=', 1), limit(24));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list: ProductReview[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            ...(data as ProductReview),
            createdAtIso: toIsoString(data.createdAt),
          };
        });
        list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setReviews(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, []);

  const handleAddToCart = (incoming: Omit<CartItem, 'cartItemId'>) => {
    const normalizedIncoming =
      incoming.motifId === 'custom'
        ? { ...incoming, quantity: Math.max(100, incoming.quantity) }
        : incoming;

    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          item.productId === normalizedIncoming.productId &&
          item.scent === normalizedIncoming.scent &&
          (item.customLabel || '') === (normalizedIncoming.customLabel || '') &&
          !normalizedIncoming.customImagePreview
      );

      if (existingIdx !== -1) {
        return prev.map((item, idx) =>
          idx === existingIdx
            ? { ...item, quantity: Math.min(500, item.quantity + normalizedIncoming.quantity) }
            : item
        );
      }

      return [
        ...prev,
        {
          ...normalizedIncoming,
          cartItemId: `ci_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        },
      ];
    });
  };

  const handleUpdateQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.cartItemId !== cartItemId) return item;
          const nextQty = item.quantity + delta;
          if (item.motifId === 'custom') {
            return { ...item, quantity: Math.min(500, Math.max(100, nextQty)) };
          }
          return { ...item, quantity: Math.min(500, nextQty) };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);

  return (
    <div id="top" className="min-h-screen bg-[#F6F1E7] text-[#4D4237] flex flex-col">
      {/* Slim Dismissible Promo Strip (<= 40px, light beige, no dark accent) */}
      {showPromo && (
        <div className="bg-[#EDE5D6] border-b border-[#DFD5C5] px-4 py-2 text-xs text-[#4D4237] flex items-center justify-center relative">
          <p className="text-center pr-8 truncate">{t.promoBanner}</p>
          <button
            type="button"
            onClick={() => setShowPromo(false)}
            aria-label="Hinweis schließen"
            className="absolute right-3 p-1 text-[#786B5D] hover:text-[#4D4237]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#FAF6EE]/95 backdrop-blur-sm border-b border-[#E4DAC9]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#top"
            className="font-display text-2xl font-semibold tracking-tight text-[#4D4237] whitespace-nowrap shrink-0"
          >
            Auto-Duftanhänger
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#786B5D]">
            <a
              href="#kollektion"
              className="hover:text-[#4D4237] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.collection}
            </a>
            <a
              href="#konfigurator"
              className="hover:text-[#4D4237] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.configurator}
            </a>
            <a
              href="#konto"
              className="hover:text-[#4D4237] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.account}
            </a>
            <a
              href="#bewertungen"
              className="hover:text-[#4D4237] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.reviews}
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-[#64765F] text-[#FDFBF7] hover:bg-[#566752] transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>
              {t.nav.cart} ({cartCount})
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-12 md:py-16">
          <div className="max-w-6xl mx-auto px-6">
            {/* Multilingual Language Toolbar inside Hero Zone */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-8 border-b border-[#E4DAC9]">
              <p className="text-xs text-[#786B5D]">{t.hero.kicker}</p>
              <div className="inline-flex items-center gap-1.5 flex-wrap">
                <Globe className="w-3.5 h-3.5 text-[#786B5D] mr-1" aria-hidden="true" />
                {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      lang === code
                        ? 'bg-[#64765F] text-[#FDFBF7]'
                        : 'bg-[#EDE5D6] text-[#4D4237] hover:bg-[#E2D6C3]'
                    }`}
                    title={LANGUAGE_LABELS[code].native}
                  >
                    {LANGUAGE_LABELS[code].label}
                  </button>
                ))}
              </div>
            </div>

            {/* 2-column Hero Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-semibold text-[#4D4237] leading-[1.08] tracking-tight text-balance">
                  {t.hero.title}
                </h1>
                <p className="mt-5 text-base text-[#786B5D] leading-relaxed max-w-xl">
                  {t.hero.subtitle}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href="#kollektion"
                    className="px-6 py-3.5 rounded-xl bg-[#64765F] text-[#FDFBF7] text-sm font-semibold hover:bg-[#566752] transition-colors whitespace-nowrap"
                  >
                    {t.hero.ctaPrimary}
                  </a>
                  <a
                    href="#konfigurator"
                    className="px-6 py-3.5 rounded-xl bg-[#EDE5D6] text-[#4D4237] text-sm font-medium hover:bg-[#E2D6C3] transition-colors whitespace-nowrap"
                  >
                    {t.hero.ctaSecondary}
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-[#DFD5C5] bg-[#EDE5D6]">
                  <ProductImage
                    src="/src/assets/images/hero_scent_showcase_1797335138585.jpg"
                    alt="Minimalistische Auto-Duftanhänger und Glasflakons auf hellem Travertin"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Full-Width 3-Column Trust Strip below Hero Split */}
            <div className="mt-10 pt-8 border-t border-[#E4DAC9] grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[#4D4237]">
              <div className="flex items-center justify-between md:justify-start md:gap-3">
                <span className="font-mono text-xs text-[#786B5D]">01</span>
                <span className="font-medium">{t.hero.trustLine1}</span>
              </div>
              <div className="flex items-center justify-between md:justify-start md:gap-3">
                <span className="font-mono text-xs text-[#786B5D]">02</span>
                <span className="font-medium">{t.hero.trustLine2}</span>
              </div>
              <div className="flex items-center justify-between md:justify-start md:gap-3">
                <span className="font-mono text-xs text-[#786B5D]">03</span>
                <span className="font-medium">{t.hero.trustLine3}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Catalog: 0,70 € Country Motifs + 9,90 € Bottle Perfumes */}
        <CatalogSection
          lang={lang}
          t={t}
          onAddToCart={handleAddToCart}
          onSelectMotifForStudio={() => setSelectedMotifId('custom')}
        />

        {/* Custom Motif & Own Graphic Studio */}
        <MotifCustomizer
          lang={lang}
          t={t}
          selectedMotifId={selectedMotifId}
          onSelectMotifId={setSelectedMotifId}
          onAddToCart={handleAddToCart}
        />

        {/* Personalized Product Recommendations */}
        <PersonalizedRecommendations
          lang={lang}
          t={t}
          cart={cart}
          subtotal={cartSubtotal}
          selectedMotifId={selectedMotifId}
          onAddToCart={handleAddToCart}
        />

        {/* Atelier Craftsmanship Visual Rest Section */}
        <section className="py-14 border-t border-[#E4DAC9] bg-[#F1EAE0]">
          <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#DFD5C5] bg-[#EDE5D6] min-h-[260px]">
              <ProductImage
                src="/src/assets/images/studio_craft_atelier_1797335140234.jpg"
                alt="Duftmanufaktur mit ätherischen Ölen und Duftkarten auf hellem Holz"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-5 bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-8 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs text-[#786B5D] mb-2">Manufaktur · Auto-Duftanhänger</p>
                <h2 className="font-display text-3xl font-semibold text-[#4D4237] leading-tight">
                  Reine Essenzen & feiner Baumwollkarton
                </h2>
                <p className="mt-3 text-sm text-[#786B5D] leading-relaxed">
                  Jeder Motiv-Anhänger wird beidseitig im ruhigen Atelier-Ton bedruckt und mit
                  hautfreundlichen Duftölen getränkt. Unsere Glasflakons nutzen natürliches
                  Buchen- und Eschenholz für eine gleichmäßige Abgabe ohne scharfe Noten.
                </p>
              </div>
              <div className="rounded-xl overflow-hidden border border-[#E2D8C7] aspect-[16/9]">
                <ProductImage
                  src="/src/assets/images/hanging_card_motif_1797335138883.jpg"
                  alt="Baumwoll-Duftkarte mit geflochtener Kordel auf hellem Travertin"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Light-Beige Minimalist Footer */}
      <footer className="bg-[#EDE5D6] border-t border-[#DFD5C5] py-12 text-[#4D4237]">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="font-display text-2xl font-semibold">{SHOP_CONTACT.brandName}</p>
            <p className="mt-2 text-sm text-[#786B5D] max-w-xs">{t.footer.tagline}</p>
          </div>

          <div className="space-y-2 text-sm">
            <p className="font-semibold text-[#4D4237]">{t.footer.contactTitle}</p>
            <a
              href={SHOP_CONTACT.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-[#786B5D] hover:text-[#4D4237]"
            >
              <MessageCircle className="w-4 h-4 text-[#64765F]" />
              <span>WhatsApp: {SHOP_CONTACT.whatsappDisplay}</span>
            </a>
            <a
              href={`mailto:${SHOP_CONTACT.email}`}
              className="flex items-center gap-2 text-[#786B5D] hover:text-[#4D4237]"
            >
              <Mail className="w-4 h-4 text-[#64765F]" />
              <span>{SHOP_CONTACT.email}</span>
            </a>
          </div>

          <div className="space-y-2 text-sm">
            <p className="font-semibold text-[#4D4237]">{t.footer.shippingTitle}</p>
            <p className="text-[#786B5D]">{t.footer.shippingText}</p>
            <p className="text-xs text-[#786B5D] pt-2">{t.footer.rights}</p>
          </div>
        </div>
      </footer>

      {/* Shopping Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        t={t}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* PayPal & Credit Card Checkout */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        user={user}
        profile={profile}
        cart={cart}
        lang={lang}
        t={t}
        onOrderSuccess={() => {
          setCart([]);
        }}
        onOpenInvoice={(order) => setInvoiceOrder(order)}
        onOpenTracking={() => {
          setDashboardTab('tracking');
          document.getElementById('konto')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Automatic Printable & Downloadable Invoice */}
      <InvoiceModal
        order={invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
        t={t}
      />

      {/* Integrated Customer Support Live Chat (WhatsApp 017657940581 & Email) */}
      <SupportChatWidget user={user} authReady={authReady} t={t} />
    </div>
  );
}
