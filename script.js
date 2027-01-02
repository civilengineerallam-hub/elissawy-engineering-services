const $=id=>document.getElementById(id);
const langBtn=$('lang'),nav=$('nav'),menu=$('menu'),viewer=$('viewer');
let current='en';
const MAIN=NUMBERS.ibrahim||NUMBERS.mohamed;
let DATA={};
function el(tag,props){return Object.assign(document.createElement(tag),props)}
function section(sec,list,items,make){
  $(sec).hidden=!items.length;$(list).replaceChildren(...items.map(make));
}
function post(it){
  const c=el('article');
  if(it.image)c.append(el('img',{src:it.image,alt:''}));
  c.append(el('h3',{textContent:it.title||''}),el('p',{textContent:it.text||''}));
  return c;
}
function video(it){
  const c=el('article'),id=(String(it.url).match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/)||[])[1];
  c.append(el('h3',{textContent:it.title||''}));
  if(id){const f=el('iframe',{src:'https://www.youtube-nocookie.com/embed/'+id,title:it.title||'video',allowFullscreen:true});c.append(f)}
  return c;
}
function doc(it){
  const c=el('article');
  c.append(el('h3',{textContent:it.title||''}),el('a',{href:it.file,target:'_blank',textContent:current==='ar'?'فتح الملف':'Open file'}));
  return c;
}
function showTab(){
  const t=document.querySelector('.tabs [aria-pressed=true]').dataset.tab;
  $('gallery').replaceChildren(...(DATA.photos||[]).filter(p=>p.tab===t&&p.image).map(p=>{
    const fig=el('figure',{className:'shot'});
    fig.append(el('img',{src:p.image,alt:p.caption||'',loading:'lazy',tabIndex:0}));
    if(p.caption)fig.append(el('figcaption',{textContent:p.caption}));
    return fig;
  }));
}
function renderPosts(){
  section('articles','articleList',DATA.articles||[],post);
  section('work','workList',DATA.projects||[],post);
  section('videos','videoList',DATA.videos||[],video);
  section('files','fileList',(DATA.files||[]).filter(f=>f.file),doc);
  showTab();
}
function setLang(lang){
  current=lang;
  const dir=lang==='ar'?'rtl':'ltr';
  document.documentElement.lang=lang;
  document.documentElement.dir=document.body.dir=dir;
  document.querySelectorAll('[data-en]').forEach(el=>el.innerHTML=el.dataset[lang]);
  document.querySelectorAll('[data-ph-en]').forEach(el=>el.placeholder=lang==='ar'?el.dataset.phAr:el.dataset.phEn);
  renderPosts();
  langBtn.textContent=lang==='en'?'العربية':'English';
  try{localStorage.setItem('lang',lang)}catch(e){}
}
langBtn.addEventListener('click',()=>setLang(current==='en'?'ar':'en'));
let saved=new URLSearchParams(location.search).get('lang');
try{saved=saved||localStorage.getItem('lang')}catch(e){}
if(saved==='ar')setLang('ar');
function toggleMenu(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open)}
menu.addEventListener('click',()=>toggleMenu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>toggleMenu(false)));
document.querySelectorAll('.project-card').forEach(card=>card.addEventListener('click',e=>{
  e.preventDefault();
  const img=viewer.querySelector('img');
  img.src=card.getAttribute('href');img.alt=card.querySelector('img').alt;
  viewer.showModal();
}));
viewer.addEventListener('click',e=>{if(e.target===viewer||e.target.closest('button'))viewer.close()});
$('year').textContent=new Date().getFullYear();
$('quoteForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const form=e.target,btn=form.querySelector('[type=submit]')||form.querySelector('button'),out=$('formStatus');
  const say=(ar,en)=>out.textContent=current==='ar'?ar:en;
  btn.disabled=true;say('جاري الإرسال...','Sending...');
  try{
    const r=await fetch('/api/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
    if(!r.ok)throw 0;
    form.reset();say('وصلنا طلبك، وهنتواصل معاك.','We received your request and will contact you.');
  }catch(err){say('الطلب ما اتبعتش. كلمنا على واتساب من الزرار تحت.','Not sent. Please contact us on WhatsApp.')}
  btn.disabled=false;
});
[['wa1',NUMBERS.ibrahim],['wa2',NUMBERS.mohamed]].forEach(([id,n])=>{
  const a=$(id);
  if(n){a.href='https://wa.me/'+n;a.textContent='+'+n;a.dir='ltr'}else a.textContent='—';
});
document.querySelectorAll('.consult').forEach(a=>a.href='https://wa.me/'+MAIN+'?text='+encodeURIComponent('أريد استشارة هندسية أونلاين'));
renderPosts();
[['.wa-boss',NUMBERS.ibrahim],['.wa-tech',NUMBERS.mohamed]].forEach(([c,n])=>document.querySelector(c).href='https://wa.me/'+n);
document.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.tabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  showTab();
}));
const zoom=e=>{if(e.target.matches('.shot img')){viewer.querySelector('img').src=e.target.src;viewer.showModal()}};
$('gallery').addEventListener('click',zoom);
$('gallery').addEventListener('keydown',e=>{if(e.key==='Enter')zoom(e)});
fetch('data/content.json',{cache:'no-cache'}).then(r=>r.json()).then(d=>{DATA=d;renderPosts()});
