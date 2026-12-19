'use strict';
const GUIDE = 'https://commons.wikimedia.org/wiki/File:';
const items = [
 {id:'ge3mCCl4L3g', image:'wolji', alt:'A wooden pavilion with a curved tiled roof beside a large pond', prompt:'Which Gyeongju landmark is this?', choices:['Woljeonggyo Bridge','Donggung Palace and Wolji Pond','Gyeongju National Museum'], correct:1, ko:'동궁과 월지', fact:'Wolji was the pond of a secondary Silla palace. The traditional pavilions and their reflections make it a memorable evening stop.', file:'Donggung_Palace_01.jpg'},
 {id:'2AlFOWdVcgs', image:'observatory', alt:'A short, rounded stone tower with a small rectangular opening', prompt:'What was this stone tower built for?', choices:['Watching the night sky','Guarding a city gate','Storing grain'], correct:0, name:'Cheomseongdae Observatory', ko:'첨성대', fact:'Cheomseongdae is a stone observatory from the Silla kingdom. Its rounded body is built from courses of cut stone.', file:'Cheomseongdae_Observatory_01.jpg'},
 {id:'Sp_2kDOgL48', image:'pagoda', alt:'An ornate stone tower with stairs and railings in a temple courtyard', prompt:'Which pagoda stands in this courtyard?', choices:['Seokgatap Pagoda','Bunhwangsa Stone Pagoda','Dabotap Pagoda at Bulguksa Temple'], correct:2, ko:'불국사 다보탑', fact:'Bulguksa has two distinctive stone pagodas. Dabotap is the more ornate one, with stairways and carved railings.', file:'Dabotap_Pagoda_01.jpg'}
];
const expand = [
 ['vUHSV7IwTr4','gw','A close view of painted brackets beneath the roof of a monumental gate','This gate leads into Gyeongbokgung Palace. Which gate is it?',['Donhwamun Gate','Gwanghwamun Gate','Daehanmun Gate'],1,'광화문','This main gate of Gyeongbokgung opens toward Gwanghwamun Square. Step back into the square for a wider view.','Gwanghwamun_Close_Up_of_Roof_and_Title.jpg','Huntsmanleader','0','서울'],
 ['yKQWeuvLPIg','inj','A palace hall with a two-tiered tiled roof and decorative painted wood','Which palace contains Injeongjeon, the hall in this photo?',['Changdeokgung Palace','Deoksugung Palace','Changgyeonggung Palace'],0,'창덕궁 인정전','Injeongjeon is the main throne hall of Changdeokgung. Look for the raised stone terrace in front.','Injeongjeon_Hall_01.jpg','Bernard Gagnon','0','서울','Injeongjeon Hall, Changdeokgung'],
 ['iSCo3myxSl0','geun','A stately palace hall with a broad, layered roof','Which hall is the main throne hall of Gyeongbokgung?',['Gyeonghoeru Pavilion','Sujeongjeon Hall','Geunjeongjeon Hall'],2,'경복궁 근정전','Geunjeongjeon was the ceremonial center of Gyeongbokgung. The courtyard leads directly to its raised terrace.','Gyeongbokgung(palace)_Geunjeongjeon(hall).jpg','Brady Bellini','0','서울'],
 ['MAsaFxaxJ0w','heung','A tall tiled gatehouse above a stone base','This is the old east gate of Seoul. What is its formal name?',['Sungnyemun','Heunginjimun','Sukjeongmun'],1,'흥인지문','Heunginjimun is also called Dongdaemun. It connects to the story of the old Seoul City Wall.','Heunginjimun,_Seoul.jpg','Tristan Surtel','4.0','서울'],
 ['qafQf8bD1nA','sung','A timber gatehouse above an arched stone opening','Which landmark is also called Namdaemun, or Great South Gate?',['Sungnyemun','Gwanghuimun','Changuimun'],0,'숭례문','Sungnyemun was the main southern gate of the walled capital. Namdaemun Market is nearby, but the market is not the gate itself.','Sungnyemun_Gate,_front,_2013.jpg','DoulosCore at English Wikipedia','3.0','서울'],
 ['kzhI95cI6Y8','gam','Colorful houses stacked along a steep hillside','Which Busan neighborhood is pictured here?',['Huinnyeoul Culture Village','Jeonju Hanok Village','Gamcheon Culture Village'],2,'감천문화마을','Gamcheon’s painted homes and narrow lanes climb a Busan hillside. It is still a residential neighborhood, so explore quietly.','Gamcheon_Culture_Village.jpg','Bernard Gagnon','0','부산'],
 ['GfJKJPvdJiI','sea','An aerial view of a green crater rising from the coast','Which volcanic landmark rises off Jeju’s eastern shore?',['Seongsan Ilchulbong','Songaksan','Sanbangsan'],0,'성산일출봉','Seongsan Ilchulbong is a coastal volcanic tuff cone. The flat-looking top in the aerial view is its broad crater.','Seongsan_Ilchulbong_from_the_air.jpg','Korea.net / Korean Culture and Information Service','2.0','제주'],
 ['1YlR7ocRw2o','jeong','Several thin stone roofs stacked above one another','Where does this five-story stone pagoda stand?',['Bulguksa Temple','Jeongnimsa Temple Site','Bunhwangsa Temple'],1,'정림사지 오층석탑','The pagoda at Jeongnimsa Temple Site in Buyeo is a landmark of the Baekje period. Notice how each stone roof gets smaller as the tower rises.','Jeongnimsa_Temple_03.jpg','Bernard Gagnon','0','부여','Jeongnimsa Five-story Stone Pagoda'],
 ['FOvxnIRfRFg','buseok','Interlocking wooden brackets beneath a traditional roof','Which temple in Yeongju is home to Muryangsujeon Hall?',['Bongjeongsa Temple','Sudeoksa Temple','Buseoksa Temple'],2,'부석사 무량수전','Muryangsujeon is an old wooden hall at Buseoksa in Yeongju. Its interlocking wooden brackets are easier to see when you look up from beneath the eaves.','Muryangsujeon_at_Buseoksa_02.jpg','Bernard Gagnon','0','영주','Muryangsujeon Hall at Buseoksa']
];
items.push(...expand.map(([id,image,alt,prompt,choices,correct,ko,fact,file,author,license,city,name])=>({id,image,alt,prompt,choices,correct,ko,fact,file,author,license,city,name})));
const extra = [
 ['namsan','namsan','A tall observation tower silhouetted against a sunset','This tower looks out over Seoul from Namsan. Which landmark is it?',['Busan Tower','N Seoul Tower','LOTTE World Tower'],1,'남산서울타워','Namsan is the hill; N Seoul Tower sits at the top.','Ride the Namsan cable car or take a walking trail up the hill.','서울','Namsan Tower sunset, Seoul.jpg','Rtflakfizer','CC BY-SA 4.0'],
 ['gwangjang','gwangjang','A covered market aisle lined with stalls','Which Seoul market is known for mung bean pancakes and rows of food stalls?',['Gwangjang Market','Noryangjin Fish Market','Yangnyeongsi Herb Market'],0,'광장시장','Look for bindaetteok, savory pancakes made with ground mung beans.','Try a pancake from the food aisle and check the posted price before ordering.','서울','Korea-Seoul-Gwangjang Market-01.jpg','ayustety','CC BY-SA 2.0'],
 ['bukchon','bukchon','A sloping alley lined with tiled-roof houses','Which Seoul neighborhood is known for alleys lined with traditional hanok homes?',['Hongdae','Yeouido','Bukchon Hanok Village'],2,'북촌 한옥마을','Hanok are traditional Korean houses. Bukchon is still a residential neighborhood.','Keep voices down and check posted visitor hours before entering the residential lanes.','서울','Bukchon Hanok Village.jpg','Penmerahpenbiru','CC BY-SA 3.0'],
 ['Y7xNqbUogE8','seokjo','A pale building with tall columns and a triangular pediment behind a garden','Which palace building looks more like a European mansion than a Korean throne hall?',['Injeongjeon Hall','Seokjojeon Hall','Geunjeongjeon Hall'],1,'덕수궁 석조전','The columns and triangular pediment make this Deoksugung building stand out.','Compare it with the tiled roofs elsewhere in Deoksugung. Check tour rules before planning to go inside.','서울','Seokjojeon.jpg','Kimhs5400 (블루시티)','CC BY-SA 4.0'],
 ['Ta5ID3xbyY0','gyeonghoeru','A broad tiled pavilion on columns beside a palace pond','Which Gyeongbokgung pavilion stands beside a rectangular pond?',['Gyeonghoeru Pavilion','Sujeongjeon Hall','Geunjeongjeon Hall'],0,'경복궁 경회루','Gyeonghoeru was used for royal banquets. Its columns lift the main floor above the water.','Walk along the pond for a view of the whole pavilion.','서울','Gyeonghoeru Pavilion at Gyeongbokgung Palace.jpg','Suohros','CC0 1.0'],
 ['pEeZvUrvcoA','bunhwangsa','A low pagoda made of many dark rectangular stones','Which Gyeongju pagoda looks as if it were built with dark bricks?',['Dabotap Pagoda','Seokgatap Pagoda','Bunhwangsa Stone Pagoda'],2,'분황사 모전석탑','The small blocks were cut from stone to resemble bricks.','Look for the stone figures and carved details around the base.','경주','Korea-Gyeongju-Bunhwangsa-Three story stone pagoda-02.jpg','Alain Seguin','CC BY 3.0'],
 ['O3oJfyU04U8','jinju','A long tiled-roof pavilion in Jinju Fortress','This pavilion overlooks the Namgang River. Where is it?',['Chokseongnu Pavilion, Jinju','Woljeonggyo Bridge, Gyeongju','Gwanghallu Pavilion, Namwon'],0,'진주 촉석루','Chokseongnu is a riverside pavilion inside Jinju Fortress.','Pair the fortress with a walk along the Namgang River.','진주','Choksuk Pavillion-JinjuCastle.jpg','Knag Byeong Kee','CC BY 3.0'],
 ['jeonju','jeonju','A view over traditional tiled rooftops with blossoms at the edge','Which city is home to this hanok village, known for its traditional roofs and local food?',['Incheon','Jeonju','Sokcho'],1,'전주한옥마을','Jeonju’s hanok village is in the city center, near Gyeonggijeon Shrine.','Pair a walk among the tiled roofs with a bowl of Jeonju bibimbap.','전주','Jeonju Hanok Village 20230408 003.jpg','Mobius6','CC BY-SA 4.0'],
 ['haeundae','haeundae','A broad sandy beach backed by a city skyline','Which Busan beach is this wide stretch of sand near Dongbaekseom?',['Dadaepo Beach','Songdo Beach','Haeundae Beach'],2,'해운대해수욕장','Haeundae is a city beach with high-rises close to the sand.','For a longer walk, continue toward Dongbaekseom at the western end.','부산','Haeundae beach in Busan.jpg','Jon Åslund','CC BY 2.0'],
 ['haenyeo','haenyeo','A diver in a dark wetsuit crouching beside a net by the sea','What are Jeju’s traditional women free divers called?',['Haenyeo','Mudang','Pansori singers'],0,'제주 해녀박물관','Haenyeo gather seafood by holding their breath rather than using air tanks.','The map points to the Haenyeo Museum in Gujwa, where you can learn about their tools and traditions.','제주','Korea-Jeju-Haenyeo-02.jpg','karendotcom127','CC BY 2.0','Jeju haenyeo'],
 ['gwangalli','gwangalli','An illuminated suspension bridge viewed across the water at night','From which Busan beach is the illuminated Gwangan Bridge directly across the water?',['Haeundae Beach','Gwangalli Beach','Dadaepo Beach'],1,'광안리해수욕장','Gwangan Bridge spans the bay in front of Gwangalli.','Walk the beachfront after dark for the bridge view in the photo.','부산','Gwangan Bridge and Gwangalli Beach - Gwangalli2721.jpg','lumoplank','CC0 1.0'],
 ['IUv1IaUpmW0','mokpo','A red-brick building with contrasting pale trim','This red-brick building once housed a consulate. Which city is it in?',['Gunsan','Incheon','Mokpo'],2,'목포근대역사관 1관','This is Mokpo Modern History Museum No. 1, in a former Japanese consulate.','Look for the museum’s No. 1 building on the map, not the separate No. 2 site.','목포','Mokpo Modern History Museum (Building 1) 20241005 001.jpg','Mobius6','CC BY-SA 4.0','Mokpo Modern History Museum No. 1']
];
items.push(...extra.map(([id,image,alt,prompt,choices,correct,ko,fact,tip,city,file,author,licenseLabel,name])=>({id,image,alt,prompt,choices,correct,ko,fact,tip,city,file,author,licenseLabel,name})));
/* 2026-12-16 새벽 6차: 정답 뒤에 읽는 명소 배경 해설 — 국문 /quiz/places/의 23곳 story에 대응하는 영문판 24곳.
   각 80~120자(합 2,750자), 정답을 고르면 짧은 설명(fact) 아래 'Background' 한 단락으로 이어 읽는다. */
