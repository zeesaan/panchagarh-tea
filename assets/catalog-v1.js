/* Shared live catalogue helpers. Never invent stock, prices or product reviews. */
(()=>{'use strict';
 const api='https://panchagarh-tea-api.zeesaaniqbal.workers.dev',bn=/^bn(?:-|$)/i.test(document.documentElement.lang),t=(en,b)=>bn?b:en;
 const ids={'Premium Black Tea':'premium-black-tea','Premium Green Tea':'premium-green-tea','Orthodox Tea':'orthodox-tea','Herbal Tea':'herbal-tea'};
 const fmt=n=>'৳'+n.toLocaleString(bn?'bn-BD':'en-BD',{maximumFractionDigits:2});
 const status=p=>p?.stock===null||p?.stock===undefined?t('Stock not verified','স্টক যাচাই হয়নি'):p.available?t('Available to order','অর্ডার করা যাবে'):t('Out of stock','স্টক নেই');
 function renderAvailability(name,p,slug){
  const card=document.getElementById(slug);if(!card)return;card.dataset.catalogAvailable=String(p.available);
  const availability=card.querySelector('.availability');if(availability){availability.textContent=status(p);availability.classList.toggle('unavailable',!p.available);}
  const button=card.querySelector('.product-order-btn');if(button){
   const text=p.available?t('Order Now','এখনই অর্ডার করুন'):p.stock===null?t('Check price and stock','স্টক ও মূল্য যাচাই করুন'):t('Out of stock','স্টক নেই');
   button.classList.toggle('out-of-stock-btn',!p.available&&p.stock!==null);
   button.setAttribute('aria-label',text);button.replaceChildren(document.createTextNode(text+' '));
   const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent=p.stock!==null&&!p.available?'×':'→';button.append(arrow);
  }
 }
 function stockMessage(name,p){
  const modal=document.getElementById('stockModal'),title=document.getElementById('stockTitle'),product=document.getElementById('stockProductName');if(!modal||!title||!product)return;
  const unknown=p?.stock===null||p?.stock===undefined;
  title.textContent=unknown?t('Unable to verify price or stock','মূল্য বা স্টক যাচাই করা যায়নি'):t('Currently out of stock','বর্তমানে স্টক নেই');
  const paragraph=product.closest('p');if(paragraph){paragraph.replaceChildren(product,document.createTextNode(unknown?t(' — please try again or contact us to check availability.',' — আবার চেষ্টা করুন অথবা আমাদের সাথে যোগাযোগ করুন।'):t(' is currently unavailable. Contact us to ask about the next stock.',' বর্তমানে স্টকে নেই। পরবর্তী স্টকের তথ্য জানতে যোগাযোগ করুন।')));}
  let link=modal.querySelector('[data-catalog-contact]');if(!link){link=document.createElement('a');link.href='https://wa.me/8801601006767';link.setAttribute('data-catalog-contact','');link.style.cssText='display:inline-block;margin:0 0 15px;text-decoration:underline';link.textContent=t('Contact us on WhatsApp','WhatsApp-এ যোগাযোগ করুন');modal.querySelector('.stock-close')?.before(link);}
 }
 function imageURL(id,item){return typeof id==='string'&&/^[a-f0-9]{24}$/i.test(id)&&/^[a-f0-9-]{36}$/i.test(item?.photoVersion||'')?api+'/api/public/products/'+id+'/photo?v='+encodeURIComponent(item.photoVersion):'https://panchagarhtea.com/assets/tea-product.webp';}
 function parseProduct(items,name){const matches=items.filter(x=>x?.name===name);const item=matches.length===1?matches[0]:null;const price=item?.effectivePrice;if(!item||typeof item._id!=='string'||!/^[a-f0-9]{24}$/i.test(item._id)||typeof price!=='number'||!Number.isFinite(price)||price<=0)return null;return {price,stock:Number.isSafeInteger(item.stock)&&item.stock>=0?item.stock:null,available:Number.isSafeInteger(item.stock)&&item.stock>0&&item.available!==false};}
 function guideRow(slug,p){
  const half=document.getElementById('pt-price-'+slug+'-500'),full=document.getElementById('pt-price-'+slug+'-1000');if(!half||!full)return;
  half.textContent=p?fmt(p.price):t('Price unavailable','দাম পাওয়া যায়নি');full.textContent=p?fmt(p.price*2):t('Price unavailable','দাম পাওয়া যায়নি');
  const cell=half.parentElement.lastElementChild;if(cell){let label=cell.querySelector('[data-stock-status]');if(!label){label=document.createElement('small');label.style.display='block';label.setAttribute('data-stock-status','');cell.append(label);}label.textContent=status(p);}
 }
 let pending;
 async function refreshGuide(){if(pending)return pending;pending=(async()=>{const c=new AbortController(),timer=setTimeout(()=>c.abort(),10000);try{const r=await fetch(api+'/api/public/products',{cache:'no-store',credentials:'omit',signal:c.signal});if(!r.ok)throw Error('Catalogue unavailable');const data=await r.json();if(data.success!==true||!Array.isArray(data.products))throw Error('Invalid catalogue');for(const [name,slug] of Object.entries(ids))guideRow(slug,parseProduct(data.products,name));}catch{for(const slug of Object.values(ids))guideRow(slug,null);}finally{clearTimeout(timer);}})().finally(()=>pending=null);return pending;}
 function init(){if(!document.getElementById('pt-price-premium-black-tea-500'))return;refreshGuide();setInterval(()=>{if(!document.hidden)refreshGuide();},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshGuide();});}
 window.PanchagarhCatalog=Object.freeze({renderAvailability,stockMessage,imageURL,parseProduct,refreshGuide});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
