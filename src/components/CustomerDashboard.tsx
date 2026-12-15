import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import {
  Bell,
  Check,
  CheckCircle2,
  FileText,
  LogOut,
  Mail,
  Package,
  Truck,
  User as UserIcon,
} from 'lucide-react';
import { formatEuro } from '../data/products';
import { TranslationBundle } from '../i18n/translations';
import {
  OperationType,
  db,
  handleFirestoreError,
  logoutUser,
  signInWithGoogle,
} from '../lib/firebase';
import {
  LanguageCode,
  OrderRecord,
  OrderStatus,
  TrackingMilestone,
  UserNotification,
  UserProfile,
} from '../types/shop';

interface CustomerDashboardProps {
  user: User | null;
  profile: UserProfile | null;
  orders: OrderRecord[];
  notifications: UserNotification[];
  lang: LanguageCode;
  t: TranslationBundle;
  onOpenInvoice: (order: OrderRecord) => void;
  activeTab: 'orders' | 'tracking' | 'notifications' | 'profile';
  onTabChange: (tab: 'orders' | 'tracking' | 'notifications' | 'profile') => void;
}

const ORDER_STATUS_FLOW: OrderStatus[] = [
  'confirmed',
  'crafting',
  'shipped',
  'out_for_delivery',
  'delivered',
];

