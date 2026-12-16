import { LanguageCode, OrderStatus } from '../types/shop';

export const LANGUAGE_LABELS: Record<LanguageCode, { label: string; native: string }> = {
  de: { label: 'DE', native: 'Deutsch' },
  en: { label: 'EN', native: 'English' },
  tr: { label: 'TR', native: 'Türkçe' },
  sq: { label: 'SQ', native: 'Shqip' },
  it: { label: 'IT', native: 'Italiano' },
  bs: { label: 'BS', native: 'Bosanski' },
  pt: { label: 'PT', native: 'Português' },
  el: { label: 'GR', native: 'Ελληνικά' },
  fa: { label: 'FA', native: 'دری' },
  ar: { label: 'AR', native: 'العربية' },
};

export interface TranslationBundle {
  nav: {
    collection: string;
    configurator: string;
    account: string;
    reviews: string;
    cart: string;
  };
  promoBanner: string;
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    trustLine1: string;
    trustLine2: string;
    trustLine3: string;
  };
  catalog: {
    sectionTitle: string;
    sectionSubtitle: string;
    tabAll: string;
    tabCards: string;
    tabBottles: string;
    addToCart: string;
    added: string;
    perPiece: string;
    selectScent: string;
    bottleBadge: string;
    cardBadge: string;
    lastDays: string;
  };
  customizer: {
    title: string;
    subtitle: string;
    chooseMotif: string;
    chooseScent: string;
    uploadGraphic: string;
    removeGraphic: string;
    customMinOrderHint: string;
    quantityLabel: string;
    unitPriceLabel: string;
    addCustomToCart: string;
    previewLabel: string;
  };
  recommendations: {
    title: string;
    subtitle: string;
    reasonDefault: string;
    reasonCountryMatch: string;
    reasonCartBoost: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    freeShippingUnlocked: string;
    freeShippingRemaining: string;
    subtotal: string;
    shipping: string;
    shippingFree: string;
    vatIncluded: string;
    total: string;
    checkoutBtn: string;
    remove: string;
  };
  checkout: {
    title: string;
    subtitle: string;
    signInRequiredTitle: string;
    signInRequiredDesc: string;
    signInGoogle: string;
    shippingDetails: string;
    fullName: string;
    email: string;
    phone: string;
    street: string;
    postalCode: string;
    city: string;
    country: string;
    paymentMethod: string;
    paypalDesc: string;
    cardDesc: string;
    cardHolder: string;
    cardNumber: string;
    cardExpiry: string;
    cardCvc: string;
    payNow: string;
    processing: string;
    backToCart: string;
    confirmationTitle: string;
    confirmationDesc: string;
    emailSentNotice: string;
    viewInvoice: string;
    trackOrder: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    signInPrompt: string;
    signOut: string;
    tabOrders: string;
    tabTracking: string;
    tabNotifications: string;
    tabProfile: string;
    noOrders: string;
    orderNumber: string;
    invoiceNumber: string;
    trackingNumber: string;
    openInvoice: string;
    advanceTracking: string;
    deliveredLabel: string;
    pushToggle: string;
    emailToggle: string;
    enableBrowserPush: string;
    browserPushActive: string;
    saveProfile: string;
    profileSaved: string;
    markAllRead: string;
  };
  statusLabels: Record<OrderStatus, string>;
  invoice: {
    title: string;
    seller: string;
    buyer: string;
    date: string;
    paymentMethod: string;
    item: string;
    qty: string;
    unitPrice: string;
    lineTotal: string;
    netAmount: string;
    vat19: string;
    printBtn: string;
    downloadHtml: string;
    close: string;
  };
  reviews: {
    title: string;
    subtitle: string;
    writeReview: string;
    selectProduct: string;
    ratingLabel: string;
    commentPlaceholder: string;
    submitReview: string;
    signInToReview: string;
    verified: string;
    averageRating: string;
    totalReviews: string;
  };
  chat: {
    openButton: string;
    title: string;
    subtitle: string;
    whatsappDirect: string;
    emailDirect: string;
    placeholder: string;
    send: string;
    welcomeMsg: string;
    autoReply: string;
  };
  footer: {
    tagline: string;
    contactTitle: string;
    shippingTitle: string;
    shippingText: string;
    languagesTitle: string;
    rights: string;
  };
}

