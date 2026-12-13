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
    const freeDelivery=f && typeof f.enabled==='boolean' && Number.isFinite(f.minimum) && f.minimum>0 && ['all','dhaka','outside'].includes(f.zone)?f:{enabled:false};
    return { deliveryCharges: { dhakaCity: rates.dhakaCity, outsideDhakaCity: rates.outsideDhakaCity }, announcement,freeDelivery };
  }

  function charge(city,subtotal=0) {
    if (!city) return 0;
    if (!settings) return null;
    const f=settings.freeDelivery;
    if(f.enabled&&subtotal>=f.minimum&&(f.zone==='all'||(f.zone==='dhaka')===(city==='Dhaka')))return 0;
    return city === 'Dhaka' ? settings.deliveryCharges.dhakaCity : settings.deliveryCharges.outsideDhakaCity;
  }

  function label(city,subtotal=0) {
    if (!city) return bn ? 'জেলা নির্বাচন করুন' : 'Select city';
    const amount = charge(city,subtotal);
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
    const f=settings?.freeDelivery;
    const extra=f?.enabled ? (bn?" · নির্ধারিত অঞ্চলে ৳"+f.minimum.toLocaleString("bn-BD")+" থেকে ফ্রি ডেলিভারি":" · Free delivery from BDT "+f.minimum.toLocaleString("en-BD")+" in eligible zones") : "";
    document.querySelectorAll('[data-delivery-rates]').forEach(el => {
      if (el.textContent !== rateText+extra) el.textContent = rateText+extra;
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
    if (!Number.isSafeInteger(order.quantity) || order.quantity < 1 || unit <= 0 || subtotal + money(order.couponDiscount ?? 0) !== unit * order.quantity || total !== subtotal + delivery) throw new Error('Inconsistent confirmed order amounts');
    return { ...order, product: { ...order.product, price: unit / 100 }, subtotal: subtotal / 100, deliveryCharge: delivery / 100, total: total / 100 };
  }
  function invoiceDeliveryLabel(amount) { return amount === 0 ? 'BDT 0 (Free)' : 'BDT ' + amount.toLocaleString('en-BD'); }
  window.PanchagarhDelivery = Object.freeze({ charge, label, refresh, confirmedInvoiceOrder, invoiceDeliveryLabel });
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
    const data=await response.json();if(!response.ok||!data.success)throw new Error(t('Coupon or price could not be verified. Check code, quantity and minimum order.','কুপন বা মূল্য যাচাই করা যায়নি। কোড, পরিমাণ ও ন্যূনতম অর্ডার যাচাই করুন।'));
    if(!['price','merchandiseSubtotal','couponDiscount','subtotal','deliveryCharge','total'].every(k=>typeof data[k]==='number'&&Number.isFinite(data[k])&&data[k]>=0))throw new Error('Invalid quote');return data;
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
