export type LanguageCode = 'de' | 'en' | 'tr' | 'sq' | 'it' | 'bs' | 'pt' | 'el' | 'fa' | 'ar';

export type CountryMotifId =
  | 'deutschland'
  | 'tuerkei'
  | 'albanien'
  | 'italien'
  | 'griechenland'
  | 'bosnien'
  | 'bulgarien'
  | 'kroatien'
  | 'serbien'
  | 'custom';

export type HangerShapeId = 'viereck' | 'auto' | 'haus' | 'herz' | 'trikot' | 'rund' | 'dreieck';

export type OrderStatus =
  | 'confirmed'
  | 'crafting'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered';

export type PaymentMethod = 'PayPal' | 'Kreditkarte';

export interface CountryMotif {
  id: CountryMotifId;
  productId: string;
  countryNames: Record<LanguageCode, string>;
  scentDefault: string;
  accentHex: string;
  secondaryHex: string;
  motifSubtitle: Record<LanguageCode, string>;
  unitPrice: number;
  imageUrl?: string;
}

export interface BottleProduct {
  id: string;
  name: Record<LanguageCode, string>;
  scentProfile: Record<LanguageCode, string>;
  description: Record<LanguageCode, string>;
  notesTop: string;
  notesHeart: string;
  notesBase: string;
  volumeMl: number;
  durationDays: number;
  unitPrice: number;
  imageUrl: string;
  tag: Record<LanguageCode, string>;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  category: 'hanging_card' | 'bottle_perfume';
  title: string;
  motifId?: CountryMotifId;
  shapeId?: HangerShapeId;
  scent: string;
  customLabel?: string;
  customImagePreview?: string;
  customImageScale?: number;
  unitPrice: number;
  quantity: number;
  imageUrl?: string;
}

export interface OrderItem {
  productId: string;
  title: string;
  category: 'hanging_card' | 'bottle_perfume';
  motif: string;
  scent: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  customLabel: string;
}

export interface TrackingMilestone {
  status: OrderStatus;
  title: string;
  location: string;
  timestampIso: string;
}

export interface OrderRecord {
  orderId: string;
  invoiceNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  shippingStreet: string;
  shippingPostalCode: string;
  shippingCity: string;
  shippingCountry: string;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  vatAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentRef: string;
  paymentStatus: 'paid';
  status: OrderStatus;
  trackingNumber: string;
  trackingHistory: TrackingMilestone[];
  language: LanguageCode;
  createdAt?: unknown;
  updatedAt?: unknown;
  createdAtIso?: string;
}

export interface ProductReview {
  reviewId: string;
  userId: string;
  authorName: string;
  productId: string;
  productTitle: string;
  rating: number;
  comment: string;
  language: LanguageCode;
  verifiedPurchase: boolean;
  createdAt?: unknown;
  createdAtIso?: string;
}

export interface UserNotification {
  notificationId: string;
  userId: string;
  orderId: string;
  type: 'order_confirmed' | 'status_update' | 'invoice_ready' | 'email_sent';
  title: string;
  message: string;
  channel: 'push' | 'email' | 'both';
  read: boolean;
  createdAt?: unknown;
  createdAtIso?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  street?: string;
  postalCode?: string;
  city?: string;
  country?: string;
  preferredLanguage: LanguageCode;
  pushEnabled: boolean;
  emailNotifications: boolean;
}

export interface SupportMessage {
  messageId: string;
  chatId: string;
  senderUid: string;
  senderRole: 'customer' | 'support';
  text: string;
  createdAtIso?: string;
}
