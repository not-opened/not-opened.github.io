'use strict';
/* Sentence search for /en/dreams/ — pure client-side keyword matching over the 78 guides. */
const DREAM_INDEX = [
{
"s": "snake",
"l": "Snake",
"c": "Animals",
"k": [
"snake",
"serpent",
"snakes",
"viper",
"python",
"crawl",
"hiss",
"뱀",
"구렁이"
],
"d": "A snake is usually about a person, not a reptile: a rival, a relative, or someone on your mind."
},
{
"s": "spider",
"l": "Spider",
"c": "Animals",
"k": [
"spider",
"spiders",
"web",
"thread",
"bite",
"bug",
"insect",
"거미",
"거미줄"
],
"d": "A spider lowering itself on a thread is read as news or money arriving, and the thread is the detail."
},
{
"s": "dog",
"l": "Dog",
"c": "Animals",
"k": [
"dog",
"puppy",
"bark",
"bite",
"loyal",
"friend",
"개",
"강아지",
"짖다",
"물다"
],
"d": "A dog usually stands for a person near you: steady company, a loud voice, or an unexpected bite."
},
{
"s": "cat",
"l": "Cat",
"c": "Animals",
"k": [
"cat",
"kitten",
"scratch",
"stray",
"고양이",
"새끼고양이",
"할퀴다"
],
"d": "A cat can mean a person whose intentions are hard to read, or a quiet alertness in your week."
},
{
"s": "fish",
"l": "Fish",
"c": "Animals",
"k": [
"fish",
"fishing",
"pond",
"catch",
"물고기",
"낚시",
"잉어",
"붕어"
],
"d": "A fish can mean money, children, or news, and the water matters as much as the catch."
},
{
"s": "water",
"l": "Water",
"c": "Nature",
"k": [
"water",
"sea",
"ocean",
"river",
"flood",
"wave",
"swim",
"drowning",
"물",
"바다",
"강",
"홍수",
"수영"
],
"d": "Clear water is calm or money flowing in, and muddy water is confusion. The sea adds size."
},
{
"s": "fire",
"l": "Fire",
"c": "Nature",
"k": [
"fire",
"flame",
"burning",
"smoke",
"house",
"on",
"불",
"화재",
"불꽃",
"연기"
],
"d": "Korean lore reads fire two ways at once: money or gain, and anger or a problem to put out."
},
{
"s": "snow-and-rain",
"l": "Snow and Rain",
"c": "Nature",
"k": [
"raining",
"rain",
"snow",
"storm",
"umbrella",
"wet",
"눈",
"비",
"폭우",
"우산"
],
"d": "Snow is read as something accumulating quietly, and rain as release. Neither forecasts weather."
},
{
"s": "mountain",
"l": "Mountain",
"c": "Nature",
"k": [
"mountain",
"climb",
"peak",
"summit",
"hike",
"산",
"등산",
"정상",
"오르다"
],
"d": "A mountain is read through the climb: a goal, an obstacle, or the size of what you took on."
},
{
"s": "car-accident",
"l": "Car Accident",
"c": "People and events",
"k": [
"car accident",
"car crash",
"crash",
"accident",
"car",
"driving",
"road",
"vehicle",
"collision",
"교통사고",
"자동차"
],
"d": "A crash dream is read through who held the wheel and how much you felt in control — not as a warning."
},
{
"s": "death",
"l": "Death",
"c": "People and events",
"k": [
"death",
"died",
"dead",
"die",
"funeral",
"grave",
"mourning",
"coffin",
"죽음",
"장례",
"무덤",
"상"
],
"d": "Korean lore reads a death dream backwards: an ending that makes room for a beginning."
},
{
"s": "exams",
"l": "Exam",
"c": "People and events",
"k": [
"exam",
"test",
"school",
"blank",
"paper",
"late",
"clock",
"desk",
"수능",
"시험",
"학교",
"시험지",
"지각"
],
"d": "Exam dreams are about being judged, not about a test, and arrive at moments of evaluation."
},
{
"s": "baby-and-pregnancy",
"l": "Baby and Pregnancy Dreams",
"c": "People and events",
"k": [
"pregnant",
"pregnancy",
"baby",
"taemong",
"birth",
"child",
"fruit",
"dragon",
"tiger",
"아기",
"태몽",
"임신",
"출산"
],
"d": "What taemong means in Korean dream lore, and why it is told as a wish rather than a forecast."
},
{
"s": "wedding",
"l": "Wedding",
"c": "People and events",
"k": [
"wedding",
"marriage",
"bride",
"groom",
"dress",
"ring",
"결혼",
"웨딩드레스",
"신랑",
"신부"
],
"d": "A wedding is read through the ceremony, not the person, and your own can be told as a parting."
},
{
"s": "cheating",
"l": "Cheating",
"c": "People and events",
"k": [
"cheating",
"affair",
"cheat",
"infidelity",
"partner",
"husband",
"wife",
"betrayal",
"바람",
"외도"
],
"d": "A cheating dream is read as a worry about trust and being seen, never as evidence about a person."
},
{
"s": "house",
"l": "House",
"c": "Everyday things",
"k": [
"house",
"moving house",
"home",
"room",
"door",
"collapsed",
"new",
"moving",
"집",
"방",
"문",
"이사",
"무너지는"
],
"d": "A house stands for the dreamer or the family; an unopened room points to an unused part of you."
},
{
"s": "haircut",
"l": "Haircut",
"c": "Everyday things",
"k": [
"haircut",
"hair",
"scissors",
"barber",
"shave",
"머리",
"이발",
"가위",
"삭발"
],
"d": "Hair is vitality and standing, so a cut means a change in how others see you."
},
{
"s": "getting-lost",
"l": "Getting Lost",
"c": "Everyday things",
"k": [
"lost",
"losing my way",
"path",
"street",
"map",
"direction",
"wander",
"maze",
"길",
"잃다",
"미로",
"지도"
],
"d": "Getting lost is read as direction, not danger: a decision that has not settled."
},
{
"s": "mirror",
"l": "Mirror",
"c": "Everyday things",
"k": [
"mirror",
"reflection",
"face",
"glass",
"crack",
"거울",
"얼굴",
"반사"
],
"d": "A mirror is the self-image: honesty, feeling unseen, or a change in how you see yourself."
},
{
"s": "money-and-gold",
"l": "Money and Gold",
"c": "Money and luck",
"k": [
"money",
"gold",
"cash",
"coin",
"wallet",
"rich",
"wealth",
"find",
"lose",
"금",
"돈",
"동전",
"지갑",
"재물"
],
"d": "Money is read by what happens to it, and gold as something valuable you have not used yet."
},
{
"s": "lottery",
"l": "Lottery",
"c": "Money and luck",
"k": [
"lottery",
"lotto",
"ticket",
"numbers",
"jackpot",
"win",
"luck",
"복권",
"로또",
"번호"
],
"d": "Korean money dreams are retold before a draw, but no dream carries a winning number."
},
{
"s": "poop",
"l": "Poop",
"c": "Money and luck",
"k": [
"poop",
"dung",
"toilet",
"manure",
"똥",
"화장실",
"변기"
],
"d": "A classic money dream in Korean lore: the messier it is, the luckier it is told to be."
},
{
"s": "being-chased",
"l": "Being Chased",
"c": "Dream reflection",
"k": [
"chased",
"chasing",
"being chased",
"chase",
"running",
"escape",
"pursuer",
"pursuit",
"hiding",
"쫓기",
"추격"
],
"d": "A pursuer, a blocked path, or the moment you finally reach safety, and what the chase can tell you."
},
{
"s": "falling",
"l": "Falling",
"c": "Dream reflection",
"k": [
"falling",
"fall",
"fell",
"drop",
"stairs",
"cliff",
"stumble",
"떨어",
"낙하"
],
"d": "A fall is a picture of losing your footing rather than a sign of bad luck."
},
{
"s": "flying",
"l": "Flying",
"c": "Dream reflection",
"k": [
"flying",
"flew",
"fly",
"flight",
"wings",
"soar",
"floating",
"dragon",
"하늘",
"날기",
"비행",
"용"
],
"d": "Flying can feel like freedom or like being exposed, and that feeling tells you the most."
},
{
"s": "teeth-falling-out",
"l": "Teeth Falling Out",
"c": "Dream reflection",
"k": [
"teeth fell out",
"tooth fell out",
"teeth falling out",
"lost a tooth",
"teeth",
"tooth",
"loose",
"break",
"mouth",
"dental",
"smile",
"tangling",
"이",
"치아",
"이빨"
],
"d": "What Korean lore says about teeth falling out, and three readings worth trying instead."
},
{
"s": "pig-dream",
"l": "Pig",
"c": "Korean folklore",
"k": [
"pig",
"pigs",
"piglet",
"boar",
"money",
"good",
"luck",
"abundance",
"wealth",
"dwaeji",
"돼지",
"재물",
"길몽"
],
"d": "Why a pig dream is called a 길몽 (auspicious dream) in Korean folklore, and what it does not promise."
},
{
"s": "dragon",
"l": "Dragon",
"c": "Korean folklore",
"k": [
"dragon",
"dragons",
"yong",
"rain",
"king",
"water",
"taemong",
"용"
],
"d": "A Korean dragon brings rain and guards water, and is read as auspicious rather than monstrous."
},
{
"s": "tiger",
"l": "Tiger",
"c": "Korean folklore",
"k": [
"tiger",
"tigers",
"horangi",
"mountain",
"guardian",
"courage",
"호랑이",
"범"
],
"d": "Korea’s mountain guardian: courage, authority, and a taemong symbol for a brave child."
},
{
"s": "ghost",
"l": "Ghost",
"c": "Korean folklore",
"k": [
"ghost",
"ghosts",
"spirit",
"haunted",
"gwisin",
"dead",
"귀신",
"유령"
],
"d": "Korean ghosts ask for something left unfinished, which is how the dream is usually read."
},
{
"s": "bird",
"l": "Bird dreams",
"c": "Animals",
"k": [
"bird",
"birds",
"magpie",
"crow",
"sparrow",
"dove",
"pigeon",
"feather",
"wing",
"flew",
"flying bird",
"새"
],
"d": "Birds are messengers in Korean lore: one that lands close brings news, one that circles has not settled."
},
{
"s": "cow",
"l": "Cow dreams",
"c": "Animals",
"k": [
"cow",
"cows",
"cattle",
"ox",
"oxen",
"calf",
"bull",
"herd",
"cowherd",
"소"
],
"d": "Cows mean slow, earned wealth in Korean lore — the harvest and the household rather than a windfall."
},
{
"s": "horse",
"l": "Horse dreams",
"c": "Animals",
"k": [
"horse",
"horses",
"ride",
"riding",
"rode",
"gallop",
"stallion",
"mare",
"white horse",
"saddle",
"rein",
"말"
],
"d": "The horse is ambition and speed in Korean lore; the telling turns on who holds the reins."
},
{
"s": "butterfly",
"l": "Butterfly dreams",
"c": "Animals",
"k": [
"butterfly",
"butterflies",
"moth",
"cocoon",
"wings",
"nabi",
"나비"
],
"d": "Butterflies bring gentle visits and wishes in Korean lore, and appear as a taemong symbol for a gentle child."
},
{
"s": "turtle",
"l": "Turtle dreams",
"c": "Animals",
"k": [
"turtle",
"turtles",
"tortoise",
"shell",
"geobuk",
"거북"
],
"d": "Turtles carry long life, protection, and slow money in Korean lore — a story about patience rather than speed."
},
{
"s": "whale",
"l": "Whale dreams",
"c": "Animals",
"k": [
"whale",
"whales",
"gorae",
"ocean",
"sea",
"deep water",
"고래"
],
"d": "Whales are large chances in Korean lore, with a warning when one is stranded on the shore."
},
{
"s": "frog",
"l": "Frog dreams",
"c": "Animals",
"k": [
"frog",
"frogs",
"toad",
"pond",
"tadpole",
"croak",
"개구리"
],
"d": "Frogs bring small money and noisy abundance in Korean lore — a modest, friendly reading."
},
{
"s": "rat",
"l": "Rat dreams",
"c": "Animals",
"k": [
"rat",
"rats",
"mouse",
"mice",
"rodent",
"squeak",
"쥐"
],
"d": "Rats read as small worries and stored money in Korean lore, depending on whether they steal or save."
},
{
"s": "insects",
"l": "Bug dreams",
"c": "Animals",
"k": [
"insect",
"insects",
"bug",
"bugs",
"worm",
"worms",
"ant",
"ants",
"bee",
"bees",
"spider",
"fly",
"flies",
"swarm",
"crawl",
"crawling",
"벌레"
],
"d": "Insects are small worries multiplying in Korean lore; the number and the place of the sting carry the reading."
},
{
"s": "ancestor",
"l": "Ancestor dreams",
"c": "People and events",
"k": [
"ancestor",
"ancestors",
"grandmother",
"grandfather",
"grandma",
"grandpa",
"dead relative",
"deceased",
"josang",
"조상"
],
"d": "Ancestor visits are family care in Korean lore — a bright face for peace, a troubled face for attention."
},
{
"s": "friend",
"l": "Friend dreams",
"c": "People and events",
"k": [
"friend",
"friends",
"best friend",
"school friend",
"classmate",
"chingu",
"buddy",
"친구"
],
"d": "Friends in dreams mirror your own history and equal relationships in Korean lore, not the friend’s real life."
},
{
"s": "celebrity",
"l": "Celebrity dreams",
"c": "People and events",
"k": [
"celebrity",
"celebrities",
"famous",
"star",
"singer",
"actor",
"actress",
"idol",
"autograph",
"연예인"
],
"d": "Celebrities stand for the wish to be recognised in Korean lore, and the telling turns on how they treated you."
},
{
"s": "stranger",
"l": "Stranger dreams",
"c": "People and events",
"k": [
"stranger",
"strangers",
"unknown person",
"someone i don't know",
"foreigner",
"gwiin",
"낯선 사람"
],
"d": "Strangers in Korean lore are unknown parts of your life — a benefactor, a new chance, or unnamed pressure."
},
{
"s": "parents",
"l": "Parent dreams",
"c": "People and events",
"k": [
"parent",
"parents",
"mother",
"father",
"mom",
"dad",
"mum",
"bumonim",
"부모님"
],
"d": "Parents read as safety, family duty, and worry in Korean lore — often a prompt to call rather than a symbol."
},
{
"s": "crying",
"l": "Crying dreams",
"c": "Dream reflection",
"k": [
"cry",
"crying",
"cried",
"tears",
"sob",
"sobbing",
"weep",
"weeping",
"우는 꿈"
],
"d": "Crying dreams are release in Korean lore, and many tellings read them as good news coming."
},
{
"s": "laughing",
"l": "Laughing dreams",
"c": "Dream reflection",
"k": [
"laugh",
"laughing",
"laughed",
"laughter",
"giggle",
"smile",
"smiling",
"웃는 꿈"
],
"d": "Laughter is warmth in Korean lore, read cautiously when it is forced or alone."
},
{
"s": "birth",
"l": "Birth dreams",
"c": "People and events",
"k": [
"birth",
"giving birth",
"give birth",
"labour",
"labor",
"delivery",
"deliver",
"childbirth",
"born",
"임신·출산"
],
"d": "Birth dreams mean a long effort reaching delivery in Korean lore — not a pregnancy sign."
},
{
"s": "door",
"l": "Door dreams",
"c": "Everyday things",
"k": [
"door",
"doors",
"doorway",
"gate",
"locked",
"unlock",
"knock",
"문"
],
"d": "Doors are thresholds and permission in Korean lore — the telling turns on which side you were on."
},
{
"s": "key",
"l": "Key dreams",
"c": "Everyday things",
"k": [
"key",
"keys",
"lock",
"locked",
"unlock",
"padlock",
"keyhole",
"열쇠"
],
"d": "Keys are the answer to a blocked problem in Korean lore, read together with the door."
},
{
"s": "phone",
"l": "Phone dreams",
"c": "Everyday things",
"k": [
"phone",
"phones",
"mobile",
"cellphone",
"cell phone",
"smartphone",
"call",
"missed call",
"text",
"message",
"screen",
"휴대폰"
],
"d": "Phones mean connection and the fear of losing it in Korean lore — a blocked line, not a bad omen."
},
{
"s": "wallet",
"l": "Wallet dreams",
"c": "Money and luck",
"k": [
"wallet",
"purse",
"billfold",
"robbed",
"stolen",
"pickpocket",
"cash",
"지갑"
],
"d": "Wallets mean your grip on what you have earned in Korean lore — a loosening, not a forecast of theft."
},
{
"s": "shoes",
"l": "Shoe dreams",
"c": "Everyday things",
"k": [
"shoe",
"shoes",
"sneaker",
"sneakers",
"boot",
"boots",
"barefoot",
"sandal",
"slippers",
"신발"
],
"d": "Shoes are companions and roles in Korean lore; losing one shoe reads as a partnership changing."
},
{
"s": "stairs",
"l": "Stairs and elevator dreams",
"c": "Everyday things",
"k": [
"stairs",
"staircase",
"stairway",
"steps",
"elevator",
"lift",
"escalator",
"climb",
"climbing",
"계단"
],
"d": "Stairs are your own effort and elevators are borrowed progress in Korean lore."
},
{
"s": "train",
"l": "Train dreams",
"c": "Everyday things",
"k": [
"train",
"trains",
"railway",
"railroad",
"station",
"platform",
"subway",
"carriage",
"기차"
],
"d": "Trains are life stages on a schedule you do not control in Korean lore; missing one is a prompt, not a punishment."
},
{
"s": "driving",
"l": "Driving dreams",
"c": "Everyday things",
"k": [
"drive",
"driving",
"drove",
"driven",
"car",
"wheel",
"steering",
"brake",
"road",
"highway",
"운전"
],
"d": "Driving dreams are about control and direction in Korean lore; a missing brake means a week without one."
},
{
"s": "knife",
"l": "Knife dreams",
"c": "Everyday things",
"k": [
"knife",
"knives",
"blade",
"cut",
"cutting",
"stab",
"stabbed",
"sharp",
"칼"
],
"d": "Knives read as cutting decisions and pressure in Korean lore; the telling turns on who held it."
},
{
"s": "flood",
"l": "Flood dreams",
"c": "Nature",
"k": [
"flood",
"flooding",
"flooded",
"river",
"overflow",
"rising water",
"tsunami",
"deluge",
"홍수"
],
"d": "Floods mean volume — feeling or money arriving faster than you can hold it — in Korean lore."
},
{
"s": "earthquake",
"l": "Earthquake dreams",
"c": "Nature",
"k": [
"earthquake",
"quake",
"tremor",
"shaking",
"shook",
"collapsing building",
"crack in the ground",
"지진"
],
"d": "Earthquakes question a foundation in Korean lore; what stays standing is the detail that matters."
},
{
"s": "drowning",
"l": "Drowning dreams",
"c": "Nature",
"k": [
"drown",
"drowning",
"drowned",
"sink",
"sinking",
"underwater",
"suffocate",
"swim",
"swimming",
"물에 빠지는 꿈"
],
"d": "Drowning reads as being overwhelmed in Korean lore; coming up is recovery, not a narrow escape from fate."
},
{
"s": "bridge",
"l": "Bridge dreams",
"c": "Nature",
"k": [
"bridge",
"bridges",
"cross",
"crossing",
"gorge",
"ravine",
"rope bridge",
"다리"
],
"d": "Bridges are transitions in Korean lore, carrying both connection and separation."
},
{
"s": "flower",
"l": "Flower dreams",
"c": "Nature",
"k": [
"flower",
"flowers",
"bloom",
"blossom",
"petal",
"rose",
"bouquet",
"garden",
"꽃"
],
"d": "Flowers mean affection and a good season in Korean lore; wilting ones are about timing, not loss."
},
{
"s": "tree",
"l": "Tree dreams",
"c": "Nature",
"k": [
"tree",
"trees",
"branch",
"branches",
"roots",
"trunk",
"forest",
"climb a tree",
"leaves",
"나무"
],
"d": "Trees are family lines and personal growth in Korean lore; a fallen tree is a structure ending, not a death omen."
},
{
"s": "fruit",
"l": "Fruit dreams",
"c": "Food",
"k": [
"fruit",
"fruits",
"peach",
"apple",
"persimmon",
"pear",
"grape",
"melon",
"ripe",
"rotten fruit",
"과일"
],
"d": "Fruit is the yield of effort in Korean lore, and a child symbol in the taemong tradition."
},
{
"s": "blood",
"l": "Blood dreams",
"c": "Body",
"k": [
"blood",
"bleed",
"bleeding",
"bled",
"wound",
"cut",
"bloody",
"피"
],
"d": "Blood reads as life, family, and gain in Korean lore — a positive reading despite the alarming image."
},
{
"s": "nails",
"l": "Nail dreams",
"c": "Body",
"k": [
"nail",
"nails",
"fingernail",
"toenail",
"clipping",
"manicure",
"broke a nail",
"손톱"
],
"d": "Nails are the small strengths that finish a task in Korean lore; a break is a last-minute setback."
},
{
"s": "temple",
"l": "Temple dreams",
"c": "Korean folklore",
"k": [
"temple",
"monk",
"buddhist",
"shrine",
"incense",
"pray",
"praying",
"prayer",
"meditation",
"절"
],
"d": "Temples mean a quiet place you need in Korean lore, with the monk as the voice of your own judgement."
},
{
"s": "food",
"l": "Food dreams",
"c": "Food",
"k": [
"food",
"meal",
"rice",
"bap",
"eat",
"eating",
"ate",
"table",
"cook",
"cooking",
"kitchen",
"hungry",
"밥"
],
"d": "Food is care in Korean lore — the rice table and the shared meal before any reading of luck."
},
{
"s": "taemong",
"l": "Taemong guide",
"c": "Taemong",
"k": [
"taemong",
"conception dream",
"pregnancy dream",
"pregnant",
"pregnancy",
"expecting",
"baby dream",
"child dream",
"태몽"
],
"d": "Taemong is Korea’s conception dream: a family story with ten classic symbols, told as a wish rather than a forecast."
},
{
"s": "taemong-dragon",
"l": "Dragon taemong",
"c": "Taemong",
"k": [
"dragon",
"dragons",
"yong",
"pearl",
"yeouiju",
"taemong dragon",
"용 태몽"
],
"d": "The dragon is the grandest taemong symbol — a child of strong presence, told as a wish rather than a promise."
},
{
"s": "taemong-tiger",
"l": "Tiger taemong",
"c": "Taemong",
"k": [
"tiger",
"tigers",
"horangi",
"taemong tiger",
"roar",
"호랑이 태몽"
],
"d": "The tiger taemong is courage and protection — a bold child, with a folk son-guess that is not a rule."
},
{
"s": "taemong-big-snake",
"l": "Big snake taemong",
"c": "Taemong",
"k": [
"big snake",
"python",
"serpent",
"keun baem",
"gureongi",
"snake taemong",
"큰 뱀 태몽"
],
"d": "A big snake in taemong means a strong-willed child and money arriving — a family story, not a forecast."
},
{
"s": "taemong-pig-cow",
"l": "Pig and cow taemong",
"c": "Taemong",
"k": [
"pig",
"pigs",
"piglet",
"boar",
"golden pig",
"cow",
"calf",
"dwaeji",
"taemong pig",
"돼지·소 태몽"
],
"d": "Pig and cow taemong tell a child who will provide — the pig loudly with money, the cow quietly with steadiness."
},
{
"s": "taemong-fish",
"l": "Fish taemong",
"c": "Taemong",
"k": [
"fish",
"carp",
"goldfish",
"ingeo",
"geumbungeo",
"koi",
"taemong fish",
"잉어·금붕어 태몽"
],
"d": "Fish taemong means talent — the carp for success, the goldfish for a gentle, bright child."
},
{
"s": "taemong-fruit",
"l": "Fruit taemong",
"c": "Taemong",
"k": [
"peach",
"apple",
"persimmon",
"fruit",
"boksunga",
"sagwa",
"taemong fruit",
"복숭아·사과 태몽"
],
"d": "Fruit taemong is the gentle-child symbol — the peach most of all, with a daughter guess that is folk, not fact."
},
{
"s": "taemong-nuts",
"l": "Nuts taemong",
"c": "Taemong",
"k": [
"jujube",
"chestnut",
"red pepper",
"chili",
"pepper",
"daechu",
"bam",
"gochu",
"nuts",
"seeds",
"대추·밤·고추 태몽"
],
"d": "Jujube, chestnut and pepper taemong are seed symbols, with old son guesses that are history, not fact."
},
{
"s": "taemong-sun-moon-star",
"l": "Sun, moon and star taemong",
"c": "Taemong",
"k": [
"sun",
"moon",
"star",
"stars",
"light",
"sunlight",
"moonlight",
"hae",
"dal",
"byeol",
"taemong light",
"해·달·별 태몽"
],
"d": "Sun, moon and star taemong read as a noticed child — visibility, calm, and surprising talent."
},
{
"s": "taemong-jewelry",
"l": "Jewelry taemong",
"c": "Taemong",
"k": [
"gold",
"jewel",
"jewelry",
"ring",
"necklace",
"bracelet",
"diamond",
"geum",
"banji",
"boseok",
"금·보석·반지 태몽"
],
"d": "Gold and jewelry taemong read as a child who is valued — preciousness before money."
},
{
"s": "taemong-flower-butterfly-bird",
"l": "Flower, butterfly and bird taemong",
"c": "Taemong",
"k": [
"flower",
"butterfly",
"bird",
"blossom",
"petal",
"kkot",
"nabi",
"sae",
"taemong flower",
"꽃·나비·새 태몽"
],
"d": "Flower, butterfly and bird taemong tell a gentle child — temperament symbols rather than money or status."
}
];