const stories = {
 wolji: "Silla dug this pond in 674 for a royal retreat. Long called Anapji, it took the name Wolji from a cup found in 1975.",
 observatory: "Built under Queen Seondeok in the 7th century, Cheomseongdae has 362 stones, often read as a lunar year's days.",
 pagoda: "Dabotap and Seokgatap share Bulguksa's courtyard, both from the 8th century. Dabotap's carved stairs set it apart.",
 gw: "Gwanghwamun is Gyeongbokgung's south gate, first built in 1395 and rebuilt in 1867. Its name speaks of spreading light.",
 inj: "Injeongjeon is Changdeokgung's throne hall, a UNESCO site. Its stone terrace ranked each official at state ceremonies.",
 geun: "Geunjeongjeon, Gyeongbokgung's main throne hall, was raised in 1395 and rebuilt in 1867. Its terrace ranked the court.",
 heung: "Heunginjimun, the east gate of the Seoul wall, dates from 1396 and was rebuilt in 1869. Its small outer gate is rare.",
 sung: "Sungnyemun, the old south gate, was built in 1398 and restored after a 2008 fire. It stood at the capital's centre.",
 gam: "Gamcheon began in the 1950s as a hillside district for families displaced by war. Artists painted its alleys after 2009.",
 sea: "Seongsan Ilchulbong rose from the sea in one eruption about 5,000 years ago. Its tuff cone has a wide crater.",
 jeong: "The Jeongnimsa pagoda in Buyeo dates to the Baekje period, around the 7th century. Few Baekje stone pagodas survive.",
 buseok: "Built in the 13th century, Muryangsujeon at Buseoksa is among Korea's oldest wooden halls. Its brackets carry the roof.",
 namsan: "N Seoul Tower opened in 1980 on Namsan, the hill at Seoul's centre. Joseon-era signal fires here warned the capital.",
 gwangjang: "Gwangjang Market opened in 1905 as Korea's first permanent market. Its food alleys are known for bindaetteok.",
 bukchon: "Bukchon lies between two palaces, where officials once lived. Its hanok lanes date from late Joseon and are still homes.",
 seokjo: "Seokjojeon is a Western hall in Deoksugung, built between 1900 and 1910 for Emperor Gojong. It is now an art museum.",
 gyeonghoeru: "Gyeonghoeru was built in 1412 for royal banquets and rebuilt in 1867. Its columns lift it above a square pond.",
 bunhwangsa: "Bunhwangsa's pagoda was built in 634 from stone cut to look like brick. It once had nine stories; three remain.",
 jinju: "Chokseongnu stands on a cliff above the Jinju Namgang. It served as a command post in the 1592 siege the city remembers.",
 jeonju: "Jeonju Hanok Village grew around Gyeonggijeon, which keeps a portrait of King Taejo. The city is known for bibimbap.",
 haeundae: "Haeundae grew from a fishing beach into Busan's best-known resort after the railway arrived. Dongbaekseom has a walk.",
 haenyeo: "Jeju's haenyeo dive without air tanks, holding their breath about a minute. The Gujwa museum explains their tools.",
 gwangalli: "Gwangalli faces Gwangan Bridge, opened in 2003 across the bay. The beach is a night spot; the bridge is lit after dark.",
 mokpo: "This building was a Japanese consulate from 1900 and is now Mokpo's modern history museum."
};
items.forEach(p => { if (stories[p.image]) p.story = stories[p.image]; });

