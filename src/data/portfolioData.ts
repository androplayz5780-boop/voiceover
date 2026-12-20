export type DemoCategory = 'All' | 'Commercial' | 'Character' | 'Narration' | 'Social';

export type AudioProfile = 'commercial' | 'character' | 'narration' | 'social';

export interface ScriptCue {
  startSec: number;
  endSec: number;
  line: string;
  direction: string;
}

export interface DemoReel {
  id: string;
  title: string;
  category: Exclude<DemoCategory, 'All'>;
  durationSec: number;
  tone: string;
  clientSample: string;
  micChain: string;
  audioProfile: AudioProfile;
  speechPitch: number;
  speechRate: number;
  waveform: number[];
  script: ScriptCue[];
}

export interface CampaignProject {
  id: string;
  title: string;
  client: string;
  year: string;
  category: Exclude<DemoCategory, 'All'>;
  duration: string;
  deliverable: string;
  summary: string;
  directionNote: string;
  outcome: string;
  imagePath?: string;
  imageAlt?: string;
  linkedReelId: string;
  featured?: boolean;
}

export interface RateTier {
  id: string;
  name: string;
  price: string;
  unit: string;
  turnaround: string;
  usage: string;
  deliverables: string[];
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  organization: string;
  outcome: string;
}

export const STUDIO_IMAGES = {
  heroPortrait: '/src/assets/images/hero_zaid_studio_1796231342098.jpg',
  boothChain: '/src/assets/images/booth_mic_chain_1796231343105.jpg',
  gamingCampaign: '/src/assets/images/bento_gaming_campaign_1796231343206.jpg',
  automotiveSpot: '/src/assets/images/bento_automotive_spot_1796231343064.jpg',
  documentaryFilm: '/src/assets/images/bento_documentary_film_1796231343820.jpg',
} as const;

export const HERO_METRICS = [
  { label: 'Vocal Age & Register', value: '19 yrs · Natural Baritenor' },
  { label: 'Master Delivery', value: '48 kHz / 24-bit WAV' },
  { label: 'Standard Turnaround', value: '< 24 Hours' },
  { label: 'Shipped Productions', value: '42 Campaigns' },
] as const;

export const REFERENCE_SAMPLES = [
  {
    id: 'day4-reel',
    tabLabel: 'Day 4 Reel (Clear & Emotional)',
    title: 'Day 4 Reel — Clear, Confident & Emotional Match',
    videoUrl: '/assets/aistudio/day4-reel_e84e5092.mp4',
    durationLabel: '0:54',
    accentProfile: 'Crisp Studio Baritenor · Confident Hooks & Heartfelt Warmth',
    cadenceNotes: [
      'Bright, confident celebratory hook ("Doston, pehle donation aa gaye! Celebration time!")',
      'Clean dramatic pause right before reveal ("aur total ho gaya... chhe rupaye!")',
      'Sincere emotional drop on gratitude ("Aap paanchon ne meri himmat badha di")',
      'Steady, trustworthy clarity on safety & Day 5 sign-off ("bye bye!")',
    ],
  },
  {
    id: 'v3-guide',
    tabLabel: 'V3 Guide (Confident Flow)',
    title: 'V3 Fundraiser Reel Guide — Structured Confidence & Smile',
    videoUrl: '/assets/aistudio/claude-se-fundraiser-reel-guide-v3_cc9b033b.mp4',
    durationLabel: '0:42',
    accentProfile: 'Forward Close-Mic Diction · Crisp Hinglish Tech Storytelling',
    cadenceNotes: [
      'Relaxed chuckle opener into sharp clarity ("sirf chaar steps mein!")',
      'Crisp step transitions ("Step 1.", "Step 2.", "Step 3.", "Step 4.")',
      'Clean English loanword articulation ("screenshots", "automation", "MP4")',
      'Upward engaging inflection on viewer questions ("Link chahiye?")',
    ],
  },
  {
    id: 'day3-original',
    tabLabel: 'Day 3 (Original)',
    title: 'Day 3 Update — ₹43 to ₹626 Reference Read',
    videoUrl:
      '/assets/aistudio/Day_3-32___Kal_sirf__43_the__aaj__626__57_se_zyada_logon_ne_mera_sapna_aage_badhaya__Top_Suppo_55c78ec7.mp4',
    durationLabel: '0:55',
    accentProfile: 'North Indian Hinglish · Warm Mid-Low Chest Resonance',
    cadenceNotes: [
      'Punchy, close-mic opener ("Breaking update, doston!")',
      'Dramatic suspense micro-pauses before reveals ("Aur aaj...?", "Zara rukiye...")',
      'Playful competitive energy spike ("Hai kisi mein dum?")',
      'Sincere, earnest warmth on gratitude and closing sign-off',
    ],
  },
] as const;

export const REFERENCE_SAMPLE = REFERENCE_SAMPLES[0];

export const DAY1_TAGGED_SCRIPT = `[excited] Guys! Aaj se main ek naya challenge start kar raha hoon!

[energetic] Aur mera target hai... pachaas hazaar rupaye collect karna!

[short pause]

[curious] Lekin sawaal hai... mujhe pachaas hazaar rupaye kyun chahiye?

[conversational] Actually, mujhe ek scooty leni hai... aur sirf ghoomne ke liye nahi!

[serious] Mera plan hai ek delivery job start karne ka. Lekin uske liye mujhe apni scooty ki zaroorat hai.

[determined] Main chahta hoon ki apni mehnat se khud earn karna start kar sakun.

[conversational] Yeh dekho scooty ki official price quotation — poora breakup screen par hai.

[short pause]

[energetic] Isliye maine decide kiya hai ki main aap sabke saamne apni fundraising journey document karunga!

[emphasis] Goal hai... FIFTY THOUSAND RUPEES! Aur pehla milestone sirf [5,000] rupaye ka hai!

[conversational] Main har din update share karunga ki kitne paise collect hue, kisne support kiya aur hum apne goal se kitne close hain.

[warm] Agar aap meri is journey ka hissa banna chahte hain, toh aapka chhota sa contribution bhi helpful hoga — QR screen par hai aur copy karne ke liye UPI ID bio aur pinned comment mein mil jayegi.

[encouraging] Aur agar contribute nahi kar sakte, toh reel share karke support zaroor karna!

[excited] Let's see... hum sab milkar is goal ko kitne din mein achieve kar paate hain!

[confident] DAY ONE STARTS NOW! Kal bataunga pehle din kitna aaya!`;

export const DAY2_TAGGED_SCRIPT = `[excited] Doston, Day 2 of 30! #WheelBeforeNewYear

[short pause]

[sad] Kal Day 1 tha... aur kal ek bhi donation nahi aaya. Zero.
[sighs] Sach bataun? Raat ko jar ki taraf dekha... khaali tha.
Thoda dil toot gaya tha.

[short pause]

[soft] Phir ek baat yaad aayi.
Yeh challenge sirf ek din ka nahi hai... yeh poore 30 din ka hai.

[serious] 30 din. Goal ₹50,000. Aur ek scooty, meri delivery job ke liye.
Pehla milestone sirf ₹5,000 ka hai.

[hopeful] Pehla din hamesha sabse mushkil hota hai.
Kyunki abhi bahut se log mujhe jaante hi nahi hain.

[excited] Toh chalo, aaj ka update dekhte hain!
Ab tak kul jama hue: [TOTAL]. Aaj ke: [TODAY].
[Name] bhai, poore [AMOUNT]! Thank you, tumne meri himmat badha di!

[short pause]

[serious] QR screen par hai, UPI ID bio aur pinned comment mein.
Contribute nahi kar sakte? Koi baat nahi, reel share kar do. Ek share bhi bahut bada support hai.
Aur yaad rakhna, main kisi se UPI PIN ya OTP nahi maangta, na koi aur maangega.

[short pause]

[serious] Gir jaana kamzori nahi hoti... ruk jaana hoti hai.
[hopeful] Aaj zero hai, toh kal ek hoga. Kal ek hai, toh parso do.
Ek ek rupaya, ek ek share... yehi meri scooty ke pahiye banenge.

[excited] Main 30 din tak nahi rukunga. Aap bhi apne goal ke liye mat rukna!

[excited] Kal Day 3 mein milte hain! #WheelBeforeNewYear`;

export const SKILL_REEL_TAGGED_SCRIPT = `(Aapki Day 2 reel ka 6–7 sec ka clip, original awaaz ke saath)

[short pause]

[excited] Ye reel dekhi? Ye maine apne fundraiser ke liye banayi hai.
[excited] Aur isme na koi editor laga, na animator... sirf Claude.
[serious] Aaj main dikhata hoon, bilkul aisi reel kaise banti hai.

[short pause]

[serious] Step 1. Claude kholo, aur meri skill lagao.
Isme fundraising reel ka poora formula pehle se hai.

[serious] Step 2. Bas apni situation likho.
Jaise... "Day 2 hai, kal zero donation aaya, thoda sad moment chahiye."
[excited] Claude hook se closer tak poora script de dega!

[serious] Step 3. Us script ko apni awaaz mein record karo, ya ElevenLabs se voiceover banao.

[serious] Step 4. Voiceover aur apna QR Claude ko do.
Wo captions, character animation aur sound effects laga ke seedha mp4 bana dega.

[soft] Ek baar dekh lena, aur kahin caption late lage, toh bol dena... wo theek kar dega.

[short pause]

[excited] Ye skill chahiye?
Bas do kaam. Mujhe follow karo... aur is reel pe comment karo, "SKILL".
[excited] Main aapko bhej dunga!

[soft] Aur haan... goal sachcha rakhna, proof dikhana. Log wahi support karte hain.

[excited] Chalo, aaj hi apni reel banao!`;

export const DAY3_TAGGED_SCRIPT = `[serious] Do din. Ek bhi rupaya nahi aaya.
[sad] Toh kya main ye challenge chhod dun?

[short pause]

[soft] Sach bataun? Kal raat bahut der tak yahi sochta raha.

[short pause]

[serious] Phir samajh aaya... chhodna aasaan hai.
Par maine challenge 30 din ka liya hai... do din ka nahi.

[serious] Goal ₹50,000, meri delivery job ke liye scooty.
Pehla milestone sirf ₹5,000 ka hai.

[short pause]

[soft] Agar mera safar achha lag raha hai... toh chhota sa saath de dena.
QR screen par hai, UPI ID bio aur pinned comment mein.
Nahi kar sakte, toh reel share kar dena.
Aur haan, main kabhi PIN ya OTP nahi maangta.

[short pause]

[excited] Kal Day 4! Dekhte hain pehla donation aata hai ya nahi.
Follow karo, taaki miss na ho!`;

export const SKILL_V2_TAGGED_SCRIPT = `[excited] Ye fundraiser reel Claude ne banayi hai... aur aap bhi bana sakte ho, sirf 4 steps mein!

[short pause]

[serious] Step 1. Pehle sample ya reference jama karo.
Jo reels aapko pasand hain, unke screenshots, apna character aur QR... ye sab Claude ko do.

[serious] Step 2. Phir ek example reel do.
Maine apni reel di, taaki Claude style samajh jaye.

[serious] Step 3. Ab apna goal batao.
Kitna chahiye, kitne din ka challenge... Claude script ready kar dega.

[serious] Step 4. Script se voiceover generate karo, aur Claude ko bolo... isse mp4 bana do.

[excited] Aur bas... reel ready!

[short pause]

[soft] Pichli reel mein automation ki wajah se bahut logon ko link nahi mila... uske liye sorry.
[serious] Link chahiye? Mujhe follow karo... aur is reel pe comment karo, "SKILL".
[excited] Link aapko mil jayega!`;

export const DAY4_TAGGED_SCRIPT = `[excited] Doston, pehle donation aa gaye! Celebration time!
[excited] Day 4... aur total ho gaya ₹6!

[short pause]

[excited] Akash... Hania... Kamaljit... Farman... Kavish... thank you!
Aap paanchon ne meri himmat badha di!

[soft] Chhoti rakam hi sahi... par mere liye ye bharosa hai.

[serious] Goal ₹50,000, meri delivery job ke liye scooty.
Pehla milestone ₹5,000... ab sirf ₹4,994 baaki.

[short pause]

[soft] Agar mera safar achha lag raha hai... toh chhota sa saath de dena.
QR screen par hai, UPI ID bio aur pinned comment mein.
Nahi kar sakte, toh reel share kar dena.
Aur haan, main kabhi PIN ya OTP nahi maangta.

[short pause]

[serious] Aur ek baat... agar aap aisi video banane ke liye Claude ki skill chahte ho...
toh ye reel mujhe send karo.

[excited] Chalo doston, kal Day 5 mein milte hain... tab tak ke liye, bye bye!`;

export const DAY1_TEMPLATE_TAGGED_SCRIPT = `[excited] Doston, ek naya challenge shuru ho raha hai!

[serious] Mera target hai ₹10000 rupaye.

[curious] Aur kyun chahiye? 

[short pause] Mujhe scooty leni hai, taaki main delivery job kar sakun, aur apni mehnat se kamaun.

[excited] Scooty ki keemat ₹20000 hai, proof screen pe dekh lo.

Pehla goal chhota hai: sirf ₹1000!

[serious] Har din main update dunga, kitna aaya aur kisne diya.

QR screen pe hai, aur ID bio aur pinned comment mein hai. Contribute karo ya share karo, dono se madad hogi.

[excited] DAY ONE STARTS NOW!

[short pause] Kal bataunga pehle din kitna aaya!`;

export const PHONE_DAY1_TAGGED_SCRIPT = `[excited] Doston, ek naya challenge shuru ho raha hai!

[serious] Mera target hai ₹20,000 rupaye.

[curious] Aur kyun chahiye?

[short pause] Mujhe naya phone chahiye, online class ke liye, aur kabhi kabhar gaming ke liye.

[curious] Waise aap batao, ₹20,000 mein kaunsa phone best rahega? Comment mein apni choice zaroor batana!

Ye challenge 60 din ka hai.

Pehla goal chhota hai: sirf ₹2,000!

[serious] Har din main update dunga, kitna aaya aur kisne diya.

QR screen pe hai, aur ID bio aur pinned comment mein hai. Contribute karo ya share karo, dono se madad hogi.

Aur haan, main kabhi PIN ya OTP nahi maangta.

[excited] DAY ONE STARTS NOW! Follow kar lo, aur comment mein batao... kya hum ye challenge jeet paayenge?

[short pause] Kal bataunga pehle din kitna aaya!`;

export const DAY5_CHAI_TAGGED_SCRIPT = `[excited] Sirf ₹6 mein ek chai bhi nahi aati... par is ₹6 ne mujhe neend nahi aane di!
[curious] Aap batao... ₹6 mein aap kya khareed lete? Comment mein likho!

[short pause]

[soft] Aap paanchon ka bharosa abhi bhi saath hai... thank you!

[serious] ₹50,000 ka safar... abhi ₹6 pe.

[soft] Saath dena ho toh QR screen par hai... UPI ID bio aur pinned comment mein.
Nahi kar sakte, toh ek comment bhi bahut hai!

[excited] Kal sabse mazedaar jawab padhunga! Follow karo, miss mat karna!`;

