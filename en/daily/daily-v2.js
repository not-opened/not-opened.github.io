'use strict';
const $=id=>document.getElementById(id);
const EPOCH=Date.UTC(2026,10,28)/86400000;
const CUTOVER=Date.UTC(2026,10,28)/86400000;
const OLD_STORE='notopened-en-daily-v1', NEW_STORE='notopened-en-daily-v2';
const liveVersion=day=>day>=CUTOVER?'2':'1';
const dayNum=ts=>Math.floor(ts/86400000);
const key=n=>new Date(n*86400000).toISOString().slice(0,10);
const current=()=>dayNum(Date.now()+9*3600000);
function decode(s){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return null;
 const n=dayNum(Date.parse(s+'T00:00:00Z'));
 return Number.isFinite(n)&&key(n)===s?n:null;
}
const query=new URL(location.href).searchParams;
const requestedVersion=query.get('v'), requestedDay=decode(query.get('day')), todayOnOpen=current();
const validRequest=(requestedVersion==='1'||requestedVersion==='2')&&requestedDay!==null&&
 requestedDay>=(requestedVersion==='2'?CUTOVER:EPOCH)&&requestedDay<=todayOnOpen;
const chosen=validRequest?requestedDay:Math.max(EPOCH,todayOnOpen);
const VERSION=validRequest?requestedVersion:liveVersion(chosen);
const mod=(a,b)=>(a%b+b)%b;
const offset=chosen-(VERSION==='1'?EPOCH:CUTOVER);
const expanded=VERSION==='2', slot=mod(offset,30);
const newPhotos=photosA_v2.flatMap((photo,i)=>[photo,photosB_v2[i]]);
const landmark=expanded?[...newPhotos,...photos][slot]:photos[mod(offset,photos.length)];
const dailyDeck=[{category:'Landmark photo',prompt:landmark.prompt,choices:landmark.choices,correct:landmark.correct,
 label:(landmark.name||landmark.choices[landmark.correct])+' ('+landmark.ko+')',description:landmark.fact,photo:landmark,
 reference:'https://commons.wikimedia.org/wiki/File:'+landmark.file},...banks.map(({category,items},i)=>{
  const oldIdx=expanded?mod(slot-20+[3,5,7,9][i],10):mod(offset+[0,2,4,6][i],items.length);
  const extras=[food_v2,travel_v2,everyday_v2,culture_v2][i];
  const item=expanded&&slot<20?extras[mod(slot+[0,5,9,13][i],20)]:items[oldIdx];
  const [prompt,first,second,third,description,reference]=item;
  const options=[first, second, third];
  const turn=mod(offset+i,options.length);
  const takeaway=expanded&&slot>=20?tipsV2[i][oldIdx]:'';
  return {category,prompt,choices:options.slice(turn).concat(options.slice(0,turn)),correct:mod(-turn,options.length),label:first,description,reference,takeaway};
 })];
/* 2026-12-09 round 6: practice set by theme (?cat=Food|Travel|Everyday Korean|Culture).
   Three questions from that theme only, and nothing is saved to the daily record. */
const drillCat=banks.some(b=>b.category===query.get('cat'))?query.get('cat'):null;
const drillDeck=drillCat?(()=>{
 const j=banks.findIndex(b=>b.category===drillCat);
 const items=banks[j].items,out=[];
 for(let k=0;k<3;k++){
  const idx=mod(chosen+k*3+1,items.length);
  const [prompt,first,second,third,description,reference]=items[idx];
  /* 2026-12-11 2차: 연습 세트도 정답이 항상 첫 번째 버튼이 되지 않게 날짜·순번으로 선택지를 돌린다.
     문항마다 회전량이 달라져 하루 세 문항의 정답 위치가 서로 겹치지 않는다. */
  const options=[first,second,third];
  const turn=mod(chosen+k+1,options.length);
  out.push({category:drillCat,prompt,choices:options.slice(turn).concat(options.slice(0,turn)),correct:mod(-turn,options.length),label:first,description,reference,takeaway:''});
 }
 return out;
})():null;
let deck=drillDeck||dailyDeck;
const drill=!!drillDeck;

/* 2026-12-10 새벽 4차: 세션 간 누적 오답 노트.
   틀린 문제를 이 브라우저에만 쌓아 두고(문제 ID·문장·선택지 스냅숏), 다시 맞히면 지운다.
   친구 도전 링크에는 아무것도 실리지 않는다. */