/* 2026-12-14 새벽 1차: 네 번째 선택지를 더해 4지선다로 맞춤 — 본문 안내(‘four possible places’)와 키보드 1–4, 힌트가 오답 하나를 지우는 동작이 모두 네 개를 전제로 한다.
   정답 위치가 A~D에 고루 퍼지도록 자리를 식으로 정하고, 그만큼 correct 인덱스를 옮긴다. */
const FOURTH = {
 wolji:'Hwangnyongsa Temple Site',
 observatory:'Measuring rainfall',
 pagoda:'Woljeongsa Octagonal Pagoda',
 gw:'Honghwamun Gate',
 inj:'Gyeonghuigung Palace',
 geun:'Sajeongjeon Hall',
 heung:'Changuimun Gate',
 sung:'Heunginjimun Gate',
 gam:'Ihwa Mural Village',
 sea:'Yongduam Rock',
 jeong:'Mireuksa Temple Site',
 buseok:'Haeinsa Temple',
 namsan:'Woobang Tower, Daegu',
 gwangjang:'Jagalchi Market',
 bukchon:'Seochon',
 seokjo:'Changgyeonggung Grand Greenhouse',
 gyeonghoeru:'Hyangwonjeong Pavilion',
 bunhwangsa:'Jeongnimsa Five-story Stone Pagoda',
 jinju:'Yeongnamnu Pavilion, Miryang',
 jeonju:'Andong',
 haeundae:'Gwangalli Beach',
 haenyeo:'Nongak dancers',
 gwangalli:'Songdo Beach',
 mokpo:'Busan'
};
/* 아이템 24개 순서대로 네 번째 선택지를 넣을 자리 — 정답이 A·B·C·D에 6개씩 고루 퍼지게 계산한 값 */
const FOURTH_SLOT = [2,1,3,2,1,2,1,1,2,0,1,2,2,1,3,2,1,2,1,1,2,0,1,2];
items.forEach((p,i)=>{
 const add=FOURTH[p.image];
 if(!add||p.choices.length>=4) return;
 const slot=FOURTH_SLOT[i]!==undefined?FOURTH_SLOT[i]:((i*3+1)%4);
 p.choices.splice(slot,0,add);
 if(p.correct>=slot) p.correct+=1;
});
const extraByImage = Object.fromEntries(items.map(p=>[p.image,p]));
const themed = (name, guide, images) => ({name,guide,items:images.map(image=>extraByImage[image])});
const packs = {
 gyeongju:{name:'Historic Gyeongju', items:items.slice(0,3), guide:'gyeongju'},
 seoul:{name:'Palaces & Gates of Seoul', items:items.slice(3,8), guide:'seoul'},
 beyond:{name:'Beyond Seoul', items:items.slice(8,12), guide:'beyond'},
 all:{name:'Original Korea Challenge', items:items.slice(0,12), guide:'all'},
 city:themed('Seoul Streets & Skylines','seoul',['namsan','gwangjang','bukchon','gw','heung','sung']),
 palaces:themed('Palaces & Pavilions','seoul',['seokjo','gyeonghoeru','inj','geun','wolji','buseok']),
 heritage:themed('Historic Korea','gyeongju',['observatory','pagoda','bunhwangsa','jeong','jinju','jeonju']),
 coast:themed('Coast & Islands','beyond',['haeundae','haenyeo','gwangalli','gam','sea','mokpo']),
};
packs.all24={name:'Around Korea', guide:'all', items:[...packs.city.items,...packs.coast.items,...packs.heritage.items,...packs.palaces.items]};
/* 사진마다 한 줄 한국 문화·배경 힌트 — 힌트 버튼에서 오답 하나 제거와 함께 보여 준다 (2026-12-10) */
const culture = {
 wolji:'“Wolji” means moon pond. Silla kings once watched the moon reflected here from a secondary palace.',
 observatory:'Built in the 7th century, this is often called the oldest surviving astronomical observatory in East Asia.',
 pagoda:'This pagoda copies a wooden pavilion in stone — note the stairways and stone railings.',
 gw:'This is the main gate of Gyeongbokgung, opening toward the square that carries its name.',
 inj:'This throne hall sits behind a raised stone terrace with two rows of rank markers.',
 geun:'The king held court in this hall, and the courtyard in front is lined with rank stones.',
 heung:'Its name means “gate of rising benevolence”. This was the east gate of the walled capital.',
 sung:'Korea’s National Treasure No. 1, rebuilt after a fire in 2008. It was the great south gate.',
 gam:'A hillside neighborhood built in the 1950s that artists began painting in 2009.',
 sea:'A tuff cone left by a volcanic eruption in shallow water, with a wide crater at the top.',
 jeong:'A Baekje-period stone pagoda in Buyeo, one of the oldest of its kind in Korea.',
 buseok:'One of Korea’s oldest wooden halls, held up by bracket sets fitted without nails.',
 namsan:'The tower opened in 1980 as a broadcast tower; the hill below it is a city park.',
 gwangjang:'A market that opened in 1905, known for mung bean pancakes and mayak gimbap.',
 bukchon:'These hanok lanes sit between Gyeongbokgung and Changdeokgung palaces.',
 seokjo:'Completed in 1910, this was the first Western-style stone building inside a Korean palace.',
 gyeonghoeru:'A royal banquet pavilion whose name means “a joyous meeting”.',
 bunhwangsa:'Built in 634, this pagoda imitates brickwork using cut stone blocks.',
 jinju:'A riverside pavilion inside Jinju Fortress, tied to the siege of 1592.',
 jeonju:'The village grew around Gyeonggijeon, the shrine that keeps a royal portrait.',
 haeundae:'Korea’s best-known beach, named after the pen name of a Silla scholar.',
 haenyeo:'Jeju’s women free divers were listed by UNESCO as intangible heritage in 2016.',
 gwangalli:'The illuminated bridge is about 7.4 km long and links the city to an island.',
 mokpo:'A treaty port opened in 1897, so consulates and warehouses once lined this shore.'
};
const tips = {
 wolji:'Try a stroll along the pond after dusk for reflections of the lit pavilions.',
 observatory:'Pair this stop with a walk past the nearby royal tomb mounds.',
 pagoda:'In the temple courtyard, compare Dabotap with the plainer Seokgatap.',
 gw:'Step back into Gwanghwamun Square for a wider view.',
 inj:'Look for the stone markers lined up in the courtyard.',
 geun:'Walk across the courtyard to see the raised terrace from the front.',
 heung:'Look for the nearby Seoul City Wall walking route.',
 sung:'Combine the gate with a visit to nearby Namdaemun Market.',
 gam:'Stay on public lanes and keep voices down around homes.',
 sea:'Look out over the cone from the coast if you would rather skip the climb.',
 jeong:'Walk around the pagoda to see how its layered roofline changes with the light.',
 buseok:'Look up from beneath the eaves to see the wooden joinery.',
};
const guides={
 gyeongju:['Plan two days in Gyeongju','https://ktrip-notes.blogspot.com/2026/11/gyeongju-in-2-days-easy-autumn.html'],
 seoul:['Plan your first Seoul stay','https://ktrip-notes.blogspot.com/2026/11/best-areas-to-stay-in-seoul-for-first.html'],
 beyond:['Read our Jeju family trip notes','https://ktrip-notes.blogspot.com/2026/11/hamdeok-beach-jeju-with-toddler-emerald.html'],
 all:['Browse the Korea travel guides','../travel/']
};
const byId = new Map(items.map(item=>[item.id,item]));
const query = new URL(location.href).searchParams;
const entries = query.getAll('set');
const incoming = entries[0]?.split(',') || [];
const selected = Object.hasOwn(packs,query.get('region')) ? query.get('region') : 'city';
const match = entries.length===1 && new Set(incoming).size===incoming.length && Object.keys(packs).find(key=>packs[key].items.length===incoming.length && incoming.every(id=>byId.has(id)&&packs[key].items.includes(byId.get(id))));
const pack = packs[match || selected];
const themeDeck = match ? incoming.map(id=>byId.get(id)) : pack.items;
let deck = themeDeck;
let retryMode = false;
const at = id => document.getElementById(id);
const answerName = p => p.name || p.choices[p.correct];
/* 지역 표기: 결과 요약과 지도 링크가 같은 이름을 쓰도록 한 곳에 모은다 (2026-12-11 2차) */
const cityEN = {'서울':'Seoul','부산':'Busan','제주':'Jeju','부여':'Buyeo','영주':'Yeongju','경주':'Gyeongju','진주':'Jinju','전주':'Jeonju','목포':'Mokpo','인천':'Incheon','수원':'Suwon','강릉':'Gangneung'};
const cityKo = p => p.city || '경주';
const cityLabel = p => cityEN[cityKo(p)] || p.city || 'Korea';
/* 2026-12-12 4차: 퀴즈 결과 → /en/travel/ 지역 카드(#seoul·#gyeongju·#busan·#jeju)로 되돌아가는 역방향 동선.
   3차에서 만든 여행 → 퀴즈(지역 카드의 'Next: name 6 photos')와 짝을 이룬다. */