const DREAM_STOP = new Set(('i im me my we our you your he she it its they them their was were is are am be been being '
  + 'a an the and or but so then than that this these those of to in on at for with from by about into over under '
  + 'after before while when where who whom which what how why not no yes do did does doing have has had having '
  + 'dream dreamed dreamt dreaming sleep sleeping woke wake woke up suddenly very really just then there here '
  + 'came come comes went go goes going saw see seen looked look like felt feel feeling one two three many some '
  + 'all whole big small little white black red again still also too much more most other another same').split(/\s+/));

function dreamNorm(text) {
  return ' ' + String(text || '').toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^\p{L}\p{N}' ]+/gu, ' ')
    .replace(/\s+/g, ' ').trim() + ' ';
}

/* Words too generic to stand as an extracted keyword on their own. */
const DREAM_WEAK = new Set('white black red blue green yellow brown gold big small large young old new good bad happy sad scared afraid smile smiling street fell suddenly'.split(' '));

/* 2026-12-12 3차: 기능어(DREAM_STOP — on, in, at, my, the …)는 매칭도 칩도 만들지 않는다.
   예전에는 이 목록이 정의만 되고 쓰이지 않아 "I was on the bus"가 불 가이드로 잡히고
   키워드 칩에도 on·house처럼 뜻 없는 단어가 섞였다. */
