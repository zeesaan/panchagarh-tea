/* Progressive checkout UI; no new pricing, payment, API or personal-data storage. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const bn = /^bn(?:-|$)/i.test(document.documentElement.lang);
  const t = (en, b) => bn ? b : en;
  const fmt = n => n.toLocaleString(bn ? 'bn-BD' : 'en-BD');
  const names = {'Premium Black Tea':'প্রিমিয়াম ব্ল্যাক টি','Premium Green Tea':'প্রিমিয়াম গ্রিন টি','Orthodox Tea':'অর্থোডক্স চা','Herbal Tea':'হারবাল চা'};
  const el = (tag, cls, text) => { const node = document.createElement(tag); if(cls)node.className=cls; if(text!==undefined)node.textContent=text; return node; };
  function init() {
    const modal=$('orderModal'), stock=$('stockModal'), form=$('orderForm'), product=$('orderProduct'), qty=$('orderQuantity'), city=$('orderCity'), submit=$('submitOrderButton'), total=$('orderTotal'), delivery=$('orderDeliveryCharge'), subtotal=$('orderSubtotal'), error=$('orderError'), success=$('orderSuccess'), title=$('orderTitle');
    if(!modal||!stock||!form||!product||!qty||!city||!submit||!total||!delivery||!subtotal||!error||!success||!title||typeof openOrder!=='function')return;
    const box=modal.querySelector('.order-modal-box'), close=modal.querySelector('.close-order');
    const media=matchMedia('(max-width: 767px)');
    const group=id=>$(id)?.closest('.order-form-group');
    const slug=document.querySelector('.product-main')?.id;
    const preferred=Object.keys(PRODUCT_CARD_IDS).find(name=>PRODUCT_CARD_IDS[name]===slug)||'Premium Black Tea';
    const label=name=>bn?(names[name]||name):name;
    const getOption=name=>Array.from(product.options).find(opt=>opt.value===name);
    function purchasable(name){const opt=getOption(name);return !!opt&&!opt.disabled&&PRODUCTS[name]?.available===true;}
    function validPrice(name){const p=PRODUCTS[name];return purchasable(name)&&Number.isFinite(p.price)&&p.price>0;}
    // Mobile bar is a replacement for the existing floating order button only at small widths.
    const bar=el('aside','pt-mobile-buy');bar.setAttribute('aria-label',t('Quick purchase','দ্রুত অর্ডার'));
    const details=el('div','pt-mobile-buy-info'), name=el('span','pt-mobile-buy-name'), price=el('strong','pt-mobile-buy-price');
    details.append(name,price);
    const buy=el('button','pt-mobile-buy-button');buy.type='button';buy.setAttribute('aria-haspopup','dialog');
    bar.append(details,buy);document.body.append(bar);
    function renderBar(){
      name.textContent=label(preferred);
      if(!purchasable(preferred)){
        price.textContent=PRODUCTS[preferred]?.stock==null?t('Stock not verified','স্টক যাচাই হয়নি'):t('Out of stock','স্টক নেই');buy.textContent=PRODUCTS[preferred]?.stock==null?t('Check stock','স্টক যাচাই করুন'):t('View available tea','চা দেখুন');buy.removeAttribute('aria-haspopup');
      }else{
        price.textContent=validPrice(preferred)?'৳'+fmt(PRODUCTS[preferred].price)+t(' / 500g',' / ৫০০ গ্রাম'):t('Price at checkout','অর্ডারে মূল্য দেখুন');
        buy.textContent=t('Order Now','এখনই অর্ডার করুন');buy.setAttribute('aria-haspopup','dialog');
      }
      const blocked=modal.classList.contains('show')||stock.classList.contains('show');
      bar.hidden=blocked;
    }
    buy.addEventListener('click',e=>{if(purchasable(preferred)||PRODUCTS[preferred]?.stock==null)openOrder(e,preferred);else location.href=bn?'/bn/#tea':'/#tea';});
    // Quantity changes use the same events as the existing pricing and coupon code.
    qty.max='20';qty.step='1';qty.inputMode='numeric';
    const stepper=el('div','pt-qty-stepper');qty.before(stepper);
    const minus=el('button','pt-qty-button','−'), plus=el('button','pt-qty-button','+');
    for(const [button,desc] of [[minus,t('Decrease quantity','পরিমাণ কমান')],[plus,t('Increase quantity','পরিমাণ বাড়ান')]]){button.type='button';button.setAttribute('aria-label',desc);button.setAttribute('aria-controls','orderQuantity');}
    stepper.append(minus,qty,plus);
    const weight=el('small','pt-qty-weight');stepper.after(weight);
    function updateQty(){const n=Number(qty.value), valid=Number.isInteger(n)&&n>=1&&n<=20;minus.disabled=submit.disabled||(valid&&n===1);plus.disabled=submit.disabled||(valid&&n===20);weight.textContent=valid?t(fmt(n*500)+' g total · '+fmt(n)+' pack(s)',fmt(n*500)+' গ্রাম · '+fmt(n)+' প্যাক'):t('Enter 1–20 packs','১–২০ প্যাক লিখুন');}
    function changeQty(delta){if(submit.disabled)return;const n=Number(qty.value);qty.value=String(Math.max(1,Math.min(20,(Number.isFinite(n)?Math.trunc(n):1)+delta)));qty.dispatchEvent(new Event('input',{bubbles:true}));qty.dispatchEvent(new Event('change',{bubbles:true}));updateQty();}
    minus.onclick=()=>changeQty(-1);plus.onclick=()=>changeQty(1);qty.addEventListener('input',updateQty);qty.addEventListener('change',updateQty);form.addEventListener('reset',()=>setTimeout(updateQty,0));
    $('orderName').autocomplete='name';$('orderPhone').autocomplete='tel';$('orderPhone').inputMode='tel';$('orderAddress').autocomplete='street-address';
    // Show verified existing totals before the address fields. Do not calculate a competing quote.
    const summary=el('div','pt-early-summary');summary.setAttribute('role','status');
    const sumLabel=el('span','',t('Estimated total','আনুমানিক মোট')), sumValue=el('strong',''), sumNote=el('small','');summary.append(sumLabel,sumValue,sumNote);
    function renderSummary(){
      const known=validPrice(product.value)&&Number.isInteger(Number(qty.value))&&Number(qty.value)>=1&&Number(qty.value)<=20;
      const ready=known&&!!city.value&&total.textContent.trim()!=='—';
      sumValue.textContent=ready?total.textContent.trim():known?subtotal.textContent.trim():'—';
      sumLabel.textContent=ready?t('Estimated total','আনুমানিক মোট'):t('Product subtotal','পণ্যের মূল্য');
      sumNote.textContent=!known?t('Select an available tea and quantity','চা ও পরিমাণ নির্বাচন করুন'):!city.value?t('Select city to include delivery','ডেলিভারি চার্জ জানতে জেলা নির্বাচন করুন'):ready?t('Delivery: ','ডেলিভারি: ')+delivery.textContent.trim():t('Delivery charge unavailable','ডেলিভারি চার্জ পাওয়া যাচ্ছে না');
    }
    // Mobile layout only: move existing groups (not clones) so events, IDs and validation stay intact.
    const movable=[group('orderProduct'),group('orderQuantity'),group('orderCity')];
    const anchors=movable.map(node=>{const anchor=document.createComment('pt-original-position');node.before(anchor);return anchor;});
    function layout(){if(media.matches){const first=group('orderName');for(const node of movable)form.insertBefore(node,first);form.insertBefore(summary,first);}else{movable.forEach((node,i)=>anchors[i].after(node));summary.remove();}}
    media.addEventListener('change',layout);layout();
    // Coupon remains accessible; no change to its API or validity checks.
    const coupon=group('orderCoupon');if(coupon){const disclosure=el('details','pt-coupon-details');disclosure.append(el('summary','',t('Have a coupon?','কুপন আছে?')));coupon.before(disclosure);disclosure.append(coupon);$('orderCoupon').addEventListener('input',()=>{disclosure.open=true;});}
    const done=el('button','pt-continue-shopping',t('Continue shopping','কেনাকাটা চালিয়ে যান'));done.type='button';done.onclick=()=>closeOrder();success.append(done);
    error.setAttribute('role','alert');success.setAttribute('role','status');title.tabIndex=-1;
    const focusable='button:not([disabled]),a[href],input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary,iframe,[tabindex="0"]';
    let wasOpen=false, previousFocus=null, sawSuccess=false, sawError=false;
    form.addEventListener('submit',()=>{sawError=false;},{capture:true});
    function visible(node){return !!node.getClientRects().length&&getComputedStyle(node).visibility!=='hidden';}
    function syncModal(){
      renderBar();const open=modal.classList.contains('show');
      if(open&&!wasOpen){previousFocus=document.activeElement;box.scrollTop=0;title.focus({preventScroll:true});}
      if(!open&&wasOpen&&previousFocus?.isConnected&&visible(previousFocus))previousFocus.focus({preventScroll:true});
      wasOpen=open;
      const ok=success.classList.contains('show'), bad=error.classList.contains('show');
      modal.classList.toggle('pt-checkout-complete',ok);
      if(open&&ok&&!sawSuccess){box.scrollTop=0;done.focus({preventScroll:true});}
      if(open&&bad&&!sawError){box.scrollTop=0;}
      sawSuccess=ok;sawError=bad;
    }
    modal.addEventListener('keydown',e=>{if(e.key!=='Tab'||!modal.classList.contains('show'))return;const items=Array.from(box.querySelectorAll(focusable)).filter(visible);if(!items.length)return;const first=items[0],last=items[items.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===title)){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
    const state=new MutationObserver(syncModal);for(const node of [modal,stock,success,error])state.observe(node,{attributes:true,attributeFilter:['class']});
    const values=new MutationObserver(()=>{renderBar();renderSummary();});for(const node of [product,total,subtotal,delivery])values.observe(node,{subtree:true,childList:true,characterData:true,attributes:node===product,attributeFilter:node===product?['disabled','data-price']:undefined});
    new MutationObserver(updateQty).observe(submit,{attributes:true,attributeFilter:['disabled']});
    form.addEventListener('input',renderSummary);form.addEventListener('change',renderSummary);form.addEventListener('reset',()=>setTimeout(renderSummary,0));
    document.body.classList.add('pt-mobile-purchase-ready');renderBar();updateQty();renderSummary();syncModal();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