export const GUIDE_19_STEPS_TAGGED_SCRIPT = `[curious] Reel banana chahte ho? Toh pehle ye batao... aap shuru kahan se karte ho? Script se?
[short pause]
[serious] Yahi sabse badi galti hai!

[excited] AI se reel banane ka pehla kaam script nahi hai... references hai! Apni pasand ki reels dekho, unka style seekho. Copy nahi, seekho!

[confident] Phir Claude ke saath kahani chuno, animation ka style set karo, script likho, voiceover lagao, aur MP4 tak pahuncho. Har step simple hai.

[excited] Maine apni saari reels isi tarah banayi hain, aur ab main wahi poora rasta ek guide mein de raha hoon!

[curious] Aap batao... in steps mein se kaun sa sabse mushkil lagta hai? Comment mein likho!
[short pause]

[excited] Guide chahiye? Bas chaar kaam!
Ek... mujhe follow karo.
Do... is reel ko like karo.
Teen... share dabao aur link copy karo.
Chaar... wo link comment mein paste kar do!

[excited] Guide seedha aapke DM mein aa jayegi!

[soft] Kahin atak jao, toh comment karna, main madad karunga.
[excited] AI Se Viral... trending AI videos banao, step-by-step seekho!`;

export const DAY6_TAGGED_SCRIPT = `[excited] ₹6 se ₹13... dekho ek din mein kya hua!

[curious] Pehle toh... Harsh ji ne ₹1 diya!
[excited] Aur Sukaranjan ji ne do baar saath diya... pehle ₹1, phir ₹5!
[excited] Drum roll... Sukaranjan ji, aap ₹6 ke saath leaderboard mein pehle number par!

[curious] Aur haan, kal maine poocha tha... ₹6 mein aap kya khareedte?
[excited] Vidya ji ka jawab... chips aur ek toffy! Sabse mazedaar!

[soft] Pachaas hazaar door hain... par chal pade hain!

[curious] Ab aapki baari! Guess karo... kal tak total kitna hoga?
[excited] Sabse paas wale ka naam... pinned comment mein!

[soft] Saath dena ho toh QR screen par hai... nahi toh sirf guess hi comment kar do!

[excited] Kal Day 7... poora ek hafta! Follow karo, miss mat karna!`;

export const DAY7_TAGGED_SCRIPT = `[calm, curious] Ek pathar pe paani ki ek boond giraao…
[short pause] kuch nahi hota.
[slow] Doosri boond… phir bhi kuch nahi.
[serious] Log bolenge — "Bas ek boond se kya hoga?"
[pause]
[soft] Lekin wahi boond roz girti rahe…
[building] toh ek din… pathar mein bhi raasta ban jaata hai.
[short pause]
[warm] Thik usi tarah — Day 7 hai, aur mere paas aaye hain sirf ₹14 rupaye.
[light laugh] Haan, boondein chhoti hain…
[serious] par girna band nahi hui.
[pause]
[sincere] Ye boondein ek scooty tak pahunchni hain — taaki delivery job karke apne pairon pe khada ho sakoon.
[pause]
[playful] Ab aapki baari — comment mein ek emoji chhodo:
💧 matlab "aaj ki boond main hoon",
🪨 matlab "abhi nahi, par share zaroor karunga."
[excited] Dekhte hain kal tak kitne 💧 girte hain!
[upbeat] QR screen pe hai, UPI ID bio aur pinned comment mein.`;

export const AI_91K_GUIDE_TAGGED_SCRIPT = `[excited] Bina camera, bina editor… ye reel AI ne banayi!

91,000 logon ne dekhi… [short pause] aur bahut logon ne poocha: "Kaise?"

[confident] Step 1: Apni pasand ki do-teen reels Claude ko dikhao. [short pause] Step 2: Usse Hinglish script likhwao. [short pause] Step 3: Voiceover daalo, aur Claude se poora video banwao.

[curious] Tum kis cheez ka reel banaoge? Business, study ya meme?

Poora step-by-step guide ready hai… aur har copy mujhe scooty ke ek kadam aur paas le jaati hai.

[excited] Ek… follow karo. [short pause] Do… like karo. [short pause] Teen… ye reel us dost ko bhejo jo reels shuru karna chahta hai. [short pause] Chaar… comment mein kuch bhi likho, DM mein guide milega!`;

export const DEKISUGI_TAGGED_SCRIPT = `[curious, a little playful]
Humne Dekisugi ko paanch baar galat samjha.

[normal pace]
Ek. Humne socha wo paida hi genius hai. [pause] Par wo raat ko sabse der tak padhta, aur subah sabse pehle uthta tha. Uske har number ke peeche… mehnat thi.

Do. Humne socha uski life ekdum perfect hai. [pause] Par sabko usse sirf pehla number chahiye tha. Galti karne ki… ijaazat hi nahi thi.

Teen. Humne socha wo ghamandi hoga. [pause] Par usne kabhi apne number ka dhindhora nahi peeta. Wo Nobita ko bhi… bina hase padhata tha.

Chaar. Humne socha wo Nobita ka rival hai, Shizuka ko chheen lega. [pause] Par jab Shizuka ne Nobita ko chuna, Dekisugi ne shikayat nahi ki. Bas… muskuraya.

[slower, softer]
Aur paanch. Humne socha wo Nobita ko loser samajhta hai. [pause] Par shaadi se pehle ki raat, sabke saamne, usne kaha… Nobita ki sabse badi khoobi ye hai ki wo dusron ka dard mehsoos karta hai.

[long pause, then very soft and slow]
Dekisugi perfect nahi tha. Wo bas ek aisa ladka tha jo jeet kar bhi dusron ki khushi pe muskurata tha. [beat] Aur hum use bas… topper kehte reh gaye.`;

export const DAY8_TAGGED_SCRIPT = `[curious] Kal maine poocha tha... total kitna hoga?
[excited] Jawab hai... ₹17! Aur bilkul sahi guess kiya... Uzair ji ne! Badhai ho!
[playful] Bheru ji ne ₹500 bola... dua karo wo bhi sach ho jaaye!
[excited] Aur ye ₹17 tak pahunchne mein Rupam ji ne ₹3 diye! Shukriya!
[soft] Chhoti raqam hai... par himmat badi hai!
[curious] Ab ek naya sawaal... meri scooty ka naam kya rakhein?
[excited] Comment mein apna naam likho! Sabse mazedaar naam pinned comment mein... aur wahi scooty par likhunga!
[soft] Saath dena ho toh QR screen par hai... nahi toh sirf naam suggest kar do!
[excited] Kal Day 9... follow karo, miss mat karna!`;

export const CARTOON_SKILL_TAGGED_SCRIPT = `[excited] Ye kahani wali cartoon reel… ek bhi drawing kiye bina bani hai!

Paani ka glass ho, phool ho, ya jungle ki race… har kahani ka alag cartoon.

[confident] Bas ek chhoti si kahani socho… [short pause] Claude se script aur characters banwao… [short pause] voiceover daalo… aur poori animated reel ready!

[curious] Tum kis baat pe kahani banaoge? Dosti, pyaar ya mehnat?

Iski poori skill ready hai… seedha aapke DM mein.

[excited] Ek… follow karo. [short pause] Do… like karo. [short pause] Teen… ye reel us dost ko bhejo jo hamesha kahaniyan sunata hai. [short pause] Chaar… comment mein kuch bhi likho, DM mein skill milegi!`;

export const HOOKS_100_TAGGED_SCRIPT = `[curious] Sirf ek line badli... aur log rukne lage.

[serious] Pehle: "Hello doston, aaj main bataunga..."

[short pause]

[excited] Ab: "Na camera, na editor... phir bhi ye reel kaise bani?"

[curious] Farq samjhe? Pehli line hi game hai.

[confident] Ab tumhari baari. Apni pichhli reel ki pehli line comment mein likho... main bataunga sahi hai ya nahi.

[excited] Aur aise 100 hooks chahiye? Comment mein "HOOKS" likho.

[soft] Us dost ko bhejo jiski reels pe views nahi aate.`;

export const DAY9_TAGGED_SCRIPT = `[excited] Sakharam! Haan... meri scooty ka naam ab pakka!
[curious] Aap sabne bahut naam bheje... Om, Raptor, Kallu Kaliya, Shallu...
[excited] Lekin Sakharam do alag logon ne likha... isliye wahi jeeta!
[playful] Ab ek kaam karo... apne kisi Sakharam ko tag karo, ya ye reel unhe bhej do!
[soft] Total abhi ₹17 par hai... par naam mil gaya, ab bas pahiye ka intezaar!
[excited] Saath dena ho toh QR poore time screen par hai... nahi toh sirf tag kar do!
[curious] Kal Day 10... aur scooty ka naam hai...`;

export const REEL_96K_STEPS_TAGGED_SCRIPT = `[excited] Is reel mein ek bhi clip maine nahi banayi! Aur isse 96,000 logon ne dekha!
[excited] Kaise? Paanch steps. Dhyan se dekho.
[excited] Step ek... apni pasand ki do-teen reels collect karo, jinka style aapko pasand ho.
[serious] Step do... apni ek purani reel bhi saath do, taaki AI aapka apna style samjhe.
[curious] Step teen... bas apna topic batao, aur script ready!
[excited] Step chaar... script ko AI voice app mein daalo, voiceover ban jayega.
[excited] Aakhri step... voiceover Claude ko do, aur bolo, "mp4 bana do!"
[playful] Bas! Reel taiyaar!
[curious] Ab batao... kaun sa step sabse mushkil lagta hai? Number comment karo!
[excited] Reel banane wali poori skill ka link... bio mein hai!
[curious] Aur ab jo reel dobara chalegi... uska ek raaz batau?`;

export const DAY10_STAKES_TAGGED_SCRIPT = `STAKES (0–3 sec)
[serious] Mere paas ab sirf bees din bache hain.
[serious] Delivery ke liye scooty chahiye... aur paise abhi door hain.

BIG QUESTION (by 5 sec)
[curious] Sawal ye hai... kya chhote-chhote rupaye scooty bana sakte hain?

HEAD FAKE (5–18 sec)
[playful] Sab kehte hain... bade donor chahiye.
[playful] Ek-ek rupaye se kuch nahi hota.
[short pause]
[excited] Par ab tak ka total dekho... ikkees rupaye!
[excited] Kisi ne ek diya... kisi ne chaar... kisi ne paanch.
[serious] Har rupaya... ek insaan ki "haan" hai.

RE-HOOK 1 (18–28 sec)
[curious] Ab asli test... agar aaj das log paanch-paanch rupaye dein?
[curious] To total kitna hoga? Guess karo!
[soft] Sahi jawab... main reel mein dikhaunga.

RE-HOOK 2 (28–37 sec)
[excited] Aur ek aur sawal... Sakharam ki pehli delivery kahan hogi?
[curious] Kal batata hoon... par shart hai.

CTA (37–40 sec)
[excited] Apna guess number comment karo... abhi!`;

export const PAPA_BLINKIT_TAGGED_SCRIPT = `[curious] Papa ne puchha... "Beta, kitne paise hue?"
[soft] Maine kaha... ₹22.
[serious] Papa ne kaha... "Sirf ₹22? Barah din ho gaye!"
[playful] Maine kaha... aaj ek ₹1 aur aaya! ₹21 se ₹22!
[playful] Papa ne kaha... "Ek rupaya hi sahi... aaya to! Aur ye Sakharam kab chalega?"
[excited] Maine kaha... pehli delivery Blinkit ki hogi!
[excited] Papa ne kaha... "Blinkit! To pehla order main dunga!"
[curious] Phir Papa ne puchha... "Par mangaun kya?"
[excited] Aap batao... Papa pehle order mein kya mangayein?
[playful] Comment karo... jo sabse zyada like hoga, wahi aayega!`;

export const PIRATE_TREASURE_TAGGED_SCRIPT = `[excited] Ahoy, saathiyon! [short pause] Ye raha... khazane ka naksha!

[curious] Iske aakhri nishaan pe chhupi hai... ek viral reel.

[serious] Pehla padaav... Idea ka ghana jungle. [short pause] Yahan bade-bade creator raasta bhatak gaye.

[confident] Par mere paas tha ek kampass... Claude. Usne kaha, "Kaptaan, apni audience ki ek problem pakdo!"

[excited] Doosra padaav... Hook ki andheri gufa! [short pause] Pehla shabd tez ho, tabhi patthar ka darwaza khulega.

[serious] Teesra... Kahani ka jhoolta pul. [short pause] Twist ki rassi na ho... toh dhadaam! Pul toot jaata hai.

[excited] Aur phir... X ka nishaan! [short pause] Sandook khula... aur andar chamak rahi thi... viral reel!

[curious] Batao, saathi... tum kis padaav pe atke ho? 1, 2 ya 3? Comment karo!

[confident] Poora naksha chahiye? [short pause] Comment karo "STORY"... aur jahaaz pe aa jao! 🏴‍☠️`;

export const WINDSOR_IG_ANALYTICS_TAGGED_SCRIPT = `[excited] Ab Claude tumhare Instagram ko khud padh ke batayega… kaunsi reel chali, kaunsi doobi… aur kyun!
[curious] Aur sirf report nahi… agli reel ka hook aur script bhi likh ke dega!
[serious] Pehle samjho, ye kya-kya dikhata hai.
[excited] Ek… har reel ke views, reach, shares aur saves… sab ek jagah.
[excited] Do… Skip Rate. Matlab kitne log pehle teen second mein hi scroll kar gaye.
[serious] Agar ye pachaas percent se upar hai… toh problem tumhare hook mein hai.
[excited] Teen… tumhare followers kis desh se hain, aur kis din sabse zyada log aaye.
[excited] Chaar… tumhari best reel dhoondh ke, usi style mein nayi script likhta hai.
[curious] Ab setup. Dhyan se suno, bas paanch steps.
[excited] Step ek… Claude kholo, aur Settings mein jao.
[excited] Step do… Connectors pe tap karo, aur Windsor.ai dhoondo.
[excited] Step teen… Connect dabao, aur Windsor.ai pe free trial account banao.
[excited] Step chaar… Instagram se login karo. Dhyan rahe, account Creator ya Business hona chahiye.
[excited] Step paanch… chat mein wapas aao aur likho, "meri pichhle 30 din ki reels analyse karo."
[playful] Bas! Do minute mein poori report saamne.
[excited] Aur ab asli magic… automation!
[excited] Har Monday, Claude khud tumhari reels check karega… report banayega… aur poore hafte ke hooks aur scripts ready kar dega!
[playful] Tumhe kuch karna hi nahi… bas subah report padho!
[curious] Ab batao… tum Claude se sabse pehle kya poochoge? Comment karo!
[excited] Mega Prompt aur Automation setup, dono chahiye? Comment karo "MEGA"!
[excited] Reel save karo… aur us creator dost ko bhejo jiske views ruk gaye hain!`;