const BANK_KEY='notopened-en-daily-bank-v1';
const BANK_MAX=40;
let savedMode=false;
const questionId=q=>q.category+'|'+q.prompt;
function loadBank(){
 try{
  const raw=JSON.parse(localStorage.getItem(BANK_KEY)||'[]');
  if(!Array.isArray(raw))return [];
  return raw.filter(x=>x&&typeof x.id==='string'&&typeof x.prompt==='string'&&Array.isArray(x.choices)&&Number.isInteger(x.correct)&&x.correct>=0&&x.correct<x.choices.length);
 }catch{return [];}
}
function saveBank(list){
 try{localStorage.setItem(BANK_KEY,JSON.stringify(list.slice(-BANK_MAX)));}catch{}
 renderSaved();
}
function bankAdd(q){
 if(drill||savedMode)return;
 const id=questionId(q),list=loadBank();
 if(list.some(x=>x.id===id))return;
 list.push({
  id,category:q.category,prompt:q.prompt,choices:[...q.choices],correct:q.correct,label:q.label,
  description:q.description,reference:q.reference,takeaway:q.takeaway||'',
  photo:q.photo?{image:q.photo.image,alt:q.photo.alt,author:q.photo.author||'',cropped:!!q.photo.cropped,license:q.photo.license||'',licenseUrl:q.photo.licenseUrl||'',factUrl:q.photo.factUrl||''}:null
 });
 saveBank(list);
}
function bankRemove(id){
 const list=loadBank();
 const next=list.filter(x=>x.id!==id);
 if(next.length!==list.length)saveBank(next);
}
function savedDeckFromBank(){
 return loadBank().map(x=>({category:x.category,prompt:x.prompt,choices:[...x.choices],correct:x.correct,label:x.label,
  description:x.description,reference:x.reference,takeaway:x.takeaway||'',photo:x.photo?{...x.photo}:null}));
}
/* 2026-12-12 새벽 8차: 저장된 오답을 주제별로 세어 많은 순으로 보여 준다.
   복습을 시작하기 전에 무엇이 밀려 있는지 한눈에 알 수 있게 하는 요약이다. */