const BASE_TRANSLATIONS: Record<Exclude<LanguageCode, 'fa' | 'ar'>, TranslationBundle> = {
  de: {
    nav: {
      collection: 'Kollektion',
      configurator: 'Konfigurator',
      account: 'Konto & Tracking',
      reviews: 'Bewertungen',
      cart: 'Warenkorb',
    },
    promoBanner: 'Versandkostenfrei ab 50,00 € Bestellwert · Ländermotiv-Duftanhänger 0,70 € · Flaschenduft 9,90 €',
    hero: {
      kicker: 'Minimalistische Autodüfte · Handgefertigt in Deutschland',
      title: 'Feine Autodüfte mit deinem Ländermotiv',
      subtitle:
        'Gestalte individuelle Duftanhänger für Deutschland, Türkei, Albanien, Italien, Griechenland, Bosnien oder Bulgarien – oder entdecke unsere edlen Flaschendüfte. Mindestbestellmenge: 10 Stück pro Artikel.',
      ctaPrimary: 'Kollektion entdecken',
      ctaSecondary: 'Motiv gestalten',
      trustLine1: '0,70 € je Motiv-Duftanhänger',
      trustLine2: '9,90 € Glas-Flaschenduft',
      trustLine3: 'Gratis Versand ab 50,00 €',
    },
    catalog: {
      sectionTitle: 'Unsere Duft-Kollektion',
      sectionSubtitle: 'Wähle aus sieben kuratierten Ländermotiven oder handabgefüllten Glasflakons.',
      tabAll: 'Alle Produkte',
      tabCards: 'Ländermotive (0,70 €)',
      tabBottles: 'Flaschenduft (9,90 €)',
      addToCart: 'In den Warenkorb',
      added: 'Hinzugefügt',
      perPiece: 'pro Stück',
      selectScent: 'Duftnote wählen',
      bottleBadge: 'Glasflakon 10 ml',
      cardBadge: 'Baumwollkarton',
      lastDays: 'Tage Duftdauer',
    },
    customizer: {
      title: 'Individueller Motiv-Konfigurator',
      subtitle:
        'Mach deine Auto Duftanhänger selbst, lade eigenes Logo und wähle deinen Wunschduft.',
      chooseMotif: 'Motiv wählen',
      chooseScent: 'Duftkomposition wählen',
      uploadGraphic: 'Eigene Grafik hochladen (PNG / JPG)',
      removeGraphic: 'Löschen',
      customMinOrderHint: 'Eigenes Grafik-Motiv: Mindestbestellung 10 Stk.',
      quantityLabel: 'Stückzahl',
      unitPriceLabel: 'Stückpreis',
      addCustomToCart: 'Individuellen Anhänger in den Warenkorb',
      previewLabel: 'Live-Vorschau im Innenspiegel-Format',
    },
    recommendations: {
      title: 'Passend zu deiner Auswahl',
      subtitle: 'Personalisierte Duftempfehlungen basierend auf deinem Warenkorb und beliebten Kombinationen.',
      reasonDefault: 'Beliebte Kombination für ein frisches Fahrgefühl',
      reasonCountryMatch: 'Harmoniert ideal mit deinem gewählten Ländermotiv',
      reasonCartBoost: 'Hilft dir schnell zur 50 € Gratis-Versandgrenze',
    },
    cart: {
      title: 'Dein Warenkorb',
      emptyTitle: 'Dein Warenkorb ist noch leer',
      emptyDesc: '',
      freeShippingUnlocked: 'Gratis-Versand freigeschaltet (ab 50,00 €)',
      freeShippingRemaining: 'Noch {amount} bis zum kostenlosen Versand',
      subtotal: 'Zwischensumme',
      shipping: 'Versandkosten',
      shippingFree: 'Kostenlos',
      vatIncluded: 'Inkl. 19 % MwSt.',
      total: 'Gesamtsumme',
      checkoutBtn: 'Sicher zur Kasse',
      remove: 'Entfernen',
    },
    checkout: {
      title: 'Kasse',
      subtitle: 'Sichere Bezahlung per PayPal oder Kreditkarte.',
      signInRequiredTitle: 'Kundenkonto anmelden für Bestellung & Live-Tracking',
      signInRequiredDesc: 'Melde dich mit einem Klick per Google an, um deine Bestellung zu speichern, Live-Tracking zu nutzen und deine Rechnung automatisch zu erhalten.',
      signInGoogle: 'Mit Google anmelden',
      shippingDetails: 'Liefer- & Rechnungsadresse',
      fullName: 'Vollständiger Name',
      email: 'E-Mail für Bestellbestätigung',
      phone: 'Telefon / WhatsApp',
      street: 'Straße & Hausnummer',
      postalCode: 'PLZ',
      city: 'Stadt',
      country: 'Land',
      paymentMethod: 'Zahlungsart wählen',
      paypalDesc: 'Schnell und sicher über dein PayPal-Konto autorisieren.',
      cardDesc: 'Visa, Mastercard oder American Express verschlüsselt verarbeiten.',
      cardHolder: 'Karteninhaber',
      cardNumber: 'Kartennummer',
      cardExpiry: 'Gültig bis (MM/JJ)',
      cardCvc: 'Prüfziffer (CVC)',
      payNow: 'Jetzt kostenpflichtig bestellen',
      processing: 'Zahlung wird autorisiert...',
      backToCart: 'Zurück zum Warenkorb',
      confirmationTitle: 'Bestellung bestätigt & Rechnung erstellt',
      confirmationDesc: 'Deine Bestellung wurde erfasst. Die automatische Bestellbestätigung und Rechnung stehen ab sofort bereit.',
      emailSentNotice: 'E-Mail-Bestätigung versendet an {email} (Kopie an th-sportwelt@outlook.de)',
      viewInvoice: 'Rechnung öffnen',
      trackOrder: 'Live-Tracking anzeigen',
    },
    dashboard: {
      title: 'Kunden-Dashboard & Live-Tracking',
      subtitle: 'Verfolge jede Sendung in Echtzeit, lade automatische Rechnungen herunter und verwalte Benachrichtigungen.',
      signInPrompt: 'Melde dich mit Google an, um deine Bestellhistorie, Live-Sendungsverfolgung und Rechnungen einzusehen.',
      signOut: 'Abmelden',
      tabOrders: 'Bestellhistorie',
      tabTracking: 'Live-Tracking',
      tabNotifications: 'Benachrichtigungen',
      tabProfile: 'Kundendaten',
      noOrders: 'Noch keine Bestellungen vorhanden. Entdecke jetzt unsere Duftanhänger!',
      orderNumber: 'Bestell-Nr.',
      invoiceNumber: 'Rechnungs-Nr.',
      trackingNumber: 'Sendungs-ID',
      openInvoice: 'Rechnung ansehen',
      advanceTracking: 'Nächsten Versandstatus aktualisieren',
      deliveredLabel: 'Sendung zugestellt',
      pushToggle: 'Push-Benachrichtigungen für Bestellstatus',
      emailToggle: 'Automatische E-Mail-Bestätigungen',
      enableBrowserPush: 'Browser-Push aktivieren',
      browserPushActive: 'Browser-Push aktiv',
      saveProfile: 'Daten speichern',
      profileSaved: 'Gespeichert',
      markAllRead: 'Alle als gelesen markieren',
    },
    statusLabels: {
      confirmed: 'Bestellung bestätigt',
      crafting: 'Duft & Motiv in Fertigung',
      shipped: 'Versand übergeben (DHL)',
      out_for_delivery: 'In Zustellung',
      delivered: 'Erfolgreich zugestellt',
    },
    invoice: {
      title: 'Rechnung',
      seller: 'Aussteller',
      buyer: 'Rechnungsempfänger',
      date: 'Rechnungsdatum',
      paymentMethod: 'Zahlungsart',
      item: 'Artikel / Motiv & Duft',
      qty: 'Menge',
      unitPrice: 'Einzelpreis',
      lineTotal: 'Gesamt',
      netAmount: 'Nettobetrag',
      vat19: 'Umsatzsteuer (19 %)',
      printBtn: 'Drucken / Als PDF speichern',
      downloadHtml: 'Rechnung herunterladen',
      close: 'Schließen',
    },
    reviews: {
      title: 'Kundenbewertungen',
      subtitle: 'Echte Erfahrungen unserer Kundinnen und Kunden zu Duftdauer, Druckqualität und Versand.',
      writeReview: 'Bewertung schreiben',
      selectProduct: 'Produkt auswählen',
      ratingLabel: 'Bewertung',
      commentPlaceholder: 'Wie gefällt dir der Duft und das Motiv im Auto?',
      submitReview: 'Bewertung veröffentlichen',
      signInToReview: 'Für eine Bewertung bitte kurz mit Google anmelden',
      verified: 'Verifizierte Bewertung',
      averageRating: 'Durchschnitt',
      totalReviews: 'Bewertungen',
    },
    chat: {
      openButton: 'Live-Support',
      title: 'Kundenservice Live-Chat',
      subtitle: 'Kundenservice · Antwort in wenigen Minuten',
      whatsappDirect: 'WhatsApp 0176 57940581',
      emailDirect: 'th-sportwelt@outlook.de',
      placeholder: 'Schreibe deine Frage zu Motiven, Versand oder Bestellung...',
      send: 'Senden',
      welcomeMsg: 'Willkommen! Wie können wir dir bei deinem Ländermotiv-Duftanhänger oder Flaschenduft helfen?',
      autoReply: 'Vielen Dank für deine Nachricht! Unser Team bearbeitet deine Anfrage umgehend. Für sofortige WhatsApp-Antworten erreichst du uns auch unter 017657940581 oder per E-Mail an th-sportwelt@outlook.de.',
    },
    footer: {
      tagline: 'Minimalistische Auto-Duftanhänger mit Ländermotiven und feine Glasflakons.',
      contactTitle: 'Direktkontakt & Support',
      shippingTitle: 'Versand & Zahlung',
      shippingText: 'Kostenloser Versand ab 50,00 € · PayPal & Kreditkarte',
      languagesTitle: 'Verfügbare Sprachen',
      rights: 'th-sportwelt@outlook.de · WhatsApp 0176 57940581',
    },
  },
  en: {
    nav: {
      collection: 'Collection',
      configurator: 'Studio',
      account: 'Account & Tracking',
      reviews: 'Reviews',
      cart: 'Cart',
    },
    promoBanner: 'Free shipping from €50.00 · Country motif hangers €0.70 · Glass bottle scents €9.90',
    hero: {
      kicker: 'Minimalist Car Fragrances · Crafted in Germany',
      title: 'Refined Car Scents With Your Country Motif',
      subtitle:
        'Design custom hanging air fresheners for Germany, Turkey, Albania, Italy, Greece, Bosnia, or Bulgaria at €0.70 each — or explore our glass bottle perfumes for €9.90.',
      ctaPrimary: 'Explore Collection',
      ctaSecondary: 'Design Motif',
      trustLine1: '€0.70 per motif air freshener',
      trustLine2: '€9.90 glass bottle fragrance',
      trustLine3: 'Free shipping over €50.00',
    },
    catalog: {
      sectionTitle: 'Fragrance Collection',
      sectionSubtitle: 'Select from seven curated country motifs or hand-poured glass diffuser bottles.',
      tabAll: 'All Products',
      tabCards: 'Country Motifs (€0.70)',
      tabBottles: 'Bottle Scents (€9.90)',
      addToCart: 'Add to Cart',
      added: 'Added',
      perPiece: 'per piece',
      selectScent: 'Choose fragrance note',
      bottleBadge: 'Glass Flacon 10 ml',
      cardBadge: 'Cotton Paper',
      lastDays: 'days scent life',
    },
    customizer: {
      title: 'Custom Motif Studio',
      subtitle:
        'Create your own car air freshener, upload your own logo, and choose your favorite scent.',
      chooseMotif: 'Choose motif shape',
      chooseScent: 'Select fragrance blend',
      uploadGraphic: 'Upload custom graphic (PNG / JPG)',
      removeGraphic: 'Delete',
      customMinOrderHint: 'Custom graphic motif: minimum order 10 pcs.',
      quantityLabel: 'Quantity',
      unitPriceLabel: 'Unit price',
      addCustomToCart: 'Add Custom Hanger to Cart',
      previewLabel: 'Live mirror-hanger preview',
    },
    recommendations: {
      title: 'Tailored To Your Selection',
      subtitle: 'Personalized fragrance recommendations based on your cart and favorite pairings.',
      reasonDefault: 'Popular pairing for a crisp cabin atmosphere',
      reasonCountryMatch: 'Complements your selected country motif',
      reasonCartBoost: 'Brings you closer to the €50 free shipping threshold',
    },
    cart: {
      title: 'Your Shopping Bag',
      emptyTitle: 'Your bag is currently empty',
      emptyDesc: 'Add country motif hangers at €0.70 or glass bottle scents at €9.90.',
      freeShippingUnlocked: 'Free shipping unlocked (over €50.00)',
      freeShippingRemaining: 'Add {amount} more for free shipping',
      subtotal: 'Subtotal',
      shipping: 'Shipping',
      shippingFree: 'Free',
      vatIncluded: 'Incl. 19% VAT',
      total: 'Total',
      checkoutBtn: 'Proceed to Checkout',
      remove: 'Remove',
    },
    checkout: {
      title: 'Checkout & Automatic Invoice',
      subtitle: 'Pay securely with PayPal or Credit Card with instant confirmation and automatic invoice.',
      signInRequiredTitle: 'Sign in for order history & live tracking',
      signInRequiredDesc: 'Sign in with Google to save your order, follow live parcel tracking, and receive your automatic invoice.',
      signInGoogle: 'Sign in with Google',
      shippingDetails: 'Shipping & Billing Address',
      fullName: 'Full Name',
      email: 'Confirmation Email',
      phone: 'Phone / WhatsApp',
      street: 'Street & House No.',
      postalCode: 'Postal Code',
      city: 'City',
      country: 'Country',
      paymentMethod: 'Payment Method',
      paypalDesc: 'Authorize rapidly with your PayPal account.',
      cardDesc: 'Encrypted payment via Visa, Mastercard, or Amex.',
      cardHolder: 'Cardholder Name',
      cardNumber: 'Card Number',
      cardExpiry: 'Expiry (MM/YY)',
      cardCvc: 'CVC',
      payNow: 'Complete Order & Pay',
      processing: 'Authorizing payment...',
      backToCart: 'Back to Cart',
      confirmationTitle: 'Order Confirmed & Invoice Ready',
      confirmationDesc: 'Your order is confirmed. Automatic email confirmation and invoice are ready below.',
      emailSentNotice: 'Confirmation sent to {email} (copy to th-sportwelt@outlook.de)',
      viewInvoice: 'Open Invoice',
      trackOrder: 'View Live Tracking',
    },
    dashboard: {
      title: 'Customer Dashboard & Live Tracking',
      subtitle: 'Track shipments in real time, download automatic invoices, and manage notifications.',
      signInPrompt: 'Sign in with Google to view your order history, live tracking, and automatic invoices.',
      signOut: 'Sign out',
      tabOrders: 'Order History',
      tabTracking: 'Live Tracking',
      tabNotifications: 'Notifications',
      tabProfile: 'Profile',
      noOrders: 'No orders yet. Explore our collection to get started.',
      orderNumber: 'Order ID',
      invoiceNumber: 'Invoice No.',
      trackingNumber: 'Tracking ID',
      openInvoice: 'View Invoice',
      advanceTracking: 'Simulate Next Delivery Milestone',
      deliveredLabel: 'Delivered',
      pushToggle: 'Order status push notifications',
      emailToggle: 'Automatic email confirmations',
      enableBrowserPush: 'Enable browser push',
      browserPushActive: 'Browser push enabled',
      saveProfile: 'Save details',
      profileSaved: 'Saved',
      markAllRead: 'Mark all read',
    },
    statusLabels: {
      confirmed: 'Order Confirmed',
      crafting: 'Printing & Scent Infusion',
      shipped: 'Handed to Carrier (DHL)',
      out_for_delivery: 'Out for Delivery',
      delivered: 'Delivered',
    },
    invoice: {
      title: 'Invoice',
      seller: 'Seller',
      buyer: 'Bill To',
      date: 'Invoice Date',
      paymentMethod: 'Payment Method',
      item: 'Item / Motif & Scent',
      qty: 'Qty',
      unitPrice: 'Unit Price',
      lineTotal: 'Total',
      netAmount: 'Net Amount',
      vat19: 'VAT (19%)',
      printBtn: 'Print / Save PDF',
      downloadHtml: 'Download Invoice',
      close: 'Close',
    },
    reviews: {
      title: 'Customer Reviews',
      subtitle: 'Verified feedback on scent longevity, print clarity, and delivery speed.',
      writeReview: 'Write a Review',
      selectProduct: 'Select Product',
      ratingLabel: 'Rating',
      commentPlaceholder: 'Share how the scent and motif perform in your car...',
      submitReview: 'Publish Review',
      signInToReview: 'Sign in with Google to publish a review',
      verified: 'Verified Review',
      averageRating: 'Average',
      totalReviews: 'Reviews',
    },
    chat: {
      openButton: 'Live Support',
      title: 'Customer Support Live Chat',
      subtitle: 'Customer Support · Replies within minutes',
      whatsappDirect: 'WhatsApp 0176 57940581',
      emailDirect: 'th-sportwelt@outlook.de',
      placeholder: 'Ask about custom motifs, shipping, or your order...',
      send: 'Send',
      welcomeMsg: 'Welcome! How can we assist you with our country motif hangers or glass bottle fragrances?',
      autoReply: 'Thank you for your message! Our team will respond shortly. For instant WhatsApp help, message 017657940581 or email th-sportwelt@outlook.de.',
    },
    footer: {
      tagline: 'Minimalist car air fresheners with country motifs and botanical glass flacons.',
      contactTitle: 'Direct Contact & Support',
      shippingTitle: 'Shipping & Payment',
      shippingText: 'Free shipping from €50.00 · PayPal & Credit Card · Automatic invoicing.',
      languagesTitle: 'Languages',
      rights: 'th-sportwelt@outlook.de · WhatsApp 0176 57940581',
    },
  },
  tr: {
    nav: {
      collection: 'Koleksiyon',
      configurator: 'Tasarım',
      account: 'Hesap & Takip',
      reviews: 'Yorumlar',
      cart: 'Sepet',
    },
    promoBanner: '50,00 € üzeri ücretsiz kargo · Ülke motifli oto kokusu 0,70 € · Şişe oto parfümü 9,90 €',
    hero: {
      kicker: 'Minimalist Oto Kokuları · Almanya Üretimi',
      title: 'Ülke Motifli Zarif Oto Kokuları',
      subtitle:
        'Türkiye, Almanya, Arnavutluk, İtalya, Yunanistan, Bosna veya Bulgaristan motifli oto kokularını adet 0,70 € fiyata tasarlayın — ya da 9,90 € değerindeki cam şişe parfümleri keşfedin.',
      ctaPrimary: 'Koleksiyonu Keşfet',
      ctaSecondary: 'Motif Tasarla',
      trustLine1: 'Motifli askı kokusu 0,70 €',
      trustLine2: 'Cam şişe parfüm 9,90 €',
      trustLine3: '50,00 € üzeri ücretsiz kargo',
    },
    catalog: {
      sectionTitle: 'Koku Koleksiyonumuz',
      sectionSubtitle: 'Yedi özel ülke motifi veya el dolumu cam şişeler arasından seçim yapın.',
      tabAll: 'Tüm Ürünler',
      tabCards: 'Ülke Motifleri (0,70 €)',
      tabBottles: 'Şişe Kokular (9,90 €)',
      addToCart: 'Sepete Ekle',
      added: 'Eklendi',
      perPiece: 'adet',
      selectScent: 'Koku notası seçin',
      bottleBadge: 'Cam Şişe 10 ml',
      cardBadge: 'Pamuk Karton',
      lastDays: 'gün kalıcılık',
    },
    customizer: {
      title: 'Kişisel Motif Tasarımcısı',
      subtitle:
        'Kendi oto kokunu kendin tasarla, kendi logonu yükle ve dilediğin kokuyu seç.',
      chooseMotif: 'Motif seçin',
      chooseScent: 'Koku esansını seçin',
      uploadGraphic: 'Kendi görselini yükle (PNG / JPG)',
      removeGraphic: 'Sil',
      customMinOrderHint: 'Özel grafik motif: minimum sipariş 10 adet.',
      quantityLabel: 'Adet',
      unitPriceLabel: 'Birim fiyat',
      addCustomToCart: 'Özel Tasarımı Sepete Ekle',
      previewLabel: 'Canlı ayna askısı önizlemesi',
    },
    recommendations: {
      title: 'Seçiminize Özel Öneriler',
      subtitle: 'Sepetinize ve popüler eşleşmelere göre kişiselleştirilmiş koku önerileri.',
      reasonDefault: 'Ferah bir sürüş için popüler tercih',
      reasonCountryMatch: 'Seçtiğiniz ülke motifiyle mükemmel uyum',
      reasonCartBoost: '50 € ücretsiz kargo sınırına yaklaşmanızı sağlar',
    },
    cart: {
      title: 'Alışveriş Sepetiniz',
      emptyTitle: 'Sepetiniz şu an boş',
      emptyDesc: '0,70 € ülke motifli kokular veya 9,90 € şişe kokuları ekleyin.',
      freeShippingUnlocked: 'Ücretsiz kargo aktif (50,00 € üzeri)',
      freeShippingRemaining: 'Ücretsiz kargo için {amount} daha ekleyin',
      subtotal: 'Ara Toplam',
      shipping: 'Kargo',
      shippingFree: 'Ücretsiz',
      vatIncluded: '%19 KDV dahil',
      total: 'Toplam',
      checkoutBtn: 'Güvenli Ödemeye Geç',
      remove: 'Kaldır',
    },
    checkout: {
      title: 'Ödeme & Otomatik Fatura',
      subtitle: 'PayPal veya Kredi Kartı ile güvenli ödeme, anında onay ve otomatik fatura.',
      signInRequiredTitle: 'Sipariş & Canlı Takip için Giriş Yapın',
      signInRequiredDesc: 'Siparişinizi kaydetmek, canlı kargo takibini izlemek ve otomatik faturanızı almak için Google ile giriş yapın.',
      signInGoogle: 'Google ile Giriş Yap',
      shippingDetails: 'Teslimat & Fatura Adresi',
      fullName: 'Ad Soyad',
      email: 'Onay E-postası',
      phone: 'Telefon / WhatsApp',
      street: 'Sokak & Kapı No',
      postalCode: 'Posta Kodu',
      city: 'Şehir',
      country: 'Ülke',
      paymentMethod: 'Ödeme Yöntemi',
      paypalDesc: 'PayPal hesabınızla hızlı ve güvenli ödeme.',
      cardDesc: 'Visa, Mastercard veya Amex ile şifreli ödeme.',
      cardHolder: 'Kart Sahibi',
      cardNumber: 'Kart Numarası',
      cardExpiry: 'Son Kullanma (AA/YY)',
      cardCvc: 'CVC',
      payNow: 'Siparişi Tamamla & Öde',
      processing: 'Ödeme onaylanıyor...',
      backToCart: 'Sepete Dön',
      confirmationTitle: 'Sipariş Onaylandı & Fatura Oluşturuldu',
      confirmationDesc: 'Siparişiniz alındı. Otomatik e-posta onayı ve fatura aşağıda hazırdır.',
      emailSentNotice: 'Onay e-postası gönderildi: {email} (Kopya: th-sportwelt@outlook.de)',
      viewInvoice: 'Faturayı Aç',
      trackOrder: 'Canlı Takibi Gör',
    },
    dashboard: {
      title: 'Müşteri Paneli & Canlı Takip',
      subtitle: 'Her siparişi canlı takip edin, otomatik faturaları indirin ve bildirimleri yönetin.',
      signInPrompt: 'Sipariş geçmişiniz, canlı kargo takibi ve faturalarınız için Google ile giriş yapın.',
      signOut: 'Çıkış Yap',
      tabOrders: 'Sipariş Geçmişi',
      tabTracking: 'Canlı Kargo Takibi',
      tabNotifications: 'Bildirimler',
      tabProfile: 'Profil Bilgileri',
      noOrders: 'Henüz siparişiniz yok. Koleksiyonumuzu inceleyin!',
      orderNumber: 'Sipariş No',
      invoiceNumber: 'Fatura No',
      trackingNumber: 'Takip Kodu',
      openInvoice: 'Faturayı Görüntüle',
      advanceTracking: 'Sonraki Kargo Aşamasına Geç',
      deliveredLabel: 'Teslim Edildi',
      pushToggle: 'Sipariş durumu anlık bildirimleri',
      emailToggle: 'Otomatik e-posta onayları',
      enableBrowserPush: 'Tarayıcı bildirimini aç',
      browserPushActive: 'Tarayıcı bildirimi aktif',
      saveProfile: 'Bilgileri Kaydet',
      profileSaved: 'Kaydedildi',
      markAllRead: 'Tümünü okundu işaretle',
    },
    statusLabels: {
      confirmed: 'Sipariş Onaylandı',
      crafting: 'Baskı & Esans Hazırlanıyor',
      shipped: 'Kargoya Verildi (DHL)',
      out_for_delivery: 'Dağıtımda',
      delivered: 'Teslim Edildi',
    },
    invoice: {
      title: 'Fatura',
      seller: 'Satıcı',
      buyer: 'Alıcı',
      date: 'Fatura Tarihi',
      paymentMethod: 'Ödeme Yöntemi',
      item: 'Ürün / Motif & Koku',
      qty: 'Adet',
      unitPrice: 'Birim Fiyat',
      lineTotal: 'Tutar',
      netAmount: 'Net Tutar',
      vat19: 'KDV (%19)',
      printBtn: 'Yazdır / PDF Kaydet',
      downloadHtml: 'Faturayı İndir',
      close: 'Kapat',
    },
    reviews: {
      title: 'Müşteri Değerlendirmeleri',
      subtitle: 'Koku kalıcılığı, baskı kalitesi ve teslimat hakkında gerçek müşteri yorumları.',
      writeReview: 'Yorum Yaz',
      selectProduct: 'Ürün Seçin',
      ratingLabel: 'Puan',
      commentPlaceholder: 'Aracınızdaki koku ve motif deneyiminizi paylaşın...',
      submitReview: 'Yorumu Yayınla',
      signInToReview: 'Yorum yazmak için Google ile giriş yapın',
      verified: 'Doğrulanmış Yorum',
      averageRating: 'Ortalama',
      totalReviews: 'Yorum',
    },
    chat: {
      openButton: 'Canlı Destek',
      title: 'Müşteri Hizmetleri Canlı Sohbet',
      subtitle: 'Müşteri destek ekibi · Dakikalar içinde yanıt',
      whatsappDirect: 'WhatsApp 0176 57940581',
      emailDirect: 'th-sportwelt@outlook.de',
      placeholder: 'Motifler, kargo veya siparişiniz hakkında yazın...',
      send: 'Gönder',
      welcomeMsg: 'Hoş geldiniz! Ülke motifli oto kokuları veya şişe parfümler hakkında size nasıl yardımcı olabiliriz?',
      autoReply: 'Mesajınız için teşekkürler! Ekibimiz hemen ilgileniyor. Anlık WhatsApp desteği için 017657940581 numarasına veya th-sportwelt@outlook.de adresine yazabilirsiniz.',
    },
    footer: {
      tagline: 'Ülke motifli minimalist oto kokuları ve doğal cam şişe parfümleri.',
      contactTitle: 'İletişim & Destek',
      shippingTitle: 'Kargo & Ödeme',
      shippingText: '50,00 € üzeri ücretsiz kargo · PayPal & Kredi Kartı · Otomatik fatura.',
      languagesTitle: 'Diller',
      rights: 'th-sportwelt@outlook.de · WhatsApp 0176 57940581',
    },
  },
  sq: {
    nav: {
      collection: 'Koleksioni',
      configurator: 'Dizajni',
      account: 'Llogaria & Gjurmimi',
      reviews: 'Vlerësimet',
      cart: 'Shporta',
    },
    promoBanner: 'Transport falas mbi 50,00 € · Varëse me motive shtetesh 0,70 € · Shishe parfumi 9,90 €',
    hero: {
      kicker: 'Aroma Minimaliste për Makinë · Prodhuar në Gjermani',
      title: 'Aroma të Rafinuara me Motivin e Vendit Tënd',
      subtitle:
        'Dizajno varëse aromatike për Shqipëri, Greqi, Gjermani, Turqi, Itali, Bosnjë ose Bullgari për 0,70 € — ose zbulo shishet tona luksoze 9,90 €.',
      ctaPrimary: 'Shiko Koleksionin',
      ctaSecondary: 'Dizajno Motivin',
      trustLine1: '0,70 € për varëse me motiv',
      trustLine2: '9,90 € parfum në shishe qelqi',
      trustLine3: 'Transport falas mbi 50,00 €',
    },
    catalog: {
      sectionTitle: 'Koleksioni i Aromave',
      sectionSubtitle: 'Zgjidh nga shtatë motive shtetesh ose flakone qelqi të mbushura me dorë.',
      tabAll: 'Të gjitha',
      tabCards: 'Motive Shtetesh (0,70 €)',
      tabBottles: 'Parfume Shishe (9,90 €)',
      addToCart: 'Shto në Shportë',
      added: 'U shtua',
      perPiece: 'për copë',
      selectScent: 'Zgjidh aromën',
      bottleBadge: 'Flakon Qelqi 10 ml',
      cardBadge: 'Karton Pambuku',
      lastDays: 'ditë jetëgjatësi',
    },
    customizer: {
      title: 'Konfiguratori i Motivave',
      subtitle:
        'Krijo vetë varësen aromatike për makinë, ngarko logon tënde dhe zgjidh aromën e preferuar.',
      chooseMotif: 'Zgjidh motivin',
      chooseScent: 'Zgjidh aromën',
      uploadGraphic: 'Ngarko grafikun tënd (PNG / JPG)',
      removeGraphic: 'Fshi',
      customMinOrderHint: 'Motivi grafik i personalizuar: porosi minimale 10 copë.',
      quantityLabel: 'Sasia',
      unitPriceLabel: 'Çmimi për copë',
      addCustomToCart: 'Shto Varësen e Personalizuar',
      previewLabel: 'Pamja paraprake për pasqyrën e makinës',
    },
    recommendations: {
      title: 'Rekomandime të Personalizuara',
      subtitle: 'Sugjerime aromash bazuar në shportën dhe kombinimet më të pëlqyera.',
      reasonDefault: 'Kombinim i preferuar për freski në udhëtim',
      reasonCountryMatch: 'Përshtatet në mënyrë perfekte me motivin e zgjedhur',
      reasonCartBoost: 'Ju afron te transporti falas prej 50 €',
    },
    cart: {
      title: 'Shporta Juaj',
      emptyTitle: 'Shporta është bosh',
      emptyDesc: 'Shtoni varëse me motive 0,70 € ose shishe parfumi 9,90 €.',
      freeShippingUnlocked: 'Transporti falas u aktivizua (mbi 50,00 €)',
      freeShippingRemaining: 'Edhe {amount} për transport falas',
      subtotal: 'Nëntotali',
      shipping: 'Transporti',
      shippingFree: 'Falas',
      vatIncluded: 'Përfshin 19% TVSH',
      total: 'Totali',
      checkoutBtn: 'Vazhdo te Pagesa',
      remove: 'Hiq',
    },
    checkout: {
      title: 'Pagesa & Fatura Automatike',
      subtitle: 'Paguaj me siguri me PayPal ose Kartë Krediti me konfirmim dhe faturë të menjëhershme.',
      signInRequiredTitle: 'Hyni për Porosinë & Gjurmimin Live',
      signInRequiredDesc: 'Hyni me Google për të ruajtur porosinë, gjurmimin live dhe faturën automatike.',
      signInGoogle: 'Hyni me Google',
      shippingDetails: 'Adresa e Dërgesës & Faturimit',
      fullName: 'Emri i Plotë',
      email: 'Email për Konfirmim',
      phone: 'Telefon / WhatsApp',
      street: 'Rruga & Numri',
      postalCode: 'Kodi Postar',
      city: 'Qyteti',
      country: 'Shteti',
      paymentMethod: 'Mënyra e Pagesës',
      paypalDesc: 'Paguaj shpejt dhe sigurt me PayPal.',
      cardDesc: 'Pagesë e koduar me Visa, Mastercard ose Amex.',
      cardHolder: 'Mbajtësi i Kartës',
      cardNumber: 'Numri i Kartës',
      cardExpiry: 'Skadenca (MM/VV)',
      cardCvc: 'CVC',
      payNow: 'Konfirmo & Paguaj',
      processing: 'Duke autorizuar pagesën...',
      backToCart: 'Kthehu te Shporta',
      confirmationTitle: 'Porosia u Konfirmua & Fatura u Krijua',
      confirmationDesc: 'Porosia juaj u regjistrua. Konfirmimi me email dhe fatura janë gati.',
      emailSentNotice: 'Email u dërgua te {email} (kopje te th-sportwelt@outlook.de)',
      viewInvoice: 'Hap Faturën',
      trackOrder: 'Shiko Gjurmimin Live',
    },
    dashboard: {
      title: 'Paneli i Klientit & Gjurmimi Live',
      subtitle: 'Ndiqni çdo dërgesë në kohë reale dhe shkarkoni faturat automatike.',
      signInPrompt: 'Hyni me Google për të parë historikun e porosive, gjurmimin dhe faturat.',
      signOut: 'Dilni',
      tabOrders: 'Historiku i Porosive',
      tabTracking: 'Gjurmimi Live',
      tabNotifications: 'Njoftimet',
      tabProfile: 'Profili',
      noOrders: 'Ende nuk keni porosi. Zbuloni koleksionin tonë!',
      orderNumber: 'Nr. Porosisë',
      invoiceNumber: 'Nr. Faturës',
      trackingNumber: 'Kodi i Gjurmimit',
      openInvoice: 'Shiko Faturën',
      advanceTracking: 'Përditëso Statusin e Dërgesës',
      deliveredLabel: 'E dorëzuar',
      pushToggle: 'Njoftime Push për statusin e porosisë',
      emailToggle: 'Konfirmime automatike me Email',
      enableBrowserPush: 'Aktivizo njoftimet në shfletues',
      browserPushActive: 'Njoftimet aktive',
      saveProfile: 'Ruaj të dhënat',
      profileSaved: 'U ruajt',
      markAllRead: 'Shëno të gjitha si të lexuara',
    },
    statusLabels: {
      confirmed: 'Porosia u Konfirmua',
      crafting: 'Në Prodhim & Aromatizim',
      shipped: 'Dorëzuar te Posta (DHL)',
      out_for_delivery: 'Në Shpërndarje',
      delivered: 'Dorëzuar me Sukses',
    },
    invoice: {
      title: 'Faturë',
      seller: 'Shitësi',
      buyer: 'Blerësi',
      date: 'Data e Faturës',
      paymentMethod: 'Pagesa',
      item: 'Artikulli / Motivi & Aroma',
      qty: 'Sasia',
      unitPrice: 'Çmimi',
      lineTotal: 'Totali',
      netAmount: 'Vlera Neto',
      vat19: 'TVSH (19%)',
      printBtn: 'Printo / Ruaj PDF',
      downloadHtml: 'Shkarko Faturën',
      close: 'Mbyll',
    },
    reviews: {
      title: 'Vlerësimet e Klientëve',
      subtitle: 'Përvoja reale mbi aromën, cilësinë e printimit dhe shpejtësinë e dërgesës.',
      writeReview: 'Shkruaj Vlerësim',
      selectProduct: 'Zgjidh Produktin',
      ratingLabel: 'Vlerësimi',
      commentPlaceholder: 'Si ju duket aroma dhe motivi në makinë?',
      submitReview: 'Publiko Vlerësimin',
      signInToReview: 'Hyni me Google për të shkruar një vlerësim',
      verified: 'Vlerësim i Verifikuar',
      averageRating: 'Mesatarja',
      totalReviews: 'Vlerësime',
    },
    chat: {
      openButton: 'Mbështetje Live',
      title: 'Live Chat për Klientët',
      subtitle: 'Shërbimi për klientët · Përgjigje brenda minutash',
      whatsappDirect: 'WhatsApp 0176 57940581',
      emailDirect: 'th-sportwelt@outlook.de',
      placeholder: 'Pyetni për motivet, transportin ose porosinë...',
      send: 'Dërgo',
      welcomeMsg: 'Mirë se vini! Si mund t’ju ndihmojmë me varëset ose parfumet e makinës?',
      autoReply: 'Faleminderit për mesazhin! Ekipi ynë po e shqyrton. Për përgjigje të menjëhershme na shkruani në WhatsApp 017657940581 ose th-sportwelt@outlook.de.',
    },
    footer: {
      tagline: 'Aroma minimaliste makine me motive shtetesh dhe flakone qelqi.',
      contactTitle: 'Kontakti & Mbështetja',
      shippingTitle: 'Transporti & Pagesa',
      shippingText: 'Transport falas mbi 50,00 € · PayPal & Kartë Krediti · Faturim automatik.',
      languagesTitle: 'Gjuhët',
      rights: 'th-sportwelt@outlook.de · WhatsApp 0176 57940581',
    },
  },
  it: {
    nav: {
      collection: 'Collezione',
      configurator: 'Studio',
      account: 'Account & Tracking',
      reviews: 'Recensioni',
      cart: 'Carrello',
    },
    promoBanner: 'Spedizione gratuita da 50,00 € · Profumatori motivo paese 0,70 € · Flaconi vetro 9,90 €',
    hero: {
      kicker: 'Profumatori Auto Minimalisti · Realizzati in Germania',
      title: 'Fragranze Auto Raffinate Con Il Tuo Paese',
      subtitle:
        'Personalizza profumatori per Italia, Germania, Turchia, Albania, Grecia, Bosnia o Bulgaria a 0,70 € — o scopri i nostri flaconi in vetro da 9,90 €.',
      ctaPrimary: 'Scopri la Collezione',
      ctaSecondary: 'Crea Motivo',
      trustLine1: '0,70 € per profumatore grafico',
      trustLine2: '9,90 € flacone in vetro',
      trustLine3: 'Spedizione gratis da 50,00 €',
    },
    catalog: {
      sectionTitle: 'La Nostra Collezione',
      sectionSubtitle: 'Scegli tra sette motivi nazionali curati o flaconi di profumo in vetro.',
      tabAll: 'Tutti i Prodotti',
      tabCards: 'Motivi Paese (0,70 €)',
      tabBottles: 'Flaconi Vetro (9,90 €)',
      addToCart: 'Aggiungi al Carrello',
      added: 'Aggiunto',
      perPiece: 'al pezzo',
      selectScent: 'Scegli fragranza',
      bottleBadge: 'Flacone Vetro 10 ml',
      cardBadge: 'Carta Cotone',
      lastDays: 'giorni di durata',
    },
    customizer: {
      title: 'Configuratore Motivi Su Misura',
      subtitle:
        'Crea il tuo profumatore per auto, carica il tuo logo e scegli la tua fragranza preferita.',
      chooseMotif: 'Scegli motivo',
      chooseScent: 'Scegli fragranza',
      uploadGraphic: 'Carica grafica personale (PNG / JPG)',
      removeGraphic: 'Elimina',
      customMinOrderHint: 'Grafica personalizzata: ordine minimo 10 pz.',
      quantityLabel: 'Quantità',
      unitPriceLabel: 'Prezzo unitario',
      addCustomToCart: 'Aggiungi Creazione al Carrello',
      previewLabel: 'Anteprima per specchietto retrovisore',
    },
    recommendations: {
      title: 'Consigliati Per Te',
      subtitle: 'Suggerimenti personalizzati in base al carrello e agli abbinamenti più amati.',
      reasonDefault: 'Abbinamento ideale per un abitacolo fresco',
      reasonCountryMatch: 'Perfetto con il tuo motivo selezionato',
      reasonCartBoost: 'Ti avvicina alla spedizione gratuita da 50 €',
    },
    cart: {
      title: 'Il Tuo Carrello',
      emptyTitle: 'Il carrello è vuoto',
      emptyDesc: 'Aggiungi profumatori da 0,70 € o flaconi in vetro da 9,90 €.',
      freeShippingUnlocked: 'Spedizione gratuita sbloccata (oltre 50,00 €)',
      freeShippingRemaining: 'Mancano {amount} per la spedizione gratuita',
      subtotal: 'Subtotale',
      shipping: 'Spedizione',
      shippingFree: 'Gratuita',
      vatIncluded: 'IVA 19% inclusa',
      total: 'Totale',
      checkoutBtn: 'Vai alla Cassa',
      remove: 'Rimuovi',
    },
    checkout: {
      title: 'Cassa & Fatturazione Automatica',
      subtitle: 'Paga con PayPal o Carta di Credito con conferma istantanea e fattura automatica.',
      signInRequiredTitle: 'Accedi per Ordini & Tracking Live',
      signInRequiredDesc: 'Accedi con Google per salvare l’ordine, seguire il tracking in tempo reale e scaricare la fattura.',
      signInGoogle: 'Accedi con Google',
      shippingDetails: 'Indirizzo di Spedizione & Fatturazione',
      fullName: 'Nome Completo',
      email: 'Email di Conferma',
      phone: 'Telefono / WhatsApp',
      street: 'Via e Numero Civico',
      postalCode: 'CAP',
      city: 'Città',
      country: 'Paese',
      paymentMethod: 'Metodo di Pagamento',
      paypalDesc: 'Autorizza rapidamente con il tuo account PayPal.',
      cardDesc: 'Pagamento cifrato Visa, Mastercard o Amex.',
      cardHolder: 'Titolare Carta',
      cardNumber: 'Numero Carta',
      cardExpiry: 'Scadenza (MM/AA)',
      cardCvc: 'CVC',
      payNow: 'Conferma & Paga Ora',
      processing: 'Autorizzazione in corso...',
      backToCart: 'Torna al Carrello',
      confirmationTitle: 'Ordine Confermato & Fattura Pronta',
      confirmationDesc: 'Il tuo ordine è stato registrato. Email di conferma e fattura sono pronte.',
      emailSentNotice: 'Conferma inviata a {email} (copia a th-sportwelt@outlook.de)',
      viewInvoice: 'Apri Fattura',
      trackOrder: 'Vedi Tracking Live',
    },
    dashboard: {
      title: 'Area Clienti & Tracking Live',
      subtitle: 'Segui ogni spedizione in tempo reale, scarica le fatture e gestisci le notifiche.',
      signInPrompt: 'Accedi con Google per consultare ordini, tracking live e fatture automatiche.',
      signOut: 'Esci',
      tabOrders: 'Storico Ordini',
      tabTracking: 'Tracking Live',
      tabNotifications: 'Notifiche',
      tabProfile: 'Profilo',
      noOrders: 'Nessun ordine ancora effettuato.',
      orderNumber: 'Ordine N.',
      invoiceNumber: 'Fattura N.',
      trackingNumber: 'Codice Tracking',
      openInvoice: 'Apri Fattura',
      advanceTracking: 'Simula Prossimo Stato Spedizione',
      deliveredLabel: 'Consegnato',
      pushToggle: 'Notifiche Push stato ordine',
      emailToggle: 'Conferme automatiche via Email',
      enableBrowserPush: 'Attiva Push Browser',
      browserPushActive: 'Push Browser attivo',
      saveProfile: 'Salva Dati',
      profileSaved: 'Salvato',
      markAllRead: 'Segna tutte lette',
    },
    statusLabels: {
      confirmed: 'Ordine Confermato',
      crafting: 'Stampa & Profumazione',
      shipped: 'Affidato al Corriere (DHL)',
      out_for_delivery: 'In Consegna',
      delivered: 'Consegnato',
    },
    invoice: {
      title: 'Fattura',
      seller: 'Venditore',
      buyer: 'Acquirente',
      date: 'Data Fattura',
      paymentMethod: 'Pagamento',
      item: 'Articolo / Motivo & Fragranza',
      qty: 'Qtà',
      unitPrice: 'Prezzo Unit.',
      lineTotal: 'Totale',
      netAmount: 'Imponibile',
      vat19: 'IVA (19%)',
      printBtn: 'Stampa / Salva PDF',
      downloadHtml: 'Scarica Fattura',
      close: 'Chiudi',
    },
    reviews: {
      title: 'Recensioni Clienti',
      subtitle: 'Opinioni verificate su durata della fragranza, stampa e spedizione.',
      writeReview: 'Scrivi Recensione',
      selectProduct: 'Seleziona Prodotto',
      ratingLabel: 'Valutazione',
      commentPlaceholder: 'Racconta come trovi il profumo e il motivo nella tua auto...',
      submitReview: 'Pubblica Recensione',
      signInToReview: 'Accedi con Google per lasciare una recensione',
      verified: 'Recensione Verificata',
      averageRating: 'Media',
      totalReviews: 'Recensioni',
    },
    chat: {
      openButton: 'Supporto Live',
      title: 'Live Chat Assistenza',
      subtitle: 'Servizio clienti · Risposta rapida',
      whatsappDirect: 'WhatsApp 0176 57940581',
      emailDirect: 'th-sportwelt@outlook.de',
      placeholder: 'Chiedi informazioni su motivi, spedizioni o ordini...',
      send: 'Invia',
      welcomeMsg: 'Benvenuto! Come possiamo aiutarti con i profumatori o i flaconi per auto?',
      autoReply: 'Grazie per il messaggio! Il nostro team ti risponderà subito. Per assistenza immediata su WhatsApp scrivi al 017657940581 o th-sportwelt@outlook.de.',
    },
    footer: {
      tagline: 'Profumatori auto minimalisti con motivi nazionali e flaconi in vetro.',
      contactTitle: 'Contatti & Assistenza',
      shippingTitle: 'Spedizione & Pagamenti',
      shippingText: 'Spedizione gratuita da 50,00 € · PayPal & Carta · Fattura automatica.',
      languagesTitle: 'Lingue',
      rights: 'th-sportwelt@outlook.de · WhatsApp 0176 57940581',
    },
  },
  bs: {
    nav: {
      collection: 'Kolekcija',
      configurator: 'Dizajn',
      account: 'Nalog & Praćenje',
      reviews: 'Recenzije',
      cart: 'Korpa',
    },
    promoBanner: 'Besplatna dostava preko 50,00 € · Mirisi sa motivom države 0,70 € · Bočice parfema 9,90 €',
    hero: {
      kicker: 'Minimalistički Auto Mirisi · Proizvedeno u Njemačkoj',
      title: 'Elegantni Auto Mirisi Sa Motivom Vaše Države',
      subtitle:
        'Dizajnirajte mirisne privjeske za Bosnu, Njemačku, Tursku, Albaniju, Italiju, Grčku ili Bugarsku za 0,70 € — ili odaberite staklene bočice za 9,90 €.',
      ctaPrimary: 'Istraži Kolekciju',
      ctaSecondary: 'Dizajniraj Motiv',
      trustLine1: '0,70 € po motivu',
      trustLine2: '9,90 € staklena bočica',
      trustLine3: 'Besplatna dostava od 50,00 €',
    },
    catalog: {
      sectionTitle: 'Kolekcija Mirisa',
      sectionSubtitle: 'Odaberite između sedam motiva država ili ručno punjenih staklenih bočica.',
      tabAll: 'Svi Proizvodi',
      tabCards: 'Motivi Država (0,70 €)',
      tabBottles: 'Bočice Mirisa (9,90 €)',
      addToCart: 'Dodaj u Korpu',
      added: 'Dodano',
      perPiece: 'po komadu',
      selectScent: 'Odaberi miris',
      bottleBadge: 'Staklena Bočica 10 ml',
      cardBadge: 'Pamučni Karton',
      lastDays: 'dana trajanja',
    },
    customizer: {
      title: 'Studio Za Prilagođeni Dizajn',
      subtitle:
        'Napravi svoj auto miris sam, učitaj vlastiti logo i odaberi željeni miris.',
      chooseMotif: 'Odaberite motiv',
      chooseScent: 'Odaberite mirisnu notu',
      uploadGraphic: 'Učitajte vlastitu grafiku (PNG / JPG)',
      removeGraphic: 'Obriši',
      customMinOrderHint: 'Vlastita grafika: minimalna narudžba 10 kom.',
      quantityLabel: 'Količina',
      unitPriceLabel: 'Cijena po komadu',
      addCustomToCart: 'Dodaj Prilagođeni Miris u Korpu',
      previewLabel: 'Pregled za retrovizor automobila',
    },
    recommendations: {
      title: 'Preporuke Za Vas',
      subtitle: 'Personalizirani prijedlozi mirisa na osnovu vaše korpe i omiljenih kombinacija.',
      reasonDefault: 'Popularan izbor za svježinu u vožnji',
      reasonCountryMatch: 'Savršeno pristaje uz odabrani motiv države',
      reasonCartBoost: 'Približava vas besplatnoj dostavi od 50 €',
    },
    cart: {
      title: 'Vaša Korpa',
      emptyTitle: 'Korpa je trenutno prazna',
      emptyDesc: 'Dodajte mirise sa motivima za 0,70 € ili bočice parfema za 9,90 €.',
      freeShippingUnlocked: 'Besplatna dostava otključana (preko 50,00 €)',
      freeShippingRemaining: 'Još {amount} do besplatne dostave',
      subtotal: 'Međuzbir',
      shipping: 'Dostava',
      shippingFree: 'Besplatno',
      vatIncluded: 'Uključen PDV 19%',
      total: 'Ukupno',
      checkoutBtn: 'Nastavi na Plaćanje',
      remove: 'Ukloni',
    },
    checkout: {
      title: 'Blagajna & Automatski Račun',
      subtitle: 'Sigurno plaćanje putem PayPala ili kreditne kartice uz trenutnu potvrdu i račun.',
      signInRequiredTitle: 'Prijavite se za Narudžbu & Live Praćenje',
      signInRequiredDesc: 'Prijavite se putem Google-a za spremanje narudžbe, praćenje pošiljke i automatski račun.',
      signInGoogle: 'Prijava putem Google-a',
      shippingDetails: 'Adresa za Dostavu & Račun',
      fullName: 'Ime i Prezime',
      email: 'Email za Potvrdu',
      phone: 'Telefon / WhatsApp',
      street: 'Ulica i Broj',
      postalCode: 'Poštanski Broj',
      city: 'Grad',
      country: 'Država',
      paymentMethod: 'Način Plaćanja',
      paypalDesc: 'Brzo i sigurno plaćanje putem PayPal računa.',
      cardDesc: 'Šifrirano plaćanje Visa, Mastercard ili Amex karticom.',
      cardHolder: 'Vlasnik Kartice',
      cardNumber: 'Broj Kartice',
      cardExpiry: 'Važi do (MM/GG)',
      cardCvc: 'CVC',
      payNow: 'Potvrdi & Plati',
      processing: 'Autorizacija plaćanja...',
      backToCart: 'Nazad u Korpu',
      confirmationTitle: 'Narudžba Potvrđena & Račun Spreman',
      confirmationDesc: 'Vaša narudžba je zabilježena. Email potvrda i automatski račun su spremni.',
      emailSentNotice: 'Potvrda poslana na {email} (kopija na th-sportwelt@outlook.de)',
      viewInvoice: 'Otvori Račun',
      trackOrder: 'Prikaži Praćenje Uživo',
    },
    dashboard: {
      title: 'Korisnički Panel & Praćenje Uživo',
      subtitle: 'Pratite svaku pošiljku u realnom vremenu, preuzmite račune i upravljajte obavijestima.',
      signInPrompt: 'Prijavite se Google računom da biste vidjeli narudžbe, praćenje uživo i račune.',
      signOut: 'Odjava',
      tabOrders: 'Historija Narudžbi',
      tabTracking: 'Praćenje Uživo',
      tabNotifications: 'Obavijesti',
      tabProfile: 'Profil',
      noOrders: 'Još nema narudžbi. Pogledajte našu kolekciju!',
      orderNumber: 'Br. Narudžbe',
      invoiceNumber: 'Br. Računa',
      trackingNumber: 'Broj Pošiljke',
      openInvoice: 'Pogledaj Račun',
      advanceTracking: 'Ažuriraj Status Dostave',
      deliveredLabel: 'Isporučeno',
      pushToggle: 'Push obavijesti o statusu narudžbe',
      emailToggle: 'Automatske email potvrde',
      enableBrowserPush: 'Uključi obavijesti preglednika',
      browserPushActive: 'Obavijesti aktivne',
      saveProfile: 'Sačuvaj Podatke',
      profileSaved: 'Sačuvano',
      markAllRead: 'Označi sve pročitanim',
    },
    statusLabels: {
      confirmed: 'Narudžba Potvrđena',
      crafting: 'Štampa & Mirisna Obrada',
      shipped: 'Predato Dostavljaču (DHL)',
      out_for_delivery: 'U Dostavi',
      delivered: 'Uspješno Isporučeno',
    },
    invoice: {
      title: 'Račun',
      seller: 'Prodavac',
      buyer: 'Kupac',
      date: 'Datum Računa',
      paymentMethod: 'Plaćanje',
      item: 'Artikal / Motiv & Miris',
      qty: 'Kol.',
      unitPrice: 'Jed. Cijena',
      lineTotal: 'Ukupno',
      netAmount: 'Neto Iznos',
      vat19: 'PDV (19%)',
      printBtn: 'Štampaj / Sačuvaj PDF',
      downloadHtml: 'Preuzmi Račun',
      close: 'Zatvori',
    },
    reviews: {
      title: 'Recenzije Kupaca',
      subtitle: 'Stvarna iskustva kupaca o trajanju mirisa, kvaliteti štampe i dostavi.',
      writeReview: 'Napiši Recenziju',
      selectProduct: 'Odaberi Proizvod',
      ratingLabel: 'Ocjena',
      commentPlaceholder: 'Podijelite kako vam se sviđa miris i motiv u autu...',
      submitReview: 'Objavi Recenziju',
      signInToReview: 'Prijavite se Google računom za objavu recenzije',
      verified: 'Verificirana Recenzija',
      averageRating: 'Prosjek',
      totalReviews: 'Recenzija',
    },
    chat: {
      openButton: 'Podrška Uživo',
      title: 'Live Chat Podrška',
      subtitle: 'Korisnička podrška · Brz odgovor',
      whatsappDirect: 'WhatsApp 0176 57940581',
      emailDirect: 'th-sportwelt@outlook.de',
      placeholder: 'Pitajte o motivima, dostavi ili narudžbi...',
      send: 'Pošalji',
      welcomeMsg: 'Dobrodošli! Kako vam možemo pomoći oko mirisa za auto?',
      autoReply: 'Hvala na poruci! Naš tim će vam ubrzo odgovoriti. Za brzu WhatsApp podršku pišite na 017657940581 ili th-sportwelt@outlook.de.',
    },
    footer: {
      tagline: 'Minimalistički auto mirisi sa motivima država i staklenim bočicama.',
      contactTitle: 'Kontakt & Podrška',
      shippingTitle: 'Dostava & Plaćanje',
      shippingText: 'Besplatna dostava od 50,00 € · PayPal & Kartica · Automatski račun.',
      languagesTitle: 'Jezici',
      rights: 'th-sportwelt@outlook.de · WhatsApp 0176 57940581',
    },
  },
  pt: {
    nav: {
      collection: 'Coleção',
      configurator: 'Estúdio',
      account: 'Conta & Rastreio',
      reviews: 'Avaliações',
      cart: 'Carrinho',
    },
    promoBanner: 'Frete grátis a partir de 50,00 € · Aromatizador país 0,70 € · Frasco vidro 9,90 €',
    hero: {
      kicker: 'Aromas Minimalistas para Carro · Feito na Alemanha',
      title: 'Fragrâncias Automotivas Com o Motivo do Seu País',
      subtitle:
        'Crie aromatizadores personalizados para Bulgária, Alemanha, Turquia, Albânia, Itália, Grécia ou Bósnia por 0,70 € — ou conheça nossos frascos de vidro por 9,90 €.',
      ctaPrimary: 'Ver Coleção',
      ctaSecondary: 'Criar Motivo',
      trustLine1: '0,70 € por aromatizador gráfico',
      trustLine2: '9,90 € frasco de perfume',
      trustLine3: 'Frete grátis acima de 50,00 €',
    },
    catalog: {
      sectionTitle: 'Coleção de Fragrâncias',
      sectionSubtitle: 'Escolha entre sete motivos nacionais exclusivos ou frascos de vidro artesanais.',
      tabAll: 'Todos os Produtos',
      tabCards: 'Motivos Países (0,70 €)',
      tabBottles: 'Frascos Vidro (9,90 €)',
      addToCart: 'Adicionar ao Carrinho',
      added: 'Adicionado',
      perPiece: 'por unidade',
      selectScent: 'Escolher fragrância',
      bottleBadge: 'Frasco Vidro 10 ml',
      cardBadge: 'Papel Algodão',
      lastDays: 'dias de duração',
    },
    customizer: {
      title: 'Estúdio de Motivos Personalizados',
      subtitle:
        'Crie seu próprio aromatizador automotivo, envie sua logo e escolha sua fragrância favorita.',
      chooseMotif: 'Escolha o formato',
      chooseScent: 'Escolha a fragrância',
      uploadGraphic: 'Enviar arte própria (PNG / JPG)',
      removeGraphic: 'Excluir',
      customMinOrderHint: 'Arte própria: pedido mínimo de 10 un.',
      quantityLabel: 'Quantidade',
      unitPriceLabel: 'Preço unitário',
      addCustomToCart: 'Adicionar ao Carrinho',
      previewLabel: 'Pré-visualização para retrovisor',
    },
    recommendations: {
      title: 'Recomendados Para Você',
      subtitle: 'Sugestões personalizadas com base no seu carrinho e combinações favoritas.',
      reasonDefault: 'Combinação popular para dirigir com frescor',
      reasonCountryMatch: 'Combina perfeitamente com o motivo escolhido',
      reasonCartBoost: 'Ajuda a atingir os 50 € para frete grátis',
    },
    cart: {
      title: 'Seu Carrinho',
      emptyTitle: 'Seu carrinho está vazio',
      emptyDesc: 'Adicione aromatizadores de 0,70 € ou frascos de 9,90 €.',
      freeShippingUnlocked: 'Frete grátis liberado (acima de 50,00 €)',
      freeShippingRemaining: 'Faltam {amount} para frete grátis',
      subtotal: 'Subtotal',
      shipping: 'Frete',
      shippingFree: 'Grátis',
      vatIncluded: 'Inclui 19% IVA',
      total: 'Total',
      checkoutBtn: 'Finalizar Compra',
      remove: 'Remover',
    },
    checkout: {
      title: 'Pagamento & Fatura Automática',
      subtitle: 'Pague com segurança via PayPal ou Cartão de Crédito com confirmação e fatura instantâneas.',
      signInRequiredTitle: 'Entre para Pedido & Rastreio ao Vivo',
      signInRequiredDesc: 'Entre com Google para salvar seu pedido, acompanhar a entrega ao vivo e receber a fatura.',
      signInGoogle: 'Entrar com Google',
      shippingDetails: 'Endereço de Entrega & Faturamento',
      fullName: 'Nome Completo',
      email: 'E-mail de Confirmação',
      phone: 'Telefone / WhatsApp',
      street: 'Rua e Número',
      postalCode: 'CEP / Código Postal',
      city: 'Cidade',
      country: 'País',
      paymentMethod: 'Forma de Pagamento',
      paypalDesc: 'Autorize rapidamente com sua conta PayPal.',
      cardDesc: 'Pagamento criptografado Visa, Mastercard ou Amex.',
      cardHolder: 'Titular do Cartão',
      cardNumber: 'Número do Cartão',
      cardExpiry: 'Validade (MM/AA)',
      cardCvc: 'CVC',
      payNow: 'Confirmar e Pagar',
      processing: 'Autorizando pagamento...',
      backToCart: 'Voltar ao Carrinho',
      confirmationTitle: 'Pedido Confirmado & Fatura Gerada',
      confirmationDesc: 'Seu pedido foi registrado. E-mail de confirmação e fatura automática disponíveis abaixo.',
      emailSentNotice: 'Confirmação enviada para {email} (cópia para th-sportwelt@outlook.de)',
      viewInvoice: 'Abrir Fatura',
      trackOrder: 'Ver Rastreio ao Vivo',
    },
    dashboard: {
      title: 'Painel do Cliente & Rastreio ao Vivo',
      subtitle: 'Acompanhe entregas em tempo real, baixe faturas e gerencie notificações.',
      signInPrompt: 'Entre com Google para ver seu histórico de pedidos, rastreio ao vivo e faturas.',
      signOut: 'Sair',
      tabOrders: 'Meus Pedidos',
      tabTracking: 'Rastreio ao Vivo',
      tabNotifications: 'Notificações',
      tabProfile: 'Perfil',
      noOrders: 'Nenhum pedido realizado ainda.',
      orderNumber: 'Pedido Nº',
      invoiceNumber: 'Fatura Nº',
      trackingNumber: 'Código de Rastreio',
      openInvoice: 'Ver Fatura',
      advanceTracking: 'Simular Próxima Etapa',
      deliveredLabel: 'Entregue',
      pushToggle: 'Notificações Push de status do pedido',
      emailToggle: 'Confirmações automáticas por e-mail',
      enableBrowserPush: 'Ativar Push do Navegador',
      browserPushActive: 'Push do Navegador ativo',
      saveProfile: 'Salvar Dados',
      profileSaved: 'Salvo',
      markAllRead: 'Marcar todas como lidas',
    },
    statusLabels: {
      confirmed: 'Pedido Confirmado',
      crafting: 'Produção & Essência',
      shipped: 'Enviado (DHL)',
      out_for_delivery: 'Saiu para Entrega',
      delivered: 'Entregue com Sucesso',
    },
    invoice: {
      title: 'Fatura',
      seller: 'Vendedor',
      buyer: 'Cliente',
      date: 'Data da Fatura',
      paymentMethod: 'Pagamento',
      item: 'Item / Motivo & Fragrância',
      qty: 'Qtd',
      unitPrice: 'Preço Unit.',
      lineTotal: 'Total',
      netAmount: 'Valor Líquido',
      vat19: 'IVA (19%)',
      printBtn: 'Imprimir / Salvar PDF',
      downloadHtml: 'Baixar Fatura',
      close: 'Fechar',
    },
    reviews: {
      title: 'Avaliações de Clientes',
      subtitle: 'Opiniões reais sobre fixação do aroma, qualidade de impressão e entrega.',
      writeReview: 'Escrever Avaliação',
      selectProduct: 'Selecionar Produto',
      ratingLabel: 'Nota',
      commentPlaceholder: 'Conte como o aroma e o motivo ficaram no seu carro...',
      submitReview: 'Publicar Avaliação',
      signInToReview: 'Entre com Google para publicar uma avaliação',
      verified: 'Avaliação Verificada',
      averageRating: 'Média',
      totalReviews: 'Avaliações',
    },
    chat: {
      openButton: 'Suporte ao Vivo',
      title: 'Chat de Atendimento',
      subtitle: 'Atendimento ao cliente · Resposta rápida',
      whatsappDirect: 'WhatsApp 0176 57940581',
      emailDirect: 'th-sportwelt@outlook.de',
      placeholder: 'Tire suas dúvidas sobre motivos, envio ou pedido...',
      send: 'Enviar',
      welcomeMsg: 'Bem-vindo! Como podemos ajudar com nossos aromatizadores de carro?',
      autoReply: 'Obrigado pela mensagem! Nossa equipe responderá em breve. Para WhatsApp imediato: 017657940581 ou th-sportwelt@outlook.de.',
    },
    footer: {
      tagline: 'Aromatizadores automotivos minimalistas com motivos de países e frascos de vidro.',
      contactTitle: 'Contato & Suporte',
      shippingTitle: 'Envio & Pagamento',
      shippingText: 'Frete grátis a partir de 50,00 € · PayPal & Cartão · Fatura automática.',
      languagesTitle: 'Idiomas',
      rights: 'th-sportwelt@outlook.de · WhatsApp 0176 57940581',
    },
  },
  el: {
    nav: { collection: 'Συλλογή', configurator: 'Δημιουργία σχεδίου', account: 'Λογαριασμός & Παρακολούθηση', reviews: 'Κριτικές', cart: 'Καλάθι' },
    promoBanner: 'Δωρεάν αποστολή για παραγγελίες άνω των 50,00 € · Αρωματικά με εθνικά σχέδια 0,70 € · Αρώματα σε γυάλινο μπουκάλι 9,90 €',
    hero: {
      kicker: 'Μινιμαλιστικά αρώματα αυτοκινήτου · Κατασκευασμένα στη Γερμανία',
      title: 'Αρώματα αυτοκινήτου με το σχέδιο της χώρας σας',
      subtitle: 'Δημιουργήστε εξατομικευμένα αρωματικά για Γερμανία, Τουρκία, Αλβανία, Ιταλία, Ελλάδα, Βοσνία ή Βουλγαρία από 0,70 € — ή ανακαλύψτε τα αρώματα σε γυάλινα μπουκάλια μας με 9,90 €.',
      ctaPrimary: 'Ανακαλύψτε τη συλλογή', ctaSecondary: 'Δημιουργήστε σχέδιο',
      trustLine1: '0,70 € ανά αρωματικό με σχέδιο', trustLine2: '9,90 € άρωμα σε γυάλινο μπουκάλι', trustLine3: 'Δωρεάν αποστολή από 50,00 €'
    },
    catalog: {
      sectionTitle: 'Η συλλογή αρωμάτων μας', sectionSubtitle: 'Επιλέξτε ανάμεσα σε επτά μοναδικά εθνικά σχέδια ή χειροποίητα γεμισμένα γυάλινα μπουκάλια.',
      tabAll: 'Όλα τα προϊόντα', tabCards: 'Εθνικά σχέδια (0,70 €)', tabBottles: 'Αρώματα σε μπουκάλι (9,90 €)',
      addToCart: 'Προσθήκη στο καλάθι', added: 'Προστέθηκε', perPiece: 'ανά τεμάχιο', selectScent: 'Επιλέξτε άρωμα',
      bottleBadge: 'Γυάλινο μπουκάλι 10 ml', cardBadge: 'Βαμβακερό χαρτί', lastDays: 'ημέρες διάρκειας αρώματος'
    },
    customizer: {
      title: 'Δημιουργία εξατομικευμένου σχεδίου', subtitle: 'Δημιουργήστε το δικό σας αρωματικό αυτοκινήτου, ανεβάστε το λογότυπό σας και επιλέξτε το αγαπημένο σας άρωμα.',
      chooseMotif: 'Επιλέξτε σχήμα', chooseScent: 'Επιλέξτε άρωμα', uploadGraphic: 'Ανεβάστε δικό σας σχέδιο (PNG / JPG)',
      removeGraphic: 'Διαγραφή', customMinOrderHint: 'Προσωπικό σχέδιο: ελάχιστη παραγγελία 10 τεμ.', quantityLabel: 'Ποσότητα',
      unitPriceLabel: 'Τιμή ανά τεμάχιο', addCustomToCart: 'Προσθήκη εξατομικευμένου αρωματικού στο καλάθι', previewLabel: 'Προεπισκόπηση στον καθρέφτη'
    },
    recommendations: {
      title: 'Προτάσεις για εσάς', subtitle: 'Εξατομικευμένες προτάσεις αρωμάτων με βάση το καλάθι σας και δημοφιλείς συνδυασμούς.',
      reasonDefault: 'Δημοφιλής συνδυασμός για μια φρέσκια εμπειρία οδήγησης',
      reasonCountryMatch: 'Ταιριάζει ιδανικά με το εθνικό σχέδιο που επιλέξατε',
      reasonCartBoost: 'Σας βοηθά να φτάσετε το όριο δωρεάν αποστολής των 50 €'
    },
    cart: {
      title: 'Το καλάθι σας', emptyTitle: 'Το καλάθι σας είναι άδειο', emptyDesc: 'Προσθέστε αρωματικά με εθνικά σχέδια προς 0,70 € ή αρώματα σε μπουκάλι προς 9,90 €.',
      freeShippingUnlocked: 'Ενεργοποιήθηκε η δωρεάν αποστολή (από 50,00 €)', freeShippingRemaining: 'Απομένουν {amount} για δωρεάν αποστολή',
      subtotal: 'Μερικό σύνολο', shipping: 'Μεταφορικά', shippingFree: 'Δωρεάν', vatIncluded: 'Περιλαμβάνεται ΦΠΑ 19 %',
      total: 'Σύνολο', checkoutBtn: 'Μετάβαση στο ταμείο', remove: 'Αφαίρεση'
    },
    checkout: {
      title: 'Ταμείο', subtitle: 'Ασφαλής πληρωμή μέσω PayPal ή πιστωτικής κάρτας.',
      signInRequiredTitle: 'Συνδεθείτε για παραγγελίες και ζωντανή παρακολούθηση',
      signInRequiredDesc: 'Συνδεθείτε με Google για να αποθηκεύσετε την παραγγελία σας, να παρακολουθείτε την αποστολή και να λαμβάνετε το τιμολόγιό σας.',
      signInGoogle: 'Σύνδεση με Google', shippingDetails: 'Διεύθυνση παράδοσης και χρέωσης', fullName: 'Ονοματεπώνυμο',
      email: 'Email επιβεβαίωσης', phone: 'Τηλέφωνο / WhatsApp', street: 'Οδός και αριθμός', postalCode: 'Ταχυδρομικός κώδικας',
      city: 'Πόλη', country: 'Χώρα', paymentMethod: 'Επιλέξτε τρόπο πληρωμής', paypalDesc: 'Γρήγορη και ασφαλής έγκριση μέσω του λογαριασμού PayPal σας.',
      cardDesc: 'Ασφαλής επεξεργασία Visa, Mastercard ή American Express.', cardHolder: 'Κάτοχος κάρτας', cardNumber: 'Αριθμός κάρτας',
      cardExpiry: 'Ημερομηνία λήξης (ΜΜ/ΕΕ)', cardCvc: 'Κωδικός ασφαλείας (CVC)', payNow: 'Ολοκλήρωση πληρωμής',
      processing: 'Έγκριση πληρωμής...', backToCart: 'Επιστροφή στο καλάθι', confirmationTitle: 'Η παραγγελία επιβεβαιώθηκε και δημιουργήθηκε τιμολόγιο',
      confirmationDesc: 'Η παραγγελία σας καταχωρήθηκε. Η επιβεβαίωση και το τιμολόγιο είναι διαθέσιμα παρακάτω.',
      emailSentNotice: 'Η επιβεβαίωση στάλθηκε στο {email} (αντίγραφο στο th-sportwelt@outlook.de)',
      viewInvoice: 'Άνοιγμα τιμολογίου', trackOrder: 'Ζωντανή παρακολούθηση'
    },
    dashboard: {
      title: 'Πίνακας πελάτη και ζωντανή παρακολούθηση', subtitle: 'Παρακολουθήστε τις αποστολές σας, κατεβάστε τιμολόγια και διαχειριστείτε ειδοποιήσεις.',
      signInPrompt: 'Συνδεθείτε με Google για να δείτε το ιστορικό παραγγελιών, την παρακολούθηση και τα τιμολόγιά σας.',
      signOut: 'Αποσύνδεση', tabOrders: 'Οι παραγγελίες μου', tabTracking: 'Παρακολούθηση', tabNotifications: 'Ειδοποιήσεις', tabProfile: 'Προφίλ',
      noOrders: 'Δεν υπάρχουν ακόμη παραγγελίες.', orderNumber: 'Αριθμός παραγγελίας', invoiceNumber: 'Αριθμός τιμολογίου',
      trackingNumber: 'Κωδικός αποστολής', openInvoice: 'Προβολή τιμολογίου', advanceTracking: 'Ενημέρωση επόμενου σταδίου',
      deliveredLabel: 'Παραδόθηκε', pushToggle: 'Push ειδοποιήσεις για την κατάσταση παραγγελίας',
      emailToggle: 'Αυτόματες επιβεβαιώσεις μέσω email', enableBrowserPush: 'Ενεργοποίηση ειδοποιήσεων browser',
      browserPushActive: 'Οι ειδοποιήσεις browser είναι ενεργές', saveProfile: 'Αποθήκευση στοιχείων', profileSaved: 'Αποθηκεύτηκε',
      markAllRead: 'Σήμανση όλων ως αναγνωσμένων'
    },
    statusLabels: { confirmed: 'Η παραγγελία επιβεβαιώθηκε', crafting: 'Παραγωγή αρώματος και σχεδίου', shipped: 'Παραδόθηκε στην DHL', out_for_delivery: 'Σε διανομή', delivered: 'Παραδόθηκε με επιτυχία' },
    invoice: {
      title: 'Τιμολόγιο', seller: 'Πωλητής', buyer: 'Αγοραστής', date: 'Ημερομηνία τιμολογίου', paymentMethod: 'Τρόπος πληρωμής',
      item: 'Προϊόν / Σχέδιο και άρωμα', qty: 'Ποσ.', unitPrice: 'Τιμή μονάδας', lineTotal: 'Σύνολο', netAmount: 'Καθαρή αξία',
      vat19: 'ΦΠΑ (19 %)', printBtn: 'Εκτύπωση / Αποθήκευση PDF', downloadHtml: 'Λήψη τιμολογίου', close: 'Κλείσιμο'
    },
    reviews: {
      title: 'Κριτικές πελατών', subtitle: 'Πραγματικές εμπειρίες πελατών σχετικά με τη διάρκεια του αρώματος, την ποιότητα εκτύπωσης και την αποστολή.',
      writeReview: 'Γράψτε κριτική', selectProduct: 'Επιλέξτε προϊόν', ratingLabel: 'Αξιολόγηση',
      commentPlaceholder: 'Πείτε μας πώς σας αρέσει το άρωμα και το σχέδιο στο αυτοκίνητό σας...',
      submitReview: 'Δημοσίευση κριτικής', signInToReview: 'Συνδεθείτε με Google για να δημοσιεύσετε κριτική',
      verified: 'Επαληθευμένη κριτική', averageRating: 'Μέσος όρος', totalReviews: 'Κριτικές'
    },
    chat: {
      openButton: 'Ζωντανή υποστήριξη', title: 'Ζωντανή συνομιλία εξυπηρέτησης', subtitle: 'Εξυπηρέτηση πελατών · Γρήγορη απάντηση',
      whatsappDirect: 'WhatsApp 0176 57940581', emailDirect: 'th-sportwelt@outlook.de',
      placeholder: 'Ρωτήστε μας για σχέδια, αποστολή ή παραγγελία...', send: 'Αποστολή',
      welcomeMsg: 'Καλώς ήρθατε! Πώς μπορούμε να σας βοηθήσουμε με τα αρώματα αυτοκινήτου;',
      autoReply: 'Ευχαριστούμε για το μήνυμά σας! Η ομάδα μας θα σας απαντήσει σύντομα. Για άμεση υποστήριξη WhatsApp: 017657940581 ή th-sportwelt@outlook.de.'
    },
    footer: {
      tagline: 'Μινιμαλιστικά αρώματα αυτοκινήτου με εθνικά σχέδια και γυάλινα μπουκάλια.',
      contactTitle: 'Επικοινωνία και υποστήριξη', shippingTitle: 'Αποστολή και πληρωμή',
      shippingText: 'Δωρεάν αποστολή από 50,00 € · PayPal και κάρτα · Αυτόματο τιμολόγιο.',
      languagesTitle: 'Γλώσσες', rights: 'th-sportwelt@outlook.de · WhatsApp 0176 57940581'
    }
  },

};