export const PAPA_REDBULL_ORDER_TAGGED_SCRIPT = `[excited] Papa ka pehla order... aap logon ne chun liya!
[curious] Maine Papa ko dikhaya... sabse upar kaun sa comment hai?
[excited] Papa ne kaha... "Kaun sa? Jaldi batao!"
[playful] Maine kaha... Redbull Monster! Nau like!
[playful] Papa ne kaha... "Redbull Monster?! Mujhe to lagta tha PS5 aayega!"
[curious] PS5 sirf ek like peeche reh gaya... aath like par!
[serious] Aaj ek aur ₹1 aaya... ₹22 se ₹23!
[curious] Papa ne puchha... "To Sakharam ka Blinkit wala kaam kab shuru?"
[excited] Maine kaha... bas ek-ek rupaya judta rahe, Papa!
[curious] Ab aap batao... kal tak total kitna hoga? Guess karo!
[playful] Comment mein likho... jawab kal reel mein milega!`;

export const PEHLI_VIDEO_4_STEPS_TAGGED_SCRIPT = `[curious] Ye reel... maine ek bhi clip khud nahi banayi.
[serious] Sab kuch ek skill ne kiya. Aur aap bhi kar sakte ho.
[curious] Pehli video banane wale ho? Sirf chaar steps.
[playful] Step ek... jo reels pasand hain, wo save karo.
[excited] Step do... koi purani reel nahi? Koi bhi pasand wali reel example de do. Ye dekho!
[serious] Step teen... bas apna goal batao. Script ready.
[playful] Sabse mushkil step agla lagega... par asli mein sabse aasaan hai.
[excited] Step chaar... ElevenLabs se voiceover banao, aur Claude ko bhej do.
[excited] Aur video ready! Ye wahi reel hai, jo maine banayi.
[curious] Ab sawaal ye hai... ye skill milegi kahan se?
[playful] Skill chahiye? Neeche comment karo... "skill"!`;

export const CHAMPAK_GRAVITY_TAGGED_SCRIPT = `Gravity kisne dhoondhi? (~30 sec)

[STAKES]
Raju: Kal Physics ka exam hai… aur ek sawaal nahi aata: gravity kisne dhoondhi?

[BIG QUESTION]
Champak Chacha: Gravity? Woh toh maine dhoondhi thi, beta.
Raju: Aapne?! Kab?!

[HEAD FAKE]
Chacha: Bachpan mein aam ke ped ke neeche baitha tha… upar se aam gira… seedha sar pe!
Raju: Wow! Phir aapne socha, cheezein neeche kyon girti hain?
Chacha: Nahi… maine socha yeh aam kisne phenka?! Aur poore mohalle se ladne chala gaya.
Raju: Toh credit Newton ko kyon mila?
Chacha: Kyunki usne seb sambhal ke rakha… maine toh aam kha liya!

[RE-HOOK]
(Agle din exam hall mein Raju likhta hai: "Gravity – Champak Chacha". Teacher ka laal pen chalta hai.)
Raju: CHACHAAA!!!
Chacha: Agla sawaal kya hai? Bijli bhi maine hi…

End text: Part 2 chahiye? Comment karo "AAM" 🥭`;

export const DAY14_NIKUBAMAN_TAGGED_SCRIPT = `[excited] Day 14... aur total ho gaya ₹27!
[curious] Kal ₹23 tha... aaj ₹4 aur aaye!
[playful] Maine Papa ko dikhane ke liye... leaderboard khola.
[excited] Aaj ke supporter... nikubaman10! Chaar rupaye!
[playful] Papa ne kaha... "Naam to bada zabardast hai!"
[curious] Maine kaha... Papa, chhote number bhi badhte hain!
[serious] Papa ne puchha... "To delivery ka kaam kab shuru hoga?"
[excited] Maine kaha... ek-ek supporter ke saath, Papa!
[curious] Ab aap batao... Day 20 tak total kitna hoga?
[playful] Number comment karo... aur nikubaman10 ko thanks bolo!`;

export const EARNINGS_2147_TAGGED_SCRIPT = `[excited] Aaj pehli baar... total ne badi chhalaang maari!
[curious] Kal tak supporters ke ₹27 the... wo wahi hain.
[serious] Aaj maine apni online kaam ki kamai... fundraiser mein jodi.
[excited] Poore do hazaar ek sau saintalis rupaye... unatis paise!
[playful] Maine Papa ko batayi... to Papa ne kaha...
[excited] "Arre wah! Ye to tumne apni mehnat se kamaya hai!"
[curious] Maine kaha... haan Papa, par main ise supporters ke paison se alag dikhaunga.
[serious] Supporters ke ₹27... meri kamai ₹2,147.29... dono saaf-saaf.
[excited] Combined total ab... do hazaar ek sau chauhattar rupaye!
[curious] Ab aap batao... agle hafte main aur kitna jod paunga?
[playful] Apna number comment karo... aur dekhte hain kaun sahi nikalta hai!`;

export const BIRTH_YEAR_PROMPT_TAGGED_SCRIPT = `[curious] Aap kis saal mein paida hue ho? Bas wahi number chahiye!
[excited] ChatGPT kholo... ye prompt paste karo... aur apna birth year likh do.
[playful] Send dabao... aur dekho kya aata hai.
[curious] Pehle ye batayega... pichle paanch saal tumne kaise guzaare.
[soft] Wo baat... jo dil pe lagi thi. Wo dost... jo chale gaye.
[serious] Aur wo cheez... jo tumne aaj tak kisi ko nahi batayi.
[short pause] [serious] Ek pal ke liye... padhke chup ho jaoge.
[serious] Phir ek line aayegi... aane wale paanch saal sirf aath sau paintaalis din hain... Nahi, poore aath sau nahi... lagbhag athaarah sau din.
[soft] Aur har din... ek baar hi aata hai.
[curious] Ab sochna... in dino mein tum kahan hoge?
[excited] Par ek achhi baat bhi hai... ye kuch bhi tay nahi karta. Tay tum karte ho!
[confident] Isliye pehle ye dekho... phir apna plan banao.
[curious] Aapka result kya aaya? Aur kaun sa part sabse zyada sahi laga?
[playful] Comment mein batao... ek ya do!
[excited] Prompt chahiye? To follow karo... aur comment mein "prompt" likho. DM mein bhej dunga!
[confident] AI Se Viral... trending AI videos banao, step-by-step seekho!`;

export const DEFAULT_TAGGED_SCRIPT = BIRTH_YEAR_PROMPT_TAGGED_SCRIPT;

