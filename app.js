const KEY='storyAtelierDataV1';
const seed={novels:[{id:'n1',title:'重生成為偶像 TrAce',genre:'奇幻・群像',status:'連載中',description:'我，申以煥，得年28歲，死於高空墜落。 再次睜眼時，我發現自己回到了20歲那年，還有個自稱神明大人的傢伙發佈奇怪的任務。 【任務】：通過耀晨娛樂公司的練習生甄選，並試著在練習生時期，湊齊能組成男團「TrAce」的人數吧♡⁠ 這到底都是什麼鬼!?',updated:'2026.11.17'}],characters:[{id:'c1',name:'申以煥',role:'旅途中的重生的練習生',bio:'帶著前世記憶，試圖理解這場荒唐的重生。',novelId:'n1'},{id:'c2',name:'神明大人',role:'任務發布者',bio:'自稱神明，負責發布令人摸不著頭緒的任務。',novelId:'n1'}],chapters:[{id:'p1',novelId:'n1',type:'chapter',title:'第一章：星夜來信',content:'夜色降臨時，鐘塔的指針停在了十三點。\\n\\n申以煥推開窗，發現一封銀白色的信正停在窗台上。信封上沒有寄件人的名字，只有一行陌生的字：\\n\\n「請在十年後的今天，回到這裡。」',choices:[]},{id:'p2',novelId:'n1',type:'intermission',title:'幕間：接下來的行動',content:'申以煥將信收進口袋。她必須決定下一步該怎麼做。',choices:['前往耀晨娛樂公司確認練習生甄選','詢問郵差神明大人是否知道這封信','先研究男團 TrAce 的成團條件']}]};
let data=load();let view='library',selectedNovel=data.novels[0]?.id||null,activeTab='novels',activeCharacterCategory='全部人物',selectedCharacterId=null,chapterPage=1;
data.pageImages=data.pageImages||{};data.otherImages=Array.isArray(data.otherImages)?data.otherImages:[];data.cgGallery=Array.isArray(data.cgGallery)?data.cgGallery:[];data.missions=Array.isArray(data.missions)?data.missions:[];data.missions.forEach(m=>delete m.updated);
data.characters.forEach(c=>{if(!c.category)c.category='未分類';if(!Array.isArray(c.infoSections)){const legacy=[['基本資料',c.basicInfo],['外貌特徵',c.appearance],['性格與背景',c.personality],['其他介紹',c.otherInfo??c.bio]];c.infoSections=legacy.filter(([title,content])=>String(content||'').trim()).map(([title,content])=>({id:'sec'+Math.random().toString(36).slice(2),title,content:String(content)}));}});
function load(){try{return window.PUBLIC_SITE_DATA?.data || JSON.parse(localStorage.getItem(KEY)) || structuredClone(seed)}catch{return JSON.parse(JSON.stringify(seed))}}
function save(){localStorage.setItem(KEY,JSON.stringify(data))}
function localDateStamp(){const d=new Date();return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`}
function touchNovel(novelId){const n=data.novels.find(x=>x.id===novelId);if(n)n.updated=localDateStamp()}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function novel(id){return data.novels.find(n=>n.id===id)}
// 公開版不把大型 Base64 字串直接塞進 innerHTML，改由 DOM property 指派，
// 避免部分瀏覽器解析大型 HTML 字串時漏掉圖片來源。
function hydrateCharacterImages(){
  document.querySelectorAll('img[data-character-image]').forEach(img=>{
    const character=data.characters.find(c=>String(c.id)===img.dataset.characterImage);
    const src=character&&typeof character.image==='string'?character.image.trim():'';
    if(!src){img.remove();return;}
    img.onerror=()=>{img.classList.add('character-image-error');img.removeAttribute('src');};
    img.src=src;
  });
}
function hydrateCgImages(){document.querySelectorAll('img[data-cg-image]').forEach(img=>{const g=data.cgGallery.find(x=>String(x.id)===img.dataset.cgImage);if(g?.image)img.src=g.image;else img.remove();});}
function app(){const root=document.getElementById('app');if(view==='home')view='library';if(view==='library')root.innerHTML=library();if(view==='detail')root.innerHTML=detail();if(view==='reader')root.innerHTML=reader();if(view==='intermissions')root.innerHTML=intermissions();if(view==='characters')root.innerHTML=characters();if(view==='cg')root.innerHTML=cgGalleryPage();if(view==='characterDetail')root.innerHTML=characterDetail();if(view==='about')root.innerHTML=missionsPage();wire();hydrateCharacterImages();hydrateCgImages();if(view==='reader'||view==='intermissions'){const resetScroll=()=>{window.scrollTo(0,0);document.documentElement.scrollTop=0;document.body.scrollTop=0;const page=document.querySelector('.page-wrap');if(page)page.scrollTop=0;};resetScroll();requestAnimationFrame(()=>{resetScroll();requestAnimationFrame(resetScroll);});}}
function card(n){return `<article class="work-card" data-detail="${n.id}"><div class="cover"><span>${esc(n.title)}</span></div><div class="card-body"><span class="tag">${esc(n.genre||'未分類')}</span><span class="tag">${esc(n.status||'創作中')}</span><h3>${esc(n.title)}</h3><p class="novel-description">${esc(n.description||'尚未填寫簡介')}</p><div class="meta"><span>${data.chapters.filter(c=>c.novelId===n.id).length} 個篇章／幕間</span><span>更新 ${esc(n.updated||'未定')}</span></div></div></article>`}
function library(){selectedNovel=selectedNovel||data.novels[0]?.id||null;return detail()}
function detail(){
 let n=novel(selectedNovel)||data.novels[0];
 if(!n)return `<div class="empty">尚未設定作品資料。</div>`;
 selectedNovel=n.id;
 let ch=data.chapters.filter(c=>c.novelId===n.id),main=ch.filter(c=>c.type!=='intermission'),loose=ch.filter(c=>c.type==='intermission'&&!c.parentChapterId);
 const pageSize=10,totalPages=Math.max(1,Math.ceil(main.length/pageSize));
 chapterPage=Math.min(Math.max(1,chapterPage),totalPages);
 const pageItems=main.slice((chapterPage-1)*pageSize,chapterPage*pageSize);
 const entry=c=>`<div class="chapter" data-read="${c.id}"><span>${c.type==='intermission'?'✧ 幕間｜':'章節｜'}${esc(c.title)}</span><small>閱讀 →</small></div>`;
 const pageNav=totalPages>1?`<nav class="chapter-pagination" aria-label="章節目錄分頁"><button class="secondary" data-chapter-page="${chapterPage-1}" ${chapterPage===1?'disabled':''}>← 上一頁</button><div class="chapter-page-numbers">${Array.from({length:totalPages},(_,i)=>i+1).map(p=>`<button class="${p===chapterPage?'active':''}" data-chapter-page="${p}" ${p===chapterPage?'aria-current="page"':''}>${p}</button>`).join('')}</div><button class="secondary" data-chapter-page="${chapterPage+1}" ${chapterPage===totalPages?'disabled':''}>下一頁 →</button></nav>`:'';
 const groups=pageItems.map(c=>`<div class="chapter-group">${entry(c)}${ch.filter(x=>x.type==='intermission'&&x.parentChapterId===c.id).map(x=>`<div class="nested-intermission">${entry(x)}</div>`).join('')}</div>`).join('');
 const looseItems=chapterPage===totalPages?loose.map(entry).join(''):'';
 return `<section class="detail-head"><div class="detail-cover"><span>${esc(n.title)}</span></div><div class="detail-profile"><p class="eyebrow">STORY PROFILE</p><h1 class="page-title">${esc(n.title)}</h1><div class="profile-tags"><span class="tag">${esc(n.genre||'重生、偶像')}</span><span class="tag">${esc(n.status||'企劃中')}</span></div><div class="novel-description">${esc(n.description||'')}</div><p class="sub">最後更新：${esc(n.updated||'未定')}</p></div></section><section class="chapter-overview"><p class="eyebrow">TABLE OF CONTENTS</p><h2 class="section-title">章節與幕間</h2><p class="chapter-page-caption">第 ${chapterPage} 頁・顯示 ${pageItems.length+(chapterPage===totalPages?loose.length:0)} 筆內容，共 ${main.length+loose.length} 筆</p><div class="chapter-list">${groups}${looseItems}${!main.length&&!loose.length?'<div class="empty">尚未新增章節。</div>':''}</div>${pageNav}</section>`
}
function intermissions(){
 const chapter=data.chapters.find(x=>x.id===window.intermissionChapter);
 if(!chapter)return detail();
 const items=data.chapters.filter(x=>x.type==='intermission'&&x.parentChapterId===chapter.id);
 return `<div class="reader"><div class="reader-navigation intermission-navigation-top" style="margin-top:0;padding-top:0;border-top:0" aria-label="幕間一覽上方導覽"><button class="secondary" data-read="${chapter.id}">← 返回本章</button><button class="secondary" data-return-toc="${chapter.novelId}">返回章節目錄</button></div><p class="eyebrow" style="text-align:center;margin-top:35px">CHAPTER INTERMISSIONS</p><h1>${esc(chapter.title)}｜幕間一覽</h1><p class="sub" style="text-align:center">選擇想閱讀的幕間；也可以直接返回本章。</p><div class="chapter-list" style="margin-top:28px">${items.map(c=>`<div class="chapter" data-read="${c.id}"><span>✧ 幕間｜${esc(c.title)}</span><small>閱讀 →</small></div>`).join('')||'<div class="empty">本章目前沒有幕間紀錄。</div>'}</div><div class="reader-navigation intermission-navigation-bottom" aria-label="幕間一覽下方導覽"><button class="secondary" data-return-toc="${chapter.novelId}">返回章節目錄</button><button class="secondary" data-read="${chapter.id}">返回本章</button></div></div>`;
}
function reader(){
 let c=data.chapters.find(x=>x.id===window.reading);if(!c)return detail();
 const answers=Array.isArray(c.answers)?c.answers:[];
 const hasIntermissionData=c.type==='intermission'&&(c.question||answers.length||c.winner);
 const parent=c.type==='intermission'?data.chapters.find(x=>x.id===c.parentChapterId):c;
 const mainChapters=data.chapters.filter(x=>x.novelId===c.novelId&&x.type!=='intermission');
 const currentIndex=mainChapters.findIndex(x=>x.id===(c.type==='intermission'?parent?.id:c.id));
 const previous=currentIndex>0?mainChapters[currentIndex-1]:null;
 const next=currentIndex>=0&&currentIndex<mainChapters.length-1?mainChapters[currentIndex+1]:null;
 const chapterIntermissions=parent?data.chapters.filter(x=>x.type==='intermission'&&x.parentChapterId===parent.id):[];
 return `<div class="reader"><button class="secondary" data-return-toc="${c.novelId}">← 返回章節目錄</button><p class="eyebrow" style="text-align:center;margin-top:35px">${c.type==='intermission'?'INTERMISSION':'CHAPTER'}</p><h1>${esc(c.title)}</h1><div class="story-text">${esc(c.content||'（本文尚未填寫）')}</div>${hasIntermissionData?`<section class="intermission-record"><h3>問題:</h3><p>${esc(c.question||'（未填寫問題）')}</p><h3>回答紀錄</h3>${answers.map(a=>`<div class="answer-record"><strong>${esc(a.id)}:</strong>${a.text?` <span>${esc(a.text)}</span>`:''}${a.image?`<img class="answer-record-image" src="${a.image}" alt="${esc(a.id)} 的回答圖片" loading="lazy">`:''}</div>`).join('')||'<p class="sub">尚無回答紀錄。</p>'}${c.winner?`<div class="dice-winner">🎲 最後骰中：<strong>${esc(c.winner)}</strong></div>`:''}</section>`:''}${!hasIntermissionData&&c.choices?.length?`<h3 style="font-family:'Noto Serif TC'">✧ 命運的分歧點</h3><p class="sub">以下為本幕間記錄的候選選項：</p>${c.choices.map((x,i)=>`<div class="choice">${String.fromCharCode(65+i)}. ${esc(x)}</div>`).join('')}`:''}<div class="reader-navigation chapter-navigation-bottom" aria-label="章節內容下方導覽">
 ${c.type==='intermission'?`<button class="secondary" data-intermissions="${parent?.id||''}">← 返回本章幕間一覽</button><button class="secondary" data-return-toc="${c.novelId}">返回章節目錄</button>`:`<button class="secondary" data-read="${previous?.id||''}" ${previous?'':'disabled'}>← 上一章</button><button class="secondary" data-intermissions="${parent?.id||''}">查看本章幕間（${chapterIntermissions.length}）</button><button class="primary" data-read="${next?.id||''}" ${next?'':'disabled'}>下一章 →</button><button class="secondary" data-return-toc="${c.novelId}">返回章節目錄</button>`}
 </div></div>`;
}
function characters(){
 const cats=[...new Set(data.characters.map(c=>c.category||'未分類'))];
 const shown=activeCharacterCategory==='全部人物'?data.characters:data.characters.filter(c=>(c.category||'未分類')===activeCharacterCategory);
 const cards=shown.map(c=>`<article class="person person-list-card"><button type="button" class="person-trigger" data-character-open="${esc(c.id)}"><div class="portrait">${c.image?`<img data-character-image="${esc(c.id)}" alt="${esc(c.name)}立繪" decoding="async">`:'✧'}</div><h3>${esc(c.name)}</h3>${c.role?`<span class="character-identity-tag">${esc(c.role)}</span>`:''}</button></article>`).join('');
 return `<p class="eyebrow">CAST & RELATIONSHIPS</p><h1 class="page-title">人物介紹</h1><p class="sub">選擇人物，即可前往該人物的詳細資料頁面。</p><div class="character-filter character-filter-group"><label for="characterCategoryFilter">依照組織／團體分類</label><select id="characterCategoryFilter"><option value="全部人物">全部人物</option>${cats.map(c=>`<option value="${esc(c)}" ${activeCharacterCategory===c?'selected':''}>${esc(c)}</option>`).join('')}</select></div><div class="character-grid" style="margin-top:20px">${cards||'<div class="empty">這個作品／分類目前還沒有人物。</div>'}</div>`;
}
function characterDetail(){
 const c=data.characters.find(x=>x.id===selectedCharacterId);if(!c)return characters();
 const novelName=novel(c.novelId)?.title||'未指定作品';
 const sections=Array.isArray(c.infoSections)?c.infoSections:[];
 const section=(item)=>`<section class="character-info-section"><h2>${esc(item.title||'未命名區塊')}</h2><div class="character-info-content">${item.content?esc(item.content):'<span class="character-info-empty">尚未填寫內容。</span>'}</div></section>`;
 return `<div class="character-detail-page"><button class="secondary" data-character-list>← 返回人物列表</button><header class="character-profile-head"><div class="character-profile-portrait">${c.image?`<img data-character-image="${esc(c.id)}" alt="${esc(c.name)}立繪" decoding="async">`:'✧'}</div><div class="character-profile-heading"><p class="eyebrow">CHARACTER PROFILE</p><h1 class="page-title">${esc(c.name)}</h1>${c.role?`<span class="character-identity-tag">${esc(c.role)}</span>`:''}<p class="sub">${esc(novelName)} ・ ${esc(c.category||'未分類')}</p></div></header><div class="character-info-grid">${sections.map(section).join('')||'<div class="empty">目前尚未新增人物資訊。</div>'}</div></div>`;
}
function cgGalleryPage(){const list=data.cgGallery||[];const names=id=>data.characters.find(c=>c.id===id)?.name||'';const characterIds=[...new Set(list.flatMap(g=>Array.isArray(g.characters)?g.characters:[]))].filter(id=>names(id));return `<p class="eyebrow">STORY CG ARCHIVE</p><h1 class="page-title">CG 迴廊</h1><p class="sub">收藏故事裡的重要場景與瞬間。</p><div class="cg-filter" aria-label="依照出現人物篩選"><button class="active" data-cg-character="全部">全部人物</button>${characterIds.map(id=>`<button data-cg-character="${esc(id)}">${esc(names(id))}</button>`).join('')}</div><div class="cg-grid">${list.map(g=>`<article class="cg-card" data-cg-open="${esc(g.id)}"><img data-cg-image="${esc(g.id)}" alt="${esc(g.title)}" loading="lazy"><div class="cg-card-info"><h3>${esc(g.title)}</h3><p>${(g.tags||[]).map(t=>`<span class="cg-tag">#${esc(t)}</span>`).join(' ')}</p><small>${(g.characters||[]).map(names).filter(Boolean).map(esc).join('、')}</small></div></article>`).join('')||'<div class="empty">目前還沒有 CG 圖片。</div>'}</div><div id="cgLightbox" class="cg-lightbox hidden"><button class="cg-close" data-cg-close>✕</button><div class="cg-lightbox-inner"></div></div>`}
function missionTypeMeta(type){return type==='emergency'?{cls:'mission-emergency',icon:'!',label:'緊急任務'}:type==='timed'?{cls:'mission-timed',icon:'◷',label:'限時任務'}:type==='bond'?{cls:'mission-bond',icon:'♥',label:'成員感情升溫任務'}:{cls:'mission-normal',icon:'✦',label:'普通任務'}}
function missionsPage(){return `<p class="eyebrow">DIVINE QUEST ARCHIVE</p><h1 class="page-title">神明任務</h1><p class="sub">神明發布過的任務紀錄。請確認任務內容，並努力完成吧。</p><div class="mission-grid">${data.missions.map(m=>{const meta=missionTypeMeta(m.type),status=m.status==='completed'?'已完成':'進行中';return `<article class="mission-panel ${meta.cls}"><div class="mission-panel-head"><span class="mission-symbol">${meta.icon}</span><span class="mission-type">${meta.label}</span><span class="mission-status ${m.status==='completed'?'is-completed':'is-active'}">${status}</span></div><h2>${esc(m.title)}</h2><div class="mission-content">${esc(m.content||'')}</div>${m.deadline?`<div class="mission-deadline">◷ 時限：${esc(m.deadline)}</div>`:''}</article>`}).join('')||'<div class="empty">目前尚無任務紀錄。</div>'}</div>`}
function currentPageState(){return {view,selectedNovel,selectedCharacterId,reading:window.reading||null,intermissionChapter:window.intermissionChapter||null}}
function pushPageState(){history.pushState(currentPageState(),'','#'+view+'-'+Date.now())}
function restorePageState(state){if(!state)return;view=state.view||'library';selectedNovel=state.selectedNovel||null;selectedCharacterId=state.selectedCharacterId||null;window.reading=state.reading||null;window.intermissionChapter=state.intermissionChapter||null;app()}
if(!history.state||!history.state.storyAtelier){history.replaceState({...currentPageState(),storyAtelier:true},'','#library')}
window.addEventListener('popstate',e=>{if(e.state&&e.state.storyAtelier)restorePageState(e.state);else if(e.state)restorePageState(e.state);});
function wire(){document.querySelectorAll('[data-cg-character]').forEach(b=>b.onclick=()=>{const character=b.dataset.cgCharacter;document.querySelectorAll('[data-cg-character]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.cg-card').forEach(card=>{const g=data.cgGallery.find(x=>x.id===card.dataset.cgOpen);card.hidden=character!=='全部'&&!(g?.characters||[]).some(id=>String(id)===String(character));});});document.querySelectorAll('[data-cg-open]').forEach(card=>card.onclick=()=>{const g=data.cgGallery.find(x=>x.id===card.dataset.cgOpen);if(!g)return;const box=document.getElementById('cgLightbox');box.querySelector('.cg-lightbox-inner').innerHTML=`<img data-cg-full alt="${esc(g.title)}"><h2>${esc(g.title)}</h2><p>${esc(g.description||'')}</p><p>${(g.tags||[]).map(t=>`<span class="cg-tag">#${esc(t)}</span>`).join(' ')}</p><p>出現人物：${(g.characters||[]).map(id=>esc(data.characters.find(c=>c.id===id)?.name||'')).filter(Boolean).join('、')}</p>`;box.querySelector('[data-cg-full]').src=g.image;box.classList.remove('hidden');});document.querySelectorAll('[data-cg-close]').forEach(b=>b.onclick=()=>document.getElementById('cgLightbox')?.classList.add('hidden'));const categoryFilter=document.getElementById('characterCategoryFilter');if(categoryFilter)categoryFilter.onchange=()=>{activeCharacterCategory=categoryFilter.value;selectedCharacterId=null;app()};document.querySelectorAll('[data-character-open]').forEach(b=>b.onclick=()=>{pushPageState();selectedCharacterId=b.dataset.characterOpen;view='characterDetail';app();window.scrollTo(0,0)});document.querySelectorAll('[data-character-list]').forEach(b=>b.onclick=()=>{view='characters';selectedCharacterId=null;history.replaceState(currentPageState(),'','#characters');app();window.scrollTo(0,0)});document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{pushPageState();view=b.dataset.view;app()});document.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>{pushPageState();selectedNovel=b.dataset.detail;view='detail';app()});document.querySelectorAll('[data-read]').forEach(b=>b.onclick=()=>{if(!b.dataset.read)return;pushPageState();window.reading=b.dataset.read;view='reader';app()});document.querySelectorAll('[data-chapter-page]').forEach(b=>b.onclick=()=>{const next=Number(b.dataset.chapterPage);if(!Number.isFinite(next)||next<1)return;chapterPage=next;app();document.querySelector('.chapter-overview')?.scrollIntoView({block:'start',behavior:'smooth'});});document.querySelectorAll('[data-intermissions]').forEach(b=>b.onclick=()=>{pushPageState();window.intermissionChapter=b.dataset.intermissions;view='intermissions';app()});document.querySelectorAll('[data-return-toc]').forEach(b=>b.onclick=()=>{pushPageState();selectedNovel=b.dataset.returnToc;view='detail';app()})}
document.getElementById('year').textContent=new Date().getFullYear();app();

// 每次進入公開網站時自動播放開場；播放期間可隨時按 SKIP。
(function setupOpening(){
  const overlay=document.getElementById('openingOverlay');
  if(!overlay)return;
  const skipPlaying=document.getElementById('openingSkipPlaying');
  const stars=overlay.querySelector('.opening-stars');
  // 使用固定數量的微小星點補強視差層次，不需下載額外圖片。
  if(stars){
    for(let i=0;i<95;i++){
      const dot=document.createElement('i');
      dot.className='opening-star-dot';
      dot.style.left=((i*67.13)%100)+'%';
      dot.style.top=((i*37.79)%100)+'%';
      dot.style.opacity=String(.25+((i*13)%70)/100);
      dot.style.setProperty('--twinkle',String(1.5+(i%5)*.55)+'s');
      dot.style.setProperty('--streak-size',String(1+(i%4))+'px');
      dot.style.setProperty('--streak-duration',String(1.45+(i%7)*.22)+'s');
      dot.style.setProperty('--streak-delay',String(.7+(i%13)*.075)+'s');
      dot.style.setProperty('--streak-angle',String((i*137.5)%360)+'deg');
      stars.appendChild(dot);
    }
  }
  let finished=false;
  function finish(){
    if(finished)return;finished=true;
    overlay.classList.remove('is-playing');overlay.classList.add('is-hidden');
    window.setTimeout(()=>overlay.remove(),1000);
  }
  skipPlaying?.addEventListener('click',finish);
  // 支援 Escape 鍵快速跳過。
  overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();finish();}});
  // 直接啟動動畫，SKIP 按鈕在播放期間固定顯示於右上角。
  overlay.classList.add('is-playing');
  window.setTimeout(finish,8500);
})();
