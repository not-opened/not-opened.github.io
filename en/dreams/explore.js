/* 2026-12-09 round 4: recently viewed dream guides (localStorage).
   2026-12-14 round 4: related-guide list moved to the static dream-related nav, so nothing here repeats it.
   Guide metadata is generated from the hub cards; nothing typed or stored leaves the browser. */
(() => {
  'use strict';
  const GUIDES = [{"slug":"snake","title":"Snake Dream Meaning: Person, Rival, or Warning?","category":"Animals","blurb":"A snake is usually about a person, not a reptile: a rival, a relative, or someone on your mind."},{"slug":"spider","title":"Spider Dream Meaning: Money, News, or a Visitor?","category":"Animals","blurb":"A spider lowering itself on a thread is read as news or money arriving, and the thread is the detail."},{"slug":"dog","title":"Dog Dream Meaning: A Friend, a Warning, or a Bite","category":"Animals","blurb":"A dog usually stands for a person near you: steady company, a loud voice, or an unexpected bite."},{"slug":"cat","title":"Cat Dream Meaning: Korean Lore and What to Notice","category":"Animals","blurb":"A cat can mean a person whose intentions are hard to read, or a quiet alertness in your week."},{"slug":"fish","title":"Fish Dream Meaning: Money, Children, or News?","category":"Animals","blurb":"A fish can mean money, children, or news, and the water matters as much as the catch."},{"slug":"bird","title":"Bird Dream Meaning: A Message, a Guest, or a Warning?","category":"Animals","blurb":"Birds are messengers in Korean lore: one that lands close brings news, one that circles has not settled."},{"slug":"cow","title":"Cow Dream Meaning: Wealth, Patience, and a Lost Cow","category":"Animals","blurb":"Cows mean slow, earned wealth in Korean lore — the harvest and the household rather than a windfall."},{"slug":"horse","title":"Horse Dream Meaning: Ambition and the Ride You Take","category":"Animals","blurb":"The horse is ambition and speed in Korean lore; the telling turns on who holds the reins."},{"slug":"butterfly","title":"Butterfly Dream Meaning: A Visitor, a Wish, or a Taemong?","category":"Animals","blurb":"Butterflies bring gentle visits and wishes in Korean lore, and appear as a taemong symbol for a gentle child."},{"slug":"turtle","title":"Turtle Dream Meaning: Patience, Long Life, and Money","category":"Animals","blurb":"Turtles carry long life, protection, and slow money in Korean lore — a story about patience rather than speed."},{"slug":"whale","title":"Whale Dream Meaning: The Big Chance Crossing Your Path","category":"Animals","blurb":"Whales are large chances in Korean lore, with a warning when one is stranded on the shore."},{"slug":"frog","title":"Frog Dream Meaning: Money Hopping Into the House","category":"Animals","blurb":"Frogs bring small money and noisy abundance in Korean lore — a modest, friendly reading."},{"slug":"rat","title":"Rat Dream Meaning: Worry, Storage, or a Small Gain","category":"Animals","blurb":"Rats read as small worries and stored money in Korean lore, depending on whether they steal or save."},{"slug":"insects","title":"Bug and Insect Dream Meaning: Crawling, Swarming, Stinging","category":"Animals","blurb":"Insects are small worries multiplying in Korean lore; the number and the place of the sting carry the reading."},{"slug":"water","title":"Water Dream Meaning: Clear vs Muddy Water","category":"Nature","blurb":"Clear water is calm or money flowing in, and muddy water is confusion. The sea adds size."},{"slug":"fire","title":"Fire Dream Meaning: Money, Anger, or Both?","category":"Nature","blurb":"Korean lore reads fire two ways at once: money or gain, and anger or a problem to put out."},{"slug":"snow-and-rain","title":"Snow and Rain Dream Meaning: Weather as Mood","category":"Nature","blurb":"Snow is read as something accumulating quietly, and rain as release. Neither forecasts weather."},{"slug":"mountain","title":"Mountain Dream Meaning: The Climb You're On","category":"Nature","blurb":"A mountain is read through the climb: a goal, an obstacle, or the size of what you took on."},{"slug":"flood","title":"Flood Dream Meaning: Water Rising, and What It Carries","category":"Nature","blurb":"Floods mean volume — feeling or money arriving faster than you can hold it — in Korean lore."},{"slug":"earthquake","title":"Earthquake Dream Meaning: Ground That Will Not Hold","category":"Nature","blurb":"Earthquakes question a foundation in Korean lore; what stays standing is the detail that matters."},{"slug":"drowning","title":"Drowning Dream Meaning: Going Under and Coming Up","category":"Nature","blurb":"Drowning reads as being overwhelmed in Korean lore; coming up is recovery, not a narrow escape from fate."},{"slug":"bridge","title":"Bridge Dream Meaning: Crossing, and What Waits on the Other Side","category":"Nature","blurb":"Bridges are transitions in Korean lore, carrying both connection and separation."},{"slug":"flower","title":"Flower Dream Meaning: A Gift, a Compliment, or a Season","category":"Nature","blurb":"Flowers mean affection and a good season in Korean lore; wilting ones are about timing, not loss."},{"slug":"tree","title":"Tree Dream Meaning: Roots, Growth, and Fruit You Can Reach","category":"Nature","blurb":"Trees are family lines and personal growth in Korean lore; a fallen tree is a structure ending, not a death omen."},{"slug":"blood","title":"Blood Dream Meaning: Money, Pain, or a Bond","category":"Body","blurb":"Blood reads as life, family, and gain in Korean lore — a positive reading despite the alarming image."},{"slug":"nails","title":"Nail Dream Meaning: Broken Nails and Lost Strength","category":"Body","blurb":"Nails are the small strengths that finish a task in Korean lore; a break is a last-minute setback."},{"slug":"car-accident","title":"Car Accident Dream: Control, Not a Premonition","category":"People and events","blurb":"A crash dream is read through who held the wheel and how much you felt in control — not as a warning."},{"slug":"death","title":"Death Dream Meaning: Why Korean Lore Reads It Backwards","category":"People and events","blurb":"Korean lore reads a death dream backwards: an ending that makes room for a beginning."},{"slug":"exams","title":"Exam Dream Meaning: Why You Dream of Failing","category":"People and events","blurb":"Exam dreams are about being judged, not about a test, and arrive at moments of evaluation."},{"slug":"baby-and-pregnancy","title":"Baby and Pregnancy Dreams: Korean Taemong Meaning","category":"People and events","blurb":"What taemong means in Korean dream lore, and why it is told as a wish rather than a forecast."},{"slug":"wedding","title":"Wedding Dream Meaning: A Beginning or a Parting?","category":"People and events","blurb":"A wedding is read through the ceremony, not the person, and your own can be told as a parting."},{"slug":"cheating","title":"Cheating Dream: Trust, Not a Verdict","category":"People and events","blurb":"A cheating dream is read as a worry about trust and being seen, never as evidence about a person."},{"slug":"ancestor","title":"Ancestor Dream Meaning: When a Grandparent Visits","category":"People and events","blurb":"Ancestor visits are family care in Korean lore — a bright face for peace, a troubled face for attention."},{"slug":"friend","title":"Friend Dream Meaning: An Old Face and an Old Question","category":"People and events","blurb":"Friends in dreams mirror your own history and equal relationships in Korean lore, not the friend’s real life."},{"slug":"celebrity","title":"Celebrity Dream Meaning: Being Seen, and By Whom","category":"People and events","blurb":"Celebrities stand for the wish to be recognised in Korean lore, and the telling turns on how they treated you."},{"slug":"stranger","title":"Stranger Dream Meaning: Help From Someone You Do Not Know","category":"People and events","blurb":"Strangers in Korean lore are unknown parts of your life — a benefactor, a new chance, or unnamed pressure."},{"slug":"parents","title":"Parents Dream Meaning: Worry, Love, and a Phone Call","category":"People and events","blurb":"Parents read as safety, family duty, and worry in Korean lore — often a prompt to call rather than a symbol."},{"slug":"birth","title":"Giving Birth Dream Meaning: Effort, Delivery, and Relief","category":"People and events","blurb":"Birth dreams mean a long effort reaching delivery in Korean lore — not a pregnancy sign."},{"slug":"house","title":"House Dream Meaning: Rooms, Moves, and Collapse","category":"Everyday things","blurb":"A house stands for the dreamer or the family; an unopened room points to an unused part of you."},{"slug":"haircut","title":"Haircut Dream Meaning: Who Held the Scissors?","category":"Everyday things","blurb":"Hair is vitality and standing, so a cut means a change in how others see you."},{"slug":"getting-lost","title":"Getting Lost Dream Meaning: Lost or Undecided?","category":"Everyday things","blurb":"Getting lost is read as direction, not danger: a decision that has not settled."},{"slug":"mirror","title":"Mirror Dream Meaning: The Face That Isn't Yours","category":"Everyday things","blurb":"A mirror is the self-image: honesty, feeling unseen, or a change in how you see yourself."},{"slug":"door","title":"Door Dream Meaning: A Locked Door and What Is Behind It","category":"Everyday things","blurb":"Doors are thresholds and permission in Korean lore — the telling turns on which side you were on."},{"slug":"key","title":"Key Dream Meaning: Finding One, Losing One, Opening a Lock","category":"Everyday things","blurb":"Keys are the answer to a blocked problem in Korean lore, read together with the door."},{"slug":"phone","title":"Phone Dream Meaning: A Cracked Screen and a Missed Call","category":"Everyday things","blurb":"Phones mean connection and the fear of losing it in Korean lore — a blocked line, not a bad omen."},{"slug":"shoes","title":"Shoe Dream Meaning: Losing a Shoe or Wearing New Ones","category":"Everyday things","blurb":"Shoes are companions and roles in Korean lore; losing one shoe reads as a partnership changing."},{"slug":"stairs","title":"Stairs and Elevator Dream Meaning: The Climb and the Wait","category":"Everyday things","blurb":"Stairs are your own effort and elevators are borrowed progress in Korean lore."},{"slug":"train","title":"Train Dream Meaning: Missing the Train, and Where It Goes","category":"Everyday things","blurb":"Trains are life stages on a schedule you do not control in Korean lore; missing one is a prompt, not a punishment."},{"slug":"driving","title":"Driving Dream Meaning: Who Has the Wheel?","category":"Everyday things","blurb":"Driving dreams are about control and direction in Korean lore; a missing brake means a week without one."},{"slug":"knife","title":"Knife Dream Meaning: Handed, Used, or Threatened","category":"Everyday things","blurb":"Knives read as cutting decisions and pressure in Korean lore; the telling turns on who held it."},{"slug":"fruit","title":"Fruit Dream Meaning: Picking, Ripe, or Rotting","category":"Food","blurb":"Fruit is the yield of effort in Korean lore, and a child symbol in the taemong tradition."},{"slug":"food","title":"Food Dream Meaning: A Full Table or Food Gone Bad","category":"Food","blurb":"Food is care in Korean lore — the rice table and the shared meal before any reading of luck."},{"slug":"money-and-gold","title":"Money and Gold Dream Meaning: Korean Lore","category":"Money and luck","blurb":"Money is read by what happens to it, and gold as something valuable you have not used yet."},{"slug":"lottery","title":"Lottery Dream Meaning: Luck Stories, Not Numbers","category":"Money and luck","blurb":"Korean money dreams are retold before a draw, but no dream carries a winning number."},{"slug":"poop","title":"Poop Dream Meaning: Why It Means Money in Korea","category":"Money and luck","blurb":"A classic money dream in Korean lore: the messier it is, the luckier it is told to be."},{"slug":"wallet","title":"Wallet Dream Meaning: Losing, Finding, or Being Robbed","category":"Money and luck","blurb":"Wallets mean your grip on what you have earned in Korean lore — a loosening, not a forecast of theft."},{"slug":"being-chased","title":"Being Chased Dream Meaning: What to Notice","category":"Dream reflection","blurb":"A pursuer, a blocked path, or the moment you finally reach safety, and what the chase can tell you."},{"slug":"falling","title":"Falling Dream Meaning: The Stair That Wasn't There","category":"Dream reflection","blurb":"A fall is a picture of losing your footing rather than a sign of bad luck."},{"slug":"flying","title":"Flying Dream Meaning: Freedom or Exposed?","category":"Dream reflection","blurb":"Flying can feel like freedom or like being exposed, and that feeling tells you the most."},{"slug":"teeth-falling-out","title":"Teeth Falling Out: Korean Meaning and 3 Readings","category":"Dream reflection","blurb":"What Korean lore says about teeth falling out, and three readings worth trying instead."},{"slug":"crying","title":"Crying Dream Meaning: Why Crying in a Dream Feels Good","category":"Dream reflection","blurb":"Crying dreams are release in Korean lore, and many tellings read them as good news coming."},{"slug":"laughing","title":"Laughing Dream Meaning: Joy, Nerves, or a Warning","category":"Dream reflection","blurb":"Laughter is warmth in Korean lore, read cautiously when it is forced or alone."},{"slug":"pig-dream","title":"Pig Dream Meaning: Why Korea Calls It Lucky","category":"Korean folklore","blurb":"Why a pig dream is called a 길몽 (auspicious dream) in Korean folklore, and what it does not promise."},{"slug":"dragon","title":"Dragon Dream Meaning: Korea’s Rain Guardian","category":"Korean folklore","blurb":"A Korean dragon brings rain and guards water, and is read as auspicious rather than monstrous."},{"slug":"tiger","title":"Tiger Dream Meaning: The Mountain Guardian","category":"Korean folklore","blurb":"Korea’s mountain guardian: courage, authority, and a taemong symbol for a brave child."},{"slug":"ghost","title":"Ghost Dream Meaning: An Unfinished Story","category":"Korean folklore","blurb":"Korean ghosts ask for something left unfinished, which is how the dream is usually read."},{"slug":"temple","title":"Temple Dream Meaning: Praying, Monks, and a Quiet Inside","category":"Korean folklore","blurb":"Temples mean a quiet place you need in Korean lore, with the monk as the voice of your own judgement."},{"slug":"taemong","title":"Taemong: Korean Pregnancy Dreams Explained (태몽)","category":"Taemong","blurb":"Taemong is Korea’s conception dream: a family story with ten classic symbols, told as a wish rather than a forecast."},{"slug":"taemong-dragon","title":"Dragon Taemong: A Dragon Rising in a Pregnancy Dream","category":"Taemong","blurb":"The dragon is the grandest taemong symbol — a child of strong presence, told as a wish rather than a promise."},{"slug":"taemong-tiger","title":"Tiger Taemong: A Tiger That Comes to You in a Dream","category":"Taemong","blurb":"The tiger taemong is courage and protection — a bold child, with a folk son-guess that is not a rule."},{"slug":"taemong-big-snake","title":"Big Snake Taemong: A Python That Comes Into the House","category":"Taemong","blurb":"A big snake in taemong means a strong-willed child and money arriving — a family story, not a forecast."},{"slug":"taemong-pig-cow","title":"Pig and Cow Taemong: A Golden Pig in Your Arms","category":"Taemong","blurb":"Pig and cow taemong tell a child who will provide — the pig loudly with money, the cow quietly with steadiness."},{"slug":"taemong-fish","title":"Fish Taemong: A Carp or Goldfish in a Pregnancy Dream","category":"Taemong","blurb":"Fish taemong means talent — the carp for success, the goldfish for a gentle, bright child."},{"slug":"taemong-fruit","title":"Peach and Apple Taemong: Fruit Received in a Dream","category":"Taemong","blurb":"Fruit taemong is the gentle-child symbol — the peach most of all, with a daughter guess that is folk, not fact."},{"slug":"taemong-nuts","title":"Jujube, Chestnut and Pepper Taemong: Seeds and Sons","category":"Taemong","blurb":"Jujube, chestnut and pepper taemong are seed symbols, with old son guesses that are history, not fact."},{"slug":"taemong-sun-moon-star","title":"Sun, Moon and Star Taemong: Light Entering the House","category":"Taemong","blurb":"Sun, moon and star taemong read as a noticed child — visibility, calm, and surprising talent."},{"slug":"taemong-jewelry","title":"Gold, Jewelry and Ring Taemong: Something Precious","category":"Taemong","blurb":"Gold and jewelry taemong read as a child who is valued — preciousness before money."},{"slug":"taemong-flower-butterfly-bird","title":"Flower, Butterfly and Bird Taemong: The Gentle Child","category":"Taemong","blurb":"Flower, butterfly and bird taemong tell a gentle child — temperament symbols rather than money or status."}];
  const KEY = 'notopened.en.dreams.recent.v1';
  const SAVED_KEY = 'notopened.en.dreams.saved.v1';
  const bySlug = new Map(GUIDES.map(g => [g.slug, g]));
  const parts = location.pathname.split('/').filter(Boolean);
  const isDreams = parts[0] === 'en' && parts[1] === 'dreams';
  const slug = isDreams && parts.length === 3 && bySlug.has(decodeURIComponent(parts[2])) ? decodeURIComponent(parts[2]) : '';
  const isHub = isDreams && parts.length === 2;

  function read() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      const seen = new Set();
      return raw.filter(item => item && bySlug.has(item.slug) && !seen.has(item.slug) && seen.add(item.slug)).slice(0, 8);
    } catch (e) { return []; }
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 8))); } catch (e) { /* private mode */ }
  }
  function readSaved() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      const seen = new Set();
      return raw.filter(s => typeof s === 'string' && bySlug.has(s) && !seen.has(s) && seen.add(s)).slice(0, 30);
    } catch (e) { return []; }
  }
  function writeSaved(list) {
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(list.slice(0, 30))); } catch (e) { /* private mode */ }
  }
  /* 2026-12-20 새벽 1차: dream detail “Save this dream” button — saved in this browser only. */
  function addSaveControl(article, slug) {
    if (!article || article.querySelector('[data-dream-save]')) return;
    const row = document.createElement('div');
    row.className = 'dream-save-row';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dream-save-btn';
    btn.setAttribute('data-dream-save', slug);
    const st = document.createElement('span');
    st.className = 'dream-save-status';
    st.setAttribute('role', 'status');
    st.setAttribute('aria-live', 'polite');
    const sync = (announce) => {
      const on = readSaved().includes(slug);
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? '★ Saved' : '☆ Save this dream';
      if (announce) st.textContent = on
        ? 'Saved on this device only. Find it under “Saved dreams” on the dream guides page.'
        : 'Removed from saved dreams.';
    };
    btn.addEventListener('click', () => {
      const now = readSaved().includes(slug);
      const list = readSaved().filter(s => s !== slug);
      if (!now) list.unshift(slug);
      writeSaved(list);
      sync(true);
    });
    sync(false);
    row.append(btn, st);
    const lede = article.querySelector('.lede');
    if (lede) lede.insertAdjacentElement('afterend', row); else article.insertBefore(row, article.firstChild);
  }
  function card(g) {
    const a = document.createElement('a');
    a.className = 'recent-card-link';
    a.href = g.slug + '/';
    const cat = document.createElement('span');
    cat.className = 'recent-cat';
    cat.textContent = g.category;
    const strong = document.createElement('strong');
    strong.textContent = g.title;
    a.append(cat, strong);
    return a;
  }

  if (slug) {
    const current = bySlug.get(slug);
    const list = read().filter(item => item.slug !== slug);
    list.unshift({ slug: slug, at: Date.now() });
    write(list);

    const article = document.querySelector('article.dream-article');
    if (article) {
      addSaveControl(article, current.slug);
      /* 2026-12-14 4차: 'More in {theme}' 3개는 정적 nav.dream-related에 서버 렌더로 옮겨
         같은 관련 꿈 목록이 두 번 서지 않게 했습니다. 여기서는 이 기기의 '최근 본 꿈'만 덧붙입니다. */
      /* 2026-12-09 round 6: recently viewed dreams on detail pages (max 4). */
      const recent = read().filter(item => item.slug !== current.slug).slice(0, 4);
      if (recent.length) {
        const back = document.createElement('section');
        back.className = 'dream-next dream-recent-inline';
        const h2 = document.createElement('h2');
        h2.textContent = 'Recently viewed dreams ';
        /* 2026-12-21 round 3: count badge on detail-page recent list */
        const rc = document.createElement('span');
        rc.className = 'recent-count';
        rc.textContent = String(recent.length);
        h2.append(rc);
        const lede = document.createElement('p');
        lede.className = 'dream-next-lede';
        lede.textContent = 'Saved on this device only, so you can go straight back to a guide you opened earlier. Nothing is sent anywhere.';
        const ul = document.createElement('ul');
        ul.className = 'dream-next-guides';
        recent.forEach(item => {
          const li = document.createElement('li');
          li.append(card(bySlug.get(item.slug)));
          ul.append(li);
        });
        back.append(h2, lede, ul);
        article.append(back);
      }
    }
  }

  if (isHub) {
    const host = document.getElementById('dreamRecent');
    if (host) {
      const list = read();
      if (list.length) {
        const strip = host.querySelector('.recent-strip');
        const clear = host.querySelector('[data-recent-clear]');
        strip.textContent = '';
        const recentShown = list.slice(0, 4);
        recentShown.forEach(item => strip.append(card(bySlug.get(item.slug))));
        /* 2026-12-21 round 3: count badge beside the hub heading */
        const recentCount = document.getElementById('dreamRecentCount');
        if (recentCount) recentCount.textContent = String(recentShown.length);
        host.hidden = false;
        if (clear) clear.addEventListener('click', () => {
          write([]);
          host.hidden = true;
          const status = document.getElementById('dreamRecentStatus');
          if (status) status.textContent = 'Recently viewed dreams cleared on this device.';
        });
      }
    }
    const savedHost = document.getElementById('dreamSaved');
    if (savedHost) {
      const renderSaved = () => {
        const list = readSaved();
        const strip = savedHost.querySelector('.recent-strip');
        if (strip) {
          strip.textContent = '';
          /* 2026-12-21 round 3: saved count badge, refreshed on remove and clear */
          const savedShown = list.slice(0, 6);
          const savedCount = document.getElementById('dreamSavedCount');
          if (savedCount) savedCount.textContent = String(savedShown.length);
          savedShown.forEach(item => {
            const g = bySlug.get(item);
            if (!g) return;
            /* 2026-12-20 새벽 2차: 저장한 꿈 카드마다 개별 삭제(×) 버튼 */
            const wrap = document.createElement('div');
            wrap.className = 'saved-card-wrap';
            wrap.append(card(g));
            const x = document.createElement('button');
            x.type = 'button';
            x.className = 'saved-card-x';
            x.setAttribute('data-saved-remove', item);
            x.setAttribute('aria-label', 'Remove ' + g.title + ' from saved dreams');
            const mark = document.createElement('span');
            mark.setAttribute('aria-hidden', 'true');
            mark.textContent = '×';
            x.append(mark);
            x.addEventListener('click', () => {
              writeSaved(readSaved().filter(slug => slug !== item));
              renderSaved();
              const status = document.getElementById('dreamSavedStatus');
              if (status) status.textContent = 'Removed “' + g.title + '” from saved dreams.';
            });
            wrap.append(x);
            strip.append(wrap);
          });
        }
        savedHost.hidden = !list.length;
      };
      const clearSaved = savedHost.querySelector('[data-saved-clear]');
      if (clearSaved) clearSaved.addEventListener('click', () => {
        writeSaved([]);
        renderSaved();
        const status = document.getElementById('dreamSavedStatus');
        if (status) status.textContent = 'Saved dreams cleared on this device.';
      });
      renderSaved();
    }
  }
})();
