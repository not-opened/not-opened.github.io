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
const deck=[{category:'Landmark photo',prompt:landmark.prompt,choices:landmark.choices,correct:landmark.correct,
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
 sideUpdate();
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
 for(let k=0;k<7;k++){
  const n=current()-k;
  if(n<EPOCH)break;
  const version=liveVersion(n);
  const store=version==='2'?v2:v1;
  const score=Object.hasOwn(store,key(n))?store[key(n)]:null;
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
function answer(k){
 if(answers.length!==i)return;
 const q=deck[i],right=k===q.correct;answers.push(right);
 if(right){streak++;maxRun=Math.max(maxRun,streak);}else{streak=0;}
 [...$('choices').children].forEach((b,n)=>{b.disabled=true;if(n===q.correct)b.classList.add('correct');else if(n===k)b.classList.add('wrong');});
 $('verdict').textContent=(right?'Correct: ':'Not quite. The answer is ')+q.label+'.';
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
 comboUpdate();sideUpdate();
 $('next').textContent=i+1===deck.length?'See my score':'Next question';$('next').hidden=false;$('next').focus();
}
function result(){
 const score=answers.filter(Boolean).length;saveScore(score);
 $('round').hidden=true;$('results').hidden=false;
 $('score').textContent=score+' / '+deck.length;
 $('daily-grade').textContent=score===5?'Five out of five — a clean sweep. 🏆':
  score===4?'Four of five — very close. 🥇':
  score===3?'Three of five — a solid daily. 🥈':
  score===2?'Two of five — every explanation is still yours to keep. 🥉':
  'Every answer comes with the story; a new set opens tomorrow.';
 const bestLabel=$('dl-best-label');
 if(bestLabel)bestLabel.textContent=active()?'Best today':'Best that day';
 $('dl-best').textContent=Math.max(records(VERSION==='2'?NEW_STORE:OLD_STORE)[key(chosen)]??0,bestToday,score)+' / 5';
 $('dl-maxrun').textContent=maxRun;
 $('dl-daystreak-result').textContent=dayStreak;
 renderPick();
 sideUpdate();
 $('breakdown').replaceChildren(...deck.map((q,k)=>el('li',q.category+' · '+(answers[k]?'Correct':'Missed')+' · '+q.label)));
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
$('next').addEventListener('click',()=>{if(answers.length!==i+1)return;if(++i===deck.length)result();else draw(true);});
$('replay').addEventListener('click',()=>{i=0;answers=[];streak=0;maxRun=0;draw(true);renderFriend();});
$('share').addEventListener('click',async()=>{
 const score=answers.filter(Boolean).length;
 const u=new URL(location.pathname,location.origin);u.searchParams.set('day',key(chosen));u.searchParams.set('v',VERSION);u.searchParams.set('s',score);
 const url=u.href, title='Daily Korea Quiz';
 const when=chosen===current()?'today’s':nice.format(new Date(chosen*86400000))+'’s';
 const text='I scored '+score+'/5 on '+when+' Daily Korea Quiz. Can you beat it?';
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
updateBanner();renderFriend();renderArchive();draw();
