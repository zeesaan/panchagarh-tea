/* Public delivery policy and announcement. No credentials or admin data here. */
(function () {
  'use strict';
  const SETTINGS_URL = 'https://panchagarh-tea-api.zeesaaniqbal.workers.dev/api/public/settings';
  const bn = /^bn(?:-|$)/i.test(document.documentElement.lang);
  let settings = null;
  let pending = null;

  function validRate(value) { return Number.isSafeInteger(value) && value >= 0 && value <= 100000; }

  function validate(data) {
    const rates = data && data.deliveryCharges;
    // Rates are managed by the authenticated admin and verified by the backend.
    if (!data || data.success !== true || !rates || !validRate(rates.dhakaCity) || !validRate(rates.outsideDhakaCity)) {
      throw new Error('Delivery policy unavailable or incompatible');
    }
    const a = data.announcement;
    const announcement = a && a.enabled === true && typeof a.en === 'string' && typeof a.bn === 'string' &&
      a.en.trim() && a.bn.trim() && a.en.length <= 300 && a.bn.length <= 300
      ? { enabled: true, en: a.en.trim(), bn: a.bn.trim() } : { enabled: false };
    return { deliveryCharges: { dhakaCity: rates.dhakaCity, outsideDhakaCity: rates.outsideDhakaCity }, announcement };
  }

  function charge(city) {
    if (!city) return 0;
    if (!settings) return null;
    return city === 'Dhaka' ? settings.deliveryCharges.dhakaCity : settings.deliveryCharges.outsideDhakaCity;
  }

  function label(city) {
    if (!city) return bn ? 'জেলা নির্বাচন করুন' : 'Select city';
    const amount = charge(city);
    if (amount === null) return bn ? 'চার্জ যাচাই করা যায়নি' : 'Charge unavailable';
    if (amount === 0) return bn ? 'ফ্রি (৳০)' : 'Free (৳0)';
    return '৳' + amount.toLocaleString(bn ? 'bn-BD' : 'en-BD');
  }

  function render() {
    const a = settings && settings.announcement;
    const banner = document.getElementById('site-announcement');
    if (banner) {
      const message = a && a.enabled ? (bn ? a.bn : a.en) : '';
      if (banner.textContent !== message) banner.textContent = message;
      banner.hidden = !message;
    }
    const rateText = settings
      ? (bn ? 'ঢাকা সিটি: ' + label('Dhaka') + ' · ঢাকা সিটির বাইরে: ' + label('Dhaka Outside City') : 'Dhaka City: ' + label('Dhaka') + ' · Outside Dhaka City: ' + label('Dhaka Outside City'))
      : (bn ? 'অর্ডারের সময় ডেলিভারি চার্জ যাচাই করুন' : 'Delivery charge confirmed at checkout');
    document.querySelectorAll('[data-delivery-rates]').forEach(el => {
      if (el.textContent !== rateText) el.textContent = rateText;
    });
    document.dispatchEvent(new Event('panchagarh:delivery-settings'));
  }

  function refresh() {
    if (pending) return pending;
    pending = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      try {
        const response = await fetch(SETTINGS_URL, {
          method: 'GET', cache: 'no-store', credentials: 'omit', signal: controller.signal
        });
        if (!response.ok) throw new Error('Settings request failed: ' + response.status);
        settings = validate(await response.json());
        render();
        return true;
      } catch (error) {
        settings = null;
        render();
        console.warn('Delivery settings unavailable:', error);
        return false;
      } finally {
        clearTimeout(timeout);
      }
    })().finally(() => { pending = null; });
    return pending;
  }

  // Invoices use the saved order amounts only, never the current delivery settings.
  function confirmedInvoiceOrder(order) {
    if (!order || !order.product) throw new Error('Missing confirmed order');
    const money = value => {
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || !Number.isSafeInteger(Math.round(value * 100)) || Math.abs(value * 100 - Math.round(value * 100)) > 1e-6) throw new Error('Invalid confirmed order amount');
      return Math.round(value * 100);
    };
    const unit = money(order.product.price), subtotal = money(order.subtotal), delivery = money(order.deliveryCharge), total = money(order.total);
    if (!Number.isSafeInteger(order.quantity) || order.quantity < 1 || unit <= 0 || subtotal !== unit * order.quantity || total !== subtotal + delivery) throw new Error('Inconsistent confirmed order amounts');
    return { ...order, product: { ...order.product, price: unit / 100 }, subtotal: subtotal / 100, deliveryCharge: delivery / 100, total: total / 100 };
  }
  function invoiceDeliveryLabel(amount) { return amount === 0 ? 'BDT 0 (Free)' : 'BDT ' + amount.toLocaleString('en-BD'); }
  window.PanchagarhDelivery = Object.freeze({ charge, label, refresh, confirmedInvoiceOrder, invoiceDeliveryLabel });
  function start() {
    refresh();
    // Pull admin changes on open pages without a reload.
    setInterval(() => { if (!document.hidden) refresh(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
