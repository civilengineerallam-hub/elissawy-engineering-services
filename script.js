const $=id=>document.getElementById(id);
const langBtn=$('lang'),nav=$('nav'),menu=$('menu'),viewer=$('viewer');
let current='en';
const MAIN=NUMBERS.ibrahim||NUMBERS.mohamed;
function renderPosts(){
  [['articles','articleList',ARTICLES],['work','workList',PROJECTS]].forEach(([sec,list,items])=>{
    $(sec).hidden=!items.length;
    $(list).replaceChildren(...items.map(it=>{
      const card=document.createElement('article');
      if(it.image){const i=document.createElement('img');i.src=it.image;i.alt='';card.append(i)}
      [['h3',it.title],['p',it.text]].forEach(([tag,v])=>{const el=document.createElement(tag);el.textContent=v[current]||v.ar;card.append(el)});
      return card;
    }));
  });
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
$('quoteForm').addEventListener('submit',e=>{
  e.preventDefault();
  const f=new FormData(e.target);
  const msg=`New project inquiry - ELISSAWY ENGINEERING SERVICES\nName: ${f.get('name')}\nCompany: ${f.get('company')||'-'}\nEmail / Phone: ${f.get('contact')}\nService: ${f.get('service')}\nDetails: ${f.get('details')||'-'}`;
  window.open(`https://wa.me/${MAIN}?text=${encodeURIComponent(msg)}`,'_blank');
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
  document.querySelectorAll('.shot').forEach(x=>x.hidden=x.dataset.tab!==b.dataset.tab);
}));
document.querySelectorAll('.shot img').forEach(i=>i.parentElement.addEventListener('click',()=>{
  const v=viewer.querySelector('img');v.src=i.src;v.alt=i.alt;viewer.showModal();
}));
