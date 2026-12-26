const $ = i => document.getElementById(i), all = (q, r = document) => [...r.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------- Words ----------
const AR = {
  skip: 'انتقل إلى الخدمات', n1: 'خدماتنا', n2: 'طريقة عملنا', n3: 'من نحن', cta: 'ابدأ مشروعك', n4: 'تواصل معنا', menuL: 'القائمة', s1: 'مقهى', s2: 'عيادة', s3: 'معرض',
  h1: 'التقط الصورة، والباقي علينا.', lead: 'إدارة حسابات وتصوير وتصميم للعلامات التجارية في البحرين والخليج.',
  shut: 'التقط الصورة', shutL: 'التقط الصورة', lamp: 'حرّك الإضاءة', print: 'شاهد ماذا تصبح', behind: 'خلف كل منشور، موقع تصوير كامل.',
  wallH: 'صورة واحدة. ثماني خدمات.', wallP: 'هذه هي الصورة من موقع التصوير في الأعلى. التقط غيرها ويتغير كل ما هنا معها، لأن كل خدمة تنطلق من الفكرة نفسها.',
  j1: 'الخطط التسويقية', j1p: 'من نخاطب، وماذا نقول، وفي أي يوم ننشر.', j2: 'تصوير الفيديو', j2p: 'ينقل فريقنا موقع التصوير إلى مطبخك أو عيادتك أو معرضك.',
  j3: 'صناعة المحتوى', j3p: 'نكتب النص مرتين، مرة لكل لغة، ولا نترجمه حرفياً.', j4: 'التصميم الجرافيكي', j4p: 'تصميم واحد، مرسوم بإتقان لكل مقاس يظهر فيه.',
  j5: 'تحريك الفيديو', j5p: 'منتجك وهو يتحرك. اسحب شريط الزمن.', playL: 'تشغيل أو إيقاف', tlL: 'شريط الزمن', j6: 'فيديو إنفوجرافيك', j6p: 'خطوات يفهمها عميلك في ثوانٍ.',
  j7: 'إدارة حسابات التواصل', j7p: 'ننشر ونجيب جمهورك بنبرة علامتك.', j8: 'تحسين محركات البحث', j8p: 'ليجدك من يبحث عنك فعلاً.',
  note: 'المنتجات والنصوص والتعليقات في هذه الصفحة نماذج توضيحية وليست أعمالاً لعملاء.', monH: 'كيف يسير الشهر معنا',
  m1: 'نستمع', m1p: 'ندرس من يتابع قطاعك، وما الذي يتفاعل معه، ومتى يكون متصلاً.', m2: 'نخطط', m2p: 'تعتمد تقويماً بأيام النشر والأفكار والنصوص قبل أن نبدأ التنفيذ.',
  m3: 'ننفّذ', m3p: 'ينتج مصورونا ومصممونا وكتّابنا كل منشور وفيديو وإعلان.', m4: 'نجيب', m4p: 'ننشر في الموعد، ونرد على جمهورك، وننقل النتائج إلى خطة الشهر التالي.',
  quote: 'المهارات الصحيحة تحوّل جمهوراً غير مهتم إلى عملاء مدى الحياة.', ceo: 'المهدي حسين', ceoR: 'المدير العام، ريتش بلس ميديا',
  v: 'رؤيتنا', vp: 'أن نبني صورة ذهنية قوية لكل علامة نحملها، ونحوّلها إلى ولاء.', g: 'هدفنا', gp: 'أن نتصدر وكالات منطقتنا، ونساعد كل عميل على نيل أكبر حصة ممكنة من سوقه.',
  endH: 'والآن، أحضر لنا منتجك الحقيقي.', endP: 'أخبرنا ماذا تبيع ومن يجب أن يراه، ونعود إليك بخطة لحساباتك: المحتوى والتصوير والإعلانات.', ai: 'أو اسأل Reach AI أولاً', copy: '© 2026 ريتش بلس ميديا، البحرين'
};
const EN = { menuL: 'Menu', shutL: 'Take the photo', playL: 'Play or pause', tlL: 'Timeline' };
all('[data-i]').forEach(e => EN[e.dataset.i] ??= e.textContent);

const SETS = {
  coffee: { capE: 'The first cup is for the guest. The second is for the story.', capA: 'الفنجان الأول للضيف، والثاني للحكاية.',
    en: { ad: 'One more cup?', i1: 'Roast', i2: 'Simmer', i3: 'Pour', c1: 'Are you open after midnight?', c2: 'Until 2 am all week. Shall we keep a table for you?', c3: 'Yes please, four people.', c4: 'Done. See you tonight.', q: 'arabic coffee near me', t: 'Arabic coffee, poured fresh all day', td: 'Dallah for the table, dates on the side and a quiet corner to sit in.', l: ['Your brand', 'Face serum'] },
    ar: { ad: 'فنجان آخر؟', i1: 'نحمّص', i2: 'نغلي', i3: 'نصب', c1: 'هل تفتحون بعد منتصف الليل؟', c2: 'حتى الثانية صباحاً طوال الأسبوع. هل نحجز لك طاولة؟', c3: 'نعم من فضلك، أربعة أشخاص.', c4: 'تم الحجز. نراكم الليلة.', q: 'قهوة عربية قريبة مني', t: 'قهوة عربية طازجة طوال اليوم', td: 'دلة على الطاولة، وتمر إلى جانبها، وركن هادئ للجلوس.' } },
  care: { capE: 'Your skin has had a long summer. Be kind to it.', capA: 'بشرتك عاشت صيفاً طويلاً. كن لطيفاً معها.',
    en: { ad: 'Kind to skin', i1: 'Cleanse', i2: 'Two drops', i3: 'Moisturise', c1: 'Is a consultation needed first?', c2: 'Yes, it is short and the doctor answers everything. Which day suits you?', c3: 'Thursday evening?', c4: 'Thursday it is. We sent you the times.', q: 'skin clinic near me', t: 'Skin clinic, evening appointments', td: 'Meet the doctor, ask your questions and leave with a clear routine.' },
    ar: { ad: 'لطيف على بشرتك', i1: 'نظّف', i2: 'قطرتان', i3: 'رطّب', c1: 'هل أحتاج إلى استشارة أولاً؟', c2: 'نعم، وهي قصيرة ويجيب الطبيب عن كل أسئلتك. أي يوم يناسبك؟', c3: 'مساء الخميس؟', c4: 'اتفقنا على الخميس. أرسلنا لك المواعيد.', q: 'عيادة جلدية قريبة مني', t: 'عيادة جلدية بمواعيد مسائية', td: 'قابل الطبيب، واطرح أسئلتك، واخرج بروتين واضح.' } },
  room: { capE: 'You will say five minutes. You will mean an hour.', capA: 'ستقول خمس دقائق، وستبقى ساعة.',
    en: { ad: 'Sit. Stay.', i1: 'Measure', i2: 'Choose', i3: 'Delivered', c1: 'Does this come in another fabric?', c2: 'It does. Want us to bring the samples to you?', c3: 'That would be great.', c4: 'Send us your area and we will arrange it.', q: 'armchair showroom near me', t: 'Armchairs you can try before you buy', td: 'Sit in every one, pick the fabric and we bring it home for you.' },
    ar: { ad: 'اجلس وارتَح', i1: 'نقيس', i2: 'تختار', i3: 'نوصّل', c1: 'هل يتوفر بقماش آخر؟', c2: 'نعم. هل نحضر لك العينات؟', c3: 'سيكون ذلك رائعاً.', c4: 'أرسل لنا منطقتك ونرتب الزيارة.', q: 'معرض كراسي قريب مني', t: 'كراسٍ تجربها قبل أن تشتريها', td: 'اجلس على كل واحد منها، واختر القماش، ونوصله إلى منزلك.' } }
};
let lang = 'en', set = 'coffee', studio = null;

function words() {
  const d = lang === 'ar' ? AR : EN, s = SETS[set];
  all('[data-i]').forEach(e => { e.textContent = d[e.dataset.i] ?? EN[e.dataset.i]; });
  all('[data-l]').forEach(e => e.setAttribute('aria-label', d[e.dataset.l]));
  all('[data-c]').forEach(e => { e.textContent = s[e.dataset.c] ?? s[lang][e.dataset.c]; });
  const q = $('quote'), t = q.textContent; q.textContent = ''; t.split(' ').forEach((w, i) => { const x = document.createElement('span'); x.className = 'w'; x.textContent = w; q.append(i ? ' ' : '', x); });
  const days = lang === 'ar' ? ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S'], on = { 3: 'macro', 6: 'main', 10: 'wide', 13: 'top', 17: 'post', 20: 'macro', 24: 'main', 27: 'top' };
  $('cal').innerHTML = days.map(x => `<i class="d">${x}</i>`).join('') + Array.from({ length: 28 }, (_, i) => `<i class="${on[i + 1] ? '' : 'off'}">${i + 1}${on[i + 1] ? `<img data-shot="${on[i + 1]}" alt="">` : ''}</i>`).join('');
  paint();
}

// ---------- The photo, and everything made from it ----------
const shots = {}, KINDS = { main: [800, 1000], macro: [700, 700], top: [900, 1100], story: [576, 1024], post: [800, 1000], sq: [700, 700], wide: [1400, 1000] };
if (innerWidth < 760) for (const k in KINDS) KINDS[k] = KINDS[k].map(n => Math.round(n * .75));
const src = k => shots[k] || `${set}-${k}.jpg`;
const paint = () => all('[data-shot]').forEach(e => { const u = src(e.dataset.shot); if (e.getAttribute('src') !== u) e.src = u; });
let pos = 0, playing = !calm, job = 0, turned = false;
const tick = () => new Promise(r => requestAnimationFrame(r));
async function develop() {
  if (!studio) { shots && Object.keys(shots).forEach(k => delete shots[k]); paint(); return; }
  const me = ++job, view = { sq: 'main' };
  for (const k in KINDS) {
    do { await tick(); if (me !== job) return; } while (studio.S.swap);
    const [w, h] = KINDS[k], c = studio.shoot(view[k] || k, w, h), b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); if (me !== job) return;
    const old = shots[k]; shots[k] = URL.createObjectURL(b); paint(); if (old) setTimeout(() => URL.revokeObjectURL(old), 4000);
  }
  turned = false;
}
const rx = $('rc').getContext('2d'); 
function reel() { if (studio && !studio.S.swap) { studio.reel(rx, 840, 720, pos * Math.PI * 2); turned = true; } }
$('tl').addEventListener('input', e => { playing = false; icon(); pos = Math.min(.9999, e.target.value / 1000); reel(); });
const icon = () => $('play').querySelector('path').setAttribute('d', playing ? 'M5 3h4v14H5zM11 3h4v14h-4z' : 'M5 2.5v15l12-7.5z');
$('play').addEventListener('click', () => { playing = !playing; icon(); }); icon();