const TRIP_RETURN = {
 seoul:{label:'Seoul', anchor:'seoul', line:'Two nights on one subway line · “How much is this?” at a market stall'},
 gyeongju:{label:'Gyeongju', anchor:'gyeongju', line:'A taxi between the tombs and Wolji Pond · “Please take a photo of us.”'},
 busan:{label:'Busan', anchor:'busan', line:'Gamcheon before the tour buses, Gwangalli after dark · “Let me off here.”'},
 jeju:{label:'Jeju', anchor:'jeju', line:'A car or a day tour · “Not spicy, please,” at a restaurant'}
};
const CITY_TRIP = {'서울':'seoul','경주':'gyeongju','부산':'busan','제주':'jeju'};
function tripReturn(){
 const wrap=at('gk-trip'), listEl=at('gk-trip-list');
 if(!wrap||!listEl) return;
 const groups=new Map();
 deck.forEach((p,i)=>{const slug=CITY_TRIP[cityKo(p)];if(!slug)return;
  const g=groups.get(slug)||{right:0,total:0};g.total++;if(answers[i])g.right++;groups.set(slug,g);});
 if(!groups.size){wrap.hidden=true;return;}
 wrap.hidden=false;
 listEl.replaceChildren(...[...groups.entries()].map(([slug,g])=>{
  const r=TRIP_RETURN[slug], li=make('li',''), a=make('a','');
  a.href='../travel/#'+r.anchor;
  a.append(make('strong', r.label+' — read the card again →'));
  a.append(make('small', r.line+' · '+(g.right===g.total?'all '+g.total:g.right+' of '+g.total)+' right in this round'));
  li.append(a);return li;
 }));
 const foot=at('gk-trip-foot');
 if(foot) foot.textContent=groups.size===1
  ?'One region in this round. The other three region cards are further down the travel page.'
  :'Four regions are covered there — Seoul, Gyeongju, Busan and Jeju.';
}
const mapHref = p => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.ko + ' ' + cityKo(p));
let index = 0, answers = [], streak = 0, best = 0, hintUsed = 0, hintThis = false;
const make = (tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
const STORE_PROGRESS = 'gk.progress.v1';
function loadProgress(){ try { return JSON.parse(localStorage.getItem(STORE_PROGRESS) || '{}') || {}; } catch { return {}; } }
function saveProgress(o){ try { localStorage.setItem(STORE_PROGRESS, JSON.stringify(o)); } catch {} }
function progressKey(){ return match || selected; }
function renderPackProgress(){
 const prog = loadProgress();
 document.querySelectorAll('[data-pack]').forEach(a => {
  const rec = prog[a.dataset.pack];
  a.classList.toggle('done', !!(rec && rec.done));
  let badge = a.querySelector('.gk-done');
  if (rec && rec.done) {
   if (!badge) { badge = make('span', '✓'); badge.className = 'gk-done'; badge.setAttribute('aria-label', 'finished'); a.appendChild(badge); }
   badge.title = 'Best ' + rec.right + '/' + rec.total;
  } else if (badge) { badge.remove(); }
 });
 const sid = at('gk-theme-best'), cur = prog[progressKey()];
 if (sid) sid.textContent = cur ? cur.right + '/' + cur.total : '—';
 const line = at('gk-themes-line');
 if (line) {
  const themes = ['city','palaces','heritage','coast','all24'];
  const done = themes.filter(k => prog[k] && prog[k].done).length;
  line.textContent = done ? 'Themes finished: ' + done + ' of ' + themes.length + '.' : 'Finish a theme to save your best result here.';
 }
}

function queueLabel(p,i){
 if(answers[i]===undefined) return 'Photo '+(i+1);
 return (answers[i]?'✓ ':'✗ ')+answerName(p);
}
function renderQueue(){
 const list=at('gk-queue'); if(!list) return;
 list.replaceChildren(...deck.map((p,i)=>{
  const li=make('li',queueLabel(p,i));
  li.title=p.prompt;
  if(i===index&&!at('quiz').hidden) li.classList.add('now');
  if(answers[i]===true) li.classList.add('ok');
  else if(answers[i]===false) li.classList.add('no');
  return li;
 }));
}
function sideUpdate(){
 if(!at('gk-score-side')) return;
 at('gk-pack-name').textContent=pack.name;
 at('gk-count-side').textContent=(at('quiz').hidden?deck.length:index+1)+' / '+deck.length;
 at('gk-meter').style.width=(deck.length?((at('quiz').hidden?deck.length:index+(answers.length===index+1?1:0))/deck.length*100):0)+'%';
 at('gk-score-side').textContent=answers.filter(Boolean).length;
 at('gk-streak-side').textContent=streak;
 at('gk-best-side').textContent=best;
 renderQueue();
}
function comboUpdate(){
 const c=at('combo'); if(!c) return;
 c.hidden=streak<2;
 c.textContent='🔥 '+streak+' in a row';
 c.classList.toggle('hot',streak>=4);
}
function draw(focus=false) {
 const p=deck[index];
 at('quiz').hidden=false;at('results').hidden=true;
 at('progress').textContent='Photo '+(index+1)+' of '+deck.length;
 at('bar').style.width=((index+1)/deck.length*100)+'%';
 at('photo').alt=p.alt;at('photo').src='../assets/'+p.image+'.webp';
 at('question').textContent=p.prompt;
 at('reveal').hidden=true;at('feedback').textContent='';at('next').hidden=true;
 /* 2026-12-16 6차: 다음 사진으로 넘기면 배경 해설도 지운다 */
 const storyLine=at('story-line');
 if(storyLine){storyLine.hidden=true;at('story').textContent='';}
 hintThis=false;
 const hintBtn=at('hint');
 if(hintBtn){hintBtn.hidden=false;hintBtn.disabled=false;hintBtn.textContent='Need a hint? Remove one wrong choice';}
 at('hint-status').textContent='';
 comboUpdate();sideUpdate();
 at('choices').replaceChildren(...p.choices.map((choice,i)=>{
  const button=make('button',choice);button.type='button';button.className='choice';
  button.addEventListener('click',()=>answer(i));return button;
 }));
 if(focus) at('question').focus();
}
function answer(i){
 if(answers.length!==index)return;
 const p=deck[index], correct=i===p.correct;
 answers.push(correct);
 if(correct){streak++;best=Math.max(best,streak);}else{streak=0;}
 [...at('choices').children].forEach((button,k)=>{
   button.disabled=true;
   if(k===p.correct)button.classList.add('correct');
   else if(k===i)button.classList.add('wrong');
 });
 at('verdict').textContent=(correct?'Correct: ':'Not quite. It’s ')+answerName(p)+' ('+p.ko+').';
 at('detail').textContent=p.fact;
 /* 2026-12-16 6차: 짧은 설명 아래에 명소 배경 해설 한 단락 */
 const storyLine=at('story-line');
 if(storyLine){const st=p.story||'';at('story').textContent=st;storyLine.hidden=!st;}
 at('tip').textContent=p.tip || tips[p.image];
 at('map').href=mapHref(p);
 const credit=at('credit'), license=at('license');
 credit.href=GUIDE+encodeURIComponent(p.file.replaceAll(' ','_'));
 credit.textContent='Photo: '+(p.author||'Bernard Gagnon')+' (resized; display may crop)';
 const label=p.licenseLabel || (p.license&&p.license!=='0'?'CC BY-SA '+p.license:'CC0 1.0');
 const parts=/^CC (BY-SA|BY) ([0-9.]+)$/.exec(label);
 license.href=parts?'https://creativecommons.org/licenses/'+parts[1].toLowerCase()+'/'+parts[2]+'/':'https://creativecommons.org/publicdomain/zero/1.0/';
 license.textContent=label;
 at('reveal').hidden=false;at('feedback').textContent=at('verdict').textContent;
 const hb=at('hint');if(hb){hb.disabled=true;hb.hidden=true;}
 at('hint-status').textContent='';
 comboUpdate();sideUpdate();
 at('next').textContent=index+1===deck.length?'See my score':'Next photo';at('next').hidden=false;at('next').focus();
}
/* 2026-12-11 새벽 2차: 결과를 장소 목록으로 — 영어 이름·한글 이름·지역·지도 링크.
   틀린 곳은 붉은 배경으로 남겨 바로 다시 볼 수 있게 한다. */
function summaryRow(p,i,right){
 const li=make('li','');
 li.className='sum-row'+(right?'':' missed');
 const top=make('div','');top.className='sum-top';
 const tick=make('span',right?'✓':'✗');tick.className='sum-tick';tick.setAttribute('aria-hidden','true');
 const body=make('div','');body.className='sum-body';
 const name=make('strong',answerName(p));name.className='sum-name';
 const meta=make('span',p.ko+' · '+cityLabel(p)+(p.name&&p.choices[p.correct]!==p.name?' · '+p.choices[p.correct]:''));meta.className='sum-meta';
 body.append(name,meta);
 const map=make('a','Map');map.className='sum-map';map.href=mapHref(p);map.target='_blank';map.rel='noopener noreferrer';
 map.setAttribute('aria-label','Open '+answerName(p)+' on a map in a new tab');
 top.append(tick,body,map);
 li.append(top);
 /* 2026-12-12 4차: 틀린 장소는 기억에 남는 한 줄을 함께 남긴다 */
 if(!right){
  const cue=culture[p.image];
  if(cue){const rev=make('p','');rev.className='sum-review';
   const b=make('b','Remember it: ');rev.append(b,document.createTextNode(cue));li.append(rev);}
 }
 return li;
}
function result(){
 at('quiz').hidden=true;at('results').hidden=false;
 const right=answers.filter(Boolean).length,rate=Math.round(right/deck.length*100);
 at('score').textContent=right+' / '+deck.length;
 at('gk-grade').textContent=rate===100?'Perfect round — every place found.':
  rate>=80?'Sharp eye — almost all of them.':
  rate>=60?'A solid round — more than half.':
  rate>=40?'A start — the visit tips still work.':
  'Tough round — try a six-photo theme first.';
 const medal=at('gk-medal');
 if(medal) medal.textContent=rate===100?'🏆':rate>=80?'🥇':rate>=60?'🥈':rate>=40?'🥉':'🎯';
 at('gk-best').textContent=best;at('gk-total').textContent=deck.length;at('gk-acc').textContent=rate+'%';
 const key=progressKey(), prog=loadProgress(), prev=prog[key];
 const rec={right:right,total:deck.length,done:answers.length===deck.length,best:best,at:new Date().toISOString().slice(0,10)};
 /* 2026-12-10 새벽 4차: 틀린 곳만 다시 푸는 라운드는 테마 최고 기록을 덮어쓰지 않는다. */
 const newBest=!retryMode&&(!prev||right>prev.right);
 if(newBest){prog[key]=rec;saveProgress(prog);}
 /* 2026-12-15 새벽 4차: 국문 /quiz/places/와 같은 '내 최고 기록' 비교 줄 — 첫 기록·신기록·동률·남은 문제. */
 renderRecord(prev,right,deck.length);
 renderPackProgress();
 at('gk-hints').textContent=hintUsed?(hintUsed+' hint'+(hintUsed>1?'s':'')+' used — hints do not change your score.'):'No hints used — every choice was yours.';
 const order=['city','palaces','heritage','coast','all24'];
 const themeWrap=at('gk-themes');
 if(themeWrap){
  themeWrap.replaceChildren(...order.map(k=>{
   const p2=prog[k], li=make('li',packs[k].name);
   if(p2&&p2.done) li.classList.add('done');
   if(k===progressKey()) li.classList.add('now');
   const scoreEl=make('b',p2?p2.right+'/'+p2.total:'—');
   li.appendChild(scoreEl);
   return li;
  }));
 }
 const nextKey=order.find(k=>!(prog[k]&&prog[k].done))||'all24';
 const np=packs[nextKey];
 at('next-theme').href='?region='+nextKey;
 at('next-theme').querySelector('strong').textContent=(np===pack?'Play this theme again →':'Next theme: '+np.name+' →');
 at('next-theme-note').textContent=np.items.length+' photos · best '+(prog[nextKey]?prog[nextKey].right+'/'+prog[nextKey].total:'not played yet');
 /* 2026-12-11 새벽 7차: '틀린 곳 다시 풀기' 결과의 다음 동선을 복습 결과에 맞춘다.
    복습에서 남은 곳이 있으면 저장된 오답 복습(/en/daily/?saved=1)으로, 다 맞했으면 원래 테마 재도전으로.
    일반 결과는 위에서 정한 '다음 테마' 동작을 그대로 둔다. */
 const retryLeft=answers.filter(a=>a===false).length;
 const tryTitle=at('try-next-title'), tryLede=at('try-next-lede'), dailyCard=at('daily-card');
 if(dailyCard) dailyCard.hidden=false;
 if(tryTitle) tryTitle.textContent=retryMode?'Next after this review':'Try next';
 if(tryLede) tryLede.textContent=retryMode
  ?'Read the list above once more, then keep the habit going somewhere else on the site.'
  :'You have seen the photo — here is how to stand there yourself, or a light Korean reading for the day.';
 if(retryMode&&retryLeft){
  at('next-theme').href='../daily/?saved=1';
  at('next-theme').querySelector('strong').textContent='Review saved questions →';
  at('next-theme-note').textContent=retryLeft+(retryLeft===1?' place is':' places are')+' still missed. Read the list above once more, then clear your saved Daily Korea questions.';
  /* 같은 목적지(/en/daily/) 카드는 하나만 남긴다. */
  if(dailyCard) dailyCard.hidden=true;
 }else if(retryMode){
  const themeKey=match||selected, qs=new URLSearchParams({region:themeKey});
  if(match) qs.set('set',themeDeck.map(p=>p.id).join(','));
  at('next-theme').href='?'+qs.toString();
  at('next-theme').querySelector('strong').textContent='Review complete — play '+pack.name+' again →';
  at('next-theme-note').textContent=themeDeck.length+' photos · clear them all in one pass this time.';
 }
 tripReturn();
 sideUpdate();
 at('summary').replaceChildren(...deck.map((p,i)=>summaryRow(p,i,!!answers[i])));
 /* 틀린 랜드마크만 다시 도전 버트 */
 const missedCount=answers.filter(a=>a===false).length;
 const retryBtn=at('retry-missed');
 if(retryBtn){retryBtn.hidden=!missedCount;retryBtn.textContent='Retry missed places ('+missedCount+')';}
 if(retryMode) at('result-title').textContent='Missed places: your round';
 at('sharing').textContent='';at('share-url').hidden=true;at('result-title').focus();
}
/* 2026-12-15 새벽 4차: 결과에서 '내 최고 기록'과 이번 판을 나란히 보여 주고,
   신기록이면 축하 · 아니면 몇 문제 차이인지 알려 다음 도전 이유를 만든다.
   국문 /quiz/places/의 같은 줄과 문구 구조를 맞췄다. */
function renderRecord(prev,right,total){
 const el=at('gk-record');if(!el)return;
 const note=at('gk-record-note');
 el.classList.remove('is-new');
 if(note){note.hidden=true;note.textContent='';}
 if(retryMode){el.hidden=true;el.textContent='';return;}
 let text='',fresh=false;
 const prevRight=prev?Number(prev.right):0, prevTotal=prev?Number(prev.total):total;
 const behind=prevRight-right;
 if(!prev||!prev.done){
  text='📌 First result for this theme — '+right+'/'+total+' is your mark. Play the same photos again to beat it.';
 }else if(right>prevRight){
  text='🏅 New best — '+prevRight+'/'+prevTotal+' → '+right+'/'+total+'. This is the mark to beat next time.';
  fresh=true;
 }else if(right===prevRight){
  text='Level with your best of '+right+'/'+total+' — one more right answer would set a new record.';
 }else{
  text='Your best on this theme is '+prevRight+'/'+prevTotal+'. '+behind+(behind===1?' right answer':' right answers')
   +' would match it, '+(behind+1)+' would beat it.';
 }
 el.textContent=text;el.hidden=false;el.classList.toggle('is-new',fresh);
 if(note){
  note.textContent='Saved on this device only — retry rounds on missed places never overwrite the record.';
  note.hidden=false;
 }
}
function link(){
 const url=new URL(location.pathname,location.origin);
 url.searchParams.set('region',match || selected);
 url.searchParams.set('set',deck.map(p=>p.id).join(','));
 return url.href;
}
at('next').addEventListener('click',()=>{if(answers.length!==index+1)return;if(++index===deck.length)result();else draw(true);});
at('hint').addEventListener('click',()=>{
 if(hintThis||answers.length!==index)return;
 const p=deck[index];
 const open=p.choices.map((_,i)=>i).filter(i=>i!==p.correct&&!at('choices').children[i].disabled);
 if(!open.length)return;
 const pick=open[Math.floor(Math.random()*open.length)];
 const btn=at('choices').children[pick];
 btn.classList.add('hinted');btn.disabled=true;
 hintThis=true;hintUsed++;
 at('hint').disabled=true;at('hint').textContent='Hint used';
 const note=culture[p.image]||'';
 at('hint-status').textContent=(note?note+' ':'')+'One wrong choice is out — your score stays the same.';
 at('feedback').textContent='Hint: one wrong choice removed.'+(note?' '+note:'');
});
at('reset').addEventListener('click',()=>{retryMode=false;deck=themeDeck;at('result-title').textContent=pack.name+': your score';index=0;answers=[];streak=0;best=0;hintUsed=0;draw(true);});
at('share').addEventListener('click',async()=>{
 const url=link(), title='Guess Where in Korea: '+pack.name;
 if(navigator.share) try {await navigator.share({title,text:'Can you guess the same '+deck.length+' places?',url});return;} catch(error){if(error.name==='AbortError')return;}
 try {await navigator.clipboard.writeText(url);at('sharing').textContent='Challenge link copied.';} catch {
  const field=at('share-url');field.value=url;field.hidden=false;field.focus();field.select();at('sharing').textContent='Copy this link to send the exact same photos.';
 }
});
/* 2026-12-10 새벽 4차: 결과에서 틀린 랜드마크만 바로 다시 풀기 (세션 안에서만, 테마 최고 기록은 그대로) */
at('retry-missed').addEventListener('click',()=>{
 const missed=deck.filter((p,i)=>answers[i]===false);
 if(!missed.length)return;
 retryMode=true;deck=missed;index=0;answers=[];streak=0;best=0;hintUsed=0;hintThis=false;
 at('results').hidden=true;at('quiz').hidden=false;
 at('result-title').textContent='Missed places: your round';
 draw(true);
 at('feedback').textContent='Retrying '+missed.length+' missed place'+(missed.length===1?'':'s')+' — your theme best stays as it is.';
});
at('copy-result').addEventListener('click',async()=>{
 const right=answers.filter(Boolean).length, rate=Math.round(right/deck.length*100);
 const text='Guess Where in Korea — '+pack.name+': '+right+'/'+deck.length+' ('+rate+'%)'+', best streak '+best+'. Can you beat it?';
 const body=text+'\n'+link();
 try {await navigator.clipboard.writeText(body);at('sharing').textContent='Result text copied — paste it anywhere. The link only carries the theme and photo set.';}
 catch {
  const field=at('share-url');field.value=body;field.hidden=false;field.focus();field.select();at('sharing').textContent='Copy this text to share your result.';
 }
});
at('edition').textContent=pack.name+' · '+deck.length+' photos';
at('result-title').textContent=pack.name+': your score';
const [guideText,guideUrl]=guides[pack.guide];
at('trip-link').textContent=guideText+' →';at('trip-link').href=guideUrl;
for(const a of document.querySelectorAll('[data-pack]')) if(packs[a.dataset.pack]===pack) a.setAttribute('aria-current','page');
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||at('quiz').hidden) return;
 const tag=(e.target.tagName||'').toLowerCase();
 if(tag==='input'||tag==='textarea'||tag==='select') return;
 if((e.key==='h'||e.key==='H')&&answers.length===index){e.preventDefault();at('hint').click();return;}
 if(answers.length===index&&/^[1-4]$/.test(e.key)){
  const button=at('choices').children[Number(e.key)-1];
  if(button&&!button.disabled){e.preventDefault();button.click();}
 }else if(answers.length===index+1&&e.key==='Enter'&&!(e.target.closest&&e.target.closest('button,a,input,textarea,select'))){e.preventDefault();at('next').click();}
});
draw();
renderPackProgress();

