// /about and /insights. About copy lives in mock-cms.json > ABOUT_CONTENT (shared with index.php).
import {loadPublicContent,loadInsights} from './visionmate-content.js?v=film2-20261225';
const base=new URL(document.baseURI).pathname.replace(/\/$/,'');
const url=p=>base+p, img=n=>new URL('./'+n,import.meta.url).href;
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const br=v=>esc(v).replace(/\n/g,'<br>');
const arrow='<span aria-hidden="true">↗</span>';
const companyKeys=['legal_name','representative_name','business_number','company_address','company_seoul_address','company_phone','company_mobile','company_email','privacy_officer'];
const contactLink=(key,v)=>key==='company_email'?`<a href="mailto:${esc(v)}">${esc(v)}</a>`:/phone|mobile/.test(key)?`<a href="tel:${esc(v.replace(/-/g,''))}">${esc(v)}</a>`:esc(v);

function aboutHTML(page,a,settings){
 const rows=settings.company_info_enabled==='true'?companyKeys.filter(k=>settings[k+'_visible']==='true'&&settings[k]?.trim()):[];
 return `<section class="ab-hero"><div class="mk-wrap"><h1>${br(page.title)}</h1><p>${esc(page.description)}</p></div></section>
 <div class="mk-wrap"><a class="ab-photo" href="${url('/3d-space')}"><img src="${img(a.photo[0])}" alt="${esc(a.photo[1])}" width="1280" height="720" fetchpriority="high"><span>${esc(a.photo[2])} <i aria-hidden="true">→</i></span></a></div>
 <section class="mk-section ab-founder"><div class="mk-wrap"><h2>${br(a.visionTitle)}</h2><div>${a.visionBody.split('\n').map(t=>`<p>${esc(t)}</p>`).join('')}<p class="ab-sign">${esc(a.sign)}</p></div></div></section>
 <section class="mk-section ab-work"><div class="mk-wrap"><h2>${br(a.workTitle)}</h2><div class="ab-work-list">${a.work.map(w=>`<a href="${url(w[3])}"><img src="${img(w[2])}" alt="" width="640" height="400" loading="lazy"><div><h3>${esc(w[0])}</h3><p>${esc(w[1])}</p></div><b aria-hidden="true">→</b></a>`).join('')}</div></div></section>
 <section class="mk-section ab-owned"><div class="mk-wrap"><div class="mk-section-head"><h2>${br(a.ownedTitle)}</h2><p>${esc(a.ownedLead)}</p></div><div class="ab-owned-grid">${a.owned.map(o=>`<a href="${esc(o[3])}" target="_blank" rel="noopener"><img src="${img(o[2])}" alt="${esc(o[0])} 화면" width="1200" height="750" loading="lazy"><b>${esc(o[0])} ${arrow}</b><span>${esc(o[1])}</span></a>`).join('')}</div></div></section>
 <section class="mk-section ab-way"><div class="mk-wrap"><h2>${br(a.wayTitle)}</h2><ol class="sv-steps ab-steps">${a.cards.map((c,i)=>`<li><span>${i+1}</span><h3>${esc(c.title)}</h3><p>${esc(c.description)}</p></li>`).join('')}</ol></div></section>
 ${rows.length?`<section class="mk-section ab-company" id="company"><div class="mk-wrap"><h2>${esc(a.companyTitle)}</h2><dl>${rows.map(k=>`<div><dt>${esc(a.companyLabels[k])}</dt><dd>${contactLink(k,settings[k])}</dd></div>`).join('')}</dl></div></section>`:''}
 <section class="mk-section mk-faq"><div class="mk-wrap"><h2>${esc(a.faqTitle)}</h2><div class="mk-faq-list">${a.faq.map(f=>`<details><summary>${esc(f.question)}<span aria-hidden="true">+</span></summary><p>${esc(f.answer)}</p></details>`).join('')}</div></div></section>`;
}
export async function renderAbout(root,bind,closing){
 const data=await loadPublicContent();if(!root.isConnected)return;
 const page=data.pages.find(p=>p.slug==='about');
 root.classList.add('vm-marketing','ab-page');root.innerHTML=aboutHTML(page,JSON.parse(data.sections.ABOUT_CONTENT),data.settings)+closing;bind(root);
}

const STEP=12;
const day=v=>{const d=new Date(v);return isNaN(d)?'':`${d.getFullYear()}. ${d.getMonth()+1}. ${d.getDate()}.`;};
const card=(p,first)=>`<a class="in-card${first?' in-first':''}" href="${esc(p.sourceUrl)}" target="_blank" rel="noopener"><figure>${p.image?`<img src="${esc(first?p.imageLarge||p.image:p.image)}" alt="" width="768" height="432" ${first?'fetchpriority="high"':'loading="lazy"'}>`:''}</figure><div><p class="in-meta"><b>${esc(p.source||'트렌드메이트')}</b><time>${day(p.publishedAt)}</time></p><h2>${esc(p.title)}</h2>${first?`<p class="in-excerpt">${esc(p.excerpt)}</p>`:''}</div></a>`;
export async function renderInsights(root,bind,closing){
 const data=await loadPublicContent();if(!root.isConnected)return;
 const page=data.pages.find(p=>p.slug==='insights');let posts=data.insights,source='',query='',limit=STEP+1;
 root.classList.add('vm-marketing','in-page');
 root.innerHTML=`<section class="ab-hero"><div class="mk-wrap"><h1>${br(page.title)}</h1><p>${esc(page.description)}</p></div></section>
 <section class="in-body"><div class="mk-wrap"><div class="in-tools"><div class="in-picks" role="group" aria-label="매거진 고르기">${['','트렌드메이트','디깅매거진'].map(s=>`<button type="button" data-source="${s}" aria-pressed="${!s}">${s||'전체'}</button>`).join('')}</div><label><span class="in-sr">글 제목 검색</span><input type="search" placeholder="제목으로 찾기" autocomplete="off"></label></div><p class="in-sr" role="status"></p><div class="in-grid"></div><div class="in-more"><button type="button">글 더 보기 <span aria-hidden="true">+</span></button></div></div></section>${closing}`;
 const grid=root.querySelector('.in-grid'),more=root.querySelector('.in-more'),status=root.querySelector('[role=status]');
 const draw=()=>{const q=query.trim().toLowerCase(),list=posts.filter(p=>(!source||(p.source||'트렌드메이트')===source)&&(!q||`${p.title} ${p.excerpt}`.toLowerCase().includes(q)));
  grid.innerHTML=list.length?list.slice(0,limit).map((p,i)=>card(p,i===0&&!q)).join(''):'<p class="in-none">찾는 글이 없습니다. 다른 단어로 찾아보세요.</p>';more.hidden=list.length<=limit;status.textContent=q||source?`글 ${list.length}개`:'';};
 root.querySelectorAll('[data-source]').forEach(b=>b.addEventListener('click',()=>{source=b.dataset.source;limit=STEP+1;root.querySelectorAll('[data-source]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw();}));
 root.querySelector('input').addEventListener('input',e=>{query=e.target.value;limit=STEP+1;draw();});
 more.querySelector('button').addEventListener('click',()=>{const seen=grid.children.length;limit+=STEP;draw();grid.children[seen]?.focus({preventScroll:true});});
 draw();bind(root);
 loadInsights().then(fresh=>{if(fresh.length&&root.isConnected&&(fresh[0].id!==posts[0]?.id||fresh.length!==posts.length)){posts=fresh;draw();}}).catch(()=>{});
}
