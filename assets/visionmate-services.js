// Stand-alone pages for /3d-space and /online-popup. Copy lives in mock-cms.json > servicePages (shared with index.php).
import {loadPublicContent} from './visionmate-content.js?v=svc-20261225';
const base=new URL(document.baseURI).pathname.replace(/\/$/,'');
const url=p=>base+p, img=n=>new URL('./'+n,import.meta.url).href;
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const br=v=>esc(v).replace(/\n/g,'<br>');
const arrow='<span aria-hidden="true">↗</span>';
const ask=(p,cls='mk-button')=>`<a class="${cls}" href="${url('/contact')}?service=${p.service}">${esc(p.cta)}${arrow}</a>`;
const poster=t=>img(`tour-${t.id}.webp`);

function html(p,slug){
 const first=p.tours[0],many=p.tours.length>1;
 return `<section class="sv-hero"><div class="mk-wrap sv-hero-copy"><div><p class="sv-name">${esc(p.kicker)}</p><h1>${br(p.title)}</h1></div><div><p>${esc(p.lead)}</p><div class="sv-actions">${ask(p)}<a class="mk-link" href="#sv-view">${many?'촬영한 공간 걸어보기':'팝업에 입장해 보기'} <span aria-hidden="true">↓</span></a></div></div></div></section>
 <section class="sv-view" id="sv-view"><div class="mk-wrap"><div class="sv-view-head"><h2>${br(p.viewTitle)}</h2><p>${esc(p.viewLead)}</p></div>
 <div class="sv-stage"><button type="button" class="sv-poster"><img src="${poster(first)}" alt="" width="1440" height="810" fetchpriority="high"><span class="sv-enter"><b></b><i aria-hidden="true">→</i></span></button></div>
 <div class="sv-bar">${many?`<div class="sv-picks" role="group" aria-label="둘러볼 공간 고르기">${p.tours.map((t,i)=>`<button type="button" data-tour="${i}" aria-pressed="${i===0}"><img src="${poster(t)}" alt="" width="96" height="60" loading="lazy"><span>${esc(t.name)}</span></button>`).join('')}</div>`:''}<div class="sv-now"><p aria-live="polite"></p><a class="mk-link" target="_blank" rel="noopener">새 탭에서 크게 보기 ${arrow}</a></div></div></div></section>
 <section class="mk-section"><div class="mk-wrap"><h2>${br(p.whenTitle)}</h2><div class="sv-when">${p.when.map(w=>`<article><b>${esc(w[0])}</b><h3>${esc(w[1])}</h3><p>${esc(w[2])}</p></article>`).join('')}</div></div></section>
 <section class="mk-section sv-feature ${p.featureImage[3]>p.featureImage[2]?'is-tall':''}"><div class="mk-wrap"><figure><img src="${img(p.featureImage[0])}" alt="${esc(p.featureImage[1])}" width="${p.featureImage[2]}" height="${p.featureImage[3]}" loading="lazy"></figure><div><h2>${br(p.featureTitle)}</h2><p class="sv-feature-lead">${esc(p.featureLead)}</p><dl>${p.features.map(f=>`<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl><p class="sv-note">${esc(p.featureNote)}</p><a class="mk-link" href="${esc(p.featureLink[1])}" target="_blank" rel="noopener">${esc(p.featureLink[0])} ${arrow}</a></div></div></section>
 <section class="mk-section"><div class="mk-wrap"><h2>이렇게 진행합니다.</h2><ol class="sv-steps">${p.steps.map((s,i)=>`<li><span>${i+1}</span><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></li>`).join('')}</ol></div></section>
 <section class="sv-price"><div class="mk-wrap"><div><h2>제작 비용</h2><strong>${esc(p.price)}</strong><small>${esc(p.priceNote)}</small>${ask(p)}</div><dl><p>견적은 이 세 가지에 따라 달라집니다.</p>${p.priceItems.map(f=>`<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl></div></section>
 <section class="mk-section mk-faq"><div class="mk-wrap"><h2>상담 전에 많이 확인하는 것</h2><div class="mk-faq-list">${p.faq.map(f=>`<details><summary>${esc(f[0])}<span aria-hidden="true">+</span></summary><p>${esc(f[1])}</p></details>`).join('')}</div>
 <a class="sv-other" href="${url('/'+p.other[0])}"><span><b>${esc(p.other[1])}</b>${esc(p.other[2])}</span><i>${esc(p.other[3])} →</i></a></div></section>
 <section class="mk-section sv-closing"><div class="mk-wrap"><h2>${br(p.closing)}</h2><div><p>${esc(p.closingLead)}</p>${ask(p)}<div class="mk-direct"><a href="tel:07049143588">070-4914-3588</a><a href="mailto:visionmatebiz@gmail.com">visionmatebiz@gmail.com</a></div></div></div></section>`;
}
function bindView(root,p){
 const stage=root.querySelector('.sv-stage'),button=stage.querySelector('.sv-poster'),picture=button.querySelector('img'),label=button.querySelector('b'),note=root.querySelector('.sv-now p'),link=root.querySelector('.sv-now a'),picks=[...root.querySelectorAll('[data-tour]')];
 let now=p.tours[0];
 const show=t=>{now=t;stage.querySelector('iframe')?.remove();button.hidden=false;picture.src=poster(t);label.textContent=t.name+' 들어가기';note.textContent=t.note;link.href=t.url;picks.forEach(b=>b.setAttribute('aria-pressed',String(p.tours[b.dataset.tour]===t)));};
 // The 3D viewer is heavy, so it only loads after a visitor asks for it.
 button.addEventListener('click',()=>{const frame=document.createElement('iframe');frame.title=now.name+' 둘러보기';frame.allow='fullscreen; autoplay; xr-spatial-tracking; gyroscope; accelerometer';frame.allowFullscreen=true;frame.src=now.url+(now.url.includes('matterport')?'&play=1&lang=ko':'');button.hidden=true;stage.append(frame);frame.focus();});
 picks.forEach(b=>b.addEventListener('click',()=>show(p.tours[b.dataset.tour])));
 show(now);
}
export async function renderService(root,bind){
 const slug=root.dataset.service,data=await loadPublicContent(),p=data.servicePages?.[slug];
 if(!p||!root.isConnected)return;
 root.classList.add('vm-marketing','sv-page');root.innerHTML=html(p,slug);bindView(root,p);bind(root);
}