export const DEMO_REELS: DemoReel[] = [
  {
    id: 'reel-birth-year-prompt',
    title: 'Birth Year × ChatGPT — 1800 Din & "prompt" DM Reel',
    category: 'Social',
    durationSec: 40,
    tone: 'Curious Hook · Emotional Soft Drop · Confident "prompt" CTA',
    clientSample: 'Instagram Reels & YouTube Shorts ChatGPT Prompt Hook',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 0.99,
    speechRate: 1.06,
    waveform: [
      0.86, 0.92, 0.84, 0.94, 0.88, 0.76, 0.71, 0.62, 0.54, 0.49, 0.58, 0.66,
      0.61, 0.52, 0.68, 0.74, 0.69, 0.58, 0.63, 0.72, 0.82, 0.91, 0.87, 0.79,
      0.84, 0.78, 0.86, 0.93, 0.95, 0.89, 0.82, 0.73, 0.61, 0.49, 0.37, 0.25,
    ],
    script: [
      {
        startSec: 0,
        endSec: 9,
        direction: 'Curious · Excited · Playful · Birth year hook & ChatGPT paste',
        line: 'Aap kis saal mein paida hue ho? Bas wahi number chahiye! ChatGPT kholo... ye prompt paste karo... aur apna birth year likh do. Send dabao... aur dekho kya aata hai.',
      },
      {
        startSec: 9,
        endSec: 22,
        direction: 'Curious · Soft · Serious · Emotional past 5 years & ~1800 days line',
        line: 'Pehle ye batayega... pichle paanch saal tumne kaise guzaare. Wo baat... jo dil pe lagi thi. Wo dost... jo chale gaye. Aur wo cheez... jo tumne aaj tak kisi ko nahi batayi. Ek pal ke liye... padhke chup ho jaoge. Phir ek line aayegi... aane wale paanch saal sirf aath sau paintaalis din hain... Nahi, poore aath sau nahi... lagbhag athaarah sau din.',
      },
      {
        startSec: 22,
        endSec: 31,
        direction: 'Soft · Curious · Excited · Confident · Mindset shift & plan',
        line: 'Aur har din... ek baar hi aata hai. Ab sochna... in dino mein tum kahan hoge? Par ek achhi baat bhi hai... ye kuch bhi tay nahi karta. Tay tum karte ho! Isliye pehle ye dekho... phir apna plan banao.',
      },
      {
        startSec: 31,
        endSec: 40,
        direction: 'Curious · Playful · Excited · Confident · "prompt" DM & AI Se Viral CTA',
        line: 'Aapka result kya aaya? Aur kaun sa part sabse zyada sahi laga? Comment mein batao... ek ya do! Prompt chahiye? To follow karo... aur comment mein "prompt" likho. DM mein bhej dunga! AI Se Viral... trending AI videos banao, step-by-step seekho!',
      },
    ],
  },
  {
    id: 'reel-earnings-2147',
    title: 'Badi Chhalaang — ₹27 Supporters + ₹2,147.29 Apni Kamai',
    category: 'Social',
    durationSec: 28,
    tone: 'Zaid Narrator + Deep Papa Voice · Honest Breakdown & ₹2,174 Total',
    clientSample: 'Instagram Reels & YouTube Shorts Two-Voice Milestone Update',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 0.99,
    speechRate: 1.08,
    waveform: [
      0.94, 0.96, 0.85, 0.79, 0.91, 0.95, 0.83, 0.76, 0.92, 0.97, 0.88, 0.8,
      0.87, 0.93, 0.84, 0.76, 0.9, 0.95, 0.86, 0.79, 0.91, 0.94, 0.85, 0.77,
      0.66, 0.52, 0.38, 0.25,
    ],
    script: [
      {
        startSec: 0,
        endSec: 8,
        direction: 'Excited · Curious · Serious · Big jump & ₹2,147.29 earnings added',
        line: 'Aaj pehli baar... total ne badi chhalaang maari! Kal tak supporters ke ₹27 the... wo wahi hain. Aaj maine apni online kaam ki kamai... fundraiser mein jodi. Poore do hazaar ek sau saintalis rupaye... unatis paise!',
      },
      {
        startSec: 8,
        endSec: 16,
        direction: 'Playful · Excited · Curious · Papa deep voice praise & transparency',
        line: 'Maine Papa ko batayi... to Papa ne kaha... "Arre wah! Ye to tumne apni mehnat se kamaya hai!" Maine kaha... haan Papa, par main ise supporters ke paison se alag dikhaunga.',
      },
      {
        startSec: 16,
        endSec: 22,
        direction: 'Serious · Excited · ₹27 vs ₹2,147.29 & ₹2,174 combined total',
        line: 'Supporters ke ₹27... meri kamai ₹2,147.29... dono saaf-saaf. Combined total ab... do hazaar ek sau chauhattar rupaye!',
      },
      {
        startSec: 22,
        endSec: 28,
        direction: 'Curious · Playful · Next-week earnings guess CTA',
        line: 'Ab aap batao... agle hafte main aur kitna jod paunga? Apna number comment karo... aur dekhte hain kaun sahi nikalta hai!',
      },
    ],
  },
  {
    id: 'reel-day14-nikubaman',
    title: 'Day 14 — ₹23 se ₹27 (nikubaman10 & Papa Reaction)',
    category: 'Social',
    durationSec: 26,
    tone: 'Zaid Narrator + Deep Papa Voice · Leaderboard Shoutout & Day 20 Guess CTA',
    clientSample: 'Instagram Reels & YouTube Shorts Two-Voice Daily Update',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 0.99,
    speechRate: 1.08,
    waveform: [
      0.92, 0.95, 0.84, 0.78, 0.89, 0.94, 0.82, 0.76, 0.91, 0.96, 0.87, 0.79,
      0.86, 0.92, 0.83, 0.75, 0.88, 0.93, 0.85, 0.78, 0.89, 0.94, 0.84, 0.72,
      0.58, 0.42, 0.28,
    ],
    script: [
      {
        startSec: 0,
        endSec: 6,
        direction: 'Excited · Curious · Day 14 ₹27 total & ₹4 bump',
        line: 'Day 14... aur total ho gaya ₹27! Kal ₹23 tha... aaj ₹4 aur aaye!',
      },
      {
        startSec: 6,
        endSec: 13,
        direction: 'Playful · Excited · nikubaman10 shoutout & Papa quote',
        line: 'Maine Papa ko dikhane ke liye... leaderboard khola. Aaj ke supporter... nikubaman10! Chaar rupaye! Papa ne kaha... "Naam to bada zabardast hai!"',
      },
      {
        startSec: 13,
        endSec: 20,
        direction: 'Curious · Serious · Excited · Papa delivery question & reply',
        line: 'Maine kaha... Papa, chhote number bhi badhte hain! Papa ne puchha... "To delivery ka kaam kab shuru hoga?" Maine kaha... ek-ek supporter ke saath, Papa!',
      },
      {
        startSec: 20,
        endSec: 26,
        direction: 'Curious · Playful · Day 20 guess & nikubaman10 thanks CTA',
        line: 'Ab aap batao... Day 20 tak total kitna hoga? Number comment karo... aur nikubaman10 ko thanks bolo!',
      },
    ],
  },
  {
    id: 'reel-champak-gravity',
    title: 'Gravity Kisne Dhoondhi? — Raju & Champak Chacha Skit',
    category: 'Character',
    durationSec: 30,
    tone: 'Two-Voice Comedy Skit · Youthful Raju + Mischievous Elder Champak Chacha',
    clientSample: 'Instagram Reels & YouTube Shorts Character Comedy',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'character',
    speechPitch: 0.98,
    speechRate: 1.08,
    waveform: [
      0.86, 0.91, 0.78, 0.72, 0.89, 0.93, 0.84, 0.77, 0.85, 0.92, 0.81, 0.75,
      0.88, 0.94, 0.86, 0.79, 0.91, 0.95, 0.83, 0.74, 0.98, 0.96, 0.85, 0.78,
      0.82, 0.74, 0.63, 0.51, 0.39, 0.27,
    ],
    script: [
      {
        startSec: 0,
        endSec: 7,
        direction: 'Stakes & Big Question · Panicked Raju + Smug Champak Chacha',
        line: 'Raju: Kal Physics ka exam hai… aur ek sawaal nahi aata: gravity kisne dhoondhi? Champak Chacha: Gravity? Woh toh maine dhoondhi thi, beta. Raju: Aapne?! Kab?!',
      },
      {
        startSec: 7,
        endSec: 19,
        direction: 'Head Fake Story · Mango tree origin & Newton seb vs aam punchline',
        line: 'Chacha: Bachpan mein aam ke ped ke neeche baitha tha… upar se aam gira… seedha sar pe! Nahi… maine socha yeh aam kisne phenka?! Kyunki usne seb sambhal ke rakha… maine toh aam kha liya!',
      },
      {
        startSec: 19,
        endSec: 30,
        direction: 'Re-Hook & CTA · Screaming CHACHAAA!!! & "AAM" Part 2 cliffhanger',
        line: 'Raju: CHACHAAA!!! Chacha: Agla sawaal kya hai? Bijli bhi maine hi… Part 2 chahiye? Comment karo "AAM" 🥭',
      },
    ],
  },
  {
    id: 'reel-pehli-video-4steps',
    title: 'Pehli Video? Sirf Chaar Steps — Bina Clip AI Skill',
    category: 'Social',
    durationSec: 27,
    tone: 'Curious Opener · Tight 4-Step Breakdown & "skill" CTA',
    clientSample: 'Instagram Reels & YouTube Shorts Creator Skill Hook',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.1,
    waveform: [
      0.86, 0.92, 0.79, 0.85, 0.81, 0.74, 0.88, 0.94, 0.83, 0.76, 0.89, 0.95,
      0.84, 0.77, 0.86, 0.92, 0.85, 0.78, 0.9, 0.96, 0.87, 0.79, 0.85, 0.91,
      0.82, 0.71, 0.59, 0.47, 0.35, 0.24,
    ],
    script: [
      {
        startSec: 0,
        endSec: 7,
        direction: 'Curious · Serious · Zero-clip opener & 4-step promise',
        line: 'Ye reel... maine ek bhi clip khud nahi banayi. Sab kuch ek skill ne kiya. Aur aap bhi kar sakte ho. Pehli video banane wale ho? Sirf chaar steps.',
      },
      {
        startSec: 7,
        endSec: 15,
        direction: 'Playful · Excited · Serious · Steps 1 to 3 (Save, Example, Goal)',
        line: 'Step ek... jo reels pasand hain, wo save karo. Step do... koi purani reel nahi? Koi bhi pasand wali reel example de do. Ye dekho! Step teen... bas apna goal batao. Script ready.',
      },
      {
        startSec: 15,
        endSec: 22,
        direction: 'Playful · Excited · Easiest Step 4 (ElevenLabs + Claude)',
        line: 'Sabse mushkil step agla lagega... par asli mein sabse aasaan hai. Step chaar... ElevenLabs se voiceover banao, aur Claude ko bhej do. Aur video ready! Ye wahi reel hai, jo maine banayi.',
      },
      {
        startSec: 22,
        endSec: 27,
        direction: 'Curious · Playful · "skill" comment CTA',
        line: 'Ab sawaal ye hai... ye skill milegi kahan se? Skill chahiye? Neeche comment karo... "skill"!',
      },
    ],
  },
  {
    id: 'reel-papa-redbull-order',
    title: 'Papa Ka Pehla Order — Redbull Monster vs PS5 (₹23)',
    category: 'Social',
    durationSec: 28,
    tone: 'Zaid Narrator + Deep Papa Voice · Playful Redbull vs PS5 Reveal',
    clientSample: 'Instagram Reels & YouTube Shorts Two-Voice Daily Update',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 0.99,
    speechRate: 1.08,
    waveform: [
      0.92, 0.95, 0.84, 0.78, 0.89, 0.94, 0.82, 0.75, 0.88, 0.93, 0.86, 0.79,
      0.91, 0.96, 0.87, 0.76, 0.85, 0.91, 0.83, 0.77, 0.89, 0.94, 0.86, 0.79,
      0.84, 0.76, 0.65, 0.54, 0.43, 0.32, 0.22,
    ],
    script: [
      {
        startSec: 0,
        endSec: 7,
        direction: 'Excited · Curious · Order chosen & Papa reaction',
        line: 'Papa ka pehla order... aap logon ne chun liya! Maine Papa ko dikhaya... sabse upar kaun sa comment hai? Papa ne kaha... "Kaun sa? Jaldi batao!"',
      },
      {
        startSec: 7,
        endSec: 15,
        direction: 'Playful · Curious · Redbull Monster (9) vs PS5 (8)',
        line: 'Maine kaha... Redbull Monster! Nau like! Papa ne kaha... "Redbull Monster?! Mujhe to lagta tha PS5 aayega!" PS5 sirf ek like peeche reh gaya... aath like par!',
      },
      {
        startSec: 15,
        endSec: 22,
        direction: 'Serious · Curious · Excited · ₹23 & Sakharam Blinkit start',
        line: 'Aaj ek aur ₹1 aaya... ₹22 se ₹23! Papa ne puchha... "To Sakharam ka Blinkit wala kaam kab shuru?" Maine kaha... bas ek-ek rupaya judta rahe, Papa!',
      },
      {
        startSec: 22,
        endSec: 28,
        direction: 'Curious · Playful · Next-day total guess CTA',
        line: 'Ab aap batao... kal tak total kitna hoga? Guess karo! Comment mein likho... jawab kal reel mein milega!',
      },
    ],
  },
  {
    id: 'reel-claude-windsor-ig',
    title: 'Claude × Instagram — Windsor.ai Analytics & Monday Automation',
    category: 'Social',
    durationSec: 48,
    tone: 'Punchy Hinglish Creator Breakdown · Crisp Steps & "MEGA" CTA',
    clientSample: 'Instagram Reels & YouTube Shorts AI Growth Workflow',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.1,
    waveform: [
      0.93, 0.96, 0.88, 0.82, 0.89, 0.94, 0.85, 0.79, 0.87, 0.92, 0.84, 0.77,
      0.86, 0.91, 0.83, 0.75, 0.85, 0.93, 0.88, 0.81, 0.89, 0.95, 0.87, 0.78,
      0.84, 0.91, 0.86, 0.79, 0.88, 0.94, 0.85, 0.77, 0.86, 0.92, 0.84, 0.76,
      0.83, 0.89, 0.82, 0.74, 0.65, 0.56, 0.47, 0.38, 0.29, 0.21, 0.16, 0.12,
    ],
    script: [
      {
        startSec: 0,
        endSec: 12,
        direction: 'Excited · Curious · Serious · Hook & 4 Instagram metrics',
        line: 'Ab Claude tumhare Instagram ko khud padh ke batayega… kaunsi reel chali, kaunsi doobi… aur kyun! Aur sirf report nahi… agli reel ka hook aur script bhi likh ke dega!',
      },
      {
        startSec: 12,
        endSec: 24,
        direction: 'Excited · Serious · Skip Rate, Audience & Best Reel cloning',
        line: 'Ek… views, reach, shares aur saves. Do… Skip Rate. Agar pachaas percent se upar hai toh problem hook mein hai. Teen… followers kis desh se hain. Chaar… best reel ke style mein nayi script.',
      },
      {
        startSec: 24,
        endSec: 38,
        direction: 'Curious · Excited · Playful · 5-step Windsor.ai connector setup',
        line: 'Step ek… Settings mein jao. Step do… Connectors pe Windsor.ai dhoondo. Step teen… free trial account banao. Step chaar… Creator ya Business Instagram login karo. Step paanch… pichhle 30 din ki reels analyse karo.',
      },
      {
        startSec: 38,
        endSec: 48,
        direction: 'Excited · Playful · Curious · Monday automation & MEGA CTA',
        line: 'Har Monday, Claude khud report aur poore hafte ke hooks ready kar dega! Mega Prompt aur Automation setup, dono chahiye? Comment karo "MEGA"!',
      },
    ],
  },
  {
    id: 'reel-pirate-treasure',
    title: 'Ahoy! Khazane Ka Naksha — Pirate Viral Reel Map',
    category: 'Social',
    durationSec: 36,
    tone: 'Theatrical Pirate Captain Swagger · Gravelly Sea-Adventure Delivery',
    clientSample: 'Instagram Reels & YouTube Shorts Storyteller Cut',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 0.92,
    speechRate: 1.04,
    waveform: [
      0.92, 0.96, 0.78, 0.85, 0.91, 0.74, 0.68, 0.82, 0.89, 0.76, 0.88, 0.94,
      0.83, 0.75, 0.86, 0.93, 0.89, 0.77, 0.84, 0.92, 0.81, 0.72, 0.87, 0.95,
      0.89, 0.82, 0.76, 0.85, 0.91, 0.84, 0.73, 0.62, 0.51, 0.4, 0.29, 0.2,
    ],
    script: [
      {
        startSec: 0,
        endSec: 8,
        direction: 'Excited · Curious · Pirate Ahoy hook & treasure map',
        line: 'Ahoy, saathiyon! Ye raha... khazane ka naksha! Iske aakhri nishaan pe chhupi hai... ek viral reel.',
      },
      {
        startSec: 8,
        endSec: 17,
        direction: 'Serious · Confident · Stage 1 Jungle & Claude compass',
        line: 'Pehla padaav... Idea ka ghana jungle. Yahan bade-bade creator raasta bhatak gaye. Par mere paas tha ek kampass... Claude. Usne kaha, "Kaptaan, apni audience ki ek problem pakdo!"',
      },
      {
        startSec: 17,
        endSec: 26,
        direction: 'Excited · Serious · Stage 2 Cave & Stage 3 Rope Bridge',
        line: 'Doosra padaav... Hook ki andheri gufa! Pehla shabd tez ho, tabhi patthar ka darwaza khulega. Teesra... Kahani ka jhoolta pul. Twist ki rassi na ho... toh dhadaam! Pul toot jaata hai.',
      },
      {
        startSec: 26,
        endSec: 36,
        direction: 'Excited · Curious · Confident · X Treasure Chest & STORY CTA',
        line: 'Aur phir... X ka nishaan! Sandook khula... aur andar chamak rahi thi... viral reel! Batao, saathi... tum kis padaav pe atke ho? 1, 2 ya 3? Comment karo! Poora naksha chahiye? Comment karo "STORY"... aur jahaaz pe aa jao!',
      },
    ],
  },
  {
    id: 'reel-papa-blinkit',
    title: 'Papa & Blinkit — ₹22 & Sakharam Ka Pehla Order (Deep Voice)',
    category: 'Social',
    durationSec: 28,
    tone: 'Narrator Lead-In ("Papa ne kaha...") + Auto-Detected Deep Papa Voice',
    clientSample: 'Instagram Reels & YouTube Shorts Two-Voice Dialogue Cut',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 0.98,
    speechRate: 1.06,
    waveform: [
      0.81, 0.87, 0.75, 0.92, 0.88, 0.72, 0.61, 0.56, 0.83, 0.89, 0.74, 0.79,
      0.86, 0.77, 0.84, 0.91, 0.82, 0.76, 0.89, 0.95, 0.88, 0.93, 0.85, 0.79,
      0.84, 0.91, 0.86, 0.74, 0.63, 0.52, 0.41, 0.31,
    ],
    script: [
      {
        startSec: 0,
        endSec: 6,
        direction: 'Curious · Soft · Papa ne puchha (Deep Quote) & ₹22',
        line: 'Papa ne puchha... "Beta, kitne paise hue?" Maine kaha... ₹22.',
      },
      {
        startSec: 6,
        endSec: 13,
        direction: 'Serious · Playful · Barah din & ₹21 se ₹22',
        line: 'Papa ne kaha... "Sirf ₹22? Barah din ho gaye!" Maine kaha... aaj ek ₹1 aur aaya! ₹21 se ₹22!',
      },
      {
        startSec: 13,
        endSec: 21,
        direction: 'Playful · Excited · Sakharam & Blinkit',
        line: 'Papa ne kaha... "Ek rupaya hi sahi... aaya to! Aur ye Sakharam kab chalega?" Maine kaha... pehli delivery Blinkit ki hogi!',
      },
      {
        startSec: 21,
        endSec: 28,
        direction: 'Excited · Curious · Playful · First Order & CTA',
        line: 'Papa ne kaha... "Blinkit! To pehla order main dunga!" Phir Papa ne puchha... "Par mangaun kya?" Aap batao... Papa pehle order mein kya mangayein? Comment karo... jo sabse zyada like hoga, wahi aayega!',
      },
    ],
  },
  {
    id: 'reel-day10-stakes',
    title: '20 Din Bache — ₹21 & Sakharam Re-Hook Cut',
    category: 'Social',
    durationSec: 40,
    tone: 'High-Stakes Opener, Head-Fake Reveal, Dual Re-Hooks',
    clientSample: 'Instagram Reels & YouTube Shorts Retention Cut',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.08,
    waveform: [
      0.84, 0.89, 0.79, 0.72, 0.83, 0.88, 0.74, 0.69, 0.78, 0.85, 0.71, 0.94,
      0.96, 0.89, 0.82, 0.87, 0.79, 0.73, 0.81, 0.87, 0.76, 0.68, 0.74, 0.86,
      0.92, 0.84, 0.77, 0.88, 0.94, 0.91, 0.83, 0.74, 0.65, 0.56, 0.47, 0.38,
      0.29, 0.21,
    ],
    script: [
      {
        startSec: 0,
        endSec: 5,
        direction: 'Serious · Curious · Stakes & Big Question',
        line: 'Mere paas ab sirf bees din bache hain. Delivery ke liye scooty chahiye... aur paise abhi door hain. Sawal ye hai... kya chhote-chhote rupaye scooty bana sakte hain?',
      },
      {
        startSec: 5,
        endSec: 18,
        direction: 'Playful · Excited · Serious · Head Fake & ₹21 Reveal',
        line: 'Sab kehte hain... bade donor chahiye. Ek-ek rupaye se kuch nahi hota. Par ab tak ka total dekho... ikkees rupaye! Kisi ne ek diya... kisi ne chaar... kisi ne paanch. Har rupaya... ek insaan ki "haan" hai.',
      },
      {
        startSec: 18,
        endSec: 28,
        direction: 'Curious · Soft · Re-Hook 1 math poll',
        line: 'Ab asli test... agar aaj das log paanch-paanch rupaye dein? To total kitna hoga? Guess karo! Sahi jawab... main reel mein dikhaunga.',
      },
      {
        startSec: 28,
        endSec: 40,
        direction: 'Excited · Curious · Sakharam first delivery & CTA',
        line: 'Aur ek aur sawal... Sakharam ki pehli delivery kahan hogi? Kal batata hoon... par shart hai. Apna guess number comment karo... abhi!',
      },
    ],
  },
  {
    id: 'reel-96k-5steps',
    title: '96K Views — Paanch Steps Bina Clip AI Reel',
    category: 'Social',
    durationSec: 34,
    tone: 'High-Energy Hook, Crisp 5-Step Breakdown, Loop Teaser',
    clientSample: 'Instagram Reels & YouTube Shorts AI Workflow Breakdown',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.1,
    waveform: [
      0.93, 0.96, 0.89, 0.81, 0.88, 0.92, 0.84, 0.77, 0.86, 0.91, 0.82, 0.75,
      0.84, 0.89, 0.8, 0.73, 0.85, 0.92, 0.87, 0.79, 0.88, 0.94, 0.86, 0.78,
      0.71, 0.82, 0.9, 0.84, 0.72, 0.61, 0.5, 0.41, 0.31, 0.22,
    ],
    script: [
      {
        startSec: 0,
        endSec: 7,
        direction: 'Excited · 96K views hook & 5-step promise',
        line: 'Is reel mein ek bhi clip maine nahi banayi! Aur isse 96,000 logon ne dekha! Kaise? Paanch steps. Dhyan se dekho.',
      },
      {
        startSec: 7,
        endSec: 17,
        direction: 'Excited · Serious · Curious · Steps 1 to 3 workflow',
        line: 'Step ek... apni pasand ki do-teen reels collect karo, jinka style aapko pasand ho. Step do... apni ek purani reel bhi saath do, taaki AI aapka apna style samjhe. Step teen... bas apna topic batao, aur script ready!',
      },
      {
        startSec: 17,
        endSec: 25,
        direction: 'Excited · Playful · Step 4 voiceover & Step 5 Claude MP4',
        line: 'Step chaar... script ko AI voice app mein daalo, voiceover ban jayega. Aakhri step... voiceover Claude ko do, aur bolo, "mp4 bana do!" Bas! Reel taiyaar!',
      },
      {
        startSec: 25,
        endSec: 34,
        direction: 'Curious · Excited · Comment poll, bio link & seamless loop hook',
        line: 'Ab batao... kaun sa step sabse mushkil lagta hai? Number comment karo! Reel banane wali poori skill ka link... bio mein hai! Aur ab jo reel dobara chalegi... uska ek raaz batau?',
      },
    ],
  },
  {
    id: 'reel-day9-sakharam',
    title: 'Day 9 — Scooty Ka Naam: Sakharam!',
    category: 'Social',
    durationSec: 25,
    tone: 'Celebratory Reveal, Playful Tag Hook, Warm Update',
    clientSample: 'Instagram Reels & YouTube Shorts Daily Update',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.08,
    waveform: [
      0.92, 0.96, 0.87, 0.78, 0.85, 0.91, 0.83, 0.75, 0.88, 0.94, 0.86, 0.79,
      0.87, 0.92, 0.81, 0.73, 0.66, 0.75, 0.84, 0.91, 0.95, 0.86, 0.77, 0.69,
      0.58, 0.49, 0.41, 0.33, 0.25, 0.18,
    ],
    script: [
      {
        startSec: 0,
        endSec: 7,
        direction: 'Excited · Curious · Sakharam name reveal & runner-ups',
        line: 'Sakharam! Haan... meri scooty ka naam ab pakka! Aap sabne bahut naam bheje... Om, Raptor, Kallu Kaliya, Shallu...',
      },
      {
        startSec: 7,
        endSec: 14,
        direction: 'Excited · Playful · Why Sakharam won & friend tag CTA',
        line: 'Lekin Sakharam do alag logon ne likha... isliye wahi jeeta! Ab ek kaam karo... apne kisi Sakharam ko tag karo, ya ye reel unhe bhej do!',
      },
      {
        startSec: 14,
        endSec: 20,
        direction: 'Soft · ₹17 update & hopeful momentum',
        line: 'Total abhi ₹17 par hai... par naam mil gaya, ab bas pahiye ka intezaar!',
      },
      {
        startSec: 20,
        endSec: 25,
        direction: 'Excited · Curious · QR callout & Day 10 cliffhanger',
        line: 'Saath dena ho toh QR poore time screen par hai... nahi toh sirf tag kar do! Kal Day 10... aur scooty ka naam hai...',
      },
    ],
  },
  {
    id: 'reel-100-hooks',
    title: '100 Hooks — Pehli Line Hi Game Hai',
    category: 'Social',
    durationSec: 26,
    tone: 'Curious Hook, Dramatic Contrast, Punchy CTA',
    clientSample: 'Instagram Reels & YouTube Shorts Hook Breakdown',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.08,
    waveform: [
      0.86, 0.93, 0.81, 0.72, 0.68, 0.79, 0.91, 0.96, 0.88, 0.77, 0.85, 0.92,
      0.84, 0.76, 0.89, 0.94, 0.87, 0.79, 0.86, 0.93, 0.95, 0.88, 0.78, 0.67,
      0.59, 0.51, 0.44, 0.36, 0.28, 0.21,
    ],
    script: [
      {
        startSec: 0,
        endSec: 6,
        direction: 'Curious · Serious · Opening before/after setup',
        line: 'Sirf ek line badli... aur log rukne lage. Pehle: "Hello doston, aaj main bataunga..."',
      },
      {
        startSec: 6,
        endSec: 13,
        direction: 'Excited · Curious · Hook contrast & core insight',
        line: 'Ab: "Na camera, na editor... phir bhi ye reel kaise bani?" Farq samjhe? Pehli line hi game hai.',
      },
      {
        startSec: 13,
        endSec: 20,
        direction: 'Confident · Interactive first-line comment challenge',
        line: 'Ab tumhari baari. Apni pichhli reel ki pehli line comment mein likho... main bataunga sahi hai ya nahi.',
      },
      {
        startSec: 20,
        endSec: 26,
        direction: 'Excited · Soft · 100 HOOKS CTA & share closer',
        line: 'Aur aise 100 hooks chahiye? Comment mein "HOOKS" likho. Us dost ko bhejo jiski reels pe views nahi aate.',
      },
    ],
  },
  {
    id: 'reel-cartoon-skill',
    title: 'Cartoon Story Reel — Bina Drawing AI Skill',
    category: 'Social',
    durationSec: 34,
    tone: 'Punchy, Confident, Creative Storytelling Hook',
    clientSample: 'Instagram Reels & YouTube Shorts Animated Story Skill',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.08,
    waveform: [
      0.91, 0.95, 0.87, 0.79, 0.88, 0.82, 0.76, 0.84, 0.89, 0.81, 0.75, 0.86,
      0.92, 0.84, 0.77, 0.85, 0.9, 0.82, 0.74, 0.83, 0.88, 0.8, 0.72, 0.79,
      0.84, 0.76, 0.69, 0.77, 0.82, 0.75, 0.86, 0.93, 0.89, 0.91, 0.86, 0.93,
      0.95, 0.88, 0.81, 0.73, 0.64, 0.55, 0.46, 0.37, 0.28, 0.2,
    ],
    script: [
      {
        startSec: 0,
        endSec: 8,
        direction: 'Excited · Bina drawing cartoon reel hook',
        line: 'Ye kahani wali cartoon reel… ek bhi drawing kiye bina bani hai! Paani ka glass ho, phool ho, ya jungle ki race… har kahani ka alag cartoon.',
      },
      {
        startSec: 8,
        endSec: 16,
        direction: 'Confident · Tight Claude animation workflow',
        line: 'Bas ek chhoti si kahani socho… Claude se script aur characters banwao… voiceover daalo… aur poori animated reel ready!',
      },
      {
        startSec: 16,
        endSec: 22,
        direction: 'Curious · Warm · Story theme poll & DM skill tease',
        line: 'Tum kis baat pe kahani banaoge? Dosti, pyaar ya mehnat? Iski poori skill ready hai… seedha aapke DM mein.',
      },
      {
        startSec: 24,
        endSec: 34,
        direction: 'Excited · 4-step DM skill CTA',
        line: 'Ek… follow karo. Do… like karo. Teen… ye reel us dost ko bhejo jo hamesha kahaniyan sunata hai. Chaar… comment mein kuch bhi likho, DM mein skill milegi!',
      },
    ],
  },
  {
    id: 'reel-day8-scooty-name',
    title: 'Day 8 — ₹17 & Scooty Ka Naam Poll',
    category: 'Social',
    durationSec: 32,
    tone: 'Celebratory, Playful, Community Naming Hook',
    clientSample: 'Instagram Reels & YouTube Shorts Daily Update',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.08,
    waveform: [
      0.81, 0.89, 0.94, 0.87, 0.78, 0.88, 0.93, 0.85, 0.76, 0.86, 0.91, 0.83,
      0.74, 0.87, 0.92, 0.84, 0.65, 0.56, 0.63, 0.72, 0.68, 0.77, 0.85, 0.9,
      0.86, 0.79, 0.88, 0.93, 0.84, 0.73, 0.61, 0.55, 0.64, 0.76, 0.89, 0.94,
      0.87, 0.78, 0.69, 0.6, 0.51, 0.42, 0.34, 0.27, 0.21, 0.16,
    ],
    script: [
      {
        startSec: 0,
        endSec: 9,
        direction: 'Curious · Excited · ₹17 answer & Uzair ji winner',
        line: 'Kal maine poocha tha... total kitna hoga? Jawab hai... ₹17! Aur bilkul sahi guess kiya... Uzair ji ne! Badhai ho!',
      },
      {
        startSec: 9,
        endSec: 17,
        direction: 'Playful · Excited · Bheru ji ₹500 wish & Rupam ji ₹3 thanks',
        line: 'Bheru ji ne ₹500 bola... dua karo wo bhi sach ho jaaye! Aur ye ₹17 tak pahunchne mein Rupam ji ne ₹3 diye! Shukriya!',
      },
      {
        startSec: 17,
        endSec: 25,
        direction: 'Soft · Curious · Excited · Scooty name comment poll',
        line: 'Chhoti raqam hai... par himmat badi hai! Ab ek naya sawaal... meri scooty ka naam kya rakhein? Comment mein apna naam likho! Sabse mazedaar naam pinned comment mein... aur wahi scooty par likhunga!',
      },
      {
        startSec: 25,
        endSec: 32,
        direction: 'Soft · Excited · QR & Day 9 closer',
        line: 'Saath dena ho toh QR screen par hai... nahi toh sirf naam suggest kar do! Kal Day 9... follow karo, miss mat karna!',
      },
    ],
  },
  {
    id: 'reel-dekisugi-story',
    title: 'Dekisugi — Paanch Baar Galat Samjha (Emotional Story)',
    category: 'Narration',
    durationSec: 54,
    tone: 'Reflective, Warm, Intimate Storytelling Arc',
    clientSample: 'Instagram Reels & YouTube Shorts Character Essay',
    micChain: 'Neumann TLM 103 · Neve 1073 Unison',
    audioProfile: 'narration',
    speechPitch: 0.96,
    speechRate: 0.98,
    waveform: [
      0.58, 0.67, 0.61, 0.52, 0.69, 0.74, 0.66, 0.59, 0.64, 0.72, 0.68, 0.61,
      0.65, 0.71, 0.63, 0.54, 0.67, 0.75, 0.69, 0.58, 0.62, 0.7, 0.65, 0.55,
      0.68, 0.76, 0.67, 0.56, 0.51, 0.59, 0.64, 0.58, 0.49, 0.43, 0.52, 0.47,
      0.41, 0.36, 0.44, 0.39, 0.33, 0.28, 0.24, 0.21, 0.18, 0.15,
    ],
    script: [
      {
        startSec: 0,
        endSec: 5,
        direction: 'Curious · Playful · Hook opening',
        line: 'Humne Dekisugi ko paanch baar galat samjha.',
      },
      {
        startSec: 5,
        endSec: 23,
        direction: 'Normal pace · Points 1 & 2 (Mehnat & pressure)',
        line: 'Ek. Humne socha wo paida hi genius hai. Par wo raat ko sabse der tak padhta, aur subah sabse pehle uthta tha. Uske har number ke peeche… mehnat thi. Do. Humne socha uski life ekdum perfect hai. Par sabko usse sirf pehla number chahiye tha. Galti karne ki… ijaazat hi nahi thi.',
      },
      {
        startSec: 23,
        endSec: 39,
        direction: 'Normal pace · Points 3 & 4 (Nobita & Shizuka)',
        line: 'Teen. Humne socha wo ghamandi hoga. Par usne kabhi apne number ka dhindhora nahi peeta. Wo Nobita ko bhi… bina hase padhata tha. Chaar. Humne socha wo Nobita ka rival hai, Shizuka ko chheen lega. Par jab Shizuka ne Nobita ko chuna, Dekisugi ne shikayat nahi ki. Bas… muskuraya.',
      },
      {
        startSec: 39,
        endSec: 54,
        direction: 'Slower · Softer · Point 5 & emotional closer',
        line: 'Aur paanch. Humne socha wo Nobita ko loser samajhta hai. Par shaadi se pehle ki raat, sabke saamne, usne kaha… Nobita ki sabse badi khoobi ye hai ki wo dusron ka dard mehsoos karta hai. Dekisugi perfect nahi tha. Wo bas ek aisa ladka tha jo jeet kar bhi dusron ki khushi pe muskurata tha. Aur hum use bas… topper kehte reh gaye.',
      },
    ],
  },
  {
    id: 'reel-91k-ai-guide',
    title: '91K Views — Bina Camera, Bina Editor AI Reel Guide',
    category: 'Social',
    durationSec: 32,
    tone: 'Punchy, Confident, Fast Creator Walkthrough',
    clientSample: 'Instagram Reels & YouTube Shorts 3-Step AI Guide',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.08,
    waveform: [
      0.92, 0.96, 0.87, 0.79, 0.88, 0.84, 0.22, 0.78, 0.85, 0.76, 0.87, 0.91,
      0.83, 0.77, 0.86, 0.9, 0.81, 0.74, 0.84, 0.89, 0.82, 0.75, 0.79, 0.85,
      0.77, 0.69, 0.76, 0.83, 0.79, 0.72, 0.86, 0.93, 0.88, 0.91, 0.85, 0.92,
      0.95, 0.89, 0.82, 0.74, 0.65, 0.56, 0.47, 0.38, 0.29, 0.21,
    ],
    script: [
      {
        startSec: 0,
        endSec: 7,
        direction: 'Excited · 91,000 views hook & "Kaise?" curiosity',
        line: 'Bina camera, bina editor… ye reel AI ne banayi! 91,000 logon ne dekhi… aur bahut logon ne poocha: "Kaise?"',
      },
      {
        startSec: 7,
        endSec: 16,
        direction: 'Confident · Crisp 3-step Claude workflow',
        line: 'Step 1: Apni pasand ki do-teen reels Claude ko dikhao. Step 2: Usse Hinglish script likhwao. Step 3: Voiceover daalo, aur Claude se poora video banwao.',
      },
      {
        startSec: 16,
        endSec: 23,
        direction: 'Curious · Warm · Niche question & Scooty mission',
        line: 'Tum kis cheez ka reel banaoge? Business, study ya meme? Poora step-by-step guide ready hai… aur har copy mujhe scooty ke ek kadam aur paas le jaati hai.',
      },
      {
        startSec: 23,
        endSec: 32,
        direction: 'Excited · 4-step DM guide CTA',
        line: 'Ek… follow karo. Do… like karo. Teen… ye reel us dost ko bhejo jo reels shuru karna chahta hai. Chaar… comment mein kuch bhi likho, DM mein guide milega!',
      },
    ],
  },
  {
    id: 'reel-day7-boond',
    title: 'Day 7 — Ek Boond, ₹14 (Water-Drop Story)',
    category: 'Social',
    durationSec: 40,
    tone: 'Cinematic Calm Hook, Rising Conviction, Playful Emoji CTA',
    clientSample: 'Instagram Reels & YouTube Shorts Daily Story',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 0.99,
    speechRate: 1.04,
    waveform: [
      0.34, 0.41, 0.36, 0.22, 0.44, 0.39, 0.56, 0.62, 0.21, 0.49, 0.58, 0.69,
      0.77, 0.84, 0.23, 0.64, 0.72, 0.68, 0.59, 0.65, 0.73, 0.22, 0.61, 0.69,
      0.75, 0.71, 0.64, 0.21, 0.72, 0.78, 0.81, 0.76, 0.84, 0.92, 0.88, 0.79,
      0.86, 0.91, 0.84, 0.74, 0.66, 0.57, 0.48, 0.39, 0.31, 0.23,
    ],
    script: [
      {
        startSec: 0,
        endSec: 12,
        direction: 'Calm · Curious · Slow · Serious · Water-drop metaphor opener',
        line: 'Ek pathar pe paani ki ek boond giraao… kuch nahi hota. Doosri boond… phir bhi kuch nahi. Log bolenge — "Bas ek boond se kya hoga?" Lekin wahi boond roz girti rahe… toh ek din… pathar mein bhi raasta ban jaata hai.',
      },
      {
        startSec: 12,
        endSec: 21,
        direction: 'Warm · Light laugh · Serious · Day 7 ₹14 reveal',
        line: 'Thik usi tarah — Day 7 hai, aur mere paas aaye hain sirf ₹14 rupaye. Haan, boondein chhoti hain… par girna band nahi hui.',
      },
      {
        startSec: 21,
        endSec: 28,
        direction: 'Sincere · Delivery job & scooty purpose',
        line: 'Ye boondein ek scooty tak pahunchni hain — taaki delivery job karke apne pairon pe khada ho sakoon.',
      },
      {
        startSec: 28,
        endSec: 40,
        direction: 'Playful · Excited · Upbeat · 💧/🪨 emoji comment & QR CTA',
        line: 'Ab aapki baari — comment mein ek emoji chhodo: 💧 matlab "aaj ki boond main hoon", 🪨 matlab "abhi nahi, par share zaroor karunga." Dekhte hain kal tak kitne 💧 girte hain! QR screen pe hai, UPI ID bio aur pinned comment mein.',
      },
    ],
  },
  {
    id: 'reel-day6-leaderboard',
    title: 'Day 6 — ₹6 se ₹13 (Leaderboard & Guess Challenge)',
    category: 'Social',
    durationSec: 34,
    tone: 'Celebratory, Playful, Relatable Hinglish Community Update',
    clientSample: 'Instagram Reels & YouTube Shorts Daily Update',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.08,
    waveform: [
      0.91, 0.95, 0.86, 0.78, 0.87, 0.81, 0.72, 0.84, 0.9, 0.83, 0.76, 0.88,
      0.93, 0.84, 0.75, 0.69, 0.79, 0.86, 0.82, 0.63, 0.54, 0.62, 0.74, 0.81,
      0.77, 0.68, 0.79, 0.88, 0.92, 0.85, 0.71, 0.61, 0.56, 0.67, 0.78, 0.89,
      0.94, 0.86, 0.75, 0.66, 0.58, 0.49, 0.41, 0.33, 0.26, 0.2,
    ],
    script: [
      {
        startSec: 0,
        endSec: 5,
        direction: 'Excited · ₹6 se ₹13 opening hook',
        line: '₹6 se ₹13... dekho ek din mein kya hua!',
      },
      {
        startSec: 5,
        endSec: 15,
        direction: 'Curious · Excited · Harsh ji & Sukaranjan ji leaderboard',
        line: 'Pehle toh... Harsh ji ne ₹1 diya! Aur Sukaranjan ji ne do baar saath diya... pehle ₹1, phir ₹5! Drum roll... Sukaranjan ji, aap ₹6 ke saath leaderboard mein pehle number par!',
      },
      {
        startSec: 15,
        endSec: 23,
        direction: 'Curious · Excited · Soft · Vidya ji comment & ₹50,000 journey',
        line: 'Aur haan, kal maine poocha tha... ₹6 mein aap kya khareedte? Vidya ji ka jawab... chips aur ek toffy! Sabse mazedaar! Pachaas hazaar door hain... par chal pade hain!',
      },
      {
        startSec: 23,
        endSec: 34,
        direction: 'Curious · Soft · Excited · Guess challenge & Day 7 closer',
        line: 'Ab aapki baari! Guess karo... kal tak total kitna hoga? Sabse paas wale ka naam... pinned comment mein! Saath dena ho toh QR screen par hai... nahi toh sirf guess hi comment kar do! Kal Day 7... poora ek hafta! Follow karo, miss mat karna!',
      },
    ],
  },
  {
    id: 'reel-19-steps-guide',
    title: 'AI Reel Guide — AI Se Viral (References Hook)',
    category: 'Social',
    durationSec: 42,
    tone: 'Continuous, Punchy, Confident Creator Walkthrough',
    clientSample: 'Instagram Reels & YouTube Shorts Step-by-Step Guide',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.08,
    waveform: [
      0.89, 0.94, 0.85, 0.78, 0.86, 0.79, 0.88, 0.92, 0.81, 0.74, 0.83, 0.76,
      0.71, 0.79, 0.85, 0.77, 0.73, 0.81, 0.87, 0.79, 0.75, 0.84, 0.89, 0.82,
      0.88, 0.93, 0.84, 0.76, 0.87, 0.91, 0.85, 0.79, 0.86, 0.92, 0.84, 0.77,
      0.89, 0.94, 0.88, 0.75, 0.69, 0.78, 0.86, 0.91, 0.83, 0.72,
    ],
    script: [
      {
        startSec: 0,
        endSec: 9,
        direction: 'Curious · Serious · Script mistake & references reveal',
        line: 'Reel banana chahte ho? Toh pehle ye batao... aap shuru kahan se karte ho? Script se? Yahi sabse badi galti hai! AI se reel banane ka pehla kaam script nahi hai... references hai! Apni pasand ki reels dekho, unka style seekho. Copy nahi, seekho!',
      },
      {
        startSec: 9,
        endSec: 18,
        direction: 'Confident · Simple end-to-end Claude workflow',
        line: 'Phir Claude ke saath kahani chuno, animation ka style set karo, script likho, voiceover lagao, aur MP4 tak pahuncho. Har step simple hai.',
      },
      {
        startSec: 18,
        endSec: 26,
        direction: 'Excited · Curious · Guide intro & comment prompt',
        line: 'Maine apni saari reels isi tarah banayi hain, aur ab main wahi poora rasta ek guide mein de raha hoon! Aap batao... in steps mein se kaun sa sabse mushkil lagta hai? Comment mein likho!',
      },
      {
        startSec: 26,
        endSec: 36,
        direction: 'Excited · 4-step DM CTA',
        line: 'Guide chahiye? Bas chaar kaam! Ek... mujhe follow karo. Do... is reel ko like karo. Teen... share dabao aur link copy karo. Chaar... wo link comment mein paste kar do! Guide seedha aapke DM mein aa jayegi!',
      },
      {
        startSec: 36,
        endSec: 42,
        direction: 'Soft · Excited · AI Se Viral closer',
        line: 'Kahin atak jao, toh comment karna, main madad karunga. AI Se Viral... trending AI videos banao, step-by-step seekho!',
      },
    ],
  },
  {
    id: 'reel-day5-chai',
    title: 'Day 5 — Sirf ₹6 Chai Hook (Comment Challenge)',
    category: 'Social',
    durationSec: 28,
    tone: 'Punchy, Heartfelt, Conversational Engagement',
    clientSample: 'Instagram Reels & YouTube Shorts Daily Hook',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.04,
    waveform: [
      0.88, 0.94, 0.81, 0.74, 0.86, 0.79, 0.71, 0.84, 0.76, 0.21, 0.54, 0.63,
      0.69, 0.61, 0.52, 0.67, 0.75, 0.68, 0.59, 0.51, 0.58, 0.64, 0.56, 0.49,
      0.62, 0.71, 0.64, 0.57, 0.79, 0.89, 0.93, 0.86, 0.77, 0.68, 0.59, 0.51,
      0.44, 0.37, 0.31, 0.26, 0.22, 0.19, 0.17, 0.16, 0.15, 0.14,
    ],
    script: [
      {
        startSec: 0,
        endSec: 8,
        direction: 'Excited · Curious · ₹6 chai hook & comment question',
        line: 'Sirf ₹6 mein ek chai bhi nahi aati... par is ₹6 ne mujhe neend nahi aane di! Aap batao... ₹6 mein aap kya khareed lete? Comment mein likho!',
      },
      {
        startSec: 8,
        endSec: 15,
        direction: 'Soft · Serious · Gratitude & ₹50,000 journey checkpoint',
        line: 'Aap paanchon ka bharosa abhi bhi saath hai... thank you! ₹50,000 ka safar... abhi ₹6 pe.',
      },
      {
        startSec: 15,
        endSec: 22,
        direction: 'Soft · QR, bio & comment support',
        line: 'Saath dena ho toh QR screen par hai... UPI ID bio aur pinned comment mein. Nahi kar sakte, toh ek comment bhi bahut hai!',
      },
      {
        startSec: 22,
        endSec: 28,
        direction: 'Excited · Follow hook closer',
        line: 'Kal sabse mazedaar jawab padhunga! Follow karo, miss mat karna!',
      },
    ],
  },
  {
    id: 'reel-phone-day1',
    title: 'Day 1 — ₹20,000 Phone Challenge (60 Days)',
    category: 'Social',
    durationSec: 45,
    tone: 'Clear, Confident, Relatable Creator Storytelling',
    clientSample: 'Instagram Reels & YouTube Shorts Challenge Opener',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.04,
    waveform: [
      0.84, 0.91, 0.78, 0.72, 0.65, 0.74, 0.61, 0.22, 0.58, 0.69, 0.76, 0.82,
      0.74, 0.85, 0.92, 0.81, 0.67, 0.73, 0.79, 0.68, 0.61, 0.55, 0.66, 0.74,
      0.69, 0.62, 0.57, 0.64, 0.71, 0.63, 0.58, 0.89, 0.94, 0.88, 0.21, 0.77,
      0.85, 0.9, 0.83, 0.72, 0.64, 0.56, 0.48, 0.41, 0.34, 0.28,
    ],
    script: [
      {
        startSec: 0,
        endSec: 8,
        direction: 'Excited · Serious · Challenge & ₹20,000 target',
        line: 'Doston, ek naya challenge shuru ho raha hai! Mera target hai ₹20,000 rupaye.',
      },
      {
        startSec: 8,
        endSec: 17,
        direction: 'Curious · Short pause · Online class & gaming phone',
        line: 'Aur kyun chahiye? Mujhe naya phone chahiye, online class ke liye, aur kabhi kabhar gaming ke liye.',
      },
      {
        startSec: 17,
        endSec: 27,
        direction: 'Curious · Audience poll, 60 days & ₹2,000 milestone',
        line: 'Waise aap batao, ₹20,000 mein kaunsa phone best rahega? Comment mein apni choice zaroor batana! Ye challenge 60 din ka hai. Pehla goal chhota hai: sirf ₹2,000!',
      },
      {
        startSec: 27,
        endSec: 36,
        direction: 'Serious · Daily updates, QR & PIN/OTP safety',
        line: 'Har din main update dunga, kitna aaya aur kisne diya. QR screen pe hai, aur ID bio aur pinned comment mein hai. Contribute karo ya share karo, dono se madad hogi. Aur haan, main kabhi PIN ya OTP nahi maangta.',
      },
      {
        startSec: 36,
        endSec: 45,
        direction: 'Excited · Follow & comment engagement closer',
        line: 'DAY ONE STARTS NOW! Follow kar lo, aur comment mein batao... kya hum ye challenge jeet paayenge? Kal bataunga pehle din kitna aaya!',
      },
    ],
  },
  {
    id: 'reel-day1-template',
    title: 'Day 1 — ₹10000 Scooty Challenge',
    category: 'Social',
    durationSec: 40,
    tone: 'Direct, Energetic, Clear Hinglish Hook',
    clientSample: 'Instagram Reels & YouTube Shorts Challenge Opener',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.04,
    waveform: [
      0.84, 0.91, 0.78, 0.72, 0.65, 0.74, 0.61, 0.22, 0.58, 0.69, 0.76, 0.82,
      0.74, 0.85, 0.92, 0.81, 0.67, 0.73, 0.79, 0.68, 0.61, 0.55, 0.66, 0.74,
      0.69, 0.62, 0.57, 0.64, 0.71, 0.63, 0.58, 0.89, 0.94, 0.88, 0.21, 0.77,
      0.85, 0.9, 0.83, 0.72, 0.64, 0.56, 0.48, 0.41, 0.34, 0.28,
    ],
    script: [
      {
        startSec: 0,
        endSec: 8,
        direction: 'Excited · Serious · Challenge & target hook',
        line: 'Doston, ek naya challenge shuru ho raha hai! Mera target hai ₹10000 rupaye.',
      },
      {
        startSec: 8,
        endSec: 17,
        direction: 'Curious · Short pause · Why scooty & delivery job',
        line: 'Aur kyun chahiye? Mujhe scooty leni hai, taaki main delivery job kar sakun, aur apni mehnat se kamaun.',
      },
      {
        startSec: 17,
        endSec: 25,
        direction: 'Excited · Price proof & first milestone',
        line: 'Scooty ki keemat ₹20000 hai, proof screen pe dekh lo. Pehla goal chhota hai: sirf ₹1000!',
      },
      {
        startSec: 25,
        endSec: 33,
        direction: 'Serious · Daily updates & QR/ID CTA',
        line: 'Har din main update dunga, kitna aaya aur kisne diya. QR screen pe hai, aur ID bio aur pinned comment mein hai. Contribute karo ya share karo, dono se madad hogi.',
      },
      {
        startSec: 33,
        endSec: 40,
        direction: 'Excited · Short pause · Day 1 kickoff',
        line: 'DAY ONE STARTS NOW! Kal bataunga pehle din kitna aaya!',
      },
    ],
  },
  {
    id: 'reel-day4-celebration',
    title: 'Day 4 — Pehle Donation Aa Gaye (₹6 Celebration)',
    category: 'Social',
    durationSec: 47,
    tone: 'Celebratory, Grateful, Sincere Hinglish Momentum',
    clientSample: 'Instagram Reels & YouTube Shorts Daily Update',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.02,
    waveform: [
      0.86, 0.93, 0.88, 0.76, 0.89, 0.81, 0.22, 0.78, 0.84, 0.79, 0.85, 0.91,
      0.74, 0.56, 0.49, 0.54, 0.68, 0.74, 0.69, 0.63, 0.71, 0.61, 0.21, 0.52,
      0.58, 0.64, 0.59, 0.54, 0.62, 0.57, 0.49, 0.2, 0.72, 0.79, 0.74, 0.67,
      0.76, 0.85, 0.92, 0.87, 0.79, 0.71, 0.63, 0.54, 0.46, 0.37,
    ],
    script: [
      {
        startSec: 0,
        endSec: 8,
        direction: 'Excited · First donations celebration hook',
        line: 'Doston, pehle donation aa gaye! Celebration time! Day 4... aur total ho gaya ₹6!',
      },
      {
        startSec: 8,
        endSec: 17,
        direction: 'Excited · Supporter roll call & gratitude',
        line: 'Akash... Hania... Kamaljit... Farman... Kavish... thank you! Aap paanchon ne meri himmat badha di!',
      },
      {
        startSec: 17,
        endSec: 26,
        direction: 'Soft · Serious · Trust & ₹4,994 remaining',
        line: 'Chhoti rakam hi sahi... par mere liye ye bharosa hai. Goal ₹50,000, meri delivery job ke liye scooty. Pehla milestone ₹5,000... ab sirf ₹4,994 baaki.',
      },
      {
        startSec: 26,
        endSec: 38,
        direction: 'Soft · Support & safety reminder',
        line: 'Agar mera safar achha lag raha hai... toh chhota sa saath de dena. QR screen par hai, UPI ID bio aur pinned comment mein. Nahi kar sakte, toh reel share kar dena. Aur haan, main kabhi PIN ya OTP nahi maangta.',
      },
      {
        startSec: 38,
        endSec: 47,
        direction: 'Serious · Excited · Claude skill CTA & Day 5 closer',
        line: 'Aur ek baat... agar aap aisi video banane ke liye Claude ki skill chahte ho... toh ye reel mujhe send karo. Chalo doston, kal Day 5 mein milte hain... tab tak ke liye, bye bye!',
      },
    ],
  },
  {
    id: 'reel-skill-v2',
    title: '4-Step Guide — Claude Fundraiser Reel ("SKILL" CTA)',
    category: 'Social',
    durationSec: 48,
    tone: 'Direct, Practical, Creator Walkthrough',
    clientSample: 'Instagram Reels & YouTube Shorts Workflow Breakdown',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 0.98,
    speechRate: 1.03,
    waveform: [
      0.79, 0.87, 0.72, 0.21, 0.66, 0.78, 0.84, 0.69, 0.75, 0.68, 0.81, 0.74,
      0.64, 0.72, 0.79, 0.85, 0.71, 0.63, 0.76, 0.83, 0.89, 0.77, 0.65, 0.91,
      0.82, 0.2, 0.56, 0.64, 0.58, 0.49, 0.72, 0.81, 0.88, 0.93, 0.84, 0.76,
      0.68, 0.79, 0.87, 0.92, 0.84, 0.74, 0.66, 0.58, 0.49, 0.39,
    ],
    script: [
      {
        startSec: 0,
        endSec: 7,
        direction: 'Excited · Fast 4-step hook',
        line: 'Ye fundraiser reel Claude ne banayi hai... aur aap bhi bana sakte ho, sirf 4 steps mein!',
      },
      {
        startSec: 7,
        endSec: 17,
        direction: 'Serious · Steps 1 & 2 (Assets & example)',
        line: 'Step 1. Pehle sample ya reference jama karo. Jo reels aapko pasand hain, unke screenshots, apna character aur QR... ye sab Claude ko do. Step 2. Phir ek example reel do. Maine apni reel di, taaki Claude style samajh jaye.',
      },
      {
        startSec: 17,
        endSec: 28,
        direction: 'Serious · Excited · Steps 3 & 4 (Script & mp4)',
        line: 'Step 3. Ab apna goal batao. Kitna chahiye, kitne din ka challenge... Claude script ready kar dega. Step 4. Script se voiceover generate karo, aur Claude ko bolo... isse mp4 bana do. Aur bas... reel ready!',
      },
      {
        startSec: 28,
        endSec: 39,
        direction: 'Soft · Sincere automation apology',
        line: 'Pichli reel mein automation ki wajah se bahut logon ko link nahi mila... uske liye sorry.',
      },
      {
        startSec: 39,
        endSec: 48,
        direction: 'Serious · Excited · Comment "SKILL" CTA',
        line: 'Link chahiye? Mujhe follow karo... aur is reel pe comment karo, "SKILL". Link aapko mil jayega!',
      },
    ],
  },
  {
    id: 'reel-day3-pivot',
    title: 'Day 3 — Do Din, Zero Support (Honest Pivot)',
    category: 'Social',
    durationSec: 46,
    tone: 'Vulnerable, Determined, Quietly Resilient',
    clientSample: 'Instagram Reels & YouTube Shorts Daily Update',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 0.96,
    speechRate: 0.98,
    waveform: [
      0.56, 0.48, 0.37, 0.29, 0.21, 0.41, 0.34, 0.26, 0.19, 0.54, 0.62, 0.69,
      0.74, 0.65, 0.58, 0.66, 0.71, 0.61, 0.21, 0.48, 0.57, 0.64, 0.59, 0.53,
      0.61, 0.56, 0.49, 0.2, 0.76, 0.86, 0.91, 0.84, 0.78, 0.85, 0.72, 0.64,
      0.58, 0.67, 0.79, 0.88, 0.82, 0.71, 0.63, 0.55, 0.48, 0.39,
    ],
    script: [
      {
        startSec: 0,
        endSec: 7,
        direction: 'Serious · Sad · Honest opening',
        line: 'Do din. Ek bhi rupaya nahi aaya. Toh kya main ye challenge chhod dun?',
      },
      {
        startSec: 7,
        endSec: 15,
        direction: 'Soft · Late-night reflection',
        line: 'Sach bataun? Kal raat bahut der tak yahi sochta raha.',
      },
      {
        startSec: 15,
        endSec: 27,
        direction: 'Serious · Determined resolve',
        line: 'Phir samajh aaya... chhodna aasaan hai. Par maine challenge 30 din ka liya hai... do din ka nahi. Goal ₹50,000, meri delivery job ke liye scooty. Pehla milestone sirf ₹5,000 ka hai.',
      },
      {
        startSec: 27,
        endSec: 38,
        direction: 'Soft · Warm support & safety note',
        line: 'Agar mera safar achha lag raha hai... toh chhota sa saath de dena. QR screen par hai, UPI ID bio aur pinned comment mein. Nahi kar sakte, toh reel share kar dena. Aur haan, main kabhi PIN ya OTP nahi maangta.',
      },
      {
        startSec: 38,
        endSec: 46,
        direction: 'Excited · Day 4 hook closer',
        line: 'Kal Day 4! Dekhte hain pehla donation aata hai ya nahi. Follow karo, taaki miss na ho!',
      },
    ],
  },
  {
    id: 'reel-skill-tutorial',
    title: 'Skill Tutorial — AI Reel Formula ("SKILL" CTA)',
    category: 'Social',
    durationSec: 54,
    tone: 'Punchy, Step-by-Step, Creator Explainer',
    clientSample: 'Instagram Reels & YouTube Shorts Tutorial',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.0,
    speechRate: 1.04,
    waveform: [
      0.81, 0.89, 0.74, 0.22, 0.65, 0.84, 0.79, 0.68, 0.72, 0.21, 0.69, 0.76,
      0.64, 0.71, 0.78, 0.86, 0.91, 0.74, 0.66, 0.73, 0.69, 0.77, 0.82, 0.65,
      0.58, 0.61, 0.54, 0.2, 0.79, 0.88, 0.93, 0.85, 0.76, 0.61, 0.57, 0.64,
      0.72, 0.81, 0.89, 0.94, 0.84, 0.77, 0.86, 0.91, 0.79, 0.68,
    ],
    script: [
      {
        startSec: 0,
        endSec: 9,
        direction: 'Excited · Serious · Hook & premise',
        line: 'Ye reel dekhi? Ye maine apne fundraiser ke liye banayi hai. Aur isme na koi editor laga, na animator... sirf Claude. Aaj main dikhata hoon, bilkul aisi reel kaise banti hai.',
      },
      {
        startSec: 9,
        endSec: 21,
        direction: 'Serious · Excited · Steps 1 & 2',
        line: 'Step 1. Claude kholo, aur meri skill lagao. Isme fundraising reel ka poora formula pehle se hai. Step 2. Bas apni situation likho. Claude hook se closer tak poora script de dega!',
      },
      {
        startSec: 21,
        endSec: 34,
        direction: 'Serious · Soft · Steps 3 & 4',
        line: 'Step 3. Us script ko apni awaaz mein record karo, ya ElevenLabs se voiceover banao. Step 4. Voiceover aur apna QR Claude ko do. Ek baar dekh lena, aur kahin caption late lage, toh bol dena... wo theek kar dega.',
      },
      {
        startSec: 34,
        endSec: 46,
        direction: 'Excited · Comment "SKILL" CTA',
        line: 'Ye skill chahiye? Bas do kaam. Mujhe follow karo... aur is reel pe comment karo, "SKILL". Main aapko bhej dunga!',
      },
      {
        startSec: 46,
        endSec: 54,
        direction: 'Soft · Excited · Honest sign-off',
        line: 'Aur haan... goal sachcha rakhna, proof dikhana. Log wahi support karte hain. Chalo, aaj hi apni reel banao!',
      },
    ],
  },
  {
    id: 'reel-day2-wheel',
    title: 'Day 2 of 30 — #WheelBeforeNewYear (Zero to First Support)',
    category: 'Social',
    durationSec: 58,
    tone: 'Vulnerable, Hopeful, Resilient Hinglish Storytelling',
    clientSample: 'Instagram Reels & YouTube Shorts Daily Update',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 0.98,
    speechRate: 1.0,
    waveform: [
      0.78, 0.88, 0.64, 0.21, 0.42, 0.36, 0.29, 0.34, 0.26, 0.19, 0.38, 0.46,
      0.52, 0.59, 0.68, 0.63, 0.54, 0.61, 0.72, 0.84, 0.91, 0.86, 0.75, 0.23,
      0.58, 0.66, 0.61, 0.55, 0.64, 0.59, 0.21, 0.63, 0.71, 0.68, 0.76, 0.81,
      0.74, 0.67, 0.79, 0.88, 0.93, 0.87, 0.72, 0.84, 0.92, 0.81,
    ],
    script: [
      {
        startSec: 0,
        endSec: 6,
        direction: 'Excited · Day 2 opener',
        line: 'Doston, Day 2 of 30! Wheel Before New Year.',
      },
      {
        startSec: 6,
        endSec: 16,
        direction: 'Sad · Sighs · Honest reflection',
        line: 'Kal Day 1 tha... aur kal ek bhi donation nahi aaya. Zero. Sach bataun? Raat ko jar ki taraf dekha... khaali tha. Thoda dil toot gaya tha.',
      },
      {
        startSec: 16,
        endSec: 27,
        direction: 'Soft · Serious · Perspective shift',
        line: 'Phir ek baat yaad aayi. Yeh challenge sirf ek din ka nahi hai... yeh poore 30 din ka hai. 30 din. Goal ₹50,000. Aur ek scooty, meri delivery job ke liye.',
      },
      {
        startSec: 27,
        endSec: 39,
        direction: 'Hopeful · Excited update reveal',
        line: 'Pehla din hamesha sabse mushkil hota hai. Toh chalo, aaj ka update dekhte hain! Ab tak kul jama hue: ₹43. Ayush bhai, poore ₹43! Thank you, tumne meri himmat badha di!',
      },
      {
        startSec: 39,
        endSec: 49,
        direction: 'Serious · QR & safety reminder',
        line: 'QR screen par hai, UPI ID bio aur pinned comment mein. Contribute nahi kar sakte? Koi baat nahi, reel share kar do. Aur yaad rakhna, main kisi se UPI PIN ya OTP nahi maangta.',
      },
      {
        startSec: 49,
        endSec: 58,
        direction: 'Hopeful · Excited closer',
        line: 'Gir jaana kamzori nahi hoti... ruk jaana hoti hai. Main 30 din tak nahi rukunga. Kal Day 3 mein milte hain!',
      },
    ],
  },
  {
    id: 'reel-scooty-challenge',
    title: 'Day 1 — ₹50,000 Scooty Delivery Challenge (Hinglish)',
    category: 'Social',
    durationSec: 52,
    tone: 'Excited, Honest, Youthful Hinglish Storytelling',
    clientSample: 'Instagram Reels & YouTube Shorts Creator Series',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'social',
    speechPitch: 1.02,
    speechRate: 1.06,
    waveform: [
      0.72, 0.91, 0.84, 0.65, 0.88, 0.94, 0.78, 0.22, 0.56, 0.74, 0.62, 0.49,
      0.58, 0.69, 0.81, 0.73, 0.54, 0.77, 0.86, 0.68, 0.43, 0.61, 0.72, 0.24,
      0.66, 0.89, 0.95, 0.91, 0.79, 0.63, 0.74, 0.68, 0.52, 0.64, 0.78, 0.71,
      0.57, 0.69, 0.84, 0.92, 0.83, 0.67, 0.85, 0.93, 0.89, 0.71,
    ],
    script: [
      {
        startSec: 0,
        endSec: 7,
        direction: 'Excited · Energetic opening hook',
        line: 'Guys! Aaj se main ek naya challenge start kar raha hoon! Aur mera target hai... pachaas hazaar rupaye collect karna!',
      },
      {
        startSec: 7,
        endSec: 15,
        direction: 'Curious · Conversational pivot',
        line: 'Lekin sawaal hai... mujhe pachaas hazaar rupaye kyun chahiye? Actually, mujhe ek scooty leni hai... aur sirf ghoomne ke liye nahi!',
      },
      {
        startSec: 15,
        endSec: 25,
        direction: 'Serious · Determined purpose',
        line: 'Mera plan hai ek delivery job start karne ka. Main chahta hoon ki apni mehnat se khud earn karna start kar sakun. Yeh dekho scooty ki official price quotation — poora breakup screen par hai.',
      },
      {
        startSec: 25,
        endSec: 36,
        direction: 'Energetic · Emphasis on milestone',
        line: 'Isliye maine decide kiya hai ki main aap sabke saamne apni fundraising journey document karunga! Goal hai... FIFTY THOUSAND RUPEES! Aur pehla milestone sirf 5,000 rupaye ka hai!',
      },
      {
        startSec: 36,
        endSec: 45,
        direction: 'Warm · Encouraging call to action',
        line: 'Agar aap meri is journey ka hissa banna chahte hain, toh aapka chhota sa contribution bhi helpful hoga — QR screen par hai. Aur agar contribute nahi kar sakte, toh reel share karke support zaroor karna!',
      },
      {
        startSec: 45,
        endSec: 52,
        direction: 'Excited · Confident closer',
        line: "Let's see... hum sab milkar is goal ko kitne din mein achieve kar paate hain! DAY ONE STARTS NOW! Kal bataunga pehle din kitna aaya!",
      },
    ],
  },
  {
    id: 'reel-kestrel-ev',
    title: 'Kestrel GT — Night Drive Launch',
    category: 'Commercial',
    durationSec: 28,
    tone: 'Grounded, Effortless, Quiet Confidence',
    clientSample: 'Automotive Broadcast Spot',
    micChain: 'Neumann TLM 103 · Apollo Twin X',
    audioProfile: 'commercial',
    speechPitch: 0.96,
    speechRate: 1.0,
    waveform: [
      0.24, 0.38, 0.56, 0.72, 0.65, 0.44, 0.31, 0.49, 0.81, 0.89, 0.74, 0.52,
      0.39, 0.42, 0.68, 0.84, 0.91, 0.77, 0.58, 0.34, 0.47, 0.63, 0.79, 0.86,
      0.69, 0.51, 0.37, 0.54, 0.76, 0.88, 0.93, 0.71, 0.48, 0.33, 0.59, 0.78,
      0.82, 0.64, 0.45, 0.36, 0.52, 0.71, 0.62, 0.41, 0.29, 0.22,
    ],
    script: [
      {
        startSec: 0,
        endSec: 7,
        direction: 'Close-mic, understated warmth on the breath',
        line: 'Most machines demand your attention. The good ones simply earn it after midnight.',
      },
      {
        startSec: 7,
        endSec: 15,
        direction: 'Slight forward energy, crisp consonant definition',
        line: 'Dual-motor torque. Zero cabin rattle. Just wet tarmac and four hundred miles of range.',
      },
      {
        startSec: 15,
        endSec: 22,
        direction: 'Pause for half-beat, conversational drop',
        line: 'Built for people who drive when the highway finally empties out.',
      },
      {
        startSec: 22,
        endSec: 28,
        direction: 'Clean dry tag, confident downward inflection',
        line: 'The new Kestrel GT. Reserve your test session.',
      },
    ],
  },
  {
    id: 'reel-ashfall-scout',
    title: 'Ashfall Protocol — Recon Scout "Kael"',
    category: 'Character',
    durationSec: 32,
    tone: 'Urgent, Youthful Grit, Tactical Focus',
    clientSample: 'AA Action-RPG Trailer & Combat Barks',
    micChain: 'Neumann TLM 103 · API Vision Preamp',
    audioProfile: 'character',
    speechPitch: 0.92,
    speechRate: 1.08,
    waveform: [
      0.32, 0.64, 0.88, 0.95, 0.76, 0.48, 0.29, 0.41, 0.78, 0.92, 0.85, 0.62,
      0.36, 0.55, 0.87, 0.94, 0.81, 0.53, 0.28, 0.37, 0.74, 0.91, 0.96, 0.84,
      0.57, 0.34, 0.61, 0.89, 0.93, 0.79, 0.51, 0.33, 0.45, 0.77, 0.9, 0.82,
      0.66, 0.42, 0.31, 0.58, 0.84, 0.72, 0.49, 0.35, 0.26, 0.21,
    ],
    script: [
      {
        startSec: 0,
        endSec: 8,
        direction: 'Low breathy urgency, radio comms intimacy',
        line: 'Control, this is Relay Seven. The ridge perimeter went dark three minutes ago.',
      },
      {
        startSec: 8,
        endSec: 17,
        direction: 'Sharp tension spike, grounded 19-year-old soldier',
        line: 'No, I am not pulling back. If those vents flood before dawn, nobody in the basin makes it out.',
      },
      {
        startSec: 17,
        endSec: 25,
        direction: 'Quick exhale, sardonic half-smile in the voice',
        line: 'Give me forty seconds and a clear line of sight. Try to keep up.',
      },
      {
        startSec: 25,
        endSec: 32,
        direction: 'Final trailer sting, dry and resolute',
        line: 'Ashfall Protocol. Hold the line.',
      },
    ],
  },
  {
    id: 'reel-north-sea',
    title: 'Basalt & Tide — Coastal Archive',
    category: 'Narration',
    durationSec: 36,
    tone: 'Measured, Reflective, Cinematic Restraint',
    clientSample: 'Short Documentary Film',
    micChain: 'Neumann TLM 103 · Neve 1073 Unison',
    audioProfile: 'narration',
    speechPitch: 0.9,
    speechRate: 0.92,
    waveform: [
      0.2, 0.34, 0.49, 0.58, 0.62, 0.51, 0.38, 0.27, 0.44, 0.63, 0.71, 0.66,
      0.52, 0.35, 0.28, 0.48, 0.67, 0.74, 0.61, 0.45, 0.31, 0.39, 0.59, 0.68,
      0.64, 0.49, 0.33, 0.26, 0.42, 0.61, 0.69, 0.57, 0.41, 0.29, 0.36, 0.55,
      0.65, 0.54, 0.38, 0.27, 0.33, 0.47, 0.41, 0.3, 0.22, 0.18,
    ],
    script: [
      {
        startSec: 0,
        endSec: 10,
        direction: 'Unrushed pacing, clear space between clauses',
        line: 'Out past the last breakwater, the cliffs do not keep records in paper or ink.',
      },
      {
        startSec: 10,
        endSec: 20,
        direction: 'Warm lower chest resonance, quiet wonder',
        line: 'Every winter storm carves another inch from the basalt, leaving salt lines where fishermen once moored.',
      },
      {
        startSec: 20,
        endSec: 29,
        direction: 'Gentle upward lift without losing stillness',
        line: 'Yet every April, the tide recedes just enough to reveal the path back home.',
      },
      {
        startSec: 29,
        endSec: 36,
        direction: 'Soft landing, documentary title card',
        line: 'Basalt and Tide. Streaming this autumn.',
      },
    ],
  },
  {
    id: 'reel-pulse-audio',
    title: 'LoopBuds Studio — Creator Launch',
    category: 'Social',
    durationSec: 24,
    tone: 'Relatable Gen-Z, Snappy, Zero Announcer Cheese',
    clientSample: 'TikTok & YouTube Pre-Roll Campaign',
    micChain: 'Neumann TLM 103 · Tight Broadcast Gate',
    audioProfile: 'social',
    speechPitch: 1.03,
    speechRate: 1.1,
    waveform: [
      0.42, 0.76, 0.89, 0.68, 0.45, 0.71, 0.87, 0.92, 0.64, 0.39, 0.68, 0.85,
      0.9, 0.73, 0.47, 0.62, 0.84, 0.93, 0.78, 0.51, 0.38, 0.69, 0.88, 0.81,
      0.56, 0.41, 0.74, 0.91, 0.77, 0.49, 0.34, 0.65, 0.86, 0.79, 0.53, 0.37,
      0.61, 0.82, 0.71, 0.44, 0.31, 0.58, 0.74, 0.48, 0.32, 0.24,
    ],
    script: [
      {
        startSec: 0,
        endSec: 6,
        direction: 'Instant hook, smiling conversational delivery',
        line: 'Okay, real talk: why do wireless earbuds still sound muddy the second you step on a train?',
      },
      {
        startSec: 6,
        endSec: 13,
        direction: 'Fast clean rhythm, natural emphasis on specs',
        line: 'LoopBuds fixed it with dual planar drivers and forty-two hours of actual battery life.',
      },
      {
        startSec: 13,
        endSec: 19,
        direction: 'Relaxed, friend-to-friend recommendation',
        line: 'No bloated companion app. Just open the case and press play.',
      },
      {
        startSec: 19,
        endSec: 24,
        direction: 'Quick punchy sign-off',
        line: 'Tap below and hear the difference yourself.',
      },
    ],
  },
];