/* 2026-12-20 새벽 2차: All 24 places — 권역 필터 칩 + 'Been there' 체크리스트.
   체크 상태는 이 브라우저의 localStorage에만 저장하고 주소·공유 링크·서버로 보내지 않는다. */
(function initPlaceChecklist(){
  const host = document.getElementById('place-checklist');
  const listEl = document.getElementById('gkPlaceList');
  const chipsEl = document.getElementById('gkAreaChips');
  if (!host || !listEl || !chipsEl) return;
  const AREA_DEFS = [
    {key:'all', label:'All'},
    {key:'seoul', label:'Seoul'},
    {key:'yeongnam', label:'Gyeongsang & Busan'},
    {key:'honam', label:'Honam, Chungcheong & Jeju'}
  ];
  const ORDER = ['seoul','yeongnam','honam'];
  const areaKey = p => {
    const c = cityKo(p);
    if (c === '서울') return 'seoul';
    if (['경주','부산','영주','진주'].indexOf(c) > -1) return 'yeongnam';
    return 'honam';
  };
  const rows = items.map((p, i) => ({p, i, area: areaKey(p)}))
    .sort((a, b) => ORDER.indexOf(a.area) - ORDER.indexOf(b.area) || a.i - b.i);
  const VISIT_KEY = 'notopened.en.guess.visited.v1';
  const valid = new Set(items.map(p => p.id));
  const readVisited = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(VISIT_KEY) || '[]');
      return new Set(Array.isArray(raw) ? raw.filter(id => valid.has(id)) : []);
    } catch { return new Set(); }
  };
  const saveVisited = set => { try { localStorage.setItem(VISIT_KEY, JSON.stringify([...set])); } catch {} };
  let visited = readVisited();
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const counts = {all: rows.length};
  ORDER.forEach(k => { counts[k] = rows.filter(r => r.area === k).length; });
  const chips = [];
  let active = 'all';
  const note = document.getElementById('gkVisibleNote');
  const countEl = document.getElementById('gkVisitCount');
  const barEl = document.getElementById('gkVisitBar');
  const fillEl = document.getElementById('gkVisitFill');

  rows.forEach(r => {
    const li = el('li', 'gk-place-row');
    li.dataset.area = r.area;
    li.dataset.id = r.p.id;
    const btn = el('button', 'gk-visit-btn');
    btn.type = 'button';
    btn.dataset.visit = r.p.id;
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', 'Mark ' + answerName(r.p) + ' as a place I have been to');
    const mark = el('span', 'gk-visit-mark', '✓');
    mark.setAttribute('aria-hidden', 'true');
    btn.append(mark, document.createTextNode('Been there'));
    btn.addEventListener('click', () => {
      if (visited.has(r.p.id)) visited.delete(r.p.id); else visited.add(r.p.id);
      saveVisited(visited);
      render();
    });
    const body = el('div', 'gk-place-body');
    body.append(
      el('strong', 'gk-place-name', answerName(r.p)),
      el('span', 'gk-place-meta', r.p.ko + ' · ' + cityLabel(r.p)),
      el('p', 'gk-place-story', r.p.story || r.p.fact || '')
    );
    const map = el('a', 'gk-place-map', 'Map');
    map.href = mapHref(r.p);
    map.target = '_blank';
    map.rel = 'noopener noreferrer';
    map.setAttribute('aria-label', 'Open ' + answerName(r.p) + ' on a map in a new tab');
    li.append(btn, body, map);
    listEl.append(li);
    r.li = li;
    r.btn = btn;
  });

  AREA_DEFS.forEach(a => {
    if (!counts[a.key]) return;
    const b = el('button', 'gk-area-chip');
    b.type = 'button';
    b.dataset.area = a.key;
    b.setAttribute('aria-pressed', 'false');
    b.append(document.createTextNode(a.label + ' '), el('span', 'gk-area-count', String(counts[a.key])));
    b.setAttribute('aria-label', a.label + ', ' + counts[a.key] + ' places');
    b.addEventListener('click', () => { active = a.key; apply(); });
    chipsEl.append(b);
    chips.push(b);
  });

  function apply() {
    let shown = 0;
    rows.forEach(r => {
      const on = active === 'all' || r.area === active;
      r.li.hidden = !on;
      if (on) shown++;
    });
    chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.area === active)));
    if (note) {
      const label = (AREA_DEFS.find(a => a.key === active) || AREA_DEFS[0]).label;
      note.textContent = active === 'all'
        ? 'Showing all ' + rows.length + ' places'
        : 'Showing ' + shown + ' places in ' + label;
    }
  }
  function render() {
    rows.forEach(r => {
      const on = visited.has(r.p.id);
      r.btn.setAttribute('aria-pressed', String(on));
      r.li.classList.toggle('is-visited', on);
    });
    const n = visited.size;
    if (countEl) countEl.textContent = n + ' / ' + rows.length + ' places';
    if (fillEl) fillEl.style.width = (rows.length ? n / rows.length * 100 : 0) + '%';
    if (barEl) {
      barEl.setAttribute('aria-valuemax', String(rows.length));
      barEl.setAttribute('aria-valuenow', String(n));
      barEl.setAttribute('aria-valuetext', n + ' of ' + rows.length + ' places visited');
    }
  }
  window.addEventListener('storage', event => {
    if (event.key === VISIT_KEY || event.key === null) { visited = readVisited(); render(); }
  });
  apply();
  render();
})();
