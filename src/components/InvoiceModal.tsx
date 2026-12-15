import React from 'react';
import { Download, Printer, X } from 'lucide-react';
import { SHOP_CONTACT, formatEuro } from '../data/products';
import { TranslationBundle } from '../i18n/translations';
import { OrderRecord } from '../types/shop';

interface InvoiceModalProps {
  order: OrderRecord | null;
  onClose: () => void;
  t: TranslationBundle;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ order, onClose, t }) => {
  if (!order) return null;

  const netAmount = Number((order.total - order.vatAmount).toFixed(2));
  const formattedDate = order.createdAtIso
    ? new Date(order.createdAtIso).toLocaleDateString('de-DE')
    : new Date().toLocaleDateString('de-DE');

  const handleDownloadHtml = () => {
    const htmlContent = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8" />
<title>${t.invoice.title} ${order.invoiceNumber}</title>
<style>
  body { font-family: Arial, sans-serif; color: #4D4237; background: #FAF6EE; padding: 40px; }
  .box { max-width: 760px; margin: 0 auto; background: #FFFFFF; border: 1px solid #DFD5C5; border-radius: 12px; padding: 36px; }
  table { width: 100%; border-collapse: collapse; margin-top: 24px; }
  th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #EDE5D6; font-size: 14px; }
  .right { text-align: right; }
</style>
</head>
<body>
  <div class="box">
    <h1>${t.invoice.title} ${order.invoiceNumber}</h1>
    <p><strong>${t.invoice.seller}:</strong> ${SHOP_CONTACT.companyLegal} · ${SHOP_CONTACT.city} · ${SHOP_CONTACT.email} · WhatsApp ${SHOP_CONTACT.whatsappDisplay}</p>
    <p><strong>${t.invoice.buyer}:</strong> ${order.customerName}, ${order.shippingStreet}, ${order.shippingPostalCode} ${order.shippingCity}, ${order.shippingCountry} (${order.customerEmail})</p>
    <p><strong>${t.invoice.date}:</strong> ${formattedDate} · <strong>${t.invoice.paymentMethod}:</strong> ${order.paymentMethod} (${order.paymentRef})</p>
    <table>
      <thead>
        <tr>
          <th>${t.invoice.item}</th>
          <th class="right">${t.invoice.qty}</th>
          <th class="right">${t.invoice.unitPrice}</th>
          <th class="right">${t.invoice.lineTotal}</th>
        </tr>
      </thead>
      <tbody>
        ${order.items
          .map(
            (i) => `<tr>
              <td>${i.title} — ${i.scent}${i.customLabel ? ` (${i.customLabel})` : ''}</td>
              <td class="right">${i.quantity}</td>
              <td class="right">${formatEuro(i.unitPrice)}</td>
              <td class="right">${formatEuro(i.totalPrice)}</td>
            </tr>`
          )
          .join('')}
      </tbody>
    </table>
    <p style="margin-top:20px"><strong>${t.cart.shipping}:</strong> ${order.shippingCost === 0 ? t.cart.shippingFree : formatEuro(order.shippingCost)}</p>
    <p><strong>${t.invoice.netAmount}:</strong> ${formatEuro(netAmount)}</p>
    <p><strong>${t.invoice.vat19}:</strong> ${formatEuro(order.vatAmount)}</p>
    <h2>${t.cart.total}: ${formatEuro(order.total)}</h2>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${order.invoiceNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-[#4D4237]/25 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-3xl bg-[#FDFBF7] border border-[#DFD5C5] rounded-2xl shadow-xl overflow-hidden my-8">
        <div className="px-6 py-4 bg-[#F4EDE1] border-b border-[#E5DCCB] flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-sm font-medium text-[#4D4237]">
            {t.invoice.title} · {order.invoiceNumber}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl bg-[#EDE5D6] text-[#4D4237] hover:bg-[#E2D6C3]"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t.invoice.printBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl bg-[#64765F] text-[#FDFBF7] hover:bg-[#566752]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.invoice.downloadHtml}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.invoice.close}
              className="p-2 rounded-xl text-[#786B5D] hover:text-[#4D4237]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div id="printable-invoice" className="p-8 space-y-6 text-[#4D4237]">
          <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-[#E5DCCB] pb-6">
            <div>
              <h3 className="font-display text-3xl font-semibold">{SHOP_CONTACT.brandName}</h3>
              <p className="text-xs text-[#786B5D] mt-1">{SHOP_CONTACT.companyLegal}</p>
              <p className="text-xs text-[#786B5D]">{SHOP_CONTACT.city}</p>
              <p className="text-xs text-[#786B5D]">
                {SHOP_CONTACT.email} · WhatsApp {SHOP_CONTACT.whatsappDisplay}
              </p>
            </div>
            <div className="sm:text-right font-mono text-xs space-y-1">
              <p className="text-sm font-semibold">{order.invoiceNumber}</p>
              <p className="text-[#786B5D]">
                {t.invoice.date}: {formattedDate}
              </p>
              <p className="text-[#786B5D]">
                {t.dashboard.orderNumber}: {order.orderId}
              </p>
              <p className="text-[#786B5D]">
                {t.invoice.paymentMethod}: {order.paymentMethod} ({order.paymentRef})
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-xs text-[#786B5D] mb-1">{t.invoice.buyer}</p>
              <p className="font-semibold">{order.customerName}</p>
              <p>{order.shippingStreet}</p>
              <p>
                {order.shippingPostalCode} {order.shippingCity}
              </p>
              <p>{order.shippingCountry}</p>
              <p className="text-xs text-[#786B5D] mt-1">{order.customerEmail}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs text-[#786B5D] mb-1">{t.dashboard.trackingNumber}</p>
              <p className="font-mono text-sm font-semibold">{order.trackingNumber}</p>
              <p className="text-xs text-[#64765F] mt-1">
                {t.statusLabels[order.status]}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#DFD5C5] text-xs text-[#786B5D]">
                  <th className="py-2.5 text-left font-medium">{t.invoice.item}</th>
                  <th className="py-2.5 text-right font-medium">{t.invoice.qty}</th>
                  <th className="py-2.5 text-right font-medium">{t.invoice.unitPrice}</th>
                  <th className="py-2.5 text-right font-medium">{t.invoice.lineTotal}</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, idx) => (
                  <tr key={`${item.productId}-${idx}`} className="border-b border-[#EFE7D8]">
                    <td className="py-3 pr-4">
                      <p className="font-medium">{item.title}</p>
                      <p className="text-xs text-[#786B5D]">
                        {item.scent}
                        {item.customLabel ? ` · „${item.customLabel}“` : ''}
                      </p>
                    </td>
                    <td className="py-3 text-right tabular-nums">{item.quantity}</td>
                    <td className="py-3 text-right tabular-nums">{formatEuro(item.unitPrice)}</td>
                    <td className="py-3 text-right font-medium tabular-nums">
                      {formatEuro(item.totalPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-full sm:w-72 space-y-2 text-sm">
              <div className="flex justify-between text-[#786B5D]">
                <span>{t.cart.shipping}</span>
                <span className="tabular-nums">
                  {order.shippingCost === 0 ? t.cart.shippingFree : formatEuro(order.shippingCost)}
                </span>
              </div>
              <div className="flex justify-between text-[#786B5D]">
                <span>{t.invoice.netAmount}</span>
                <span className="tabular-nums">{formatEuro(netAmount)}</span>
              </div>
              <div className="flex justify-between text-[#786B5D]">
                <span>{t.invoice.vat19}</span>
                <span className="tabular-nums">{formatEuro(order.vatAmount)}</span>
              </div>
              <div className="pt-2 border-t border-[#DFD5C5] flex justify-between text-base font-semibold">
                <span>{t.cart.total}</span>
                <span className="tabular-nums">{formatEuro(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