export const CAMPAIGN_PROJECTS: CampaignProject[] = [
  {
    id: 'proj-ashfall',
    title: 'Ashfall Protocol — Lead Recon "Kael"',
    client: 'Northgate Interactive',
    year: '2026',
    category: 'Character',
    duration: '140 Lines + Reveal Trailer',
    deliverable: '48 kHz Dry Mono + Combat Breath Stems',
    summary:
      'Voiced 19-year-old rookie recon scout Kael across the official announcement trailer and 140 in-game tactical dialogue lines.',
    directionNote:
      'Balanced authentic teenage vulnerability with disciplined radio clarity under heavy environmental SFX.',
    outcome: 'Trailer reached 1.4M organic views in 72 hours with zero re-takes requested post-session.',
    imagePath: STUDIO_IMAGES.gamingCampaign,
    imageAlt: 'Armored scout overlooking a misty futuristic canyon from Ashfall Protocol trailer',
    linkedReelId: 'reel-ashfall-scout',
    featured: true,
  },
  {
    id: 'proj-kestrel',
    title: 'Kestrel GT — Nocturnal Anthem',
    client: 'Kestrel Mobility Europe',
    year: '2026',
    category: 'Commercial',
    duration: '0:30 Hero + 0:15 Cutdowns',
    deliverable: 'Broadcast Sync-to-Picture WAV',
    summary:
      'Delivered the English-language launch film voiceover for Kestrel’s nocturnal electric coupe campaign across UK and EU digital cinema.',
    directionNote:
      'Close-proximity dry vocal read paced tightly to picture cuts and subtle tire-on-asphalt foley.',
    outcome: 'Shipped 3 pace variations within 11 hours of brief; selected read cut directly into final master.',
    imagePath: STUDIO_IMAGES.automotiveSpot,
    imageAlt: 'Matte black electric sports coupe cornering on wet asphalt at night',
    linkedReelId: 'reel-kestrel-ev',
  },
  {
    id: 'proj-basalt',
    title: 'Basalt & Tide — Festival Short',
    client: 'Solway Film Collective',
    year: '2025',
    category: 'Narration',
    duration: '18-Minute Documentary',
    deliverable: 'Full Narrative Track · De-essed & Leveled',
    summary:
      'Narrated an independent 18-minute coastal ecology documentary following third-generation line fishers along northern basalt cliffs.',
    directionNote:
      'Unforced, documentary-grade restraint that leaves breathing room for hydrophone and wind field recordings.',
    outcome: 'Official Selection at 3 regional documentary festivals; completed full ADR pickup in 4 hours.',
    imagePath: STUDIO_IMAGES.documentaryFilm,
    imageAlt: 'High-contrast basalt sea cliffs shrouded in low coastal fog',
    linkedReelId: 'reel-north-sea',
  },
  {
    id: 'proj-loopbuds',
    title: 'LoopBuds Studio — Gen-Z Paid Social',
    client: 'Loop Acoustics',
    year: '2026',
    category: 'Social',
    duration: '4 × 0:24 Vertical Hooks',
    deliverable: '4 Hook Variants + Raw Alt Takes',
    summary:
      'Recorded fast-paced, anti-announcer creator voiceovers tailored for TikTok Spark Ads and YouTube Shorts pre-roll.',
    directionNote:
      'Genuine 19-year-old cadence that sounds like a trusted friend on a voice note rather than a studio ad.',
    outcome: 'Outperformed legacy announcer read by +38% 3-second hook retention across A/B ad sets.',
    linkedReelId: 'reel-pulse-audio',
  },
];

