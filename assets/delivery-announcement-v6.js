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
    const f=data.freeDelivery;
    const freeDeliveryKgEnabled=typeof data.freeDeliveryKgEnabled==='boolean'?data.freeDeliveryKgEnabled:false;
    const freeDelivery=f && typeof f.enabled==='boolean' && Number.isFinite(f.minimum) && f.minimum>0 && ['all','dhaka','outside'].includes(f.zone)?f:{enabled:false};
    return { deliveryCharges: { dhakaCity: rates.dhakaCity, outsideDhakaCity: rates.outsideDhakaCity }, announcement,freeDelivery,freeDeliveryKgEnabled };
  }

  function charge(city,subtotal=0,quantity=1) {
    if (!city) return 0;
    if (!settings) return null;
    const f=settings.freeDelivery;
    if(settings.freeDeliveryKgEnabled && Number.isInteger(quantity) && quantity>=2)return 0;
    if(f.enabled&&subtotal>=f.minimum&&(f.zone==='all'||(f.zone==='dhaka')===(city==='Dhaka')))return 0;
    return city === 'Dhaka' ? settings.deliveryCharges.dhakaCity : settings.deliveryCharges.outsideDhakaCity;
  }

  function label(city,subtotal=0,quantity=1) {
    if (!city) return bn ? 'জেলা নির্বাচন করুন' : 'Select city';
    const amount = charge(city,subtotal,quantity);
    if (amount === null) return bn ? 'চার্জ যাচাই করা যায়নি' : 'Charge unavailable';
    if (amount === 0) return bn ? 'ফ্রি (৳০)' : 'Free (৳0)';
    return '৳' + amount.toLocaleString(bn ? 'bn-BD' : 'en-BD');
  }

  // Product badge reflects the verified delivery policy; it never changes order pricing.
  function renderDhakaDeliveryBadges() {
    let message = '', condition = '';
    if (settings?.deliveryCharges.dhakaCity === 0) {
      message = bn ? 'ঢাকা সিটিতে ফ্রি ডেলিভারি' : 'Free Delivery in Dhaka City';
    } else if (settings?.freeDelivery.enabled === true && ['dhaka', 'all'].includes(settings.freeDelivery.zone)) {
      const minimum = settings.freeDelivery.minimum.toLocaleString(bn ? 'bn-BD' : 'en-BD', { maximumFractionDigits: 2 });
      message = bn ? 'ঢাকা সিটিতে ফ্রি ডেলিভারি' : 'Free Delivery in Dhaka City';
      condition = bn ? 'ছাড়ের পর ৳' + minimum + ' বা বেশি অর্ডারে' : 'Orders ৳' + minimum + '+ after discounts';
    }
    document.querySelectorAll('.card-body, .product-info').forEach(container => {
      const button = container.querySelector('.product-order-btn:not(.out-of-stock-btn)');
      const price = container.querySelector('.price');
      let badge = container.querySelector('[data-dhaka-delivery-badge]');
      if (!button || !price || !message || container.closest('[data-catalog-available]')?.dataset.catalogAvailable !== 'true') {
        if (badge) badge.remove();
        return;
      }
      if (!badge) {
        badge = document.createElement('div');
        badge.className = 'dhaka-delivery-badge';
        badge.setAttribute('data-dhaka-delivery-badge', '');
        // Constant decorative SVG, no remote icon dependency or user HTML.
        badge.innerHTML = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M1 5h13v13H1zM14 9h4l4 4v5h-8z"/><circle cx="5.5" cy="18" r="2.5" fill="#edf5ec"/><circle cx="18.5" cy="18" r="2.5" fill="#edf5ec"/></svg><span><strong></strong><small hidden></small></span>';
        price.after(badge);
      }
      const title = badge.querySelector('strong'), detail = badge.querySelector('small');
      title.textContent = message;
      detail.textContent = condition;
      detail.hidden = !condition;
    });
  }

  function dhakaOffer() {
    if (!settings) return '';
    if (settings.deliveryCharges.dhakaCity === 0) return bn ? 'ঢাকা সিটিতে ফ্রি ডেলিভারি' : 'Free delivery in Dhaka City';
    const f = settings.freeDelivery;
    if (f.enabled && ['all', 'dhaka'].includes(f.zone)) {
      const min = f.minimum.toLocaleString(bn ? 'bn-BD' : 'en-BD');
      return bn ? `ঢাকা সিটিতে ছাড়ের পর ৳${min}+ অর্ডারে ফ্রি ডেলিভারি` : `Free Dhaka City delivery on orders of ৳${min}+ after discounts`;
    }
    return '';
  }
  function renderOfferVisibility() {
    const offer = settings?.freeDeliveryKgEnabled ? (bn ? '১ কেজি চা (২ × ৫০০ গ্রাম) কিনলে সারা বাংলাদেশে ফ্রি ডেলিভারি!' : 'Buy 1 KG Tea (2 × 500g) for FREE delivery anywhere in Bangladesh!') : dhakaOffer();
    document.querySelectorAll('[data-dhaka-offer]').forEach(el => {
      el.textContent = offer; el.hidden = !offer;
    });
    const city = document.getElementById('orderCity');
    const opt = city?.querySelector('option[value="Dhaka"]');
    if (opt) {
      if (!opt.dataset.originalLabel) opt.dataset.originalLabel = opt.textContent.trim();
      opt.textContent = opt.dataset.originalLabel + (settings?.deliveryCharges.dhakaCity === 0 ? (bn ? ' — ফ্রি ডেলিভারি' : ' — Free delivery') : '');
    }
    const banner = document.getElementById('site-announcement');
    const admin = document.getElementById('site-announcement-admin');
    const message = settings?.freeDeliveryKgEnabled ? (bn ? '১ কেজি চা কিনলেই সারা বাংলাদেশে ফ্রি ডেলিভারি!' : 'Buy 1 KG Tea and Get FREE Delivery Anywhere in Bangladesh!') : (settings?.announcement?.enabled ? (bn ? settings.announcement.bn : settings.announcement.en) : '');
    if (banner) {
      banner.textContent = offer || message;
      banner.hidden = !(offer || message);
    }
    if (admin) { admin.textContent = offer && message && message !== offer ? message : ''; admin.hidden = !admin.textContent; }
  }
  function showHeroPrice(name, price, available, pricing) {
    const el = document.getElementById('hero-live-price');
    if (!el || name !== 'Premium Black Tea') return;
    el.hidden = !(available && Number.isFinite(price) && price > 0);
    el.replaceChildren();
    if (el.hidden) return;
    const fmt = n => '৳' + n.toLocaleString(bn ? 'bn-BD' : 'en-BD');
    const title = document.createElement('span'); title.textContent = bn ? 'প্রিমিয়াম ব্ল্যাক টি · ৫০০ গ্রাম' : 'Premium Black Tea · 500g';
    const amount = document.createElement('strong'); amount.textContent = fmt(price);
    el.append(title, amount);
    if (pricing?.offerActive === true && Number.isFinite(pricing.regularPrice) && pricing.regularPrice > price) {
      const old = document.createElement('del'); old.textContent = fmt(pricing.regularPrice); el.append(old);
    }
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
    const f=settings?.freeDelivery;
    const extra=settings?.freeDeliveryKgEnabled ? (bn?' · ১ কেজি (২ × ৫০০ গ্রাম) কিনলে সারা বাংলাদেশে ফ্রি ডেলিভারি':' · FREE delivery nationwide on 1 KG (2 × 500g) orders') : (f?.enabled ? (bn?" · নির্ধারিত অঞ্চলে ৳"+f.minimum.toLocaleString("bn-BD")+" থেকে ফ্রি ডেলিভারি":" · Free delivery from BDT "+f.minimum.toLocaleString("en-BD")+" in eligible zones") : "");
    document.querySelectorAll('[data-delivery-rates]').forEach(el => {
      if (el.textContent !== rateText+extra) el.textContent = rateText+extra;
    });
    renderDhakaDeliveryBadges();
    renderOfferVisibility();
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
    if (!Number.isSafeInteger(order.quantity) || order.quantity < 1 || unit <= 0 || subtotal + money(order.couponDiscount ?? 0) !== unit * order.quantity || total !== subtotal + delivery) throw new Error('Inconsistent confirmed order amounts');
    return { ...order, product: { ...order.product, price: unit / 100 }, subtotal: subtotal / 100, deliveryCharge: delivery / 100, total: total / 100 };
  }
  function invoiceDeliveryLabel(amount) { return amount === 0 ? 'BDT 0 (Free)' : 'BDT ' + amount.toLocaleString('en-BD'); }
  window.PanchagarhDelivery = Object.freeze({ charge, label, refresh, confirmedInvoiceOrder, invoiceDeliveryLabel, showHeroPrice, renderBadges: renderDhakaDeliveryBadges });
  const apiBase=SETTINGS_URL.replace('/api/public/settings','');
  const $=id=>document.getElementById(id);
  const t=(en,b)=>bn?b:en;
  let applied=null, sequence=0;
  const code=()=>($('orderCoupon')?.value||'').trim().toUpperCase();
  const key=(product,quantity,city)=>JSON.stringify([product,quantity,city,code()]);
  const currentKey=()=>key($('orderProduct')?.value,Number($('orderQuantity')?.value),$('orderCity')?.value);
  const appliedQuote=(product,quantity,city)=>applied?.key===key(product,quantity,city)?applied.quote:null;
  function status(message){if($('couponStatus'))$('couponStatus').textContent=message;}
  function invalidate(){sequence++;applied=null;status(code()?t('Apply coupon again.','কুপন আবার প্রয়োগ করুন।'):'');if(typeof updateOrderTotal==='function')updateOrderTotal();}
  async function quote(productId,quantity,city,couponCode){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
    try{const response=await fetch(apiBase+'/api/public/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId,quantity,city,couponCode}),cache:'no-store',signal:controller.signal});
    if([401,403,404,405,501,502,503,504].includes(response.status))throw new Error(t('Online quotation is unavailable. Please contact us on WhatsApp or try again later.','অনলাইন মূল্য যাচাই করা যাচ্ছে না। WhatsApp-এ যোগাযোগ করুন অথবা পরে চেষ্টা করুন।'));
    const data=await response.json();if(!response.ok||!data.success)throw new Error(t('Coupon or price could not be verified. Check code, quantity and minimum order.','কুপন বা মূল্য যাচাই করা যায়নি। কোড, পরিমাণ ও ন্যূনতম অর্ডার যাচাই করুন।'));
    const fields=['price','merchandiseSubtotal','couponDiscount','subtotal','deliveryCharge','total'];
    if(!fields.every(k=>typeof data[k]==='number'&&Number.isFinite(data[k])&&data[k]>=0&&Math.abs(data[k]*100-Math.round(data[k]*100))<1e-6))throw new Error('Invalid quote');
    const cents=k=>Math.round(data[k]*100);if(cents('price')<=0||cents('price')*quantity!==cents('merchandiseSubtotal')||cents('merchandiseSubtotal')-cents('couponDiscount')!==cents('subtotal')||cents('subtotal')+cents('deliveryCharge')!==cents('total'))throw new Error('Inconsistent quote');return data;
    }finally{clearTimeout(timer);}
  }
  async function applyCoupon(){
    const c=code();if(!c){invalidate();return;}
    const product=$('orderProduct').value,q=Number($('orderQuantity').value),city=$('orderCity').value,p=typeof PRODUCTS!=='undefined'?PRODUCTS[product]:null;
    if(!p?.id||!city||!Number.isInteger(q)||q<1||q>20){status(t('Select product, city and quantity (1–20).','পণ্য, জেলা ও পরিমাণ (১–২০) নির্বাচন করুন।'));return;}
    const k=currentKey(),seq=++sequence;applied=null;updateOrderTotal();status(t('Checking coupon…','কুপন যাচাই হচ্ছে…'));$('applyCoupon').disabled=true;
    try{const data=await quote(p.id,q,city,c);if(seq!==sequence||k!==currentKey())return;if(data.price!==p.price)throw new Error(t('Product price changed. Reopen checkout.','পণ্যের মূল্য পরিবর্তন হয়েছে। আবার অর্ডার ফর্ম খুলুন।'));applied={key:k,quote:data};status(t('Coupon applied.','কুপন প্রয়োগ হয়েছে।'));updateOrderTotal();}catch(error){if(seq===sequence)status(error.message);}finally{$('applyCoupon').disabled=false;}
  }
  function trackingURL(token){return new URL((bn?'/bn':'')+'/track-order.html#'+token,location.origin).href;}
  function showTracking(order){const a=$('orderTrackingLink');if(a){a.hidden=!/^[a-f0-9]{64}$/.test(order?.trackingToken||'');a.style.display=a.hidden?'none':'block';if(!a.hidden)a.href=trackingURL(order.trackingToken);}}
  window.PanchagarhSales=Object.freeze({code,appliedQuote,quote,trackingURL,showTracking,invalidate});
  function setupSales(){if(!$('orderCoupon'))return;$('orderCoupon').addEventListener('input',invalidate);$('applyCoupon').addEventListener('click',applyCoupon);['orderProduct','orderQuantity','orderCity'].forEach(id=>{ $(id).addEventListener('change',invalidate);$(id).addEventListener('input',invalidate);});$('orderForm').addEventListener('reset',()=>{sequence++;applied=null;status('');});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setupSales,{once:true});else setupSales();
  function start() {
    refresh();
    // Pull admin changes on open pages without a reload.
    setInterval(() => { if (!document.hidden) refresh(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