// ---------- On the set ----------
const lamp = $('lamp'), stage = $('stage'); let touched = false;
const aim = (x, y) => { touched = true; if (!studio) return; studio.S.tx = clamp(x, -1, 1); if (y != null) studio.S.ty = clamp(y, 0, 1); lamp.value = studio.S.tx * 100; };
lamp.addEventListener('input', () => aim(lamp.value / 100));
stage.addEventListener('pointermove', e => { if (e.pointerType === 'touch' && !e.isPrimary || e.target.closest('.kit,.pick,.print')) return; const r = stage.getBoundingClientRect(); aim((e.clientX - r.left) / r.width * 2.2 - 1.1, 1 - (e.clientY - r.top) / r.height); });
function choose(k) {
  set = k; document.body.dataset.set = k; $('print').classList.remove('in');
  all('#pick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  all('[data-c]').forEach(e => { e.textContent = SETS[k][e.dataset.c] ?? SETS[k][lang][e.dataset.c]; });
  job++; for (const n in shots) delete shots[n]; rx.clearRect(0, 0, 840, 720); paint();
  if (studio) { studio.choose(k, calm); clearTimeout(choose.t); choose.t = setTimeout(develop, calm ? 60 : 1400); }
}
$('pick').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.k !== set) choose(b.dataset.k); });
$('shut').addEventListener('click', () => {
  if (studio?.S.swap) return; touched = true; try { navigator.vibrate?.(14); } catch {} const f = $('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  $('print').classList.remove('in'); clearTimeout(choose.t); if (studio) { studio.S.tx = studio.S.lx; studio.S.ty = studio.S.ly; }
  develop(); setTimeout(() => $('print').classList.add('in'), 420);
});

// ---------- Phone menu ----------
const menu = open => { $('menu').classList.toggle('open', open); $('menu').inert = !open; $('burger').setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; };
$('burger').addEventListener('click', () => menu(!$('menu').classList.contains('open')));
$('menu').addEventListener('click', e => e.target.closest('a') && menu(false));
addEventListener('keydown', e => e.key === 'Escape' && menu(false));
matchMedia('(min-width: 821px)').addEventListener('change', () => menu(false));

// ---------- Language ----------
$('lang').addEventListener('click', () => {
  lang = lang === 'en' ? 'ar' : 'en'; const h = document.documentElement; h.lang = lang; h.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $('lang').textContent = lang === 'en' ? 'عربي' : 'English'; $('lang').lang = lang === 'en' ? 'ar' : 'en';
  words(); look(); onScroll(); if (studio) { studio.S.rtl = lang === 'ar'; label(); fit(); }
});
const label = () => studio.label(lang === 'ar' ? 'علامتك هنا' : 'Your brand', lang === 'ar' ? 'سيروم للوجه' : 'Face serum', lang === 'ar');

// ---------- What scrolling does ----------
const set$ = $('set'); let vis = true, rvis = false;
function onScroll() {
  const h = set$.offsetHeight - stage.offsetHeight, y = clamp(-(set$.getBoundingClientRect().top - stage.offsetTop) / h, 0, 1), y0 = clamp((scrollY - set$.offsetTop + 68) / h, 0, 1), t = isFinite(y) ? y0 : 0;
  if (studio) studio.S.tpull = clamp((t - .04) / .72, 0, 1);
  const a = clamp(1 - t / .2, 0, 1), b = clamp((t - .6) / .18, 0, 1);
  for (const i of ['say', 'kit', 'pick', 'print']) { $(i).style.opacity = a; $(i).inert = a < .4; }
  $('behind').style.opacity = b;
  const q = $('quote').getBoundingClientRect(), ws = all('.w', $('quote')), p = calm ? 1 : clamp((innerHeight * .86 - q.top) / (innerHeight * .5), 0, 1); ws.forEach((w, i) => w.classList.toggle('on', i / ws.length < p));
}
addEventListener('scroll', onScroll, { passive: true });
new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(stage);
new IntersectionObserver(e => { rvis = e[0].isIntersecting; }).observe($('reel'));
let seen; function look() { seen?.disconnect(); seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { all('li', $('chat')).forEach((l, i) => setTimeout(() => l.classList.add('in'), calm ? 0 : 250 + i * 650)); seen.disconnect(); } }), { threshold: .45 }); seen.observe($('chat')); }
let st = 0; if (!calm) setInterval(() => { if (rvis) { st = (st + 1) % 3; all('#steps li').forEach((l, i) => l.classList.toggle('on', i === st)); } }, 1700); else all('#steps li').forEach(l => l.classList.add('on'));