export const BOOTH_SPECS = [
  { label: 'Microphone', value: 'Neumann TLM 103 (Cardioid Condenser)' },
  { label: 'Interface & Preamp', value: 'Universal Audio Apollo Twin X · Unison Neve 1073' },
  { label: 'Acoustic Environment', value: 'Custom Wood-Slat & 100mm Rockwool Vocal Booth' },
  { label: 'Measured Noise Floor', value: '-62 dBFS Unprocessed · Zero Room Reflections' },
  { label: 'Live Direction', value: 'Source-Connect Standard · Cleanfeed · Zoom' },
  { label: 'Delivery Formats', value: '48 kHz / 24-bit WAV, AIFF, or Broadcast MP3' },
] as const;

export const RATE_TIERS: RateTier[] = [
  {
    id: 'tier-social',
    name: 'Organic Social & Creator',
    price: '$140',
    unit: 'per script (up to 150 words)',
    turnaround: '12–24 hr delivery',
    usage: 'Non-paid TikTok, Reels, YouTube & web explainers',
    deliverables: [
      '3 distinct pacing & tone takes',
      '48 kHz / 24-bit mastered + raw WAV',
      '1 round of script or tone pickups',
    ],
  },
  {
    id: 'tier-game',
    name: 'Indie Game & Animation',
    price: '$220',
    unit: 'per 50 lines / 1 hr session',
    turnaround: '24 hr batch turnaround',
    usage: 'Full commercial game & interactive release buyout',
    deliverables: [
      'Split & named individual line files',
      'Live Discord / Cleanfeed direction included',
      'Effort, combat & breathing stem variations',
    ],
  },
  {
    id: 'tier-commercial',
    name: 'Paid Digital & Broadcast Spot',
    price: '$380',
    unit: 'base session + usage scope',
    turnaround: 'Same-day rush available',
    usage: 'Paid social ads, cinema, OTT & regional broadcast',
    deliverables: [
      'Sync-to-picture timecoded reads',
      'Source-Connect live agency patch',
      'Broadcast loudness (-14 / -24 LUFS) option',
    ],
  },
  {
    id: 'tier-narration',
    name: 'Documentary & Long-Form',
    price: '$260',
    unit: 'per finished hour',
    turnaround: '48–72 hr chapter batches',
    usage: 'Film narration, YouTube essays & audiobooks',
    deliverables: [
      'Consistent breath & room-tone matching',
      'Chapterized, proofed 24-bit masters',
      'Complimentary 60-second tone test first',
    ],
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-northgate',
    quote:
      'Most young voices sound either stiff on mic or over-acted. Zaid nailed Kael’s panic and dry humor on take two, and saved our audio team two days of cleanup.',
    author: 'Callum Mercer',
    role: 'Narrative Audio Lead',
    organization: 'Northgate Interactive',
    outcome: 'Zero re-takes across 140 shipped combat and cutscene lines',
  },
  {
    id: 'test-loop',
    quote:
      'Our paid social CTR jumped immediately when we switched from a traditional mid-30s announcer to Zaid. He actually sounds like our 19-to-24 audience.',
    author: 'Nadia Al-Mansoor',
    role: 'Head of Creative Production',
    organization: 'Loop Acoustics',
    outcome: '+38% 3-second hook retention in Q1 paid social split test',
  },
];
