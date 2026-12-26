{const $=i=>document.getElementById(i),KEY='reach-catalog-1',esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let S={p:{},n:''};try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.p)S=x}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const chip=(id,t,one)=>`<button class="chip" data-k="${id}"${one?` data-one="${one}"`:''} aria-pressed="false">${esc(t)}</button>`;
const pick=id=>`<button class="pick" data-k="${id}" aria-pressed="false"></button>`;
[0,1].forEach(r=>{const a=SITES.filter((_,i)=>i%2==r).map(s=>`<img src="img/${s[0]}.jpg" alt="" width="330" height="206">`).join('');$('w'+(r+1)).innerHTML=a+a});
$('nowc').innerHTML=NOW.map((t,i)=>chip('now:'+i,t)).join('');
const F=[['all','الكل'],['s','سوشيال ميديا'],['w','تصميم مواقع'],['light','فاتح'],['dark','داكن'],['bold','جريء'],['3d','ثلاثي الأبعاد']];
$('flt').innerHTML=F.map(([k,t],i)=>`<button class="chip" data-f="${k}" aria-pressed="${!i}">${t}</button>`).join('');
$('sc').innerHTML=SITES.map(s=>`<article class="card" data-t="${s[3]} ${s[4].join(' ')}"><a class="shot" href="${s[2]}" target="_blank" rel="noopener"><img src="img/${s[0]}.jpg" alt="الصفحة الأولى من موقع ${s[1]}" loading="lazy" width="960" height="600"></a><div class="b"><div class="t"><h3 class="ltr">${s[1]}</h3><span>${s[3]=='s'?'سوشيال ميديا':'تصميم مواقع'}</span></div><p class="why">${s[7]}</p><div class="sw">${s[5].map(c=>`<i style="background:${c}"></i>`).join('')}<span class="ltr">${s[6]}</span></div><div class="lbl">أعجبني فيه:</div><div class="chips">${s[9].map((t,i)=>chip('site:'+s[0]+':'+i,t)).join('')}</div><p class="src">${s[8]}</p>${pick('site:'+s[0])}</div></article>`).join('');
const D={};
$('mg').innerHTML=GROUPS.map(([g,l])=>`<div class="grp"><h3>${g}</h3><div class="cards">${l.map(d=>{D[d[0]]=d;return `<article class="card"><div class="dem${d[8]?' lt':''}" data-d="${d[0]}" role="img" aria-label="مثال متحرك: ${d[1]}"></div><div class="b"><div class="t"><h3>${d[1]}</h3><span class="ltr">${d[2]}</span></div><p class="why">${d[5]}</p><p class="src">مكانها المناسب: ${d[6]}</p><p class="src"><a href="${d[4]}" target="_blank" rel="noopener">الأصل: <span class="ltr">${d[3]}</span></a>${d[2]=='Animmaster'?'، مكتبة مدفوعة':''}</p>${pick('mo:'+d[0])}</div></article>`}).join('')}</div></div>`).join('');
$('sp').innerHTML=SPECS.map(([id,h,p,one,o])=>`<div role="group" aria-label="${h}"><h3>${h}</h3><p>${p}</p><div class="chips">${o.map((t,i)=>chip('sp:'+id+':'+i,t,one&&id)).join('')}</div></div>`).join('');
const text=()=>{const P=S.p,o=['اختيارات موقع ريتش الجديد'];const add=(h,l)=>{if(l.length)o.push('',h,...l.map(x=>'- '+x))};
add('لم يعجبني في التصميم الحالي:',NOW.filter((_,i)=>P['now:'+i]));
add('مواقع أعجبتني:',SITES.flatMap(s=>{const a=s[9].filter((_,i)=>P['site:'+s[0]+':'+i]),w=P['site:'+s[0]];return w||a.length?[s[1]+(w?' (الموقع كاملًا)':'')+(a.length?': '+a.join('، '):'')]:[]}));
add('حركات أعجبتني:',GROUPS.flatMap(g=>g[1]).filter(d=>P['mo:'+d[0]]).map(d=>`${d[1]} (${d[2]}: ${d[3]})`));
add('المواصفات:',SPECS.flatMap(([id,h,,,l])=>{const a=l.filter((_,i)=>P['sp:'+id+':'+i]);return a.length?[h.replace('؟','')+': '+a.join('، ')]:[]}));
if(S.n.trim())o.push('','ملاحظات:',S.n.trim());return o.join('\n')};
const paint=()=>{document.querySelectorAll('[data-k]').forEach(b=>{const on=!!S.p[b.dataset.k];b.setAttribute('aria-pressed',on);if(b.className=='pick')b.textContent=on?'تم الاختيار':b.dataset.k[0]=='s'?'أعجبني الموقع كاملًا':'أريد هذه الحركة'});
const n=Object.keys(S.p).length;$('cnt').textContent=n?`عدد اختياراتك: ${n}`:'لم تختر شيئًا بعد'};
document.addEventListener('click',e=>{const b=e.target.closest('[data-k]'),f=e.target.closest('[data-f]');
if(b){const k=b.dataset.k,on=S.p[k];if(b.dataset.one)for(const x in S.p)if(x.startsWith('sp:'+b.dataset.one+':'))delete S.p[x];if(on)delete S.p[k];else S.p[k]=1;save();paint()}
if(f){document.querySelectorAll('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x==f));document.querySelectorAll('#sc .card').forEach(c=>c.hidden=f.dataset.f!='all'&&!c.dataset.t.split(' ').includes(f.dataset.f));$('sc').scrollLeft=0}});
$('note').value=S.n;$('note').addEventListener('input',e=>{S.n=e.target.value;save()});
const dlg=$('dlg');$('open').onclick=()=>{const has=Object.keys(S.p).length||S.n.trim(),t=has?text():'لم تختر شيئًا بعد. اضغط على موقع أو حركة أو مواصفة لتظهر هنا.';$('out').textContent=t;$('wa').href='https://wa.me/?text='+encodeURIComponent(text());$('wa').hidden=$('copy').hidden=$('clr').hidden=!has;$('copy').textContent='نسخ';$('clr').textContent='مسح الكل';dlg.showModal()};
$('cls').onclick=()=>dlg.close();
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(text());$('copy').textContent='تم النسخ'}catch(e){getSelection().selectAllChildren($('out'));$('copy').textContent='حدّدنا النص، انسخه يدويًا'}};
$('clr').onclick=e=>{if(e.target.textContent=='مسح الكل'){e.target.textContent='اضغط مرة ثانية للتأكيد';return}S={p:{},n:''};$('note').value='';save();paint();dlg.close()};
// demos run only while on screen
const live=new Map(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let raf=0;
const start=el=>{if(live.has(el))return;el.textContent='';const st={t0:performance.now(),m:null};st.f=D[el.dataset.d][7](el);live.set(el,st);if(!raf)raf=requestAnimationFrame(loop)};
const stop=el=>{if(!live.has(el))return;live.delete(el);if(el._off){el._off();el._off=null}el.textContent=''};
const loop=n=>{live.forEach((s,el)=>{if(s.f)s.f((n-s.t0)/1000,s.m)});raf=live.size?requestAnimationFrame(loop):0};
const demoIO=new IntersectionObserver(es=>es.forEach(e=>{const el=e.target;if(!e.isIntersecting)stop(el),calm&&el.append(btn(el));else if(!calm)start(el)}),{rootMargin:'40px'});
const btn=el=>{const b=document.createElement('button');b.className='play';b.textContent='تشغيل المثال';b.onclick=()=>start(el);return b};
const init=()=>document.querySelectorAll('.dem').forEach(el=>{if(calm)el.append(btn(el));demoIO.observe(el);
const mv=e=>{const s=live.get(el);if(s){const r=el.getBoundingClientRect();s.m={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}}},no=()=>{const s=live.get(el);if(s)s.m=null};
el.addEventListener('pointermove',mv);el.addEventListener('pointerdown',mv);el.addEventListener('pointerleave',no);el.addEventListener('pointercancel',no)});
paint();if(document.readyState=='complete')init();else addEventListener('load',init)}