const DREAM_MATCHERS = DREAM_INDEX.map(entry => ({
  entry,
  words: entry.k.map((word, index) => {
    const w = String(word).toLowerCase().trim().replace(/[\u2018\u2019]/g, "'");
    if (!w || DREAM_WEAK.has(w) || DREAM_STOP.has(w)) return null;
    const primary = index < 3;
    if (/^[a-z0-9' ]+$/.test(w)) {
      const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const phrase = w.includes(' ');
      /* 굴절형(-s/-ed/-ing)은 이 꿈이 실제로 그 형태를 키워드로 가진 경우에만 붙인다.
         전에는 car→cared, star→stared처럼 다른 단어가 우연히 걸려 엉뚱한 결과가 났다. */
      const inflects = phrase ? false : entry.k.some(k => {
        const other = String(k).toLowerCase();
        return other !== w && other.startsWith(w) && (other.endsWith('ing') || other.endsWith('ed'));
      });
      const suffix = phrase ? '' : (inflects ? '(?:s|es|ed|d|ing)?' : '(?:s|es)?');
      return { label: w, primary, phrase, re: new RegExp('\\b' + escaped + suffix + '\\b') };
    }
    return { label: w, primary, phrase: false, plain: true };
  }).filter(Boolean)
}));

/* 다른 꿈의 대표 단어들 — 결과를 거를 때 '이 꿈의 주제어'와 구별하는 데 쓴다. */
const DREAM_PRIMARY_LABELS = new Set();
DREAM_MATCHERS.forEach(item => item.words.forEach(word => {
  if (word.primary) DREAM_PRIMARY_LABELS.add(word.label);
}));

function analyzeDreamSentence(raw) {
  const norm = dreamNorm(raw);
  /* 2026-12-12 3차: 태몽 가이드는 임신·태몽 맥락이 있을 때만 앞세운다.
     "a big snake came into my house" 같은 일반 뱀꿈에서 태몽 풀이가 1위로 오던 것을 바로잡는다. */
  const taemongContext = /\b(pregnan|taemong|conceiv|expecting|baby|birth|child)|임신|태몽|출산|아기/.test(norm);
  const results = [];
  for (const item of DREAM_MATCHERS) {
    const hits = [];
    item.words.forEach(word => {
      const found = word.plain ? norm.includes(' ' + word.label) : word.re.test(norm);
      if (found) hits.push({ label: word.label, primary: word.primary, phrase: word.phrase });
    });
    if (hits.length) {
      let score = hits.reduce((sum, h) => sum + (h.primary ? 18 : 8) + (h.phrase ? 6 : 0), 0);
      if (!taemongContext && item.entry.c === 'Taemong') score -= 12;
      results.push({ entry: item.entry, hits, score });
    }
  }
  results.sort((a, b) => b.score - a.score);
  /* 주제어(primary)나 두 단어 이상 없이, 다른 꿈의 대표 단어 하나만 스친 결과는 뺀다.
     "I bought a house"가 'house'(집 가이드의 대표어) 하나로 불 가이드까지 끌어오던 잡음을 막는다. */
  return results.filter(result => result.hits.some(hit => hit.primary || hit.phrase)
    || result.hits.length > 1
    || !result.hits.every(hit => DREAM_PRIMARY_LABELS.has(hit.label)));
}

const sentenceForm = document.getElementById('dream-sentence-form');
const sentenceInput = document.getElementById('dream-sentence-input');
const sentenceOut = document.getElementById('dream-sentence-out');
const sentenceStatus = document.getElementById('dream-sentence-status');
const sentenceChips = document.getElementById('dream-sentence-chips');
const sentenceMatches = document.getElementById('dream-sentence-matches');
const sentenceClear = document.getElementById('dream-sentence-clear');
const sentenceAsk = document.getElementById('dream-sentence-ask');
const guideQuery = document.getElementById('dream-query');

function setGuideFilter(word) {
  if (!guideQuery) return;
  guideQuery.value = word;
  guideQuery.dispatchEvent(new Event('input', { bubbles: true }));
  document.getElementById('dream-guides').scrollIntoView({ block: 'start' });
}

function renderSentenceSearch(raw) {
  const results = analyzeDreamSentence(raw);
  sentenceOut.hidden = false;
  sentenceClear.hidden = false;
  sentenceChips.textContent = '';
  sentenceMatches.textContent = '';
  if (!results.length) {
    sentenceStatus.textContent = 'No guide matched that sentence. Try naming an animal, an object, or an action — snake, teeth, water, stairs, baby — or describe where you were and who was there.';
    if (sentenceAsk) sentenceAsk.hidden = false;
    const askMoreEmpty = document.getElementById('dream-sentence-ask-more');
    if (askMoreEmpty) askMoreEmpty.hidden = true;
    return;
  }
  if (sentenceAsk) sentenceAsk.hidden = true;
  const askMore = document.getElementById('dream-sentence-ask-more');
  if (askMore) askMore.hidden = false;
  const shown = results.slice(0, 5);
  const shownSlugs = new Set(shown.map(r => r.entry.s));
  const usedSeeSlugs = new Set();
  sentenceStatus.textContent = shown.length + (shown.length === 1 ? ' guide matches' : ' guides match') + ' your dream. Tap a guide to read the full reading.';
  const seen = [];
  results.slice(0, 3).forEach(r => r.hits.forEach(h => {
    const key = h.label.toLowerCase();
    if (seen.some(s => s.startsWith(key) || key.startsWith(s)) || seen.length >= 6) return;
    seen.push(key);
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.textContent = h.label;
    chip.addEventListener('click', () => setGuideFilter(h.label));
    sentenceChips.appendChild(chip);
  }));
  shown.forEach(r => {
    const li = document.createElement('li');
    li.className = 'sentence-match';
    const a = document.createElement('a');
    a.href = r.entry.s + '/';
    a.textContent = r.entry.l;
    const p = document.createElement('p');
    p.textContent = r.entry.d;
    const meta = document.createElement('p');
    meta.className = 'sentence-match-meta';
    /* 2026-12-11 4차: 결과의 주제를 누르면 같은 주제의 허브 목록만 남겨, 검색→목록→상세로 이어집니다. */
    const cat = document.createElement('button');
    cat.type = 'button';
    cat.className = 'sentence-cat';
    cat.textContent = r.entry.c;
    cat.setAttribute('aria-label', 'Show the ' + r.entry.c + ' guides in the hub list');
    cat.addEventListener('click', () => {
      const chip = Array.from(document.querySelectorAll('#dream-filters button[data-cat]'))
        .find(b => b.dataset.cat === r.entry.c);
      if (!chip) return;
      chip.click();
      const guides = document.getElementById('dream-guides');
      if (guides) guides.scrollIntoView({ block: 'start' });
    });
    meta.append(cat, document.createTextNode(' · matched ' + r.hits.map(h => h.label).join(', ')));
    li.appendChild(a);
    li.appendChild(p);
    li.appendChild(meta);
    /* 2026-12-12 2차: 같은 주제의 다른 꿈 2편을 'See also'로 잇는다 — 한 꿈이 여러 장면일 때 다음 읽을 거리를 좁혀 준다. */
    const picks = [];
    for (const entry of DREAM_INDEX) {
      if (picks.length >= 2) break;
      if (entry.c !== r.entry.c || shownSlugs.has(entry.s) || usedSeeSlugs.has(entry.s)) continue;
      picks.push(entry);
      usedSeeSlugs.add(entry.s);
    }
    if (picks.length) {
      const see = document.createElement('p');
      see.className = 'sentence-match-see';
      see.append('See also: ');
      picks.forEach((entry, index) => {
        if (index) see.append(' · ');
        const link = document.createElement('a');
        link.href = entry.s + '/';
        link.textContent = String(entry.l).replace(/\s+Dream Meaning$/, '');
        see.appendChild(link);
      });
      li.appendChild(see);
    }
    sentenceMatches.appendChild(li);
  });
}

/* 2026-12-10 2차: 처음 들어왔을 때·결과가 적을 때 바로 눌러 검색하는 인기 키워드 칩 */
const DREAM_POPULAR = [
  { label: 'teeth', sentence: 'My teeth fell out one by one' },
  { label: 'bugs', sentence: 'Bugs were crawling on my skin' },
  { label: 'horse', sentence: 'I was riding a white horse' },
  { label: 'cat', sentence: 'A stray cat followed me home' },
  { label: 'falling', sentence: 'I was falling from a high place' },
  { label: 'snake', sentence: 'A big snake came into my house' },
  { label: 'water', sentence: 'I was standing in deep clear water' },
  { label: 'flying', sentence: 'I was flying over the city' },
  { label: 'chased', sentence: 'Someone was chasing me and I could not run' },
  { label: 'baby', sentence: 'I was holding a baby' },
  { label: 'money', sentence: 'I found money on the street' },
  { label: 'death', sentence: 'Someone in my family died' },
  { label: 'exam', sentence: 'I was late for an exam' },
  { label: 'spider', sentence: 'A spider was crawling on me' }
];

function renderPopularChips() {
  const row = document.getElementById('dream-pop-row');
  if (!row) return;
  row.textContent = '';
  DREAM_POPULAR.forEach(item => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dream-pop-chip';
    btn.textContent = item.label;
    btn.setAttribute('aria-label', 'Search dreams about ' + item.label);
    btn.addEventListener('click', () => {
      sentenceInput.value = item.sentence;
      renderSentenceSearch(item.sentence);
      sentenceOut.scrollIntoView({ block: 'nearest' });
    });
    row.appendChild(btn);
  });
}

if (sentenceForm) {
  renderPopularChips();
  sentenceForm.addEventListener('submit', event => {
    event.preventDefault();
    const raw = sentenceInput.value.trim();
    if (!raw) {
      sentenceInput.focus();
      sentenceOut.hidden = true;
      return;
    }
    renderSentenceSearch(raw);
  });
  sentenceInput.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sentenceForm.requestSubmit();
    }
  });
  document.querySelectorAll('[data-dream-example]').forEach(btn => {
    btn.addEventListener('click', () => {
      sentenceInput.value = btn.dataset.dreamExample;
      renderSentenceSearch(sentenceInput.value);
      sentenceInput.focus();
    });
  });
  if (sentenceClear) {
    sentenceClear.addEventListener('click', () => {
      sentenceInput.value = '';
      sentenceOut.hidden = true;
      sentenceClear.hidden = true;
      if (sentenceAsk) sentenceAsk.hidden = true;
      if (guideQuery) { guideQuery.value = ''; guideQuery.dispatchEvent(new Event('input', { bubbles: true })); }
      sentenceInput.focus();
    });
  }
}
