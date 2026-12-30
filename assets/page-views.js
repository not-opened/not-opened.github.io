// No cookies, storage, search parameters, hash, referring page, or form data.
(() => {
  const script=document.currentScript;
  if(!script || window.top!==window.self || location.origin!=='https://notopened.com') return;
  const pages=new Map([
    ['/','home'],['/en/','en-home'],['/quiz/','quiz'],['/quiz/places/','places'],
    ['/fortune/','saju'],['/fortune/dream/','dream'],['/fortune/monthly/','monthly'],
    ['/go-chess/','board'],['/en/daily/','en-daily'],['/en/guess-korea/','en-guess-korea'],
    ['/en/janggi/','en-janggi'],['/en/travel/','en-travel'],['/en/dreams/','en-dreams'],
    ['/en/saju/','en-saju'],['/en/mbti/','en-mbti'],
    ['/quiz/daily-games/','daily-games'],['/en/daily-games/','en-daily-games'],
    ['/ja/daily-games/','ja-daily-games'],['/zh-hant/daily-games/','zh-daily-games'],
    ['/ja/','ja-home'],['/zh-hant/','zh-hant-home'],
    ['/ja/travel/','ja-travel'],['/zh-hant/travel/','zh-hant-travel'],
    ['/arcade/','arcade'],['/seo/','seo']
  ]);
  const path=location.pathname.replace(/\/index\.html$/,'/').replace(/([^/])$/,'$1/');
  const page=pages.get(path), configured=script.dataset.counter;
  if(!page || !configured) return;
  let endpoint;
  try { endpoint=new URL(configured); } catch { return; }
  if(endpoint.protocol!=='https:' || endpoint.username || endpoint.password || endpoint.pathname!=='/count' || endpoint.search || endpoint.hash) return;
  if(window.__notopenedPageViewSent) return;
  function count(){
    if(document.visibilityState!=='visible'||document.prerendering||window.__notopenedPageViewSent)return;
    window.__notopenedPageViewSent=true;
    document.removeEventListener('visibilitychange',count);
    document.removeEventListener('prerenderingchange',count);
    fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain'},body:page,credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,mode:'cors'}).catch(()=>{});
  }
  document.addEventListener('visibilitychange',count);
  document.addEventListener('prerenderingchange',count);
  count();
})();