function bankTally(list){
 const counts=new Map();
 list.forEach(x=>counts.set(x.category,(counts.get(x.category)||0)+1));
 return [...counts.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
}
function bankTallyText(list,cap){
 const rows=bankTally(list),c=cap||3;
 const head=rows.slice(0,c).map(([cat,n])=>cat+' '+n).join(' · ');
 return rows.length>c?head+' · +'+(rows.length-c)+' more':head;
}
function fillSavedFocus(el,list,cap){
 if(!el)return;
 const rows=bankTally(list),c=cap||4;
 el.replaceChildren();
 if(!rows.length){el.hidden=true;return;}
 rows.slice(0,c).forEach(([cat,n])=>{
  const chip=document.createElement('span');
  chip.textContent=cat+' '+n;
  el.appendChild(chip);
 });
 if(rows.length>c){
  const more=document.createElement('span');
  more.className='more';
  more.textContent='+'+(rows.length-c)+' more topic'+((rows.length-c)===1?'':'s');
  el.appendChild(more);
 }
 el.hidden=false;
}
function renderSaved(){
 const bar=$('saved-bank');if(!bar)return;
 const n=loadBank().length;
 const label='Retry saved missed ('+n+')';
 const btn=$('saved-retry');
 if(btn){btn.textContent=label;btn.disabled=!n;}
 const resBtn=$('saved-retry-result');
 if(resBtn){resBtn.hidden=!n||savedMode;resBtn.textContent=label;}
 /* 2026-12-12 새벽 6차: 복습 중에는 같은 'Retry saved' 버튼을 또 보여 주지 않는다(진행 중). 안내는 saved-intro가 맡는다. */
 bar.hidden=!n||savedMode;
 const note=$('saved-note');
 const savedList=loadBank();
 if(note)note.textContent=!n?'Nothing saved right now — missed questions land here.'
  :n+(n===1?' question you answered wrong stays here':' questions you answered wrong stay here')+' until you get them right · '+bankTallyText(savedList,3);
 /* 복습 중에 오답 목록이 줄면 상단 안내 숫자도 바로 맞춘다. */
 if(savedMode){
  const streakEl=$('streak'), dayEl=$('day');
  if(dayEl)dayEl.textContent='Saved missed questions';
  if(streakEl)streakEl.textContent=n?n+' saved question'+(n===1?'':'s')+' to clear · saved only in this browser':'All saved questions cleared — your list is empty.';
  renderSavedIntro();
 }
}
function startSaved(){
 const list=savedDeckFromBank();
 if(!list.length){showStatus('No saved questions yet — play a daily set and anything you miss lands here.');return;}
 savedMode=true;deck=list;i=0;answers=[];streak=0;maxRun=0;
 $('review-bar').hidden=true;reviewing=false;reviewIdx=-1;
 renderSaved();buildQueue();updateBanner();draw(true);
 showStatus('Practice round: '+list.length+' saved question'+(list.length===1?'':'s')+' — no daily score is saved.');
}
/* 2026-12-12 새벽 6차: ?saved=1 복습 모드에 들어왔을 때, 무엇을 하는 중인지와 점수·연속일수에
   영향이 없다는 것을 문제보다 먼저 보여 준다. 남은 오답 수는 답할 때마다 줄어든다. */
function renderSavedIntro(){
 const box=$('saved-intro');if(!box)return;
 if(!savedMode){box.hidden=true;return;}
 const total=deck.length,left=loadBank().length;
 const t=$('saved-intro-title'),p=$('saved-intro-text');
 if(t)t.textContent=left?('Review mode · '+left+' of '+total+' still to clear'):('Review mode · all '+total+' cleared');
 if(p)p.textContent=left
  ?'You had '+total+' saved question'+(total===1?'':'s')+' from earlier sets. Clear them one by one — nothing here is scored.'
  :'You have cleared every saved question this round. Anything you miss next time lands here again.';
 fillSavedFocus($('saved-intro-focus'),loadBank(),4);
 box.hidden=false;
}
/* 복습이 끝난 결과 화면: 남은 오답 수와 다음 걸음을 한 블록에 모은다.
   0이면 축하하고 다음 코너로, 남았으면 같은 자리에서 다시 복습할 수 있게 한다. */
function renderSavedRecap(){
 const box=$('saved-recap');if(!box)return;
 if(!savedMode){box.hidden=true;box.replaceChildren();return;}
 const total=deck.length,left=loadBank().length,cleared=Math.max(0,total-left);
 const score=answers.filter(Boolean).length;
 box.hidden=false;
 if(!left){
  box.innerHTML='<p class="sr-t">🎉 Saved list cleared — nothing left</p>'
   +'<p>You answered all '+total+' saved question'+(total===1?'':'s')+' right this round ('+score+' of '+total+'), so none are waiting. Today’s score and streak were left untouched.</p>'
   +'<div class="sr-links"><a class="button" href="./">Play today’s five questions</a>'
   +'<a class="button ghost" href="../guess-korea/">Landmark photo quiz</a>'
   +'<a class="button ghost" href="../janggi/">Janggi in one move</a></div>';
 }else{
  box.innerHTML='<p class="sr-t">'+left+' still saved</p>'
   +'<p>You cleared '+cleared+' of '+total+' this round. A wrong answer stays on your list until you get it right, so you can pick it up another day.</p>'
   +'<p class="sr-focus">Still saved by topic: <b>'+bankTallyText(loadBank(),3)+'</b></p>'
   +'<div class="sr-links"><button class="button" type="button" id="saved-recap-retry">Review the '+left+' still saved →</button>'
   +'<a class="button ghost" href="./">Play today’s five questions</a></div>';
  const retry=$('saved-recap-retry');
  if(retry)retry.addEventListener('click',()=>{startSaved();$('question').focus();});
 }
}
function showStatus(text){
 const el=$('share-status');if(el)el.textContent=text||'';
}
const active=()=>chosen===current()&&VERSION===liveVersion(chosen);
const nice=new Intl.DateTimeFormat('en',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
const WEEKDAYS_LONG=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
/* Friend challenge: ?day=YYYY-MM-DD&v=버전&s=점수. 링크의 점수는 발신자만 알리고 신원은 담지 않는다. */
const challengeScore=(()=>{
 const raw=query.get('s');
 if(raw===null||!/^[0-5]$/.test(raw))return null;
 return Number(raw);
})();
const challenge=challengeScore===null||!validRequest?null:{score:challengeScore,day:requestedDay,version:VERSION};
const resultLine=(friend,mine)=>friend>mine?'your friend is ahead':friend<mine?'you are ahead':'it’s a tie';
function records(store){
 try{
  const data=JSON.parse(localStorage.getItem(store)||'{}');
  if(!data||typeof data!=='object'||Array.isArray(data))return {};
  return Object.fromEntries(Object.entries(data).filter(([k,v])=>{
   const n=decode(k);return n!==null&&n>=EPOCH&&n<=current()&&n>=current()-400&&Number.isInteger(v)&&v>=0&&v<=5;
  }));
 }catch{return {};}
}
function updateBanner(){
 if(savedMode){
  $('banner').hidden=false;$('day').textContent='Saved missed questions';
  $('streak').textContent=deck.length+' question'+(deck.length===1?'':'s')+' to clear · saved only in this browser';
  $('today').hidden=true;sideUpdate();renderSavedIntro();return;
 }
 if(drill){
  $('banner').hidden=false;$('day').textContent='Practice · '+drillCat;
  $('streak').textContent='3 questions from this theme · not saved to your daily score';
  $('today').hidden=false;$('today').textContent='Play today’s quiz';
  sideUpdate();renderSavedIntro();return;
 }
 const today=current(), v1=records(OLD_STORE), v2=records(NEW_STORE), data={...v1,...v2};
 let n=Object.hasOwn(data,key(today))?today:today-1;
 let run=0;while(Object.hasOwn(data,key(n))){run++;n--;}
 $('banner').hidden=false;
 $('day').textContent=nice.format(new Date(chosen*86400000))+(active()?' · Today in Korea':' · Archived challenge');
 const scored=VERSION==='2'?v2:v1;
 const best=active()&&Object.hasOwn(scored,key(today))?' · Best today: '+scored[key(today)]+'/5':'';
 $('streak').textContent=(run?run+'-day streak':'Play daily to build a streak')+best;
 $('today').hidden=active();
 dayStreak=run;
 bestToday=active()&&Object.hasOwn(scored,key(today))?scored[key(today)]:0;
 if($('dl-date')) $('dl-date').textContent=nice.format(new Date(chosen*86400000));
 sideUpdate();renderSavedIntro();
}
function renderFriend(){
 const box=$('friend');
 if(!box)return;
 if(!challenge){box.hidden=true;return;}
 const label=nice.format(new Date(challenge.day*86400000));
 const today=challenge.day===current();
 const played=records(challenge.version==='2'?NEW_STORE:OLD_STORE)[key(challenge.day)];
 const play=$('friend-play'), badge=$('friend-badge'), text=$('friend-text');
 box.hidden=false;
 box.classList.toggle('done',typeof played==='number');
 badge.textContent=today?'Challenge from a friend':'Challenge from a friend · '+label;
 play.href='?day='+key(challenge.day)+'&v='+challenge.version+'&s='+challenge.score;
 if(typeof played==='number'){
  text.textContent='Your friend scored '+challenge.score+'/5 on these five questions. You scored '+played+'/5 — '+resultLine(challenge.score,played)+'. You can play the same five questions again.';
  play.textContent='Play the same five questions again';
 }else if(today){
  text.textContent='A friend scored '+challenge.score+'/5 on today’s five questions. Play the same set and see if you can beat it.';
  play.textContent='Play today’s five questions';
 }else{
  text.textContent='A friend scored '+challenge.score+'/5 on the '+label+' challenge. You can still play the same five questions and compare.';
  play.textContent='Play the '+label+' questions';
 }
}
function saveScore(value){
 // 지난 날짜의 세트를 골라 풀어도 그날 점수로 저장해 Past daily sets 목록에 남긴다.
 if(drill||savedMode)return;
 const store=VERSION==='2'?NEW_STORE:OLD_STORE;
 const data=records(store);const p=key(chosen);
 try {localStorage.setItem(store,JSON.stringify({...data,[p]:Math.max(data[p]??0,value)}));}catch{}
 updateBanner();
}
const el=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
let i=0,answers=[],streak=0,maxRun=0,dayStreak=0,bestToday=0;

/* 지난 7일 데일리 세트 탐색: 날짜별 링크와 이 브라우저에 저장된 점수 */
function renderArchive(){
 const list=$('archive-list');if(!list)return;
 const v1=records(OLD_STORE),v2=records(NEW_STORE),items=[];
 let played=0,best=0;
 for(let k=0;k<7;k++){
  const n=current()-k;
  if(n<EPOCH)break;
  const version=liveVersion(n);
  const store=version==='2'?v2:v1;
  const score=Object.hasOwn(store,key(n))?store[key(n)]:null;
  if(score!==null){played++;best=Math.max(best,score);}
  const date=new Date(n*86400000);
  const a=document.createElement('a');
  a.className='archive-day';
  a.href='?day='+key(n)+'&v='+version;
  if(n===current())a.setAttribute('aria-current','page');
  const cell=(cls,text)=>{const span=document.createElement('span');span.className=cls;span.textContent=text;return span;};
  a.append(cell('archive-date',nice.format(date)),
   cell('archive-meta',n===current()?'Today':WEEKDAYS_LONG[date.getUTCDay()]),
   cell('archive-score',score===null?'Play →':score+'/5'));
  if(score!==null)a.lastChild.classList.add('done');
  const li=document.createElement('li');li.append(a);items.push(li);
 }
 list.replaceChildren(...items);
 const summary=$('archive-summary');
 if(summary)summary.textContent=played?`Last 7 days: ${played} set${played>1?'s':''} played · best ${best}/5${best===5?' (a clean sweep)':''}.`:'No sets played yet — today’s five are waiting.';
}

function buildQueue(){
 const list=$('dl-queue');if(!list)return;
 list.replaceChildren(...deck.map(q=>{const li=el('li',q.category);li.title=q.prompt;return li;}));
}
function sideUpdate(){
 if(!$('dl-correct'))return;
 $('dl-left').textContent=Math.max(deck.length-answers.length,0)+' left';
 $('dl-meter').style.width=(answers.length/deck.length*100)+'%';
 $('dl-correct').textContent=answers.filter(Boolean).length;
 $('dl-streak').textContent=streak;
 $('dl-daystreak').textContent=dayStreak;
 [...$('dl-queue').children].forEach((li,k)=>{
  li.classList.toggle('now',k===i&&!$('round').hidden);
  li.classList.toggle('ok',answers[k]===true);
  li.classList.toggle('no',answers[k]===false);
 });
}
function comboUpdate(){
 const c=$('combo');if(!c)return;
 c.hidden=streak<2;
 c.textContent='🔥 '+streak+' in a row';
 c.classList.toggle('hot',streak>=4);
}
const PICKS=[
 {t:'Try the ',a:'24-photo Korea quiz',h:'../guess-korea/?region=all24',z:' — the same places, without the multiple choice.'},
 {t:'Read ',a:'a two-day Gyeongju plan',h:'https://ktrip-notes.blogspot.com/2026/11/gyeongju-in-2-days-easy-autumn.html',z:' if today’s landmark made you want to go.'},
 {t:'Learn ',a:'the seven pieces of janggi',h:'../janggi/',z:' — Korean chess, one practice position at a time.'},
 {t:'Open ',a:'the dream guides',h:'../dreams/',z:' if you would rather read than answer tonight.'}
];
function renderPick(){
 const box=$('daily-pick'),text=$('daily-pick-text');
 if(!box||!text)return;
 const pick=PICKS[mod(chosen,PICKS.length)];
 text.replaceChildren(document.createTextNode(pick.t));
 const a=document.createElement('a');a.href=pick.h;a.textContent=pick.a;text.append(a);
 text.append(document.createTextNode(pick.z));
}
function draw(moveFocus=false){
 const q=deck[i];
 $('round').hidden=false;$('results').hidden=true;$('reveal').hidden=true;$('next').hidden=true;
 $('feedback').textContent='';$('count').textContent='Question '+(i+1)+' of '+deck.length;
 $('meter').style.width=((i+1)/deck.length*100)+'%';
 $('category').textContent=q.category;$('question').textContent=q.prompt;
 $('image').hidden=!q.photo;
 if(q.photo){$('image').src='../assets/'+q.photo.image+'.webp';$('image').alt=q.photo.alt;}
 else {$('image').removeAttribute('src');$('image').alt='';}
 comboUpdate();sideUpdate();
 $('choices').replaceChildren(...q.choices.map((label,k)=>{
  const button=el('button',label);button.type='button';button.className='choice';button.addEventListener('click',()=>answer(k));return button;
 }));
 if(moveFocus)$('question').focus();
}
function revealQuestion(k,chosen){
 const q=deck[k];
 [...$('choices').children].forEach((b,n)=>{
  b.disabled=true;
  if(n===q.correct)b.classList.add('correct');
  else if(typeof chosen==='number'&&n===chosen)b.classList.add('wrong');
 });
 $('verdict').textContent=chosen===null||chosen===undefined?'Answer: '+q.label+'.':((chosen===q.correct?'Correct: ':'Not quite. The answer is ')+q.label+'.');
 $('explanation').textContent=q.description;
 $('tip').hidden=!q.takeaway;$('tip').textContent=q.takeaway?'Try it: '+q.takeaway:'';
 $('reference').href=q.reference;
 $('reference').textContent=q.photo?'Photo: '+(q.photo.author||'Bernard Gagnon')+(q.photo.cropped?' (cropped and resized)':' (resized; display may crop)'):'Source / further reading';
 const lic=q.photo?.license;
 $('image-license').hidden=!q.photo;
 $('place-info').hidden=!q.photo?.factUrl;
 if(q.photo?.factUrl)$('place-info').href=q.photo.factUrl;
 if(q.photo){
  $('image-license').href=q.photo.licenseUrl||(lic&&lic!=='0'?'https://creativecommons.org/licenses/by-sa/'+lic+'/':'https://creativecommons.org/publicdomain/zero/1.0/');
  $('image-license').textContent=!lic||lic==='0'?'CC0 1.0':(/^[0-9]+\.[0-9]+$/.test(lic)?'CC BY-SA '+lic:lic);
 }
 $('reveal').hidden=false;$('feedback').textContent=$('verdict').textContent;
}
function answer(k){
 if(reviewing)return;
 if(answers.length!==i)return;
 const q=deck[i],right=k===q.correct;answers.push(right);
 /* 누적 오답 노트: 틀린 문제는 저장하고, 다시 맞히면 지운다. */
 if(right)bankRemove(questionId(q));else bankAdd(q);
 if(right){streak++;maxRun=Math.max(maxRun,streak);}else{streak=0;}
 revealQuestion(i,k);
 comboUpdate();sideUpdate();
 $('next').textContent=i+1===deck.length?'See my score':'Next question';$('next').hidden=false;$('next').focus();
}

/* 2026-12-09 3차: 틀린 문제 바로 복기 (답만 보여 주고 점수·저장은 그대로) */
let reviewing=false,reviewIdx=-1;
function missingIndexes(){
 const out=[];
 deck.forEach((q,k)=>{if(!answers[k])out.push(k);});
 return out;
}
function startReview(k){
 if(!Number.isInteger(k)||k<0||k>=deck.length)return;
 if(answers[k])return;
 reviewing=true;reviewIdx=k;i=k;
 draw(true);
 revealQuestion(k,null);
 $('next').hidden=true;
 $('review-bar').hidden=false;
 const missed=missingIndexes();
 const pos=missed.indexOf(k)+1;
 $('review-pos').textContent=missed.length>1?'Reviewing a missed question · '+pos+' of '+missed.length:'Reviewing your missed question';
 $('review-score-tag').textContent='Your score '+answers.filter(Boolean).length+' / '+deck.length;
 const more=$('review-more');
 if(more){
  if(deck[k].category==='Landmark photo'){more.href='../guess-korea/?region=all24';more.textContent='Try more landmark photos →';}
  else{more.href='?cat='+encodeURIComponent(deck[k].category);more.textContent='Try more in '+deck[k].category+' →';}
  more.hidden=false;
 }
 $('count').textContent='Review · '+pos+' of '+missed.length+' missed';
 $('review-next-miss').hidden=missed.length<2;
 $('question').focus();
}
function backToScore(){
 reviewing=false;reviewIdx=-1;
 $('review-bar').hidden=true;
 const more=$('review-more');if(more)more.hidden=true;
 $('round').hidden=true;$('results').hidden=false;
 $('result-title').focus();
}
function nextMissed(){
 const missed=missingIndexes();
 if(!missed.length)return;
 const at=missed.indexOf(reviewIdx);
 startReview(missed[(at+1)%missed.length]);
}
function bdRow(q,k,right){
 const row=right?el('div'):el('button');
 row.className='bd-item '+(right?'ok':'missed');
 if(!right){row.type='button';row.addEventListener('click',()=>startReview(k));row.setAttribute('aria-label','Review this missed question: '+q.prompt);}
 const main=el('span');main.className='bd-main';
 const cat=el('span',q.category);cat.className='bd-cat';
 const lab=el('strong',q.label);lab.className='bd-label';
 main.append(cat,lab);
 const state=el('span',right?'✓ Correct':'Missed · review →');state.className='bd-state';
 row.append(main,state);
 const li=el('li');li.append(row);return li;
}
/* 2026-12-10 새벽 3차: 결과에서 약점 주제 안내 + 틀린 문제 모아 다시 풀기 */
function renderWeakness(){
 const box=$('dl-weak');if(!box)return;
 box.replaceChildren();
 if(drill){box.hidden=true;return;}
 const rows=[];
 deck.forEach((q,k)=>{
  let r=rows.find(x=>x.cat===q.category);
  if(!r){r={cat:q.category,right:0,total:0};rows.push(r);}
  r.total+=1;if(answers[k])r.right+=1;
 });
 const weak=rows.filter(r=>r.right<r.total).sort((a,b)=>(a.right/a.total)-(b.right/b.total)||b.total-a.total)[0];
 box.hidden=false;
 if(!weak){
  const strong=el('strong','Every topic cleared.');
  box.append(strong,document.createTextNode(' Nothing to revisit today — try '),linkEl('../guess-korea/?region=all24','the 24-photo place quiz'),document.createTextNode(' or come back for tomorrow’s new set.'));
  return;
 }
 const strong=el('strong','Weakest topic: '+weak.cat);
 const score=el('span',weak.right+' of '+weak.total+' correct');
 score.className='dl-weak-score';
 const more=(weak.cat==='Landmark photo')
  ?linkEl('../guess-korea/?region=all24','Try more landmark photos →')
  :linkEl('?cat='+encodeURIComponent(weak.cat),'Try three more in '+weak.cat+' →');
 box.append(strong,document.createTextNode(' · '),score,document.createTextNode(' '),more);
}
function linkEl(href,text){
 const a=document.createElement('a');a.href=href;a.textContent=text;return a;
}
/* 2026-12-12 새벽 5차: 데일리 5문항을 마치면 오늘의 랜드마크 사진을 사진 퀴즈(/en/guess-korea/) 다음 코너로 잇는다.
   오늘 사진의 도시에 맞는 세트(서울·해안·전체 24장)를 골라 한 가지만 안내한다. */
const PHOTO_SETS={
 서울:{region:'city',label:'6-photo Seoul set'},
 부산:{region:'coast',label:'6-photo Coast & Islands set'},
 제주:{region:'coast',label:'6-photo Coast & Islands set'},
 서귀포:{region:'coast',label:'6-photo Coast & Islands set'}
};
function renderCarry(){
 const box=$('dl-carry');if(!box)return;
 box.replaceChildren();
 const photo=deck[0]&&deck[0].photo;
 if(drill||savedMode||!photo){box.hidden=true;return;}
 const right=answers[0]===true;
 const name=photo.name||photo.ko||photo.choices[photo.correct];
 const suffix=photo.ko&&photo.ko!==name?' ('+photo.ko+')':'';
 const set=PHOTO_SETS[photo.city]||{region:'all24',label:'24-photo Korea quiz'};
 box.hidden=false;
 const strong=el('strong',(right?'Good eye — that was ':'One photo to revisit: ')+name+suffix+'.');
 const link=linkEl('../guess-korea/?region='+set.region,'Open it →');
 box.append(strong,
  document.createTextNode(right
   ? ' Same kind of place, next: the '+set.label+' runs one landmark photo at a time and names the place once you answer. '
   : ' The '+set.label+' runs the same kind of photo, one at a time, and names the place once you answer. '),link);
}
function renderRetryAll(){
 const btn=$('review-all');if(!btn)return;
 const missed=missingIndexes();
 btn.hidden=drill||!missed.length;
 btn.textContent='Retry '+missed.length+' missed question'+(missed.length===1?'':'s');
}
function result(){
 const score=answers.filter(Boolean).length;saveScore(score);
 renderSaved();
 reviewing=false;reviewIdx=-1;
 $('review-bar').hidden=true;
 const more=$('review-more');if(more)more.hidden=true;
 $('round').hidden=true;$('results').hidden=false;
 $('score').textContent=score+' / '+deck.length;
 const statBox=document.querySelector('#results .dl-stats');if(statBox)statBox.hidden=drill||savedMode;
 $('result-title').textContent=savedMode?'Saved missed questions: this round':'Your Daily Korea score';
 const stillSaved=loadBank().length;
 $('daily-grade').textContent=savedMode?`Saved round — ${score} of ${deck.length}. Right answers were cleared from your list${stillSaved?' · '+stillSaved+' still saved':' · your list is empty'}.`:
  drill?`Practice set · ${drillCat} — ${score} of ${deck.length}. This one is not saved to your daily score.`:
  score===5?'Five out of five — a clean sweep. 🏆':
  score===4?'Four of five — very close. 🥇':
  score===3?'Three of five — a solid daily. 🥈':
  score===2?'Two of five — every explanation is still yours to keep. 🥉':
  'Every answer comes with the story; a new set opens tomorrow.';
 const bestLabel=$('dl-best-label');
 if(bestLabel)bestLabel.textContent=active()?'Best today':'Best that day';
 $('dl-best').textContent=Math.max(records(VERSION==='2'?NEW_STORE:OLD_STORE)[key(chosen)]??0,bestToday,score)+' / 5';
 $('dl-maxrun').textContent=maxRun;
 $('dl-daystreak-result').textContent=dayStreak;
 const streakNote=$('dl-streak-note');
 if(streakNote){
  streakNote.hidden=drill||savedMode;
  streakNote.textContent=dayStreak>=2?`🔥 ${dayStreak}-day streak — play tomorrow to keep it going.`:
   dayStreak===1?'Day 1 of your streak — come back tomorrow to make it 2.':
   'Play tomorrow to start a day streak.';
 }
 renderPick();
 sideUpdate();
 $('breakdown').replaceChildren(...deck.map((q,k)=>bdRow(q,k,!!answers[k])));
 renderWeakness();renderRetryAll();renderCarry();renderSavedRecap();
 renderArchive();
 $('share-status').textContent='';$('share-url').hidden=true;$('result-title').focus();
 const box=$('challenge-result');
 if(challenge&&chosen===challenge.day){
  const date=chosen===current()?'':' ('+nice.format(new Date(chosen*86400000))+')';
  box.hidden=false;
  box.textContent='Friend challenge'+date+': your friend scored '+challenge.score+'/5 · you scored '+score+'/5 — '+resultLine(challenge.score,score)+'.';
 }else box.hidden=true;
 $('friend').hidden=true;
}
$('next').addEventListener('click',()=>{if(reviewing)return;if(answers.length!==i+1)return;if(++i===deck.length)result();else draw(true);});
$('replay').addEventListener('click',()=>{
 reviewing=false;reviewIdx=-1;$('review-bar').hidden=true;
 savedMode=false;deck=drillDeck||dailyDeck;i=0;answers=[];streak=0;maxRun=0;
 buildQueue();updateBanner();draw(true);renderFriend();showStatus('');
});
const savedRetry=$('saved-retry'),savedRetryResult=$('saved-retry-result');
if(savedRetry)savedRetry.addEventListener('click',startSaved);
if(savedRetryResult)savedRetryResult.addEventListener('click',startSaved);
$('review-back').addEventListener('click',backToScore);
$('review-next-miss').addEventListener('click',nextMissed);
const retryAll=$('review-all');
if(retryAll)retryAll.addEventListener('click',()=>{const missed=missingIndexes();if(missed.length)startReview(missed[0]);});
function challengeUrl(){
 const u=new URL(location.pathname,location.origin);
 u.searchParams.set('day',key(chosen));u.searchParams.set('v',VERSION);u.searchParams.set('s',answers.filter(Boolean).length);
 return u.href;
}
function challengeText(){
 const score=answers.filter(Boolean).length;
 const when=chosen===current()?'today’s':nice.format(new Date(chosen*86400000))+'’s';
 return 'I scored '+score+'/5 on '+when+' Daily Korea Quiz. Can you beat it?';
}
$('copy-challenge').addEventListener('click',async()=>{
 const url=challengeUrl(),text=challengeText();
 try{await navigator.clipboard.writeText(text+'\n'+url);$('share-status').textContent='Challenge text and link copied — paste it into a message.';}
 catch{const f=$('share-url');f.value=url;f.hidden=false;f.focus();f.select();$('share-status').textContent='Copy this link to send the exact same quiz.';}
});
$('share').addEventListener('click',async()=>{
 const url=challengeUrl(), title='Daily Korea Quiz', text=challengeText();
 if(navigator.share)try{await navigator.share({title,text,url});return;}catch(e){if(e.name==='AbortError')return;}
 try{await navigator.clipboard.writeText(url);$('share-status').textContent='Challenge link copied.';}
 catch{const f=$('share-url');f.value=url;f.hidden=false;f.focus();f.select();$('share-status').textContent='Copy this link to send the exact same quiz.';}
});
window.addEventListener('pageshow',updateBanner);
buildQueue();
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||$('round').hidden)return;
 const tag=(e.target.tagName||'').toLowerCase();
 if(tag==='input'||tag==='textarea'||tag==='select')return;
 if(answers.length===i&&/^[1-4]$/.test(e.key)){
  const button=$('choices').children[Number(e.key)-1];
  if(button&&!button.disabled){e.preventDefault();button.click();}
 }else if(answers.length===i+1&&e.key==='Enter'&&!(e.target.closest&&e.target.closest('button,a,input,textarea,select'))){e.preventDefault();$('next').click();}
});
updateBanner();renderFriend();renderArchive();renderSaved();draw();
/* 2026-12-10 새벽 8차: 영문 허브 'Pick up where you left off'의 'Retry N saved'가 복습을 바로 열도록 ?saved=1을 받는다.
   저장된 오답이 있을 때만 시작하고, 주소에서는 값을 지워 새로고침이 복습을 다시 열지 않게 한다. */
if(query.get('saved')==='1'&&loadBank().length){
 startSaved();
 try{const u=new URL(location.href);u.searchParams.delete('saved');history.replaceState(null,'',u.pathname+u.search+u.hash);}catch{}
} else if(query.get('saved')==='1'){
 /* 2026-12-11 새벽 7차: 사진 퀴즈 복습 결과에서 넘어왔는데 저장된 오답이 없을 때 — 빈 화면 대신 다음 걸음을 알린다. */
 showStatus('No saved questions yet — anything you miss in a daily set lands here, ready for a short review.');
 try{const u=new URL(location.href);u.searchParams.delete('saved');history.replaceState(null,'',u.pathname+u.search+u.hash);}catch{}
}