// Dari and Arabic use the English bundle as a complete fallback, with key interface labels localized.
const dariBundle: TranslationBundle = {
  ...BASE_TRANSLATIONS.en,
  nav: { collection: 'مجموعه', configurator: 'طراحی', account: 'حساب و پیگیری', reviews: 'نظرها', cart: 'سبد خرید' },
  promoBanner: 'ارسال رایگان برای سفارش‌های بالای ۵۰ یورو',
  hero: { ...BASE_TRANSLATIONS.en.hero, kicker: 'خوشبوکننده‌های خودرو · ساخته‌شده در آلمان', title: 'خوشبوکننده خودرو با طرح دلخواه شما', subtitle: 'آویزهای خوشبوکننده خودرو را با طرح دلخواه خود سفارش دهید. حداقل سفارش: ۱۰ عدد از هر محصول.', ctaPrimary: 'مشاهده محصولات', ctaSecondary: 'طراحی طرح' },
  catalog: { ...BASE_TRANSLATIONS.en.catalog, sectionTitle: 'مجموعه خوشبوکننده‌ها', addToCart: 'افزودن به سبد خرید', added: 'اضافه شد' },
  cart: { ...BASE_TRANSLATIONS.en.cart, title: 'سبد خرید', emptyTitle: 'سبد خرید شما خالی است', checkoutBtn: 'ادامه برای پرداخت', remove: 'حذف' },
  footer: { ...BASE_TRANSLATIONS.en.footer, languagesTitle: 'زبان‌ها' },
};
const arabicBundle: TranslationBundle = {
  ...BASE_TRANSLATIONS.en,
  nav: { collection: 'المجموعة', configurator: 'التصميم', account: 'الحساب والتتبع', reviews: 'التقييمات', cart: 'سلة التسوق' },
  promoBanner: 'شحن مجاني للطلبات التي تزيد عن ٥٠ يورو',
  hero: { ...BASE_TRANSLATIONS.en.hero, kicker: 'عطور السيارات · صُنعت في ألمانيا', title: 'عطور سيارات بتصميم بلدك المفضل', subtitle: 'صمّم معطرات سيارات بتصميمك الخاص. الحد الأدنى للطلب: ١٠ قطع من كل منتج.', ctaPrimary: 'اكتشف المجموعة', ctaSecondary: 'صمّم الآن' },
  catalog: { ...BASE_TRANSLATIONS.en.catalog, sectionTitle: 'مجموعة العطور', addToCart: 'أضف إلى السلة', added: 'تمت الإضافة' },
  cart: { ...BASE_TRANSLATIONS.en.cart, title: 'سلة التسوق', emptyTitle: 'سلة التسوق فارغة', checkoutBtn: 'إتمام الشراء', remove: 'إزالة' },
  footer: { ...BASE_TRANSLATIONS.en.footer, languagesTitle: 'اللغات المتاحة' },
};
export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = { ...BASE_TRANSLATIONS, fa: dariBundle, ar: arabicBundle };
