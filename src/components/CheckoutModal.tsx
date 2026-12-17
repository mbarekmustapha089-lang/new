import React, { useCallback, useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import { Check, CheckCircle2, Copy, CreditCard, ExternalLink, FileText, Lock, Mail, Truck, X } from 'lucide-react';
import {
  FREE_SHIPPING_THRESHOLD,
  SHOP_CONTACT,
  STANDARD_SHIPPING_COST,
  formatEuro,
} from '../data/products';
import { TranslationBundle } from '../i18n/translations';
import { OperationType, db, handleFirestoreError, signInWithGoogle } from '../lib/firebase';
import {
  CartItem,
  LanguageCode,
  OrderItem,
  OrderRecord,
  PaymentMethod,
  UserProfile,
} from '../types/shop';

interface PayPalConfigResponse {
  configured: boolean;
  clientId: string | null;
  recipientEmail?: string;
  mode: 'live' | 'sandbox';
}

interface StripeConfigResponse {
  configured: boolean;
  hasPublishableKey: boolean;
  hasSecretKey: boolean;
  publishableKey: string | null;
  mode: 'live' | 'test';
}

interface StripeCardElement {
  mount: (domElement: HTMLElement) => void;
  unmount: () => void;
  destroy: () => void;
  on: (
    event: 'change',
    handler: (ev: { complete: boolean; error?: { message?: string } }) => void
  ) => void;
}

interface StripeElements {
  create: (
    type: 'card',
    options?: {
      hidePostalCode?: boolean;
      style?: {
        base?: Record<string, string | Record<string, string>>;
        invalid?: Record<string, string | Record<string, string>>;
      };
    }
  ) => StripeCardElement;
}

interface StripeInstance {
  elements: () => StripeElements;
  confirmCardPayment: (
    clientSecret: string,
    data: {
      payment_method: {
        card: StripeCardElement;
        billing_details?: {
          name?: string;
          email?: string;
          address?: {
            line1?: string;
            postal_code?: string;
            city?: string;
          };
        };
      };
    }
  ) => Promise<{
    error?: { message?: string };
    paymentIntent?: { id: string; status: string };
  }>;
}

interface PayPalButtonsInstance {
  render: (container: HTMLElement) => Promise<void>;
  close?: () => Promise<void>;
}

interface PayPalSdkNamespace {
  Buttons: (options: {
    style?: {
      layout?: 'vertical' | 'horizontal';
      color?: 'gold' | 'blue' | 'silver' | 'white' | 'black';
      shape?: 'rect' | 'pill';
      label?: 'paypal' | 'checkout' | 'buynow' | 'pay';
      height?: number;
    };
    createOrder: () => Promise<string>;
    onApprove: (data: { orderID: string }) => Promise<void>;
    onCancel?: () => void;
    onError?: (err: unknown) => void;
  }) => PayPalButtonsInstance;
}

declare global {
  interface Window {
    paypal?: PayPalSdkNamespace;
    Stripe?: (publishableKey: string) => StripeInstance;
  }
}

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  profile: UserProfile | null;
  cart: CartItem[];
  lang: LanguageCode;
  t: TranslationBundle;
  onOrderSuccess: (order: OrderRecord) => void;
  onOpenInvoice: (order: OrderRecord) => void;
  onOpenTracking: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  user,
  profile,
  cart,
  lang,
  t,
  onOrderSuccess,
  onOpenInvoice,
  onOpenTracking,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [street, setStreet] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Deutschland');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PayPal');
  const [paypalEmail, setPaypalEmail] = useState('');
  const [copiedField, setCopiedField] = useState<'email' | 'ref' | null>(null);
  const [pendingPayPalRef] = useState(() => `PP-TH-${String(Date.now()).slice(-6)}`);
  const [cardHolder, setCardHolder] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const [paypalConfig, setPaypalConfig] = useState<PayPalConfigResponse | null>(null);
  const [paypalLoadingConfig, setPaypalLoadingConfig] = useState(false);
  const [paypalSdkReady, setPaypalSdkReady] = useState(false);
  const paypalButtonsContainerRef = useRef<HTMLDivElement | null>(null);

  const [stripeConfig, setStripeConfig] = useState<StripeConfigResponse | null>(null);
  const [stripeLoadingConfig, setStripeLoadingConfig] = useState(false);
  const [stripeJsReady, setStripeJsReady] = useState(false);
  const [stripeCardError, setStripeCardError] = useState<string | null>(null);
  const stripeCardContainerRef = useRef<HTMLDivElement | null>(null);
  const stripeInstanceRef = useRef<StripeInstance | null>(null);
  const stripeCardElementRef = useRef<StripeCardElement | null>(null);

  useEffect(() => {
    if (user || profile) {
      setCustomerName((prev) => prev || profile?.displayName || user?.displayName || '');
      setCustomerEmail((prev) => prev || profile?.email || user?.email || '');
      setCustomerPhone((prev) => prev || profile?.phone || '');
      setStreet((prev) => prev || profile?.street || '');
      setPostalCode((prev) => prev || profile?.postalCode || '');
      setCity((prev) => prev || profile?.city || '');
      setCountry((prev) => prev || profile?.country || 'Deutschland');
      setPaypalEmail((prev) => prev || profile?.email || user?.email || '');
      setCardHolder((prev) => prev || profile?.displayName || user?.displayName || '');
    }
  }, [user, profile]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setPaypalLoadingConfig(true);
    setStripeLoadingConfig(true);

    fetch('/api/paypal/config')
      .then((res) => res.json())
      .then((data: PayPalConfigResponse) => {
        if (!cancelled) {
          setPaypalConfig(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPaypalConfig({ configured: false, clientId: null, mode: 'live' });
        }
      })
      .finally(() => {
        if (!cancelled) {
          setPaypalLoadingConfig(false);
        }
      });

    fetch('/api/stripe/config')
      .then((res) => res.json())
      .then((data: StripeConfigResponse) => {
        if (!cancelled) {
          setStripeConfig(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStripeConfig({
            configured: false,
            hasPublishableKey: false,
            hasSecretKey: false,
            publishableKey: null,
            mode: 'live',
          });
        }
      })
      .finally(() => {
        if (!cancelled) {
          setStripeLoadingConfig(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !stripeConfig?.configured || !stripeConfig.publishableKey) return;

    if (window.Stripe) {
      setStripeJsReady(true);
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>('script[data-stripe-js="true"]');
    if (existing) {
      const onLoad = () => setStripeJsReady(true);
      existing.addEventListener('load', onLoad, { once: true });
      return () => existing.removeEventListener('load', onLoad);
    }

    const script = document.createElement('script');
    script.src = 'https://js.stripe.com/v3/';
    script.async = true;
    script.dataset.stripeJs = 'true';
    script.onload = () => setStripeJsReady(true);
    script.onerror = () => {
      setStripeJsReady(false);
      setErrorMsg('Stripe Kreditkarten-Modul konnte nicht geladen werden.');
    };
    document.body.appendChild(script);
  }, [isOpen, stripeConfig]);

  useEffect(() => {
    if (!isOpen || !paypalConfig?.configured || !paypalConfig.clientId) return;

    const existingScript = document.querySelector<HTMLScriptElement>('script[data-paypal-sdk="true"]');
    if (window.paypal && existingScript?.dataset.clientId === paypalConfig.clientId) {
      setPaypalSdkReady(true);
      return;
    }

    if (existingScript && existingScript.dataset.clientId !== paypalConfig.clientId) {
      existingScript.remove();
      setPaypalSdkReady(false);
    }

    const script = document.createElement('script');
    script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(
      paypalConfig.clientId
    )}&currency=EUR&intent=capture`;
    script.async = true;
    script.dataset.paypalSdk = 'true';
    script.dataset.clientId = paypalConfig.clientId;
    script.onload = () => setPaypalSdkReady(true);
    script.onerror = () => {
      setPaypalSdkReady(false);
      setErrorMsg('PayPal Checkout konnte nicht geladen werden. Bitte prüfe deine PayPal Client-ID.');
    };
    document.body.appendChild(script);
  }, [isOpen, paypalConfig]);

  const subtotal = Number(
    cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2)
  );
  const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  const total = Number((subtotal + shippingCost).toFixed(2));
  const vatAmount = Number((total - total / 1.19).toFixed(2));

  const persistConfirmedOrder = useCallback(
    async (params: {
      activeUser: User | null;
      method: PaymentMethod;
      paymentRef: string;
      shipping: {
        customerName: string;
        customerEmail: string;
        customerPhone: string;
        street: string;
        postalCode: string;
        city: string;
        country: string;
      };
      itemsSnapshot: CartItem[];
      amounts: { subtotal: number; shippingCost: number; vatAmount: number; total: number };
    }) => {
      const now = Date.now();
      const orderId = `ord_${now}_${Math.random().toString(36).slice(2, 7)}`;
      const invoiceNumber = `RE-2026-${String(now).slice(-6)}`;
      const trackingNumber = `DHL-TH-${String(now).slice(-8)}`;
      const userId = params.activeUser?.uid || `guest_${now}_${Math.random().toString(36).slice(2, 6)}`;

      const orderItems: OrderItem[] = params.itemsSnapshot.slice(0, 50).map((item) => ({
        productId: item.productId,
        title: item.title.slice(0, 120),
        category: item.category,
        motif: (item.motifId || 'standard').slice(0, 40),
        scent: item.scent.slice(0, 80),
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: Number((item.unitPrice * item.quantity).toFixed(2)),
        customLabel: (item.customLabel || '').slice(0, 60),
      }));

      const nowIso = new Date().toISOString();
      const initialHistory = [
        {
          status: 'confirmed' as const,
          title: t.statusLabels.confirmed,
          location: 'Versandzentrum · Stuttgart',
          timestampIso: nowIso,
        },
      ];

      const orderPayload = {
        orderId,
        invoiceNumber,
        userId,
        customerName: params.shipping.customerName.trim().slice(0, 120),
        customerEmail: params.shipping.customerEmail.trim().slice(0, 254),
        customerPhone: params.shipping.customerPhone.trim().slice(0, 40),
        shippingStreet: params.shipping.street.trim().slice(0, 200),
        shippingPostalCode: params.shipping.postalCode.trim().slice(0, 20),
        shippingCity: params.shipping.city.trim().slice(0, 120),
        shippingCountry: params.shipping.country.trim().slice(0, 80),
        items: orderItems,
        subtotal: params.amounts.subtotal,
        shippingCost: params.amounts.shippingCost,
        vatAmount: params.amounts.vatAmount,
        total: params.amounts.total,
        paymentMethod: params.method,
        paymentRef: params.paymentRef.slice(0, 80),
        paymentStatus: 'paid' as const,
        status: 'confirmed' as const,
        trackingNumber,
        trackingHistory: initialHistory,
        language: lang,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const notifOrderId = `notif_${now}_ord`;
      const batch = writeBatch(db);
      batch.set(doc(db, 'orders', orderId), orderPayload);

      batch.set(doc(db, 'notifications', notifOrderId), {
        notificationId: notifOrderId,
        userId,
        orderId,
        type: 'order_confirmed',
        title: `${t.statusLabels.confirmed} (${invoiceNumber})`,
        message: `Bestellung ${orderId} über ${formatEuro(params.amounts.total)} via ${params.method} bestätigt. Tracking: ${trackingNumber}`,
        channel: 'push',
        read: false,
        createdAt: serverTimestamp(),
      });

      await batch.commit();

      // Notify the shop owner only after the order is saved and the payment is confirmed.
      try {
        const emailResp = await fetch('/.netlify/functions/order-notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId, invoiceNumber, paymentMethod: params.method, paymentRef: params.paymentRef,
            customerName: orderPayload.customerName, customerEmail: orderPayload.customerEmail,
            customerPhone: orderPayload.customerPhone, street: orderPayload.shippingStreet,
            postalCode: orderPayload.shippingPostalCode, city: orderPayload.shippingCity,
            country: orderPayload.shippingCountry, total: orderPayload.total, items: orderItems,
          }),
        });
        const emailResult = await emailResp.json() as { sent?: boolean; customerSent?: boolean; error?: string };
        const notificationId = `notif_${now}_mail`;
        await setDoc(doc(db, 'notifications', notificationId), {
          notificationId, userId, orderId,
          type: emailResult.sent ? 'email_sent' : 'email_failed',
          title: emailResult.sent ? 'Bestellbenachrichtigung versendet' : 'E-Mail-Versand fehlgeschlagen',
          message: [emailResult.sent ? 'Shop-Benachrichtigung versendet.' : 'Shop-Benachrichtigung fehlgeschlagen.', emailResult.customerSent ? 'Kundenbestätigung versendet.' : 'Kundenbestätigung fehlgeschlagen.', emailResult.error || ''].filter(Boolean).join(' '),
          channel: 'email', read: false, createdAt: serverTimestamp(),
        });
      } catch (emailError) {
        console.error('Order notification email failed:', emailError);
      }

      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification('Bestellung bestätigt', {
          body: `Rechnung ${invoiceNumber} · Sendungs-ID ${trackingNumber}`,
        });
      }

      const finalOrder: OrderRecord = {
        ...orderPayload,
        createdAtIso: nowIso,
      };
      setConfirmedOrder(finalOrder);
      onOrderSuccess(finalOrder);
    },
    [lang, onOrderSuccess, t.statusLabels.confirmed]
  );

  // Ref holding live checkout state for PayPal button callbacks
  const liveCheckoutRef = useRef({
    user,
    cart,
    customerName,
    customerEmail,
    customerPhone,
    street,
    postalCode,
    city,
    country,
    subtotal,
    shippingCost,
    vatAmount,
    total,
  });

  liveCheckoutRef.current = {
    user,
    cart,
    customerName,
    customerEmail,
    customerPhone,
    street,
    postalCode,
    city,
    country,
    subtotal,
    shippingCost,
    vatAmount,
    total,
  };

  useEffect(() => {
    if (
      !isOpen ||
      confirmedOrder ||
      paymentMethod !== 'PayPal' ||
      !paypalConfig?.configured ||
      !paypalSdkReady ||
      !window.paypal ||
      !paypalButtonsContainerRef.current ||
      cart.length === 0
    ) {
      return;
    }

    const container = paypalButtonsContainerRef.current;
    container.innerHTML = '';

    let closed = false;
    const buttons = window.paypal.Buttons({
      style: {
        layout: 'vertical',
        color: 'gold',
        shape: 'rect',
        label: 'paypal',
        height: 44,
      },
      createOrder: async () => {
        const snap = liveCheckoutRef.current;
        if (
          snap.customerName.trim().length < 2 ||
          !snap.customerEmail.includes('@') ||
          snap.street.trim().length < 2 ||
          snap.postalCode.trim().length < 2 ||
          snap.city.trim().length < 2
        ) {
          const msg = 'Bitte fülle zuerst alle Pflichtfelder der Lieferadresse vollständig aus.';
          setErrorMsg(msg);
          throw new Error(msg);
        }

        setErrorMsg(null);
        const idToken = snap.user ? await snap.user.getIdToken() : '';
        const resp = await fetch('/api/paypal/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
          },
          body: JSON.stringify({
            items: snap.cart.map((item) => ({
              productId: item.productId,
              category: item.category,
              title: item.title,
              quantity: item.quantity,
            })),
            shipping: {
              customerName: snap.customerName,
              customerEmail: snap.customerEmail,
              street: snap.street,
              postalCode: snap.postalCode,
              city: snap.city,
              country: snap.country,
            },
          }),
        });

        const data = (await resp.json()) as {
          id?: string;
          error?: string;
          details?: string;
          debugId?: string | null;
        };
        if (!resp.ok || !data.id) {
          const msg = [
            data.error || 'PayPal order could not be started.',
            data.details,
            data.debugId ? `PayPal debug ID: ${data.debugId}` : '',
          ].filter(Boolean).join(' ');
          setErrorMsg(msg);
          throw new Error(msg);
        }

        return data.id;
      },
      onApprove: async (data) => {
        const snap = liveCheckoutRef.current;
        setSubmitting(true);
        setErrorMsg(null);
        try {
          const idToken = snap.user ? await snap.user.getIdToken() : '';
          const captureResp = await fetch(
            `/api/paypal/orders/${encodeURIComponent(data.orderID)}/capture`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
              },
            }
          );

          const captureData = (await captureResp.json()) as {
            status?: string;
            captureId?: string;
            error?: string;
          };

          if (!captureResp.ok || captureData.status !== 'COMPLETED' || !captureData.captureId) {
            setErrorMsg(
              captureData.error || 'PayPal-Zahlung konnte nicht abgeschlossen werden.'
            );
            return;
          }

          await persistConfirmedOrder({
            activeUser: snap.user,
            method: 'PayPal',
            paymentRef: captureData.captureId,
            shipping: {
              customerName: snap.customerName,
              customerEmail: snap.customerEmail,
              customerPhone: snap.customerPhone,
              street: snap.street,
              postalCode: snap.postalCode,
              city: snap.city,
              country: snap.country,
            },
            itemsSnapshot: snap.cart,
            amounts: {
              subtotal: snap.subtotal,
              shippingCost: snap.shippingCost,
              vatAmount: snap.vatAmount,
              total: snap.total,
            },
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'orders');
        } finally {
          setSubmitting(false);
        }
      },
      onCancel: () => {
        setErrorMsg('PayPal-Zahlung wurde abgebrochen.');
      },
      onError: () => {
        setErrorMsg((prev) => prev || 'PayPal-Zahlung konnte nicht durchgeführt werden.');
      },
    });

    buttons.render(container).catch(() => {
      if (!closed) {
        setErrorMsg('PayPal-Schaltfläche konnte nicht angezeigt werden.');
      }
    });

    return () => {
      closed = true;
      if (buttons.close) {
        void buttons.close().catch(() => {});
      }
    };
  }, [
    isOpen,
    user,
    confirmedOrder,
    paymentMethod,
    paypalConfig,
    paypalSdkReady,
    cart.length,
    persistConfirmedOrder,
  ]);

  useEffect(() => {
    if (
      !isOpen ||
      confirmedOrder ||
      paymentMethod !== 'Kreditkarte' ||
      !stripeConfig?.configured ||
      !stripeConfig.publishableKey ||
      !stripeJsReady ||
      !window.Stripe ||
      !stripeCardContainerRef.current ||
      cart.length === 0
    ) {
      return;
    }

    const stripe = window.Stripe(stripeConfig.publishableKey);
    const elements = stripe.elements();
    const cardElement = elements.create('card', {
      hidePostalCode: true,
      style: {
        base: {
          color: '#4D4237',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '14px',
          '::placeholder': {
            color: '#9B8E7E',
          },
        },
        invalid: {
          color: '#A34842',
          iconColor: '#A34842',
        },
      },
    });

    cardElement.mount(stripeCardContainerRef.current);
    cardElement.on('change', (ev) => {
      setStripeCardError(ev.error?.message || null);
    });

    stripeInstanceRef.current = stripe;
    stripeCardElementRef.current = cardElement;

    return () => {
      stripeCardElementRef.current = null;
      stripeInstanceRef.current = null;
      cardElement.unmount();
      cardElement.destroy();
    };
  }, [
    isOpen,
    user,
    confirmedOrder,
    paymentMethod,
    stripeConfig,
    stripeJsReady,
    cart.length,
  ]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'PayPal' && paypalConfig?.configured) {
      return;
    }
    if (paymentMethod === 'Kreditkarte' && !stripeConfig?.configured) {
      return;
    }

    setErrorMsg(null);

    if (
      customerName.trim().length < 2 ||
      !customerEmail.includes('@') ||
      street.trim().length < 2 ||
      postalCode.trim().length < 2 ||
      city.trim().length < 2
    ) {
      setErrorMsg('Bitte fülle alle Pflichtfelder der Lieferadresse vollständig aus.');
      return;
    }

    if (paymentMethod === 'PayPal') {
      setErrorMsg('PayPal ist nicht korrekt konfiguriert. Bitte versuche es später erneut.');
      return;
    }

    // Kreditkarte via Stripe PaymentIntent + Elements
    if (cardHolder.trim().length < 2) {
      setErrorMsg('Bitte gib den Namen des Karteninhabers an.');
      return;
    }

    const stripe = stripeInstanceRef.current;
    const cardElement = stripeCardElementRef.current;
    if (!stripe || !cardElement) {
      setErrorMsg('Kreditkartenformular wird noch geladen. Bitte einen Moment warten.');
      return;
    }

    setSubmitting(true);
    try {
      const idToken = user ? await user.getIdToken() : '';
      const cartPayload = cart.map((item) => ({
        productId: item.productId,
        category: item.category,
        title: item.title,
        quantity: item.quantity,
      }));

      const createResp = await fetch('/api/stripe/payment-intents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          items: cartPayload,
          shipping: {
            customerName,
            customerEmail,
            street,
            postalCode,
            city,
          },
        }),
      });

      const createData = (await createResp.json()) as {
        clientSecret?: string;
        paymentIntentId?: string;
        error?: string;
      };

      if (!createResp.ok || !createData.clientSecret || !createData.paymentIntentId) {
        setErrorMsg(createData.error || 'Kreditkartenzahlung konnte nicht gestartet werden.');
        return;
      }

      const confirmResult = await stripe.confirmCardPayment(createData.clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: cardHolder.trim(),
            email: customerEmail.trim(),
            address: {
              line1: street.trim(),
              postal_code: postalCode.trim(),
              city: city.trim(),
            },
          },
        },
      });

      if (confirmResult.error) {
        setErrorMsg(
          confirmResult.error.message || 'Kreditkartenzahlung wurde abgelehnt.'
        );
        return;
      }

      if (confirmResult.paymentIntent?.status !== 'succeeded') {
        setErrorMsg('Kreditkartenzahlung wurde noch nicht bestätigt.');
        return;
      }

      const verifyResp = await fetch(
        `/api/stripe/payment-intents/${encodeURIComponent(confirmResult.paymentIntent.id)}/verify`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ items: cartPayload }),
        }
      );

      const verifyData = (await verifyResp.json()) as {
        status?: string;
        paymentIntentId?: string;
        error?: string;
      };

      if (!verifyResp.ok || verifyData.status !== 'SUCCEEDED' || !verifyData.paymentIntentId) {
        setErrorMsg(verifyData.error || 'Kreditkartenzahlung konnte nicht bestätigt werden.');
        return;
      }

      await persistConfirmedOrder({
        activeUser: user,
        method: 'Kreditkarte',
        paymentRef: verifyData.paymentIntentId,
        shipping: {
          customerName,
          customerEmail,
          customerPhone,
          street,
          postalCode,
          city,
          country,
        },
        itemsSnapshot: cart,
        amounts: { subtotal, shippingCost, vatAmount, total },
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'orders');
    } finally {
      setSubmitting(false);
    }
  };

  const paypalRecipient = paypalConfig?.recipientEmail || SHOP_CONTACT.paypalEmail;
  const directPayPalUrl = `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=${encodeURIComponent(
    paypalRecipient
  )}&item_name=${encodeURIComponent(
    `Auto-Duftanhänger (${pendingPayPalRef})`
  )}&amount=${total.toFixed(2)}&currency_code=EUR&invoice=${encodeURIComponent(pendingPayPalRef)}`;

  const handleCopy = (field: 'email' | 'ref', value: string) => {
    void navigator.clipboard?.writeText(value);
    setCopiedField(field);
    window.setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-[#4D4237]/25 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-2xl bg-[#FAF6EE] border border-[#DFD5C5] rounded-2xl shadow-xl overflow-hidden my-8">
        <div className="px-6 py-5 border-b border-[#E5DCCB] flex items-center justify-between bg-[#F4EDE1]">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#4D4237]">
              {confirmedOrder ? t.checkout.confirmationTitle : t.checkout.title}
            </h2>
            <p className="text-xs text-[#786B5D] mt-0.5">
              {confirmedOrder ? t.checkout.confirmationDesc : t.checkout.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            className="p-2 rounded-xl text-[#786B5D] hover:text-[#4D4237] hover:bg-[#EDE5D6]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto">
          {confirmedOrder ? (
            <div className="space-y-6">
              <div className="bg-[#FDFBF7] border border-[#DFD5C5] rounded-2xl p-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#64765F] mx-auto" />
                <p className="font-display text-2xl font-semibold text-[#4D4237]">
                  {confirmedOrder.invoiceNumber}
                </p>
                <div className="pt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-[#4D4237] font-mono">
                  <span>{confirmedOrder.trackingNumber}</span>
                  <span>·</span>
                  <span>{confirmedOrder.paymentMethod}</span>
                  <span>·</span>
                  <span>{formatEuro(confirmedOrder.total)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => onOpenInvoice(confirmedOrder)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#64765F] text-[#FDFBF7] text-sm font-semibold hover:bg-[#566752] transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  <span>{t.checkout.viewInvoice}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    onClose();
                    onOpenTracking();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#EDE5D6] text-[#4D4237] text-sm font-semibold hover:bg-[#E2D6C3] transition-colors"
                >
                  <Truck className="w-4 h-4" />
                  <span>{t.checkout.trackOrder}</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Address */}
              <div>
                <h3 className="text-sm font-semibold text-[#4D4237] mb-3">
                  {t.checkout.shippingDetails}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs text-[#786B5D] mb-1">{t.checkout.fullName}</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FDFBF7] border border-[#DFD5C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8FA289]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#786B5D] mb-1">{t.checkout.email}</label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FDFBF7] border border-[#DFD5C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8FA289]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#786B5D] mb-1">{t.checkout.phone}</label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0176..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FDFBF7] border border-[#DFD5C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8FA289]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#786B5D] mb-1">{t.checkout.street}</label>
                    <input
                      type="text"
                      required
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FDFBF7] border border-[#DFD5C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8FA289]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#786B5D] mb-1">{t.checkout.postalCode}</label>
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FDFBF7] border border-[#DFD5C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8FA289]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#786B5D] mb-1">{t.checkout.city}</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FDFBF7] border border-[#DFD5C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8FA289]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#786B5D] mb-1">{t.checkout.country}</label>
                    <input
                      type="text"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FDFBF7] border border-[#DFD5C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8FA289]"
                    />
                  </div>
                </div>
              </div>

                {/* Payment method selection */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-[#4D4237]">Zahlungsart</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('Kreditkarte')}
                      className={`rounded-xl border p-4 text-left transition-colors ${paymentMethod === 'Kreditkarte' ? 'border-[#64765F] bg-[#F2ECE0] ring-2 ring-[#8FA289]' : 'border-[#DFD5C5] bg-[#FDFBF7]'}`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#4D4237]">Kreditkarte</span>
                        <span className="flex gap-1.5 text-[11px] font-bold italic text-[#344B75]"><span>VISA</span><span className="text-[#C44B4B]">mastercard</span></span>
                      </span>
                      <span className="block text-xs text-[#786B5D] mt-1">Sicher bezahlen mit Visa oder Mastercard.</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('PayPal')}
                      className={`rounded-xl border p-4 text-left transition-colors ${paymentMethod === 'PayPal' ? 'border-[#64765F] bg-[#F2ECE0] ring-2 ring-[#8FA289]' : 'border-[#DFD5C5] bg-[#FDFBF7]'}`}
                    >
                      <span className="text-sm font-semibold text-[#4D4237]">PayPal</span>
                      <span className="block text-xs text-[#786B5D] mt-1">Bezahlen mit deinem PayPal-Konto.</span>
                    </button>
                  </div>

                  {paymentMethod === 'Kreditkarte' ? (
                    <div className="bg-[#FDFBF7] border border-[#DFD5C5] rounded-xl p-4 space-y-3">
                      {stripeLoadingConfig ? (
                        <p className="text-xs text-[#786B5D]">Kreditkartenzahlung wird geladen...</p>
                      ) : stripeConfig?.configured ? (
                        <>
                          <label className="block text-xs text-[#786B5D]">
                            Karteninhaber
                            <input
                              type="text"
                              required
                              value={cardHolder}
                              onChange={(e) => setCardHolder(e.target.value)}
                              placeholder="Name auf der Karte"
                              className="mt-1 w-full px-3.5 py-2.5 text-sm bg-[#F6F1E7] border border-[#DFD5C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8FA289]"
                            />
                          </label>
                          <div>
                            <label className="block text-xs text-[#786B5D] mb-1">Kartendaten</label>
                            <div ref={stripeCardContainerRef} className="min-h-[42px] px-3.5 py-3 bg-[#F6F1E7] border border-[#DFD5C5] rounded-xl" />
                            <p className="text-[11px] text-[#786B5D] mt-2">Visa und Mastercard · verschlüsselte Zahlungsabwicklung über Stripe.</p>
                            {stripeCardError && <p className="text-xs text-[#A34842] mt-2">{stripeCardError}</p>}
                          </div>
                        </>
                      ) : (
                        <div className="rounded-xl bg-[#F6F1E7] border border-[#DFD5C5] p-3.5 text-xs text-[#786B5D]">
                          Kreditkartenzahlung ist noch nicht aktiviert. Auf dem Zahlungsserver müssen ein passender Stripe-Publishable-Key und Secret-/Restricted-Key hinterlegt sein.
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-[#FDFBF7] border border-[#DFD5C5] rounded-xl p-4 space-y-3">
                      {paypalLoadingConfig ? (
                        <p className="text-xs text-[#786B5D]">PayPal-Verbindung wird geladen...</p>
                      ) : paypalConfig?.configured ? (
                        <>
                          <p className="text-xs text-[#786B5D]">Sichere Direktzahlung über dein PayPal-Konto.</p>
                          <div ref={paypalButtonsContainerRef} className="min-h-[48px]" />
                        </>
                      ) : (
                        <div className="rounded-xl bg-[#F6F1E7] border border-[#DFD5C5] p-3.5 text-xs text-[#786B5D]">
                          PayPal ist derzeit nicht verfügbar.
                        </div>
                      )}
                    </div>
                  )}
                </div>

              {errorMsg && (
                <p className="text-xs text-[#A34842] bg-[#F7E8E5] border border-[#E5C6C1] rounded-xl px-4 py-2.5">
                  {errorMsg}
                </p>
              )}

              {/* Totals + Submit */}
              <div className="bg-[#FDFBF7] border border-[#DFD5C5] rounded-2xl p-4 space-y-2">
                <div className="flex justify-between text-xs text-[#786B5D]">
                  <span>{t.cart.subtotal}</span>
                  <span className="tabular-nums">{formatEuro(subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#786B5D]">
                  <span>{t.cart.shipping}</span>
                  <span className="tabular-nums">
                    {shippingCost === 0 ? t.cart.shippingFree : formatEuro(shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#786B5D]">
                  <span>{t.invoice.vat19}</span>
                  <span className="tabular-nums">{formatEuro(vatAmount)}</span>
                </div>
                <div className="pt-2 border-t border-[#EFE7D8] flex justify-between text-base font-semibold text-[#4D4237]">
                  <span>{t.cart.total}</span>
                  <span className="tabular-nums">{formatEuro(total)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-3 text-sm font-medium rounded-xl bg-[#EDE5D6] text-[#4D4237] hover:bg-[#E2D6C3]"
                >
                  {t.checkout.backToCart}
                </button>
                {paymentMethod === 'Kreditkarte' && stripeConfig?.configured && (
                  <button
                    type="submit"
                    disabled={submitting || cart.length === 0}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl bg-[#64765F] text-[#FDFBF7] hover:bg-[#566752] disabled:opacity-60 transition-colors"
                  >
                    <Lock className="w-4 h-4" />
                    <span>
                      {submitting
                        ? t.checkout.processing
                        : paymentMethod === 'PayPal'
                        ? `PayPal-Bestellung abschließen (${formatEuro(total)})`
                        : `${t.checkout.payNow} (${formatEuro(total)})`}
                    </span>
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