words(); look(); onScroll();
// Tell the studio how much room the words and the controls leave for the product
function fit() {
  if (!studio) return; const s = stage.getBoundingClientRect(), a = $('say').getBoundingClientRect(), k = $('kit').getBoundingClientRect();
  if (!s.height) return; studio.S.band = [(a.bottom - s.top) / s.height, (k.top - s.top) / s.height]; studio.size(stage.clientWidth, stage.clientHeight);
}
let was = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - was) / 1000); was = now;
  if (studio && (vis || studio.S.swap)) { if (!touched && !calm) { studio.S.tx = Math.sin(now / 1900) * .75; lamp.value = studio.S.tx * 100; } studio.step(dt); }
  if (rvis && !vis && studio && (playing || !turned)) { if (playing) pos = (pos + dt / 7) % 1; $('tl').value = pos * 1000; reel(); }
  requestAnimationFrame(loop);
}
try {
  const { createStudio } = await import('./studio.js'); await Promise.all(['600 40px "Instrument Sans"', '700 40px Almarai'].map(f => document.fonts.load(f, 'aع'))).catch(() => 0);
  studio = createStudio($('cv')); fit(); new ResizeObserver(fit).observe(stage); label();
  if (set !== 'coffee') studio.choose(set, true); studio.S.rtl = lang === 'ar'; onScroll(); studio.step(.001); stage.classList.add('ready'); window.studio = studio; requestAnimationFrame(loop); setTimeout(develop, 1200);
} catch (e) { studio = null; console.warn('3D studio unavailable, using still photos', e); all('.lamp').forEach(x => x.style.visibility = 'hidden'); requestAnimationFrame(loop); }