const HUB_LOCATIONS: Record<OrderStatus, string> = {
  confirmed: 'Versandzentrum · Stuttgart',
  crafting: 'Duftmanufaktur · Stuttgart',
  shipped: 'DHL Paketzentrum · Köngen',
  out_for_delivery: 'Zustellfahrzeug · Zielregion',
  delivered: 'Beim Empfänger zugestellt',
};

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({
  user,
  profile,
  orders,
  notifications,
  lang,
  t,
  onOpenInvoice,
  activeTab,
  onTabChange,
}) => {
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [advancingId, setAdvancingId] = useState<string | null>(null);
  const [browserPushGranted, setBrowserPushGranted] = useState<boolean>(
    typeof Notification !== 'undefined' && Notification.permission === 'granted'
  );

  // Profile form state
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Deutschland');
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (orders.length > 0 && !orders.some((o) => o.orderId === selectedOrderId)) {
      setSelectedOrderId(orders[0].orderId);
    }
  }, [orders, selectedOrderId]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || user?.displayName || '');
      setPhone(profile.phone || '');
      setStreet(profile.street || '');
      setPostalCode(profile.postalCode || '');
      setCity(profile.city || '');
      setCountry(profile.country || 'Deutschland');
      setPushEnabled(profile.pushEnabled);
      setEmailNotifications(profile.emailNotifications);
    } else if (user) {
      setDisplayName(user.displayName || 'Kunde');
    }
  }, [profile, user]);

  const activeOrder = orders.find((o) => o.orderId === selectedOrderId) ?? orders[0] ?? null;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleRequestBrowserPush = async () => {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    setBrowserPushGranted(perm === 'granted');
  };

  const handleAdvanceStatus = async (order: OrderRecord) => {
    if (!user) return;
    const idx = ORDER_STATUS_FLOW.indexOf(order.status);
    if (idx === -1 || idx >= ORDER_STATUS_FLOW.length - 1) return;

    const nextStatus = ORDER_STATUS_FLOW[idx + 1];
    const nowIso = new Date().toISOString();
    const newMilestone: TrackingMilestone = {
      status: nextStatus,
      title: t.statusLabels[nextStatus],
      location: HUB_LOCATIONS[nextStatus],
      timestampIso: nowIso,
    };

    const updatedHistory = [...order.trackingHistory, newMilestone].slice(-10);
    const notifId = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    setAdvancingId(order.orderId);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', order.orderId), {
        status: nextStatus,
        trackingHistory: updatedHistory,
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'notifications', notifId), {
        notificationId: notifId,
        userId: user.uid,
        orderId: order.orderId,
        type: 'status_update',
        title: `${order.trackingNumber} · ${t.statusLabels[nextStatus]}`,
        message: `Status-Update für Bestellung ${order.invoiceNumber}: ${t.statusLabels[nextStatus]} (${HUB_LOCATIONS[nextStatus]}). E-Mail-Update an ${order.customerEmail} versendet.`,
        channel: 'both',
        read: false,
        createdAt: serverTimestamp(),
      });

      await batch.commit();

      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification(`Sendungsstatus · ${t.statusLabels[nextStatus]}`, {
          body: `${order.trackingNumber} (${HUB_LOCATIONS[nextStatus]})`,
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.orderId}`);
    } finally {
      setAdvancingId(null);
    }
  };

  const handleMarkAllRead = async () => {
    if (!user) return;
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;

    try {
      const batch = writeBatch(db);
      unread.slice(0, 20).forEach((n) => {
        batch.update(doc(db, 'notifications', n.notificationId), { read: true });
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'notifications');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    setSavedNotice(false);

    try {
      const ref = doc(db, 'users', user.uid);
      if (profile) {
        await updateDoc(ref, {
          displayName: displayName.trim().slice(0, 120) || 'Kunde',
          phone: phone.trim().slice(0, 40),
          street: street.trim().slice(0, 200),
          postalCode: postalCode.trim().slice(0, 20),
          city: city.trim().slice(0, 120),
          country: country.trim().slice(0, 80),
          preferredLanguage: lang,
          pushEnabled,
          emailNotifications,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          uid: user.uid,
          email: user.email || 'kunde@example.com',
          displayName: displayName.trim().slice(0, 120) || user.displayName || 'Kunde',
          phone: phone.trim().slice(0, 40),
          street: street.trim().slice(0, 200),
          postalCode: postalCode.trim().slice(0, 20),
          city: city.trim().slice(0, 120),
          country: country.trim().slice(0, 80),
          preferredLanguage: lang,
          pushEnabled,
          emailNotifications,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <section id="konto" className="py-16 md:py-20 border-t border-[#E4DAC9]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#4D4237] tracking-tight">
              {t.dashboard.title}
            </h2>
            <p className="mt-2 text-base text-[#786B5D]">
              {t.dashboard.subtitle}
            </p>
          </div>

          {user && (
            <div className="flex items-center gap-3 self-start md:self-auto">
              <span className="text-xs text-[#786B5D] truncate max-w-[200px]">
                {user.email}
              </span>
              <button
                type="button"
                onClick={() => void logoutUser()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl bg-[#EDE5D6] text-[#4D4237] hover:bg-[#E2D6C3] transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.dashboard.signOut}</span>
              </button>
            </div>
          )}
        </div>

        {!user ? (
          <div className="bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-8 md:p-10 text-center space-y-4">
            <UserIcon className="w-10 h-10 text-[#64765F] mx-auto" />
            <p className="text-base text-[#4D4237] max-w-lg mx-auto">
              {t.dashboard.signInPrompt}
            </p>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#64765F] text-[#FDFBF7] text-sm font-semibold hover:bg-[#566752] transition-colors"
            >
              {t.checkout.signInGoogle}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Dashboard Sub-navigation */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EDE5D6] border border-[#DFD5C5] rounded-xl w-fit">
              <button
                type="button"
                onClick={() => onTabChange('orders')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'orders'
                    ? 'bg-[#FDFBF7] text-[#4D4237] shadow-sm'
                    : 'text-[#786B5D] hover:text-[#4D4237]'
                }`}
              >
                <Package className="w-3.5 h-3.5" />
                <span>{t.dashboard.tabOrders} ({orders.length})</span>
              </button>
              <button
                type="button"
                onClick={() => onTabChange('tracking')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'tracking'
                    ? 'bg-[#FDFBF7] text-[#4D4237] shadow-sm'
                    : 'text-[#786B5D] hover:text-[#4D4237]'
                }`}
              >
                <Truck className="w-3.5 h-3.5" />
                <span>{t.dashboard.tabTracking}</span>
              </button>
              <button
                type="button"
                onClick={() => onTabChange('notifications')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'notifications'
                    ? 'bg-[#FDFBF7] text-[#4D4237] shadow-sm'
                    : 'text-[#786B5D] hover:text-[#4D4237]'
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                <span>
                  {t.dashboard.tabNotifications}
                  {unreadCount > 0 ? ` (${unreadCount})` : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onTabChange('profile')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'profile'
                    ? 'bg-[#FDFBF7] text-[#4D4237] shadow-sm'
                    : 'text-[#786B5D] hover:text-[#4D4237]'
                }`}
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>{t.dashboard.tabProfile}</span>
              </button>
            </div>

            {/* Tab 1: Order History */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <div className="bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-8 text-center text-sm text-[#786B5D]">
                    {t.dashboard.noOrders}
                  </div>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.orderId}
                      className="bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#786B5D] font-mono">
                          <span className="font-semibold text-[#4D4237]">
                            {order.invoiceNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{order.trackingNumber}</span>
                          <span aria-hidden="true">·</span>
                          <span>{order.paymentMethod}</span>
                        </div>

                        <p className="text-sm font-semibold text-[#64765F]">
                          {t.statusLabels[order.status]}
                        </p>

                        <div className="text-xs text-[#786B5D] space-y-0.5">
                          {order.items.map((it, idx) => (
                            <p key={`${it.productId}-${idx}`}>
                              {it.quantity}× {it.title} ({it.scent})
                            </p>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-lg font-semibold text-[#4D4237] tabular-nums mr-2">
                          {formatEuro(order.total)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenInvoice(order)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl bg-[#EDE5D6] text-[#4D4237] hover:bg-[#E2D6C3]"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>{t.dashboard.openInvoice}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrderId(order.orderId);
                            onTabChange('tracking');
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl bg-[#64765F] text-[#FDFBF7] hover:bg-[#566752]"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>{t.dashboard.tabTracking}</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab 2: Live Tracking */}
            {activeTab === 'tracking' && (
              <div className="bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-6 md:p-8 space-y-6">
                {orders.length === 0 || !activeOrder ? (
                  <p className="text-sm text-[#786B5D] text-center py-6">
                    {t.dashboard.noOrders}
                  </p>
                ) : (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EFE7D8] pb-5">
                      <div>
                        <p className="text-xs text-[#786B5D]">{t.dashboard.trackingNumber}</p>
                        <p className="font-mono text-lg font-semibold text-[#4D4237]">
                          {activeOrder.trackingNumber}
                        </p>
                        <p className="text-xs text-[#786B5D] mt-0.5">
                          {activeOrder.invoiceNumber} · {activeOrder.shippingPostalCode}{' '}
                          {activeOrder.shippingCity}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {orders.length > 1 && (
                          <select
                            value={activeOrder.orderId}
                            onChange={(e) => setSelectedOrderId(e.target.value)}
                            className="px-3 py-2 text-xs bg-[#F6F1E7] border border-[#DFD5C5] rounded-xl text-[#4D4237]"
                          >
                            {orders.map((o) => (
                              <option key={o.orderId} value={o.orderId}>
                                {o.invoiceNumber} ({o.trackingNumber})
                              </option>
                            ))}
                          </select>
                        )}

                        {activeOrder.status !== 'delivered' ? (
                          <button
                            type="button"
                            disabled={advancingId === activeOrder.orderId}
                            onClick={() => void handleAdvanceStatus(activeOrder)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl bg-[#64765F] text-[#FDFBF7] hover:bg-[#566752] disabled:opacity-60"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            <span>{t.dashboard.advanceTracking}</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64765F]">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{t.dashboard.deliveredLabel}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Visual Progress Steps */}
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                      {ORDER_STATUS_FLOW.map((step, index) => {
                        const currentIdx = ORDER_STATUS_FLOW.indexOf(activeOrder.status);
                        const isDone = index <= currentIdx;
                        const milestone = activeOrder.trackingHistory.find(
                          (m) => m.status === step
                        );

                        return (
                          <div
                            key={step}
                            className={`p-4 rounded-xl border ${
                              isDone
                                ? 'bg-[#F3ECE0] border-[#8FA289]'
                                : 'bg-[#FAF6EE] border-[#E8DFD0] opacity-70'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-mono text-xs text-[#786B5D]">
                                0{index + 1}
                              </span>
                              {isDone && <Check className="w-4 h-4 text-[#64765F]" />}
                            </div>
                            <p className="text-xs font-semibold text-[#4D4237]">
                              {t.statusLabels[step]}
                            </p>
                            {milestone ? (
                              <p className="text-[11px] text-[#786B5D] mt-1">
                                {milestone.location} ·{' '}
                                {new Date(milestone.timestampIso).toLocaleTimeString('de-DE', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                            ) : (
                              <p className="text-[11px] text-[#A39686] mt-1">Ausstehend</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Tab 3: Push & Email Notifications */}
            {activeTab === 'notifications' && (
              <div className="bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-6 md:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE7D8] pb-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void handleRequestBrowserPush()}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-xl bg-[#EDE5D6] text-[#4D4237] hover:bg-[#E2D6C3]"
                    >
                      <Bell className="w-3.5 h-3.5 text-[#64765F]" />
                      <span>
                        {browserPushGranted
                          ? t.dashboard.browserPushActive
                          : t.dashboard.enableBrowserPush}
                      </span>
                    </button>
                  </div>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleMarkAllRead()}
                      className="text-xs font-medium text-[#64765F] hover:underline"
                    >
                      {t.dashboard.markAllRead}
                    </button>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <p className="text-sm text-[#786B5D] py-4">
                    Noch keine Benachrichtigungen vorhanden.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {notifications.map((notif) => (
                      <div
                        key={notif.notificationId}
                        className={`p-4 rounded-xl border flex items-start justify-between gap-4 ${
                          notif.read
                            ? 'bg-[#FAF6EE] border-[#E8DFD0]'
                            : 'bg-[#F3ECE0] border-[#8FA289]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-[#786B5D]">
                            {notif.channel === 'email' ? (
                              <Mail className="w-3.5 h-3.5 text-[#64765F]" />
                            ) : (
                              <Bell className="w-3.5 h-3.5 text-[#64765F]" />
                            )}
                            <span>
                              {notif.channel === 'email'
                                ? 'E-Mail-Bestätigung'
                                : notif.channel === 'both'
                                ? 'Push & E-Mail'
                                : 'Push-Status'}
                            </span>
                            {notif.createdAtIso && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {new Date(notif.createdAtIso).toLocaleString('de-DE')}
                                </span>
                              </>
                            )}
                          </div>
                          <p className="text-sm font-semibold text-[#4D4237]">{notif.title}</p>
                          <p className="text-xs text-[#786B5D]">{notif.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Customer Profile */}
            {activeTab === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="bg-[#FDFBF7] border border-[#E2D8C7] rounded-2xl p-6 md:p-8 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#786B5D] mb-1">
                      {t.checkout.fullName}
                    </label>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F6F1E7] border border-[#DFD5C5] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#786B5D] mb-1">
                      {t.checkout.phone}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F6F1E7] border border-[#DFD5C5] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#786B5D] mb-1">
                      {t.checkout.street}
                    </label>
                    <input
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F6F1E7] border border-[#DFD5C5] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#786B5D] mb-1">
                      {t.checkout.postalCode}
                    </label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F6F1E7] border border-[#DFD5C5] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#786B5D] mb-1">
                      {t.checkout.city}
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F6F1E7] border border-[#DFD5C5] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#786B5D] mb-1">
                      {t.checkout.country}
                    </label>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F6F1E7] border border-[#DFD5C5] rounded-xl"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  <label className="inline-flex items-center gap-2.5 text-sm text-[#4D4237] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pushEnabled}
                      onChange={(e) => setPushEnabled(e.target.checked)}
                      className="rounded border-[#DFD5C5] accent-[#64765F]"
                    />
                    <span>{t.dashboard.pushToggle}</span>
                  </label>
                  <label className="inline-flex items-center gap-2.5 text-sm text-[#4D4237] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={emailNotifications}
                      onChange={(e) => setEmailNotifications(e.target.checked)}
                      className="rounded border-[#DFD5C5] accent-[#64765F]"
                    />
                    <span>{t.dashboard.emailToggle}</span>
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-6 py-2.5 rounded-xl bg-[#64765F] text-[#FDFBF7] text-sm font-medium hover:bg-[#566752] transition-colors"
                  >
                    {t.dashboard.saveProfile}
                  </button>
                  {savedNotice && (
                    <span className="text-xs font-medium text-[#64765F]">
                      {t.dashboard.profileSaved}
                    </span>
                  )}
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
