const L = window.GalaxyLocale;
const $=s=>document.querySelector(s);
const messages={
zh:{skip:'跳至文章',brand:'Galaxy<span class="logo-dot"></span>',resume:'簡歷 <span class="tiny">PDF</span>',name:'高天駿',work:'作品',about:'關於',blog:'隨筆',usage:'AI Token 用量',contact:'聯絡',eyebrow:'04 — 隨筆',headline:'一些感受，<br><span>慢慢記下。</span>',deck:'關於日常、想法，和還沒有答案的事。',browse:'閱讀隨筆 <span aria-hidden="true" class="action-arrow">↘</span>',published:'已發表',note:'不必完整，也值得記錄。',byline:'高天駿的個人隨筆',backHome:'← 回到首頁',close:'關閉 ✕',emptyTitle:'故事，慢慢寫。',emptyBody:'第一篇隨筆，正在醞釀中。',error:'文章暫時未能載入，請稍後重新整理。',minutes:'分鐘閱讀'},
en:{skip:'Skip to entries',brand:'Galaxy<span class="logo-dot"></span>',resume:'Résumé <span class="tiny">PDF</span>',name:'Tianjun Gao',work:'Work',about:'About',blog:'Journal',usage:'AI Token Usage',contact:'Contact',eyebrow:'04 — JOURNAL',headline:'Little thoughts.<br><span>Room to grow.</span>',deck:'Everyday moments, ideas, and questions still unfolding.',browse:'Read the journal <span aria-hidden="true" class="action-arrow">↘</span>',published:'Published',note:'Unfinished thoughts belong here, too.',byline:'A journal by Tianjun Gao',backHome:'← Back home',close:'Close ✕',emptyTitle:'A story in the making.',emptyBody:'The first entry is on its way.',error:'Entries could not be loaded. Please refresh in a moment.',minutes:'min read'}
};
let lang=L.initial(),posts=[],loaded=false,currentPostId=null;
const t=k=>L.text(messages[lang==='en'?'en':'zh'][k],lang);const reader=$('#reader');
function date(s){return new Intl.DateTimeFormat(L.htmlLang(lang),{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(s));}
function localizedPost(p){
  const translation=p.translations?.[lang];
  if(translation?.title && translation?.body)return {...translation,locale:lang};
  return {title:p.title,body:p.body,locale:'zh-CN'};
}
function render(){
  const list=$('#post-list');list.replaceChildren();
  $('#published-count').textContent=String(posts.length).padStart(2,'0');
  if(!loaded)return;
  if(!posts.length){const el=document.createElement('div');el.className='empty-state';el.innerHTML='<span class="empty-mark" aria-hidden="true"></span><div><h2></h2><p></p></div>';el.querySelector('h2').textContent=t('emptyTitle');el.querySelector('p').textContent=t('emptyBody');list.append(el);}
  for(const p of posts){
    const content=localizedPost(p),row=document.createElement('button');
    row.type='button';row.className='post-row';
    row.innerHTML='<span class="post-date"></span><div><h3></h3><p></p></div><span class="row-arrow" aria-hidden="true">↗</span>';
    row.querySelector('.post-date').textContent=date(p.published_at);
    row.querySelector('div').lang=L.htmlLang(content.locale);
    row.querySelector('h3').textContent=content.title;
    row.querySelector('p').textContent=content.body.trim().slice(0,240);
    row.onclick=()=>open(p);list.append(row);
  }
}
function renderReader(p){
  const content=localizedPost(p);
  $('#read-title').textContent=content.title;$('#read-body').textContent=content.body;
  reader.querySelector('article').lang=L.htmlLang(content.locale);
  const characters=(content.body.match(/[\u3400-\u9fff]/g)||[]).length;
  const words=content.body.replace(/[\u3400-\u9fff]/g,' ').trim().split(/\s+/).filter(Boolean).length;
  const minutes=Math.max(1,Math.ceil(characters/400+words/200));
  $('#read-meta').textContent=date(p.published_at)+' · '+minutes+' '+t('minutes');
}
function open(p){currentPostId=p.id;renderReader(p);if(!reader.open)reader.showModal();reader.querySelector('article').scrollTop=0;document.body.style.overflow='hidden';history.replaceState(null,'','#post='+p.id);}
function close(){reader.close();currentPostId=null;document.body.style.overflow='';history.replaceState(null,'',location.pathname+location.search);}
$('#close-reader').onclick=close;reader.addEventListener('cancel',e=>{e.preventDefault();close();});
function language(value){lang=L.normalize(value);document.documentElement.lang=L.htmlLang(lang);document.title=lang==='en'?'Galaxy — Journal':L.text('Galaxy — 隨筆',lang);document.querySelectorAll('[data-i18n]').forEach(el=>el.innerHTML=t(el.dataset.i18n));document.querySelector('header .wordmark').setAttribute('aria-label',lang==='en'?'Galaxy home':L.text('Galaxy 首頁',lang));document.querySelector('nav').setAttribute('aria-label',lang==='en'?'Main navigation':L.text('主要導覽',lang));document.querySelector('meta[name="description"]').content=lang==='en'?'Galaxy — thoughts, ideas and everyday moments.':L.text('Galaxy，高天駿的隨筆。記錄感受、想法與日常。',lang);document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.language===lang));try{localStorage.setItem('tianjun-language',lang);}catch{}render();if(reader.open){const p=posts.find(p=>p.id===currentPostId);if(p)renderReader(p);}}
for(const b of document.querySelectorAll('[data-language]'))b.onclick=()=>language(b.dataset.language);
language(lang);
function readHash(){
  if(!loaded)return;
  const id=new URLSearchParams(location.hash.slice(1)).get('post');
  const p=posts.find(p=>p.id===id);
  if(p)open(p);
  else if(reader.open){reader.close();currentPostId=null;document.body.style.overflow='';}
}
window.addEventListener('hashchange',readHash);
fetch('posts.json?v=60cbfe0e4364', {cache:'no-store'}).then(r=>{if(!r.ok)throw new Error();return r.json();}).then(data=>{posts=data.sort((a,b)=>new Date(b.published_at)-new Date(a.published_at));loaded=true;render();readHash();}).catch(()=>{$('#list-status').textContent=t('error');});
