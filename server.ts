import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import {
  applyMcpCorsHeaders,
  clearAllActivity,
  clearStoredArtifacts,
  deleteActivityById,
  estimateWavDurationSec,
  fetchSafePublicMedia,
  getRecentMcpActivity,
  getStoredArtifact,
  handleMcpDelete,
  handleMcpGet,
  handleMcpPost,
  isMcpAuthorized,
  pushActivity,
  storeArtifact,
} from './mcpServer.ts';
import {
  ALLOWED_STUDIO_VOICES,
  CAPTION_STYLE_ENUM,
  EMOTION_INTENSITY_DIRECTIVES,
  EMOTION_INTENSITY_ENUM,
  EMOTION_TONE_DIRECTIVES,
  EMOTION_TONE_ENUM,
  type EmotionIntensityId,
  type EmotionToneId,
  LANGUAGE_MODE_ENUM,
  SAMPLE_ID_ENUM,
  SAMPLE_VIDEO_MAP,
  STUDIO_LIMITS,
  SUPPORTED_DELIVERY_TAGS,
  VOICE_ID_ENUM,
  sanitizePublicError,
} from './studioCatalog.ts';
import {
  AI_91K_GUIDE_TAGGED_SCRIPT,
  BIRTH_YEAR_PROMPT_TAGGED_SCRIPT,
  CARTOON_SKILL_TAGGED_SCRIPT,
  CHAMPAK_GRAVITY_TAGGED_SCRIPT,
  DAY7_TAGGED_SCRIPT,
  DAY8_TAGGED_SCRIPT,
  DAY9_TAGGED_SCRIPT,
  DAY10_STAKES_TAGGED_SCRIPT,
  DAY14_NIKUBAMAN_TAGGED_SCRIPT,
  DEKISUGI_TAGGED_SCRIPT,
  EARNINGS_2147_TAGGED_SCRIPT,
  HOOKS_100_TAGGED_SCRIPT,
  PAPA_BLINKIT_TAGGED_SCRIPT,
  PAPA_REDBULL_ORDER_TAGGED_SCRIPT,
  PEHLI_VIDEO_4_STEPS_TAGGED_SCRIPT,
  PIRATE_TREASURE_TAGGED_SCRIPT,
  REEL_96K_STEPS_TAGGED_SCRIPT,
  WINDSOR_IG_ANALYTICS_TAGGED_SCRIPT,
} from './src/data/portfolioData.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_VOICES = new Set<string>(VOICE_ID_ENUM);

interface TtsRequestBody {
  script?: unknown;
  voiceName?: unknown;
  secondaryVoiceName?: unknown;
  styleDirection?: unknown;
  emotionTone?: unknown;
  emotionIntensity?: unknown;
  matchReferenceAccent?: unknown;
  continuousFlow?: unknown;
  tempo?: unknown;
}

// Fast local Hinglish -> Devanagari phonetic mapping for natural North Indian Hindi inflection
// while keeping English loanwords (Guys, challenge, scooty, delivery job, QR, UPI ID) intact.
const HINGLISH_PHONETIC_MAP: Array<[RegExp, string]> = [
  [/\bAap kis saal mein paida hue ho\?\s*Bas wahi number chahiye!/gi, 'आप किस साल में पैदा हुए हो? बस वही number चाहिए!'],
  [/\bChatGPT kholo\.\.\.\s*ye prompt paste karo\.\.\.\s*aur apna birth year likh do\./gi, 'ChatGPT खोलो... ये prompt paste करो... और अपना birth year लिख दो.'],
  [/\bSend dabao\.\.\.\s*aur dekho kya aata hai\./gi, 'Send दबाओ... और देखो क्या आता है.'],
  [/\bPehle ye batayega\.\.\.\s*pichle paanch saal tumne kaise guzaare\./gi, 'पहले ये बतायेगा... पिछले पाँच साल तुमने कैसे गुज़ारे.'],
  [/\bWo baat\.\.\.\s*jo dil pe lagi thi\.\s*Wo dost\.\.\.\s*jo chale gaye\./gi, 'वो बात... जो दिल पे लगी थी. वो दोस्त... जो चले गये.'],
  [/\bAur wo cheez\.\.\.\s*jo tumne aaj tak kisi ko nahi batayi\./gi, 'और वो चीज़... जो तुमने आज तक किसी को नहीं बताई.'],
  [/\bEk pal ke liye\.\.\.\s*padhke chup ho jaoge\./gi, 'एक पल के लिए... पढ़के चुप हो जाओगे.'],
  [/\bPhir ek line aayegi\.\.\.\s*aane wale paanch saal sirf aath sau paintaalis din hain\.\.\.\s*Nahi, poore aath sau nahi\.\.\.\s*lagbhag athaarah sau din\./gi, 'फिर एक line आयेगी... आने वाले पाँच साल सिर्फ़ आठ सौ पैंतालीस दिन हैं... नहीं, पूरे आठ सौ नहीं... लगभग अठारह सौ दिन.'],
  [/\bAur har din\.\.\.\s*ek baar hi aata hai\./gi, 'और हर दिन... एक बार ही आता है.'],
  [/\bAb sochna\.\.\.\s*in dino mein tum kahan hoge\?/gi, 'अब सोचना... इन दिनों में तुम कहाँ होगे?'],
  [/\bPar ek achhi baat bhi hai\.\.\.\s*ye kuch bhi tay nahi karta\.\s*Tay tum karte ho!/gi, 'पर एक अच्छी बात भी है... ये कुछ भी तय नहीं करता. तय तुम करते हो!'],
  [/\bIsliye pehle ye dekho\.\.\.\s*phir apna plan banao\./gi, 'इसलिए पहले ये देखो... फिर अपना plan बनाओ.'],
  [/\bAapka result kya aaya\?\s*Aur kaun sa part sabse zyada sahi laga\?/gi, 'आपका result क्या आया? और कौन सा part सबसे ज़्यादा सही लगा?'],
  [/\bComment mein batao\.\.\.\s*ek ya do!/gi, 'Comment में बताओ... एक या दो!'],
  [/\bPrompt chahiye\?\s*To follow karo\.\.\.\s*aur comment mein "prompt" likho\.\s*DM mein bhej dunga!/gi, 'Prompt चाहिए? तो follow करो... और comment में "prompt" लिखो. DM में भेज दूँगा!'],
  [/\bAaj pehli baar\.\.\.\s*total ne badi chhalaang maari!/gi, 'आज पहली बार... total ने बड़ी छलांग मारी!'],
  [/\bKal tak supporters ke ₹27 the\.\.\.\s*wo wahi hain\./gi, 'कल तक supporters के सत्ताईस रुपये थे... वो वही हैं.'],
  [/\bAaj maine apni online kaam ki kamai\.\.\.\s*fundraiser mein jodi\./gi, 'आज मैंने अपनी online काम की कमाई... fundraiser में जोड़ी.'],
  [/\bPoore do hazaar ek sau saintalis rupaye\.\.\.\s*unatis paise!/gi, 'पूरे दो हज़ार एक सौ सैंतालीस रुपये... उनतीस पैसे!'],
  [/\bMaine Papa ko batayi\.\.\.\s*to Papa ne kaha\.\.\./gi, 'मैंने पापा को बताई... तो पापा ने कहा...'],
  [/\bArre wah!\s*Ye to tumne apni mehnat se kamaya hai!/gi, 'अरे वाह! ये तो तुमने अपनी मेहनत से कमाया है!'],
  [/\bMaine kaha\.\.\.\s*haan Papa, par main ise supporters ke paison se alag dikhaunga\./gi, 'मैंने कहा... हाँ पापा, पर मैं इसे supporters के पैसों से अलग दिखाऊँगा.'],
  [/\bSupporters ke ₹27\.\.\.\s*meri kamai ₹2,147\.29\.\.\.\s*dono saaf-saaf\./gi, 'Supporters के सत्ताईस रुपये... मेरी कमाई दो हज़ार एक सौ सैंतालीस रुपये उनतीस पैसे... दोनों साफ़-साफ़.'],
  [/\bCombined total ab\.\.\.\s*do hazaar ek sau chauhattar rupaye!/gi, 'Combined total अब... दो हज़ार एक सौ चौहत्तर रुपये!'],
  [/\bAb aap batao\.\.\.\s*agle hafte main aur kitna jod paunga\?/gi, 'अब आप बताओ... अगले हफ़्ते मैं और कितना जोड़ पाऊँगा?'],
  [/\bApna number comment karo\.\.\.\s*aur dekhte hain kaun sahi nikalta hai!/gi, 'अपना number comment करो... और देखते हैं कौन सही निकलता है!'],
  [/\bDay 14\.\.\.\s*aur total ho gaya ₹27!/gi, 'Day चौदह... और total हो गया सत्ताईस रुपये!'],
  [/\bKal ₹23 tha\.\.\.\s*aaj ₹4 aur aaye!/gi, 'कल तेईस रुपये था... आज चार रुपये और आये!'],
  [/\bMaine Papa ko dikhane ke liye\.\.\.\s*leaderboard khola\./gi, 'मैंने पापा को दिखाने के लिए... leaderboard खोला.'],
  [/\bAaj ke supporter\.\.\.\s*nikubaman10!\s*Chaar rupaye!/gi, 'आज के supporter... नीकु बामन ten! चार रुपये!'],
  [/\bPapa ne kaha\.\.\.\s*"Naam to bada zabardast hai!"/gi, 'पापा ने कहा... "नाम तो बड़ा ज़बरदस्त है!"'],
  [/\bMaine kaha\.\.\.\s*Papa, chhote number bhi badhte hain!/gi, 'मैंने कहा... पापा, छोटे number भी बढ़ते हैं!'],
  [/\bPapa ne puchha\.\.\.\s*"To delivery ka kaam kab shuru hoga\?"/gi, 'पापा ने पूछा... "तो delivery का काम कब शुरू होगा?"'],
  [/\bMaine kaha\.\.\.\s*ek-ek supporter ke saath, Papa!/gi, 'मैंने कहा... एक-एक supporter के साथ, पापा!'],
  [/\bAb aap batao\.\.\.\s*Day 20 tak total kitna hoga\?/gi, 'अब आप बताओ... Day बीस तक total कितना होगा?'],
  [/\bNumber comment karo\.\.\.\s*aur nikubaman10 ko thanks bolo!/gi, 'Number comment करो... और नीकु बामन ten को thanks बोलो!'],
  [/\bnikubaman10\b/gi, 'नीकु बामन ten'],
  [/🥭/g, ''],
  [/\bKal Physics ka exam hai…\s*aur ek sawaal nahi aata:\s*gravity kisne dhoondhi\?/gi, 'कल Physics का exam है… और एक सवाल नहीं आता: gravity किसने ढूँढी?'],
  [/\bGravity\?\s*Woh toh maine dhoondhi thi, beta\./gi, 'Gravity? वो तो मैंने ढूँढी थी, बेटा.'],
  [/\bAapne\?!\s*Kab\?!/gi, 'आपने?! कब?!'],
  [/\bBachpan mein aam ke ped ke neeche baitha tha…\s*upar se aam gira…\s*seedha sar pe!/gi, 'बचपन में आम के पेड़ के नीचे बैठा था… ऊपर से आम गिरा… सीधा सर पे!'],
  [/\bWow!\s*Phir aapne socha, cheezein neeche kyon girti hain\?/gi, 'Wow! फिर आपने सोचा, चीज़ें नीचे क्यों गिरती हैं?'],
  [/\bNahi…\s*maine socha yeh aam kisne phenka\?!\s*Aur poore mohalle se ladne chala gaya\./gi, 'नहीं… मैंने सोचा ये आम किसने फेंका?! और पूरे मोहल्ले से लड़ने चला गया.'],
  [/\bToh credit Newton ko kyon mila\?/gi, 'तो credit Newton को क्यों मिला?'],
  [/\bKyunki usne seb sambhal ke rakha…\s*maine toh aam kha liya!/gi, 'क्यूँकि उसने सेब संभाल के रखा… मैंने तो आम खा लिया!'],
  [/\bCHACHAAA!+/g, 'चाचा!!'],
  [/\bAgla sawaal kya hai\?\s*Bijli bhi maine hi…/gi, 'अगला सवाल क्या है? बिजली भी मैंने ही…'],
  [/\bPart 2 chahiye\?\s*Comment karo "AAM"/gi, 'Part two चाहिए? Comment करो, "आम"!'],
  [/\bYe reel\.\.\.\s*maine ek bhi clip khud nahi banayi\./gi, 'ये reel... मैंने एक भी clip ख़ुद नहीं बनाई.'],
  [/\bSab kuch ek skill ne kiya\.\s*Aur aap bhi kar sakte ho\./gi, 'सब कुछ एक skill ने किया. और आप भी कर सकते हो.'],
  [/\bPehli video banane wale ho\?\s*Sirf chaar steps\./gi, 'पहली video बनाने वाले हो? सिर्फ़ चार steps.'],
  [/\bStep ek\.\.\.\s*jo reels pasand hain, wo save karo\./gi, 'Step एक... जो reels पसंद हैं, वो save करो.'],
  [/\bStep do\.\.\.\s*koi purani reel nahi\?\s*Koi bhi pasand wali reel example de do\.\s*Ye dekho!/gi, 'Step दो... कोई पुरानी reel नहीं? कोई भी पसंद वाली reel example दे दो. ये देखो!'],
  [/\bStep teen\.\.\.\s*bas apna goal batao\.\s*Script ready\./gi, 'Step तीन... बस अपना goal बताओ. Script ready.'],
  [/\bSabse mushkil step agla lagega\.\.\.\s*par asli mein sabse aasaan hai\./gi, 'सबसे मुश्किल step अगला लगेगा... पर असली में सबसे आसान है.'],
  [/\bStep chaar\.\.\.\s*ElevenLabs se voiceover banao, aur Claude ko bhej do\./gi, 'Step चार... ElevenLabs से voiceover बनाओ, और Claude को भेज दो.'],
  [/\bAur video ready!\s*Ye wahi reel hai, jo maine banayi\./gi, 'और video ready! ये वही reel है, जो मैंने बनाई.'],
  [/\bAb sawaal ye hai\.\.\.\s*ye skill milegi kahan se\?/gi, 'अब सवाल ये है... ये skill मिलेगी कहाँ से?'],
  [/\bSkill chahiye\?\s*Neeche comment karo\.\.\.\s*"skill"!/gi, 'Skill चाहिए? नीचे comment करो... "skill"!'],
  [/\bPapa ka pehla order\.\.\.\s*aap logon ne chun liya!/gi, 'पापा का पहला order... आप लोगों ने चुन लिया!'],
  [/\bMaine Papa ko dikhaya\.\.\.\s*sabse upar kaun sa comment hai\?/gi, 'मैंने पापा को दिखाया... सबसे ऊपर कौन सा comment है?'],
  [/\bPapa ne kaha\.\.\.\s*"Kaun sa\?\s*Jaldi batao!"/gi, 'पापा ने कहा... "कौन सा? जल्दी बताओ!"'],
  [/\bMaine kaha\.\.\.\s*Redbull Monster!\s*Nau like!/gi, 'मैंने कहा... Redbull Monster! नौ like!'],
  [/\bPapa ne kaha\.\.\.\s*"Redbull Monster\?!\s*Mujhe to lagta tha PS5 aayega!"/gi, 'पापा ने कहा... "Redbull Monster?! मुझे तो लगता था P S Five आयेगा!"'],
  [/\bPS5 sirf ek like peeche reh gaya\.\.\.\s*aath like par!/gi, 'P S Five सिर्फ़ एक like पीछे रह गया... आठ like पर!'],
  [/\bAaj ek aur ₹1 aaya\.\.\.\s*₹22 se ₹23!/gi, 'आज एक और एक रुपया आया... बाईस रुपये से तेईस रुपये!'],
  [/\bPapa ne puchha\.\.\.\s*"To Sakharam ka Blinkit wala kaam kab shuru\?"/gi, 'पापा ने पूछा... "तो सखाराम का Blinkit वाला काम कब शुरू?"'],
  [/\bMaine kaha\.\.\.\s*bas ek-ek rupaya judta rahe, Papa!/gi, 'मैंने कहा... बस एक-एक रुपया जुड़ता रहे, पापा!'],
  [/\bAb aap batao\.\.\.\s*kal tak total kitna hoga\?\s*Guess karo!/gi, 'अब आप बताओ... कल तक total कितना होगा? Guess करो!'],
  [/\bComment mein likho\.\.\.\s*jawab kal reel mein milega!/gi, 'Comment में लिखो... जवाब कल reel में मिलेगा!'],
  [/\bAb Claude tumhare Instagram ko khud padh ke batayega… kaunsi reel chali, kaunsi doobi… aur kyun!/gi, 'अब Claude तुम्हारे Instagram को ख़ुद पढ़ के बतायेगा… कौनसी reel चली, कौनसी डूबी… और क्यूँ!'],
  [/\bAur sirf report nahi… agli reel ka hook aur script bhi likh ke dega!/gi, 'और सिर्फ़ report नहीं… अगली reel का hook और script भी लिख के देगा!'],
  [/\bPehle samjho, ye kya-kya dikhata hai\./gi, 'पहले समझो, ये क्या-क्या दिखाता है.'],
  [/\bEk… har reel ke views, reach, shares aur saves… sab ek jagah\./gi, 'एक… हर reel के views, reach, shares और saves… सब एक जगह.'],
  [/\bDo… Skip Rate\. Matlab kitne log pehle teen second mein hi scroll kar gaye\./gi, 'दो… Skip Rate. मतलब कितने लोग पहले तीन second में ही scroll कर गये.'],
  [/\bAgar ye pachaas percent se upar hai… toh problem tumhare hook mein hai\./gi, 'अगर ये पचास percent से ऊपर है… तो problem तुम्हारे hook में है.'],
  [/\bTeen… tumhare followers kis desh se hain, aur kis din sabse zyada log aaye\./gi, 'तीन… तुम्हारे followers किस देश से हैं, और किस दिन सबसे ज़्यादा लोग आये.'],
  [/\bChaar… tumhari best reel dhoondh ke, usi style mein nayi script likhta hai\./gi, 'चार… तुम्हारी best reel ढूँढ के, उसी style में नई script लिखता है.'],
  [/\bAb setup\. Dhyan se suno, bas paanch steps\./gi, 'अब setup. ध्यान से सुनो, बस पाँच steps.'],
  [/\bStep ek… Claude kholo, aur Settings mein jao\./gi, 'Step एक… Claude खोलो, और Settings में जाओ.'],
  [/\bStep do… Connectors pe tap karo, aur Windsor\.ai dhoondo\./gi, 'Step दो… Connectors पे tap करो, और Windsor dot A I ढूँढो.'],
  [/\bStep teen… Connect dabao, aur Windsor\.ai pe free trial account banao\./gi, 'Step तीन… Connect दबाओ, और Windsor dot A I पे free trial account बनाओ.'],
  [/\bStep chaar… Instagram se login karo\. Dhyan rahe, account Creator ya Business hona chahiye\./gi, 'Step चार… Instagram से login करो. ध्यान रहे, account Creator या Business होना चाहिए.'],
  [/\bStep paanch… chat mein wapas aao aur likho, "meri pichhle 30 din ki reels analyse karo\."/gi, 'Step पाँच… chat में वापस आओ और लिखो, "मेरी पिछले तीस दिन की reels analyse करो."'],
  [/\bBas! Do minute mein poori report saamne\./gi, 'बस! दो minute में पूरी report सामने.'],
  [/\bAur ab asli magic… automation!/gi, 'और अब असली magic… automation!'],
  [/\bHar Monday, Claude khud tumhari reels check karega… report banayega… aur poore hafte ke hooks aur scripts ready kar dega!/gi, 'हर Monday, Claude ख़ुद तुम्हारी reels check करेगा… report बनायेगा… और पूरे हफ़्ते के hooks और scripts ready कर देगा!'],
  [/\bTumhe kuch karna hi nahi… bas subah report padho!/gi, 'तुम्हें कुछ करना ही नहीं… बस सुबह report पढ़ो!'],
  [/\bAb batao… tum Claude se sabse pehle kya poochoge\? Comment karo!/gi, 'अब बताओ… तुम Claude से सबसे पहले क्या पूछोगे? Comment करो!'],
  [/\bMega Prompt aur Automation setup, dono chahiye\? Comment karo "MEGA"!/gi, 'Mega Prompt और Automation setup, दोनों चाहिए? Comment करो "MEGA"!'],
  [/\bReel save karo… aur us creator dost ko bhejo jiske views ruk gaye hain!/gi, 'Reel save करो… और उस creator दोस्त को भेजो जिसके views रुक गये हैं!'],
  [/\bWindsor\.ai\b/gi, 'Windsor dot A I'],
  [/#WheelBeforeNewYear/gi, 'Wheel Before New Year'],
  [/\bKya tumhe aisi AI reel banani hai\?/gi, 'क्या तुम्हें ऐसी AI reel बनानी है?'],
  [/\bDekhne mein mushkil lagti hai, par bilkul easy aur simple steps mein aap bhi meri jaisi reel bana sakte ho!/gi, 'देखने में मुश्किल लगती है, पर बिल्कुल easy और simple steps में आप भी मेरी जैसी reel बना सकते हो!'],
  [/\b19 steps\.\.\. sirf 19 steps mein aap bhi meri jaisi AI reel bana sakte ho!/gi, '19 steps, सिर्फ़ 19 steps में आप भी मेरी जैसी AI reel बना सकते हो!'],
  [/\bPehle ye batao\.\.\. reel banane ka sabse pehla kaam kya hoga\? Script\? Voice\?/gi, 'पहले ये बताओ, reel बनाने का सबसे पहला काम क्या होगा? Script? Voice?'],
  [/\bNahi! Sabse pehle\.\.\. references!/gi, 'नहीं! सबसे पहले, references!'],
  [/\bAur ye hi meri guide ka Step 1 hai\. Poori guide mein ye sab hai:/gi, 'और ये ही मेरी guide का Step 1 है. पूरी guide में ये सब है:'],
  [/\bStep 1 se 3\.\.\. apni pasand ki reels ke screenshots lo, style seekho, copy nahi\./gi, 'Step 1 से 3, अपनी पसंद की reels के screenshots लो, style सीखो, copy नहीं.'],
  [/\bStep 4 se 7\.\.\. Claude ko dikhao, kahani chuno, aur animation ka style\./gi, 'Step 4 से 7, Claude को दिखाओ, कहानी चुनो, और animation का style.'],
  [/\bStep 8 se 10\.\.\. Claude ki skill banao, ek chhota folder, zip, aur import!/gi, 'Step 8 से 10, Claude की skill बनाओ, एक छोटा folder, zip, और import!'],
  [/\bStep 11 se 15\.\.\. aur ye sab mobile par kaise chalana hai\./gi, 'Step 11 से 15, और ये सब mobile पर कैसे चलाना है.'],
  [/\bStep 16 se 18\.\.\. script, voiceover, aur MP4 tak ka poora rasta\./gi, 'Step 16 से 18, script, voiceover, और MP4 तक का पूरा रास्ता.'],
  [/\bAur aakhri step\.\.\. safe post kaise karein, saboot aur bharosa ke saath!/gi, 'और आख़िरी step, safe post कैसे करें, सबूत और भरोसा के साथ!'],
  [/\bMaine apni saari reels isi tarah banayi hain!/gi, 'मैंने अपनी सारी reels इसी तरह बनाई हैं!'],
  [/\bAb aap batao\.\.\. kaun sa step sabse mushkil lagta hai\? Comment mein number likho!/gi, 'अब आप बताओ, कौन सा step सबसे मुश्किल लगता है? Comment में number लिखो!'],
  [/\bGuide chahiye\? Phone uthao\.\.\. sirf chaar kaam!/gi, 'Guide चाहिए? Phone उठाओ, सिर्फ़ चार काम!'],
  [/\bEk\.\.\. mujhe follow karo\./gi, 'एक, मुझे follow करो.'],
  [/\bDo\.\.\. is reel ko like karo\./gi, 'दो, इस reel को like करो.'],
  [/\bTeen\.\.\. share dabao, aur reel ka link copy karo\./gi, 'तीन, share दबाओ, और reel का link copy करो.'],
  [/\bChaar\.\.\. comment mein wo link paste kar do!/gi, 'चार, comment में वो link paste कर दो!'],
  [/\bBas! Guide aapko seedha DM mein mil jayegi!/gi, 'बस! Guide आपको सीधा DM में मिल जायेगी!'],
  [/\bKahin atak jao, toh comment karna\.\.\. main madad karunga\./gi, 'कहीं अटक जाओ, तो comment करना, मैं मदद करूँगा.'],
  [/\bAur ye hi meri guide ka Step 1 hai\. Guide mein references se shuru karke, Claude ke saath kahani aur animation, phir script, voiceover, MP4 aur safe posting tak\.\.\. sab simple steps mein hai\./gi, 'और ये ही मेरी guide का Step 1 है. Guide में references से शुरू करके, Claude के साथ कहानी और animation, फिर script, voiceover, MP4 और safe posting तक, सब simple steps में है.'],
  [/\bReel banana chahte ho\? Toh pehle ye batao\.\.\. aap shuru kahan se karte ho\? Script se\?/gi, 'Reel बनाना चाहते हो? तो पहले ये बताओ, आप शुरू कहाँ से करते हो? Script से?'],
  [/\bYahi sabse badi galti hai!/gi, 'यही सबसे बड़ी ग़लती है!'],
  [/\bAI se reel banane ka pehla kaam script nahi hai\.\.\. references hai! Apni pasand ki reels dekho, unka style seekho\. Copy nahi, seekho!/gi, 'AI से reel बनाने का पहला काम script नहीं है, references है! अपनी पसंद की reels देखो, उनका style सीखो. Copy नहीं, सीखो!'],
  [/\bPhir Claude ke saath kahani chuno, animation ka style set karo, script likho, voiceover lagao, aur MP4 tak pahuncho\. Har step simple hai\./gi, 'फिर Claude के साथ कहानी चुनो, animation का style set करो, script लिखो, voiceover लगाओ, और MP4 तक पहुँचो. हर step simple है.'],
  [/\bMaine apni saari reels isi tarah banayi hain, aur ab main wahi poora rasta ek guide mein de raha hoon!/gi, 'मैंने अपनी सारी reels इसी तरह बनाई हैं, और अब मैं वही पूरा रास्ता एक guide में दे रहा हूँ!'],
  [/\bAap batao\.\.\. in steps mein se kaun sa sabse mushkil lagta hai\? Comment mein likho!/gi, 'आप बताओ, इन steps में से कौन सा सबसे मुश्किल लगता है? Comment में लिखो!'],
  [/\bGuide chahiye\? Bas chaar kaam!/gi, 'Guide चाहिए? बस चार काम!'],
  [/\bTeen\.\.\. share dabao aur link copy karo\./gi, 'तीन, share दबाओ और link copy करो.'],
  [/\bChaar\.\.\. wo link comment mein paste kar do!/gi, 'चार, वो link comment में paste कर दो!'],
  [/\bGuide seedha aapke DM mein aa jayegi!/gi, 'Guide सीधा आपके DM में आ जायेगी!'],
  [/\bKahin atak jao, toh comment karna, main madad karunga\./gi, 'कहीं अटक जाओ, तो comment करना, मैं मदद करूँगा.'],
  [/\bAI Se Viral\.\.\. trending AI videos banao, step-by-step seekho!/gi, 'AI Se Viral, trending AI videos बनाओ, step-by-step सीखो!'],
  [/\bChalo, apni pehli reel banao! AI Se Viral\.\.\. trending AI videos banao, step-by-step seekho!/gi, 'चलो, अपनी पहली reel बनाओ! AI Se Viral, trending AI videos बनाओ, step-by-step सीखो!'],
  [/\bChalo, apni pehli reel banao! Zero to Scooty\.\.\. ek sapna, ek safar!/gi, 'चलो, अपनी पहली reel बनाओ! Zero to Scooty, एक सपना, एक सफ़र!'],
  [/₹6 se ₹13\.\.\. dekho ek din mein kya hua!/gi, 'छह रुपये से तेरह रुपये... देखो एक दिन में क्या हुआ!'],
  [/\bPehle toh\.\.\. Harsh ji ne ₹1 diya!/gi, 'पहले तो... हर्ष जी ने एक रुपया दिया!'],
  [/\bAur Sukaranjan ji ne do baar saath diya\.\.\. pehle ₹1, phir ₹5!/gi, 'और सुकरंजन जी ने दो बार साथ दिया... पहले एक रुपया, फिर पाँच रुपये!'],
  [/\bDrum roll\.\.\. Sukaranjan ji, aap ₹6 ke saath leaderboard mein pehle number par!/gi, 'Drum roll... सुकरंजन जी, आप छह रुपये के साथ leaderboard में पहले number पर!'],
  [/\bAur haan, kal maine poocha tha\.\.\. ₹6 mein aap kya khareedte\?/gi, 'और हाँ, कल मैंने पूछा था... छह रुपये में आप क्या ख़रीदते?'],
  [/\bVidya ji ka jawab\.\.\. chips aur ek toffy! Sabse mazedaar!/gi, 'विद्या जी का जवाब... chips और एक टॉफ़ी! सबसे मज़ेदार!'],
  [/\bPachaas hazaar door hain\.\.\. par chal pade hain!/gi, 'पचास हज़ार दूर हैं... पर चल पड़े हैं!'],
  [/\bAb aapki baari! Guess karo\.\.\. kal tak total kitna hoga\?/gi, 'अब आपकी बारी! Guess करो... कल तक total कितना होगा?'],
  [/\bSabse paas wale ka naam\.\.\. pinned comment mein!/gi, 'सबसे पास वाले का नाम... pinned comment में!'],
  [/\bSaath dena ho toh QR screen par hai\.\.\. nahi toh sirf guess hi comment kar do!/gi, 'साथ देना हो तो QR screen पर है... नहीं तो सिर्फ़ guess ही comment कर दो!'],
  [/\bKal Day 7\.\.\. poora ek hafta! Follow karo, miss mat karna!/gi, 'कल Day सात... पूरा एक हफ़्ता! Follow करो, miss मत करना!'],
  [/\bMere paas ab sirf bees din bache hain\./gi, 'मेरे पास अब सिर्फ़ बीस दिन बचे हैं.'],
  [/\bDelivery ke liye scooty chahiye\.\.\. aur paise abhi door hain\./gi, 'Delivery के लिए scooty चाहिए... और पैसे अभी दूर हैं.'],
  [/\bSawal ye hai\.\.\. kya chhote-chhote rupaye scooty bana sakte hain\?/gi, 'सवाल ये है... क्या छोटे-छोटे रुपये scooty बना सकते हैं?'],
  [/\bSab kehte hain\.\.\. bade donor chahiye\./gi, 'सब कहते हैं... बड़े donor चाहिए.'],
  [/\bEk-ek rupaye se kuch nahi hota\./gi, 'एक-एक रुपये से कुछ नहीं होता.'],
  [/\bPar ab tak ka total dekho\.\.\. ikkees rupaye!/gi, 'पर अब तक का total देखो... इक्कीस रुपये!'],
  [/\bKisi ne ek diya\.\.\. kisi ne chaar\.\.\. kisi ne paanch\./gi, 'किसी ने एक दिया... किसी ने चार... किसी ने पाँच.'],
  [/\bHar rupaya\.\.\. ek insaan ki "haan" hai\./gi, 'हर रुपया... एक इंसान की "हाँ" है.'],
  [/\bAb asli test\.\.\. agar aaj das log paanch-paanch rupaye dein\?/gi, 'अब असली test... अगर आज दस लोग पाँच-पाँच रुपये दें?'],
  [/\bTo total kitna hoga\? Guess karo!/gi, 'तो total कितना होगा? Guess करो!'],
  [/\bSahi jawab\.\.\. main reel mein dikhaunga\./gi, 'सही जवाब... मैं reel में दिखाऊँगा.'],
  [/\bAur ek aur sawal\.\.\. Sakharam ki pehli delivery kahan hogi\?/gi, 'और एक और सवाल... सखाराम की पहली delivery कहाँ होगी?'],
  [/\bKal batata hoon\.\.\. par shart hai\./gi, 'कल बताता हूँ... पर शर्त है.'],
  [/\bApna guess number comment karo\.\.\. abhi!/gi, 'अपना guess number comment करो... अभी!'],
  [/🏴‍☠️|🏴|☠️|☠/g, ''],
  [/\bAhoy, saathiyon!/gi, 'Ahoy, साथियों!'],
  [/\bsaathiyon\b/gi, 'साथियों'],
  [/\bYe raha\.\.\. khazane ka naksha!/gi, 'ये रहा... ख़ज़ाने का नक़्शा!'],
  [/\bIske aakhri nishaan pe chhupi hai\.\.\. ek viral reel\./gi, 'इसके आख़िरी निशान पे छुपी है... एक viral reel.'],
  [/\bPehla padaav\.\.\. Idea ka ghana jungle\./gi, 'पहला पड़ाव... Idea का घना जंगल.'],
  [/\bYahan bade-bade creator raasta bhatak gaye\./gi, 'यहाँ बड़े-बड़े creator रास्ता भटक गए.'],
  [/\bPar mere paas tha ek kampass\.\.\. Claude\./gi, 'पर मेरे पास था एक कम्पास... Claude.'],
  [/\bUsne kaha, "Kaptaan, apni audience ki ek problem pakdo!"/gi, 'उसने कहा, "कप्तान, अपनी audience की एक problem पकड़ो!"'],
  [/\bDoosra padaav\.\.\. Hook ki andheri gufa!/gi, 'दूसरा पड़ाव... Hook की अँधेरी गुफ़ा!'],
  [/\bPehla shabd tez ho, tabhi patthar ka darwaza khulega\./gi, 'पहला शब्द तेज़ हो, तभी पत्थर का दरवाज़ा खुलेगा.'],
  [/\bTeesra\.\.\. Kahani ka jhoolta pul\./gi, 'तीसरा... कहानी का झूलता पुल.'],
  [/\bTwist ki rassi na ho\.\.\. toh dhadaam! Pul toot jaata hai\./gi, 'Twist की रस्सी ना हो... तो धड़ाम! पुल टूट जाता है.'],
  [/\bAur phir\.\.\. X ka nishaan!/gi, 'और फिर... X का निशान!'],
  [/\bSandook khula\.\.\. aur andar chamak rahi thi\.\.\. viral reel!/gi, 'संदूक खुला... और अंदर चमक रही थी... viral reel!'],
  [/\bBatao, saathi\.\.\. tum kis padaav pe atke ho\? 1, 2 ya 3\? Comment karo!/gi, 'बताओ, साथी... तुम किस पड़ाव पे अटके हो? एक, दो या तीन? Comment करो!'],
  [/\bPoora naksha chahiye\?/gi, 'पूरा नक़्शा चाहिए?'],
  [/\bComment karo "STORY"\.\.\. aur jahaaz pe aa jao!/gi, 'Comment करो "STORY"... और जहाज़ पे आ जाओ!'],
  [/\bPhir Papa ne puchha\.\.\./gi, 'फिर पापा ने पूछा...'],
  [/\bPapa ne puchha\.\.\./gi, 'पापा ने पूछा...'],
  [/\bPhir Papa ne kaha\.\.\./gi, 'फिर पापा ने कहा...'],
  [/\bPapa ne kaha\.\.\./gi, 'पापा ने कहा...'],
  [/\bMaine kaha\.\.\.\s*₹22\./gi, 'मैंने कहा... बाईस रुपये.'],
  [/\bMaine kaha\.\.\.\s*aaj ek ₹1 aur aaya!\s*₹21 se ₹22!/gi, 'मैंने कहा... आज एक रुपया और आया! इक्कीस रुपये से बाईस रुपये!'],
  [/\bMaine kaha\.\.\.\s*pehli delivery Blinkit ki hogi!/gi, 'मैंने कहा... पहली delivery Blinkit की होगी!'],
  [/\bMaine kaha\b/gi, 'मैंने कहा'],
  [/\bBeta, kitne paise hue\?/gi, 'बेटा, कितने पैसे हुए?'],
  [/\bBeta\.\.\. sach batao, kitna jama hua\?/gi, 'बेटा... सच बताओ, कितना जमा हुआ?'],
  [/\bPapa\.\.\. ₹22\./gi, 'पापा... बाईस रुपये.'],
  [/\bSirf ₹22\? Barah din ho gaye!/gi, 'सिर्फ़ बाईस रुपये? बारह दिन हो गए!'],
  [/\bPar aaj ek ₹1 aur aaya, Papa\.\.\. ₹21 se ₹22!/gi, 'पर आज एक रुपया और आया, पापा... इक्कीस रुपये से बाईस रुपये!'],
  [/\bEk rupaya hi sahi\.\.\. aaya to! Aur ye Sakharam kab chalega\?/gi, 'एक रुपया ही सही... आया तो! और ये सखाराम कब चलेगा?'],
  [/\bPehli delivery Blinkit ki hogi, Papa!/gi, 'पहली delivery Blinkit की होगी, पापा!'],
  [/\bBlinkit! To pehla order main dunga!/gi, 'Blinkit! तो पहला order मैं दूँगा!'],
  [/\bPar mangaun kya\?/gi, 'पर मँगाऊँ क्या?'],
  [/\bAap batao\.\.\. Papa pehle order mein kya mangayein\?/gi, 'आप बताओ... पापा पहले order में क्या मँगवायें?'],
  [/\bComment karo\.\.\. jo sabse zyada like hoga, wahi aayega!/gi, 'Comment करो... जो सबसे ज़्यादा like होगा, वही आयेगा!'],
  [/\bIs reel mein ek bhi clip maine nahi banayi! Aur isse 96,000 logon ne dekha!/gi, 'इस reel में एक भी clip मैंने नहीं बनाई! और इसे छियानवे हज़ार लोगों ने देखा!'],
  [/\bKaise\? Paanch steps\. Dhyan se dekho\./gi, 'कैसे? पाँच steps. ध्यान से देखो.'],
  [/\bStep ek\.\.\. apni pasand ki do-teen reels collect karo, jinka style aapko pasand ho\./gi, 'Step एक... अपनी पसंद की दो-तीन reels collect करो, जिनका style आपको पसंद हो.'],
  [/\bStep do\.\.\. apni ek purani reel bhi saath do, taaki AI aapka apna style samjhe\./gi, 'Step दो... अपनी एक पुरानी reel भी साथ दो, ताकि AI आपका अपना style समझे.'],
  [/\bStep teen\.\.\. bas apna topic batao, aur script ready!/gi, 'Step तीन... बस अपना topic बताओ, और script ready!'],
  [/\bStep chaar\.\.\. script ko AI voice app mein daalo, voiceover ban jayega\./gi, 'Step चार... script को AI voice app में डालो, voiceover बन जायेगा.'],
  [/\bAakhri step\.\.\. voiceover Claude ko do, aur bolo, "mp4 bana do!"/gi, 'आख़िरी step... voiceover Claude को दो, और बोलो, "mp4 बना दो!"'],
  [/\bBas! Reel taiyaar!/gi, 'बस! Reel तैयार!'],
  [/\bAb batao\.\.\. kaun sa step sabse mushkil lagta hai\? Number comment karo!/gi, 'अब बताओ... कौन सा step सबसे मुश्किल लगता है? Number comment करो!'],
  [/\bReel banane wali poori skill ka link\.\.\. bio mein hai!/gi, 'Reel बनाने वाली पूरी skill का link... bio में है!'],
  [/\bAur ab jo reel dobara chalegi\.\.\. uska ek raaz batau\?/gi, 'और अब जो reel दुबारा चलेगी... उसका एक राज़ बताऊँ?'],
  [/\bSakharam! Haan\.\.\. meri scooty ka naam ab pakka!/gi, 'सखाराम! हाँ... मेरी scooty का नाम अब पक्का!'],
  [/\bAap sabne bahut naam bheje\.\.\. Om, Raptor, Kallu Kaliya, Shallu\.\.\./gi, 'आप सबने बहुत नाम भेजे... ओम, Raptor, कल्लू कालिया, शल्लू...'],
  [/\bLekin Sakharam do alag logon ne likha\.\.\. isliye wahi jeeta!/gi, 'लेकिन सखाराम दो अलग लोगों ने लिखा... इसलिए वही जीता!'],
  [/\bAb ek kaam karo\.\.\. apne kisi Sakharam ko tag karo, ya ye reel unhe bhej do!/gi, 'अब एक काम करो... अपने किसी सखाराम को tag करो, या ये reel उन्हें भेज दो!'],
  [/\bTotal abhi ₹17 par hai\.\.\. par naam mil gaya, ab bas pahiye ka intezaar!/gi, 'Total अभी सत्रह रुपये पर है... पर नाम मिल गया, अब बस पहिये का इंतज़ार!'],
  [/\bSaath dena ho toh QR poore time screen par hai\.\.\. nahi toh sirf tag kar do!/gi, 'साथ देना हो तो QR पूरे time screen पर है... नहीं तो सिर्फ़ tag कर दो!'],
  [/\bKal Day 10\.\.\. aur scooty ka naam hai\.\.\./gi, 'कल Day दस... और scooty का नाम है...'],
  [/\bSakharam\b/gi, 'सखाराम'],
  [/\bDay 10\b/gi, 'Day दस'],
  [/\bSirf ek line badli\.\.\. aur log rukne lage\./gi, 'सिर्फ़ एक line बदली... और लोग रुकने लगे.'],
  [/\bPehle: "Hello doston, aaj main bataunga\.\.\."/gi, 'पहले: "Hello दोस्तों, आज मैं बताऊँगा..."'],
  [/\bAb: "Na camera, na editor\.\.\. phir bhi ye reel kaise bani\?"/gi, 'अब: "ना camera, ना editor... फिर भी ये reel कैसे बनी?"'],
  [/\bFarq samjhe\? Pehli line hi game hai\./gi, 'फ़र्क़ समझे? पहली line ही game है.'],
  [/\bAb tumhari baari\. Apni pichhli reel ki pehli line comment mein likho\.\.\. main bataunga sahi hai ya nahi\./gi, 'अब तुम्हारी बारी. अपनी पिछली reel की पहली line comment में लिखो... मैं बताऊँगा सही है या नहीं.'],
  [/\bAur aise 100 hooks chahiye\? Comment mein "HOOKS" likho\./gi, 'और ऐसे सौ hooks चाहिए? Comment में "HOOKS" लिखो.'],
  [/\bUs dost ko bhejo jiski reels pe views nahi aate\./gi, 'उस दोस्त को भेजो जिसकी reels पे views नहीं आते.'],
  [/\bYe kahani wali cartoon reel… ek bhi drawing kiye bina bani hai!/gi, 'ये कहानी वाली cartoon reel… एक भी drawing किये बिना बनी है!'],
  [/\bPaani ka glass ho, phool ho, ya jungle ki race… har kahani ka alag cartoon\./gi, 'पानी का glass हो, फूल हो, या जंगल की race… हर कहानी का अलग cartoon.'],
  [/\bBas ek chhoti si kahani socho…/gi, 'बस एक छोटी सी कहानी सोचो…'],
  [/\bClaude se script aur characters banwao…/gi, 'Claude से script और characters बनवाओ…'],
  [/\bvoiceover daalo… aur poori animated reel ready!/gi, 'voiceover डालो… और पूरी animated reel ready!'],
  [/\bIski poori skill ready hai… seedha aapke DM mein\./gi, 'इसकी पूरी skill ready है… सीधा आपके DM में.'],
  [/\bStep 1: Ek chhoti si kahani ya seekh socho\./gi, 'Step एक: एक छोटी सी कहानी या सीख सोचो.'],
  [/\bStep 2: Claude se scene-by-scene script aur characters banwao\./gi, 'Step दो: Claude से scene-by-scene script और characters बनवाओ.'],
  [/\bStep 3: Voiceover daalo… aur poori animated reel ready\./gi, 'Step तीन: Voiceover डालो… और पूरी animated reel ready.'],
  [/\bTum kis baat pe kahani banaoge\? Dosti, pyaar ya mehnat\?/gi, 'तुम किस बात पे कहानी बनाओगे? दोस्ती, प्यार या मेहनत?'],
  [/\bIski poori step-by-step skill ready hai… aur har copy se meri scooty ka safar ek kadam aage badhta hai\./gi, 'इसकी पूरी step-by-step skill ready है… और हर copy से मेरी scooty का सफ़र एक क़दम आगे बढ़ता है.'],
  [/\bTeen… ye reel us dost ko bhejo jo hamesha kahaniyan sunata hai\./gi, 'तीन… ये reel उस दोस्त को भेजो जो हमेशा कहानियाँ सुनाता है.'],
  [/\bChaar… comment mein kuch bhi likho, DM mein skill milegi!/gi, 'चार… comment में कुछ भी लिखो, DM में skill मिलेगी!'],
  [/\bKal maine poocha tha\.\.\. total kitna hoga\?/gi, 'कल मैंने पूछा था... total कितना होगा?'],
  [/\bJawab hai\.\.\. ₹17! Aur bilkul sahi guess kiya\.\.\. Uzair ji ne! Badhai ho!/gi, 'जवाब है... सत्रह रुपये! और बिल्कुल सही guess किया... उज़ैर जी ने! बधाई हो!'],
  [/\bBheru ji ne ₹500 bola\.\.\. dua karo wo bhi sach ho jaaye!/gi, 'भेरू जी ने पाँच सौ रुपये बोला... दुआ करो वो भी सच हो जाये!'],
  [/\bAur ye ₹17 tak pahunchne mein Rupam ji ne ₹3 diye! Shukriya!/gi, 'और ये सत्रह रुपये तक पहुँचने में रूपम जी ने तीन रुपये दिये! शुक्रिया!'],
  [/\bChhoti raqam hai\.\.\. par himmat badi hai!/gi, 'छोटी रकम है... पर हिम्मत बड़ी है!'],
  [/\bAb ek naya sawaal\.\.\. meri scooty ka naam kya rakhein\?/gi, 'अब एक नया सवाल... मेरी scooty का नाम क्या रखें?'],
  [/\bComment mein apna naam likho! Sabse mazedaar naam pinned comment mein\.\.\. aur wahi scooty par likhunga!/gi, 'Comment में अपना नाम लिखो! सबसे मज़ेदार नाम pinned comment में... और वही scooty पर लिखूँगा!'],
  [/\bSaath dena ho toh QR screen par hai\.\.\. nahi toh sirf naam suggest kar do!/gi, 'साथ देना हो तो QR screen पर है... नहीं तो सिर्फ़ नाम suggest कर दो!'],
  [/\bKal Day 9\.\.\. follow karo, miss mat karna!/gi, 'कल Day नौ... follow करो, miss मत करना!'],
  [/\bHumne Dekisugi ko paanch baar galat samjha\./gi, 'हमने देकिसुगी को पाँच बार ग़लत समझा.'],
  [/\bEk\. Humne socha wo paida hi genius hai\./gi, 'एक. हमने सोचा वो पैदा ही genius है.'],
  [/\bPar wo raat ko sabse der tak padhta, aur subah sabse pehle uthta tha\. Uske har number ke peeche… mehnat thi\./gi, 'पर वो रात को सबसे देर तक पढ़ता, और सुबह सबसे पहले उठता था. उसके हर number के पीछे… मेहनत थी.'],
  [/\bDo\. Humne socha uski life ekdum perfect hai\./gi, 'दो. हमने सोचा उसकी life एकदम perfect है.'],
  [/\bPar sabko usse sirf pehla number chahiye tha\. Galti karne ki… ijaazat hi nahi thi\./gi, 'पर सबको उससे सिर्फ़ पहला number चाहिए था. ग़लती करने की… इजाज़त ही नहीं थी.'],
  [/\bTeen\. Humne socha wo ghamandi hoga\./gi, 'तीन. हमने सोचा वो घमंडी होगा.'],
  [/\bPar usne kabhi apne number ka dhindhora nahi peeta\. Wo Nobita ko bhi… bina hase padhata tha\./gi, 'पर उसने कभी अपने number का ढिंढोरा नहीं पीटा. वो नोबिता को भी… बिना हँसे पढ़ाता था.'],
  [/\bChaar\. Humne socha wo Nobita ka rival hai, Shizuka ko chheen lega\./gi, 'चार. हमने सोचा वो नोबिता का rival है, शिज़ुका को छीन लेगा.'],
  [/\bPar jab Shizuka ne Nobita ko chuna, Dekisugi ne shikayat nahi ki\. Bas… muskuraya\./gi, 'पर जब शिज़ुका ने नोबिता को चुना, देकिसुगी ने शिकायत नहीं की. बस… मुस्कुराया.'],
  [/\bAur paanch\. Humne socha wo Nobita ko loser samajhta hai\./gi, 'और पाँच. हमने सोचा वो नोबिता को loser समझता है.'],
  [/\bPar shaadi se pehle ki raat, sabke saamne, usne kaha… Nobita ki sabse badi khoobi ye hai ki wo dusron ka dard mehsoos karta hai\./gi, 'पर शादी से पहले की रात, सबके सामने, उसने कहा… नोबिता की सबसे बड़ी ख़ूबी ये है कि वो दूसरों का दर्द महसूस करता है.'],
  [/\bDekisugi perfect nahi tha\. Wo bas ek aisa ladka tha jo jeet kar bhi dusron ki khushi pe muskurata tha\./gi, 'देकिसुगी perfect नहीं था. वो बस एक ऐसा लड़का था जो जीत कर भी दूसरों की ख़ुशी पे मुस्कुराता था.'],
  [/\bAur hum use bas… topper kehte reh gaye\./gi, 'और हम उसे बस… topper कहते रह गये.'],
  [/\bDekisugi\b/gi, 'देकिसुगी'],
  [/\bNobita\b/gi, 'नोबिता'],
  [/\bShizuka\b/gi, 'शिज़ुका'],
  [/\bBina camera, bina editor… ye reel AI ne banayi!/gi, 'बिना camera, बिना editor… ये reel AI ने बनाई!'],
  [/\b91,000 logon ne dekhi/gi, 'इक्यानवे हज़ार लोगों ने देखी'],
  [/\baur bahut logon ne poocha: "Kaise\?"/gi, 'और बहुत लोगों ने पूछा: "कैसे?"'],
  [/\bStep 1: Apni pasand ki do-teen reels Claude ko dikhao\./gi, 'Step एक: अपनी पसंद की दो-तीन reels Claude को दिखाओ.'],
  [/\bStep 2: Usse Hinglish script likhwao\./gi, 'Step दो: उससे Hinglish script लिखवाओ.'],
  [/\bStep 3: Voiceover daalo, aur Claude se poora video banwao\./gi, 'Step तीन: Voiceover डालो, और Claude से पूरा video बनवाओ.'],
  [/\bTum kis cheez ka reel banaoge\? Business, study ya meme\?/gi, 'तुम किस चीज़ का reel बनाओगे? Business, study या meme?'],
  [/\bPoora step-by-step guide ready hai… aur har copy mujhe scooty ke ek kadam aur paas le jaati hai\./gi, 'पूरा step-by-step guide ready है… और हर copy मुझे scooty के एक क़दम और पास ले जाती है.'],
  [/\bEk… follow karo\./gi, 'एक… follow करो.'],
  [/\bDo… like karo\./gi, 'दो… like करो.'],
  [/\bTeen… ye reel us dost ko bhejo jo reels shuru karna chahta hai\./gi, 'तीन… ये reel उस दोस्त को भेजो जो reels शुरू करना चाहता है.'],
  [/\bChaar… comment mein kuch bhi likho, DM mein guide milega!/gi, 'चार… comment में कुछ भी लिखो, DM में guide मिलेगा!'],
  [/\bEk pathar pe paani ki ek boond giraao…/gi, 'एक पत्थर पे पानी की एक बूँद गिराओ…'],
  [/\bkuch nahi hota\./gi, 'कुछ नहीं होता.'],
  [/\bDoosri boond… phir bhi kuch nahi\./gi, 'दूसरी बूँद… फिर भी कुछ नहीं.'],
  [/\bLog bolenge — "Bas ek boond se kya hoga\?"/gi, 'लोग बोलेंगे — "बस एक बूँद से क्या होगा?"'],
  [/\bLekin wahi boond roz girti rahe…/gi, 'लेकिन वही बूँद रोज़ गिरती रहे…'],
  [/\btoh ek din… pathar mein bhi raasta ban jaata hai\./gi, 'तो एक दिन… पत्थर में भी रास्ता बन जाता है.'],
  [/\bThik usi tarah — Day 7 hai, aur mere paas aaye hain sirf ₹14 rupaye\./gi, 'ठीक उसी तरह — Day सात है, और मेरे पास आये हैं सिर्फ़ चौदह रुपये.'],
  [/\bHaan, boondein chhoti hain…/gi, 'हाँ, बूँदें छोटी हैं…'],
  [/\bpar girna band nahi hui\./gi, 'पर गिरना बंद नहीं हुई.'],
  [/\bYe boondein ek scooty tak pahunchni hain — taaki delivery job karke apne pairon pe khada ho sakoon\./gi, 'ये बूँदें एक scooty तक पहुँचनी हैं — ताकि delivery job करके अपने पैरों पे खड़ा हो सकूँ.'],
  [/\bAb aapki baari — comment mein ek emoji chhodo:/gi, 'अब आपकी बारी — comment में एक emoji छोड़ो:'],
  [/💧 matlab "aaj ki boond main hoon",/gi, 'Drop वाला emoji मतलब, "आज की बूँद मैं हूँ",'],
  [/🪨 matlab "abhi nahi, par share zaroor karunga\."/gi, 'पत्थर वाला emoji मतलब, "अभी नहीं, पर share ज़रूर करूँगा."'],
  [/\bDekhte hain kal tak kitne 💧 girte hain!/gi, 'देखते हैं कल तक कितने drops गिरते हैं!'],
  [/\bQR screen pe hai, UPI ID bio aur pinned comment mein\./gi, 'QR screen पे है, UPI ID bio और pinned comment में.'],
  [/💧/g, 'drop'],
  [/🪨/g, 'पत्थर'],
  [/\bDay 5\b/gi, 'Day पाँच'],
  [/\bDay 7\b/gi, 'Day सात'],
  [/\bDay 9\b/gi, 'Day नौ'],
  [/\bDay 14\b/gi, 'Day चौदह'],
  [/\bDay 20\b/gi, 'Day बीस'],
  [/₹2,147\.29/g, 'दो हज़ार एक सौ सैंतालीस रुपये उनतीस पैसे'],
  [/₹500\b/g, 'पाँच सौ रुपये'],
  [/₹27\b/g, 'सत्ताईस रुपये'],
  [/₹23\b/g, 'तेईस रुपये'],
  [/₹22\b/g, 'बाईस रुपये'],
  [/₹21\b/g, 'इक्कीस रुपये'],
  [/₹17\b/g, 'सत्रह रुपये'],
  [/₹14(\s+rupaye)?\b/gi, 'चौदह रुपये'],
  [/₹13\b/g, 'तेरह रुपये'],
  [/₹6\b/g, 'छह रुपये'],
  [/₹5\b/g, 'पाँच रुपये'],
  [/₹4\b/g, 'चार रुपये'],
  [/₹3\b/g, 'तीन रुपये'],
  [/₹1\b/g, 'एक रुपया'],
  [/₹50,000\b/g, 'पचास हज़ार रुपये'],
  [/\bPapa\b/gi, 'पापा'],
  [/\bBeta\b/gi, 'बेटा'],
  [/\bmangaun\b/gi, 'मँगाऊँ'],
  [/\bmangayein\b/gi, 'मँगवायें'],
  [/\bSirf छह रुपये mein ek chai bhi nahi aati\.\.\. par is छह रुपये ne mujhe neend nahi aane di!/gi, 'सिर्फ़ छह रुपये में एक चाय भी नहीं आती... पर इस छह रुपये ने मुझे नींद नहीं आने दी!'],
  [/\bAap batao\.\.\. छह रुपये mein aap kya khareed lete\? Comment mein likho!/gi, 'आप बताओ... छह रुपये में आप क्या ख़रीद लेते? Comment में लिखो!'],
  [/\bAap paanchon ka bharosa abhi bhi saath hai\.\.\. thank you!/gi, 'आप पाँचों का भरोसा अभी भी साथ है... thank you!'],
  [/पचास हज़ार रुपये ka safar\.\.\. abhi छह रुपये pe\./gi, 'पचास हज़ार रुपये का सफ़र... अभी छह रुपये पे.'],
  [/\bSirf ₹6 mein ek chai bhi nahi aati\.\.\. par is ₹6 ne mujhe neend nahi aane di!/gi, 'सिर्फ़ छह रुपये में एक चाय भी नहीं आती... पर इस छह रुपये ने मुझे नींद नहीं आने दी!'],
  [/\bAap batao\.\.\. ₹6 mein aap kya khareed lete\? Comment mein likho!/gi, 'आप बताओ... छह रुपये में आप क्या ख़रीद लेते? Comment में लिखो!'],
  [/₹50,000 ka safar\.\.\. abhi ₹6 pe\./gi, 'पचास हज़ार रुपये का सफ़र... अभी छह रुपये पे.'],
  [/\bSaath dena ho toh QR screen par hai\.\.\. UPI ID bio aur pinned comment mein\./gi, 'साथ देना हो तो QR screen पर है... UPI ID bio और pinned comment में.'],
  [/\bNahi kar sakte, toh ek comment bhi bahut hai!/gi, 'नहीं कर सकते, तो एक comment भी बहुत है!'],
  [/\bKal sabse mazedaar jawab padhunga! Follow karo, miss mat karna!/gi, 'कल सबसे मज़ेदार जवाब पढूँगा! Follow करो, miss मत करना!'],
  [/\bDoston, ek naya challenge shuru ho raha hai!/gi, 'दोस्तों, एक नया challenge शुरू हो रहा है!'],
  [/\bMera target hai\b/gi, 'मेरा target है'],
  [/\bAur kyun chahiye\?/gi, 'और क्यूँ चाहिए?'],
  [/\bnaya phone chahiye, online class ke liye, aur kabhi kabhar gaming ke liye\./gi, 'नया phone चाहिए, online class के लिए, और कभी कभार gaming के लिए.'],
  [/\bWaise aap batao, ₹20,000 mein kaunsa phone best rahega\? Comment mein apni choice zaroor batana!/gi, 'वैसे आप बताओ, 20,000 रुपये में कौनसा phone best रहेगा? Comment में अपनी choice ज़रूर बताना!'],
  [/\bFollow kar lo, aur comment mein batao\.\.\. kya hum ye challenge jeet paayenge\?/gi, 'Follow कर लो, और comment में बताओ... क्या हम ये challenge जीत पायेंगे?'],
  [/\bPhone ki keemat\b/gi, 'Phone की क़ीमत'],
  [/\bYe challenge 60 din ka hai\./gi, 'ये challenge 60 दिन का है.'],
  [/\bleni hai, taaki main delivery job kar sakun, aur apni mehnat se kamaun\./gi, 'लेनी है, ताकि मैं delivery job कर सकूँ, और अपनी मेहनत से कमाऊँ.'],
  [/\bScooty ki keemat\b/gi, 'Scooty की क़ीमत'],
  [/\bhai, proof screen pe dekh lo\./gi, 'है, proof screen पे देख लो.'],
  [/\bPehla goal chhota hai: sirf\b/gi, 'पहला goal छोटा है: सिर्फ़'],
  [/\bHar din main update dunga, kitna aaya aur kisne diya\./gi, 'हर दिन मैं update दूँगा, कितना आया और किसने दिया.'],
  [/\bQR screen pe hai, aur ID bio aur pinned comment mein hai\./gi, 'QR screen पे है, और ID bio और pinned comment में है.'],
  [/\bContribute karo ya share karo, dono se madad hogi\./gi, 'Contribute करो या share करो, दोनों से मदद होगी.'],
  [/\bKal bataunga pehle din kitna aaya!/gi, 'कल बताऊँगा पहले दिन कितना आया!'],
  [/\bDoston, pehle donation aa gaye! Celebration time!/gi, 'दोस्तों, पहले donation आ गए! Celebration time!'],
  [/\baur total ho gaya ₹6\b/gi, 'और total हो गया... छह रुपये'],
  [/\bAkash\.\.\. Hania\.\.\. Kamaljit\.\.\. Farman\.\.\. Kavish\.\.\. thank you!/gi, 'आकाश... हानिया... कमलजीत... फ़रमान... कवीश... thank you!'],
  [/\bAap paanchon ne meri himmat badha di!/gi, 'आप पाँचों ने मेरी हिम्मत बढ़ा दी!'],
  [/\bChhoti rakam hi sahi\.\.\. par mere liye ye bharosa hai\./gi, 'छोटी रकम ही सही... पर मेरे लिए ये भरोसा है.'],
  [/\bGoal ₹50,000\b/gi, 'Goal... पचास हज़ार रुपये'],
  [/\bPehla milestone ₹5,000\.\.\. ab sirf ₹4,994 baaki\./gi, 'पहला milestone पाँच हज़ार रुपये... अब सिर्फ़ चार हज़ार नौ सौ चौरानवे रुपये बाक़ी.'],
  [/\bAur ek baat\.\.\. agar aap aisi video banane ke liye Claude ki skill chahte ho\.\.\./gi, 'और एक बात... अगर आप ऐसी video बनाने के लिए Claude की skill चाहते हो...'],
  [/\btoh ye reel mujhe send karo\./gi, 'तो ये reel मुझे send karo.'],
  [/\bChalo doston, kal Day 5 mein milte hain\.\.\. tab tak ke liye, bye bye!/gi, 'चलो दोस्तों, कल Day 5 में मिलते हैं... तब तक के लिए, bye bye!'],
  [/\bYe fundraiser reel Claude ne banayi hai\b/gi, 'ये fundraiser reel Claude ने बनाई है'],
  [/\baur aap bhi bana sakte ho, sirf 4 steps mein\b/gi, 'और आप भी बना सकते हो, सिर्फ़ चार steps में'],
  [/\bPehle sample ya reference jama karo\b/gi, 'पहले sample या reference जमा करो'],
  [/\bJo reels aapko pasand hain, unke screenshots, apna character aur QR\.\.\. ye sab Claude ko do\b/gi, 'जो reels आपको पसंद हैं, उनके screenshots, अपना character और QR... ये सब Claude को दो'],
  [/\bPhir ek example reel do\b/gi, 'फिर एक example reel दो'],
  [/\bMaine apni reel di, taaki Claude style samajh jaye\b/gi, 'मैंने अपनी reel दी, ताकि Claude style समझ जाये'],
  [/\bAb apna goal batao\b/gi, 'अब अपना goal बताओ'],
  [/\bKitna chahiye, kitne din ka challenge\.\.\. Claude script ready kar dega\b/gi, 'कितना चाहिए, कितने दिन का challenge... Claude script ready कर देगा'],
  [/\bScript se voiceover generate karo, aur Claude ko bolo\.\.\. isse mp4 bana do\b/gi, 'Script से voiceover generate करो, और Claude को बोलो... इसे MP4 बना दो'],
  [/\bAur bas\.\.\. reel ready\b/gi, 'और बस... reel ready'],
  [/\bPichli reel mein automation ki wajah se bahut logon ko link nahi mila\.\.\. uske liye sorry\b/gi, 'पिछली reel में automation की वजह से बहुत लोगों को link नहीं मिला... उसके लिए sorry'],
  [/\bLink chahiye\? Mujhe follow karo\.\.\. aur is reel pe comment karo\b/gi, 'Link चाहिए? मुझे follow करो... और इस reel पे comment करो'],
  [/\bLink aapko mil jayega\b/gi, 'Link आपको मिल जाएगा'],
  [/\bDo din\. Ek bhi rupaya nahi aaya\b/gi, 'दो दिन. एक भी रुपया नहीं आया'],
  [/\bToh kya main ye challenge chhod dun\b/gi, 'तो क्या मैं ये challenge छोड़ दूँ'],
  [/\bKal raat bahut der tak yahi sochta raha\b/gi, 'कल रात बहुत देर तक यही सोचता रहा'],
  [/\bPhir samajh aaya\.\.\. chhodna aasaan hai\b/gi, 'फिर समझ आया... छोड़ना आसान है'],
  [/\bPar maine challenge 30 din ka liya hai\.\.\. do din ka nahi\b/gi, 'पर मैंने challenge 30 दिन का लिया है... दो दिन का नहीं'],
  [/\bmeri delivery job ke liye scooty\b/gi, 'मेरी delivery job के लिए scooty'],
  [/\bAgar mera safar achha lag raha hai\.\.\. toh chhota sa saath de dena\b/gi, 'अगर मेरा सफ़र अच्छा लग रहा है... तो छोटा सा साथ दे देना'],
  [/\bNahi kar sakte, toh reel share kar dena\b/gi, 'नहीं कर सकते, तो reel share कर देना'],
  [/\bAur haan, main kabhi PIN ya OTP nahi maangta\b/gi, 'और हाँ, मैं कभी PIN या OTP नहीं माँगता'],
  [/\bKal Day 4! Dekhte hain pehla donation aata hai ya nahi\b/gi, 'कल Day 4! देखते हैं पहला donation आता है या नहीं'],
  [/\bFollow karo, taaki miss na ho\b/gi, 'Follow करो, ताकि miss ना हो'],
  [/\bYe reel dekhi\b/gi, 'ये reel देखी'],
  [/\bYe maine apne fundraiser ke liye banayi hai\b/gi, 'ये मैंने अपने fundraiser के लिए बनाई है'],
  [/\bAur isme na koi editor laga, na animator\b/gi, 'और इसमें ना कोई editor लगा, ना animator'],
  [/\bsirf Claude\b/gi, 'सिर्फ़ Claude'],
  [/\bAaj main dikhata hoon, bilkul aisi reel kaise banti hai\b/gi, 'आज मैं दिखाता हूँ, बिल्कुल ऐसी reel कैसे बनती है'],
  [/\bClaude kholo, aur meri skill lagao\b/gi, 'Claude खोलो, और मेरी skill लगाओ'],
  [/\bIsme fundraising reel ka poora formula pehle se hai\b/gi, 'इसमें fundraising reel का पूरा formula पहले से है'],
  [/\bBas apni situation likho\b/gi, 'बस अपनी situation लिखो'],
  [/\bJaise\.\.\./gi, 'जैसे...'],
  [/\bDay 2 hai, kal zero donation aaya, thoda sad moment chahiye\b/gi, 'Day 2 है, कल zero donation आया, थोड़ा sad moment चाहिए'],
  [/\bClaude hook se closer tak poora script de dega\b/gi, 'Claude hook से closer तक पूरा script दे देगा'],
  [/\bUs script ko apni awaaz mein record karo, ya\b/gi, 'उस script को अपनी आवाज़ में record करो, या'],
  [/\bse voiceover banao\b/gi, 'से voiceover बनाओ'],
  [/\bVoiceover aur apna QR Claude ko do\b/gi, 'Voiceover और अपना QR Claude को दो'],
  [/\bWo captions, character animation aur sound effects laga ke seedha mp4 bana dega\b/gi, 'वो captions, character animation और sound effects लगा के सीधा mp4 बना देगा'],
  [/\bEk baar dekh lena, aur kahin caption late lage, toh bol dena\b/gi, 'एक बार देख लेना, और कहीं caption late लगे, तो बोल देना'],
  [/\bwo theek kar dega\b/gi, 'वो ठीक कर देगा'],
  [/\bYe skill chahiye\b/gi, 'ये skill चाहिए'],
  [/\bBas do kaam\. Mujhe follow karo\b/gi, 'बस दो काम. मुझे follow करो'],
  [/\baur is reel pe comment karo\b/gi, 'और इस reel पे comment करो'],
  [/\bMain aapko bhej dunga\b/gi, 'मैं आपको भेज दूँगा'],
  [/\bAur haan\.\.\. goal sachcha rakhna, proof dikhana\. Log wahi support karte hain\b/gi, 'और हाँ... goal सच्चा रखना, proof दिखाना. लोग वही support करते हैं'],
  [/\bChalo, aaj hi apni reel banao\b/gi, 'चलो, आज ही अपनी reel बनाओ'],
  [/\bDoston\b/gi, 'दोस्तों'],
  [/\bKal Day 1 tha\b/gi, 'कल Day 1 था'],
  [/\baur kal ek bhi donation nahi aaya\b/gi, 'और कल एक भी donation नहीं आया'],
  [/\bSach bataun\b/gi, 'सच बताऊँ'],
  [/\bRaat ko jar ki taraf dekha\b/gi, 'रात को jar की तरफ़ देखा'],
  [/\bkhaali tha\b/gi, 'ख़ाली था'],
  [/\bThoda dil toot gaya tha\b/gi, 'थोड़ा दिल टूट गया था'],
  [/\bPhir ek baat yaad aayi\b/gi, 'फिर एक बात याद आई'],
  [/\bYeh challenge sirf ek din ka nahi hai\b/gi, 'यह challenge सिर्फ़ एक दिन का नहीं है'],
  [/\byeh poore 30 din ka hai\b/gi, 'यह पूरे 30 दिन का है'],
  [/\bmeri delivery job ke liye\b/gi, 'मेरी delivery job के लिए'],
  [/\bPehla milestone sirf\b/gi, 'पहला milestone सिर्फ़'],
  [/\bka hai\b/gi, 'का है'],
  [/\bPehla din hamesha sabse mushkil hota hai\b/gi, 'पहला दिन हमेशा सबसे मुश्किल होता है'],
  [/\bKyunki abhi bahut se log mujhe jaante hi nahi hain\b/gi, 'क्यूँकि अभी बहुत से लोग मुझे जानते ही नहीं हैं'],
  [/\bToh chalo, aaj ka update dekhte hain\b/gi, 'तो चलो, आज का update देखते हैं'],
  [/\bAb tak kul jama hue\b/gi, 'अब तक कुल जमा हुए'],
  [/\bAaj ke\b/gi, 'आज के'],
  [/\bbhai, poore\b/gi, 'भाई, पूरे'],
  [/\btumne meri himmat badha di\b/gi, 'तुमने मेरी हिम्मत बढ़ा दी'],
  [/\bQR screen par hai\b/gi, 'QR screen पर है'],
  [/\bUPI ID bio aur pinned comment mein\b/gi, 'UPI ID bio और pinned comment में'],
  [/\bContribute nahi kar sakte\b/gi, 'Contribute नहीं कर सकते'],
  [/\bKoi baat nahi, reel share kar do\b/gi, 'कोई बात नहीं, reel share कर दो'],
  [/\bEk share bhi bahut bada support hai\b/gi, 'एक share भी बहुत बड़ा support है'],
  [/\bAur yaad rakhna, main kisi se\b/gi, 'और याद रखना, मैं किसी से'],
  [/\bya OTP nahi maangta, na koi aur maangega\b/gi, 'या OTP नहीं माँगता, ना कोई और माँगेगा'],
  [/\bGir jaana kamzori nahi hoti\b/gi, 'गिर जाना कमज़ोरी नहीं होती'],
  [/\bruk jaana hoti hai\b/gi, 'रुक जाना होती है'],
  [/\bAaj zero hai, toh kal ek hoga\b/gi, 'आज zero है, तो कल एक होगा'],
  [/\bKal ek hai, toh parso do\b/gi, 'कल एक है, तो परसों दो'],
  [/\bEk ek rupaya, ek ek share\b/gi, 'एक एक रुपया, एक एक share'],
  [/\byehi meri scooty ke pahiye banenge\b/gi, 'यही मेरी scooty के पहिये बनेंगे'],
  [/\bMain 30 din tak nahi rukunga\b/gi, 'मैं 30 दिन तक नहीं रुकूँगा'],
  [/\bAap bhi apne goal ke liye mat rukna\b/gi, 'आप भी अपने goal के liye मत रुकना'],
  [/\bKal Day 3 mein milte hain\b/gi, 'कल Day 3 में मिलते हैं'],
  [/\baaj se main\b/gi, 'आज से मैं'],
  [/\bek naya\b/gi, 'एक नया'],
  [/\bkar raha hoon\b/gi, 'कर रहा हूँ'],
  [/\baur mera\b/gi, 'और मेरा'],
  [/\bhai\.\.\./gi, 'है...'],
  [/\bpachaas hazaar rupaye\b/gi, 'पचास हज़ार रुपये'],
  [/\bcollect karna\b/gi, 'कलेक्ट करना'],
  [/\blekin sawaal hai\b/gi, 'लेकिन सवाल है'],
  [/\bmujhe\b/gi, 'मुझे'],
  [/\bkyun chahiye\b/gi, 'क्यूँ चाहिए'],
  [/\bek scooty leni hai\b/gi, 'एक scooty लेनी है'],
  [/\baur sirf ghoomne ke liye nahi\b/gi, 'और सिर्फ़ घूमने के लिए नहीं'],
  [/\bmera plan hai\b/gi, 'मेरा plan है'],
  [/\bek delivery job start karne ka\b/gi, 'एक delivery job start करने का'],
  [/\blekin uske liye\b/gi, 'लेकिन उसके लिए'],
  [/\bapni scooty ki zaroorat hai\b/gi, 'अपनी scooty की ज़रूरत है'],
  [/\bmain chahta hoon ki\b/gi, 'मैं चाहता हूँ कि'],
  [/\bapni mehnat se khud\b/gi, 'अपनी मेहनत से ख़ुद'],
  [/\bkarn[ae] start kar sakun\b/gi, 'करना start कर सकूँ'],
  [/\byeh dekho\b/gi, 'यह देखो'],
  [/\bscooty ki\b/gi, 'scooty की'],
  [/\bpoora breakup screen par hai\b/gi, 'पूरा breakup screen पर है'],
  [/\bisliye maine decide kiya hai ki\b/gi, 'इसलिए मैंने decide किया है कि'],
  [/\bmain aap sabke saamne\b/gi, 'मैं आप सबके सामने'],
  [/\bapni fundraising journey document karunga\b/gi, 'अपनी fundraising journey document करूँगा'],
  [/\baur pehla milestone sirf\b/gi, 'और पहला milestone सिर्फ़'],
  [/\brupaye ka hai\b/gi, 'रुपये का है'],
  [/\bmain har din update share karunga ki\b/gi, 'मैं हर दिन update share करूँगा कि'],
  [/\bkitne paise collect hue\b/gi, 'कितने पैसे collect हुए'],
  [/\bkisne support kiya\b/gi, 'किसने support किया'],
  [/\baur hum apne goal se kitne close hain\b/gi, 'और हम अपने goal से कितने close हैं'],
  [/\bagar aap meri is journey ka hissa banna chahte hain\b/gi, 'अगर आप मेरी इस journey का हिस्सा बनना चाहते हैं'],
  [/\btoh aapka chhota sa contribution bhi helpful hoga\b/gi, 'तो आपका छोटा सा contribution भी helpful होगा'],
  [/\bscreen par hai aur copy karne ke liye\b/gi, 'screen पर है और copy करने के लिए'],
  [/\bbio aur pinned comment mein mil jayegi\b/gi, 'bio और pinned comment में मिल जाएगी'],
  [/\baur agar contribute nahi kar sakte\b/gi, 'और अगर contribute नहीं कर सकते'],
  [/\btoh reel share karke support zaroor karna\b/gi, 'तो reel share करके support ज़रूर करना'],
  [/\bhum sab milkar is goal ko kitne din mein achieve kar paate hain\b/gi, 'हम सब मिलकर इस goal को कितने दिन में achieve कर पाते हैं'],
  [/\bkal bataunga pehle din kitna aaya\b/gi, 'कल बताऊँगा पहले दिन कितना आया'],
  [/₹(\d[\d,]*)/g, '$1 रुपये'],
  [/₹/g, 'रुपये '],
  [/\brupaye\b/gi, 'रुपये'],
  [/रुपये\s+रुपये/g, 'रुपये'],
  [/\bMujhe\b/gi, 'मुझे'],
  [/\bek scooty\b/gi, 'एक scooty'],
  [/\bhain\b/gi, 'हैं'],
  [/\bhai\b/gi, 'है'],
  [/\baur\b/gi, 'और'],
  [/\bmein\b/gi, 'में'],
  [/\bpar\b/gi, 'पर'],
  [/\bse\b/gi, 'से'],
  [/\bka\b/gi, 'का'],
  [/\bki\b/gi, 'की'],
  [/\bke\b/gi, 'के'],
  [/\bko\b/gi, 'को'],
];

const DELIVERY_TAG_NAMES = new Set([
  'excited',
  'energetic',
  'short pause',
  'pause',
  'long pause',
  'beat',
  'curious',
  'conversational',
  'serious',
  'determined',
  'emphasis',
  'warm',
  'encouraging',
  'confident',
  'sad',
  'sighs',
  'soft',
  'softer',
  'hopeful',
  'calm',
  'slow',
  'slower',
  'normal pace',
  'building',
  'light laugh',
  'sincere',
  'playful',
  'a little playful',
  'upbeat',
  'deep',
  'deep voice',
  'papa',
]);

function extractDeliveryTagParts(inner: string): string[] | null {
  const parts = inner
    .split(/,|\bthen\b|\band\b/i)
    .map((p) =>
      p
        .trim()
        .toLowerCase()
        .replace(/^(a little|very|slightly|super|really)\s+/i, '')
    )
    .filter(Boolean);
  if (parts.length > 0 && parts.every((p) => DELIVERY_TAG_NAMES.has(p))) {
    return parts;
  }
  return null;
}

interface ScriptBeatSegment {
  speaker: string | null;
  text: string;
  cue: string | null;
  styleHint: string;
}

const CUE_DIRECTION_MAP: Record<string, string> = {
  excited: 'High-energy, punchy excitement with crisp emphasis on key words and numbers',
  energetic: 'Upbeat, bright creator energy, punchy and engaging',
  serious: 'Grounded, earnest seriousness with firm clear emphasis on numbers',
  soft: 'Warm, tender, sincere close-mic softness without dragging',
  softer: 'Noticeably softer, intimate, gentle close-mic tenderness',
  sad: 'Vulnerable, quietly emotional honesty, sincere and relatable',
  curious: 'Engaging, playful upward inflection inviting viewer curiosity',
  hopeful: 'Warm rising optimism and genuine conviction',
  warm: 'Friendly, heartfelt closeness and appreciation',
  determined: 'Resolute, confident young creator determination',
  confident: 'Assured, forward, punchy creator authority',
  conversational: 'Casual, friendly Hinglish storytelling like talking to a friend',
  emphasis: 'Strong vocal stress on key words and figures',
  encouraging: 'Warm, motivating encouragement',
  calm: 'Grounded, composed, close-mic intimacy with steady control',
  slow: 'Slightly measured, deliberate pacing with clear word separation',
  slower: 'Deliberately slower, reflective emotional cadence',
  'normal pace': 'Natural, steady conversational storytelling pace',
  building: 'Gradually rising momentum, vocal lift, and hopeful intensity',
  'light laugh': 'Gentle amused chuckle and warm smile in the voice',
  sincere: 'Deeply honest, heartfelt, grounded young creator sincerity',
  playful: 'Light, smiling, interactive creator tone inviting comments',
  'a little playful': 'Subtly playful, intriguing smile in the tone',
  upbeat: 'Bright, crisp, clear forward energy on the call to action',
};

function isDeepCharacterSpeaker(speaker: string): boolean {
  return /^(papa|dad|father|uncle|boss|elder|champak\s*chacha|chacha|dada|nana|person\s*2|speaker\s*2)$/i.test(
    speaker.trim()
  );
}

function normalizeCanonicalSpeaker(rawSpeaker: string): string {
  const trimmed = rawSpeaker.trim();
  if (/^(champak\s+chacha|chacha)$/i.test(trimmed)) {
    return 'Champak Chacha';
  }
  return trimmed
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function parseTaggedScript(
  rawScript: string,
  applyHinglishPhonetics: boolean,
  continuousFlow: boolean
): {
  spokenText: string;
  detectedCues: string[];
  beats: ScriptBeatSegment[];
  speakers: string[];
  isMultiSpeaker: boolean;
} {
  const cues = new Set<string>();
  const lines = rawScript.split(/\r?\n/);
  const processedLines: string[] = [];
  const beats: ScriptBeatSegment[] = [];
  let pendingLineCues: string[] = [];
  let pendingPapaQuote = false;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    // Skip standalone parenthetical clip/edit notes, title duration lines, or section headers like "[STAKES]"
    if (
      /^\([^)]+\)$/.test(trimmed) ||
      /^.+\(\s*~?\d+\s*(?:sec|s|min)\s*\)$/i.test(trimmed) ||
      /^\[(?:STAKES|BIG QUESTION|HEAD FAKE|RE-HOOK\s*\d*|HOOK|INTRO|BODY|OUTRO|CTA|CLOSER|SETUP|PAYOFF)\]$/i.test(
        trimmed
      ) ||
      /^[A-Z][A-Z0-9\s-]{1,40}\([^)]*(?:sec|s|min)\)$/i.test(trimmed) ||
      /^(?:STAKES|BIG QUESTION|HEAD FAKE|RE-HOOK\s*\d*|HOOK|INTRO|BODY|OUTRO|CTA|CLOSER|SETUP|PAYOFF)\b(?:\s*\([^)]*\))?:?$/i.test(
        trimmed
      )
    ) {
      continue;
    }

    const lineWithoutEndPrefix = trimmed.replace(/^End\s+text\s*:\s*/i, '').trim();

    // Detect dialogue speaker turn prefix BEFORE normalization & phonetics (e.g. "Papa: ...", "Raju: ...", "Champak Chacha: ...")
    const speakerMatch =
      lineWithoutEndPrefix.match(
        /^(Papa|Dad|Father|Mom|Mummy|Champak\s+Chacha|Chacha|Chachi|Dada|Dadi|Nana|Nani|Raju|Teacher|Masterji|Dost|Bhai|Tum|Me|Zaid|Main|Narrator|Host|Guest|Person\s*\d+|Speaker\s*\d+)\s*:\s*(.+)$/i
      ) || lineWithoutEndPrefix.match(/^([A-Z][a-z]{1,14}(?:\s+[A-Z][a-z]{1,14})?)\s*:\s*(\[.+\].*)$/);

    const rawSpeaker = speakerMatch?.[1]?.trim() ?? null;
    const canonicalSpeaker = rawSpeaker ? normalizeCanonicalSpeaker(rawSpeaker) : null;
    const lineBody = (speakerMatch?.[2] ?? lineWithoutEndPrefix).trim();

    // Normalize line-leading malformed tags missing "[" e.g. "excited] 19 steps..." or "curious, a little playful] ..."
    const normalizedTrimmed = lineBody.replace(/^([a-zA-Z, ]+)\]\s*/, (full, tagName: string) =>
      extractDeliveryTagParts(tagName) ? `[${tagName.trim()}] ` : full
    );

    const lineCues: string[] = [...pendingLineCues];
    const tagMatches = normalizedTrimmed.match(/\[([^\]]+)\]/g);
    if (tagMatches) {
      for (const tag of tagMatches) {
        const inner = tag.slice(1, -1).trim();
        const tagParts = extractDeliveryTagParts(inner);
        if (tagParts) {
          for (const part of tagParts) {
            cues.add(part);
            if (
              part !== 'short pause' &&
              part !== 'pause' &&
              part !== 'long pause' &&
              part !== 'beat' &&
              part !== 'sighs'
            ) {
              if (!lineCues.includes(part)) {
                lineCues.push(part);
              }
            }
          }
        }
      }
    }

    if (/^\[(short\s+|long\s+)?(pause|beat)\]$/i.test(normalizedTrimmed)) {
      if (!continuousFlow) {
        processedLines.push('...');
      }
      continue;
    }

    let cleanLine = normalizedTrimmed
      .replace(/\[(short\s+|long\s+)?(pause|beat)\]/gi, continuousFlow ? ', ' : '... ')
      .replace(/\[sighs\]/gi, continuousFlow ? '' : '... ')
      .replace(/\[([^\]]+)\]/g, (_full, inner: string) => {
        const trimmedInner = inner.trim();
        if (extractDeliveryTagParts(trimmedInner)) {
          return '';
        }
        return trimmedInner;
      })
      .replace(/\s+/g, ' ')
      .trim();

    // Standalone delivery-tag-only line (e.g. "[normal pace]" or "[long pause, then very soft and slow]")
    if (!cleanLine) {
      pendingLineCues = lineCues;
      continue;
    }

    pendingLineCues = [];

    if (cleanLine && applyHinglishPhonetics) {
      for (const [pattern, replacement] of HINGLISH_PHONETIC_MAP) {
        cleanLine = cleanLine.replace(pattern, replacement);
      }
    }

    if (cleanLine && continuousFlow) {
      cleanLine = cleanLine.replace(/(\.\.\.|…)\s*/g, ', ').replace(/,\s*,/g, ',').trim();
    }

    if (cleanLine) {
      const isDeepTagged =
        lineCues.includes('deep') ||
        lineCues.includes('deep voice') ||
        lineCues.includes('papa');
      const filteredCues = lineCues.filter(
        (c) => c !== 'deep' && c !== 'deep voice' && c !== 'papa'
      );
      const lineCue = filteredCues[0] ?? null;

      const buildHintsForLine = () => {
        const isHook = beats.length === 0;
        const isThankYou = /thank you|himmat badha|bharosa|shukriya/i.test(lineBody);
        const isCta = /\b(qr|upi|comment|follow|share|contribute|send karo|miss mat karna)\b/i.test(lineBody);

        const hints: string[] = [];
        if (isHook) {
          if (filteredCues.includes('excited') || filteredCues.includes('energetic')) {
            hints.push(
              'Opening hook line: faster and noticeably louder, high excitement, bright rising intonation at the end of the line, zero slow start'
            );
          } else {
            hints.push(
              'Opening hook line: magnetic, intimate storytelling presence with immediate clarity and zero dead air at the start'
            );
          }
        }
        for (const cuePart of filteredCues) {
          if (CUE_DIRECTION_MAP[cuePart]) {
            hints.push(CUE_DIRECTION_MAP[cuePart]);
          }
        }
        if (isThankYou) {
          hints.push(
            'Thank-you beat: warm, genuine, slightly slower heartfelt appreciation while reading names clearly one by one'
          );
        } else if (isCta) {
          hints.push('Call-to-action beat: excited, crisp, and very clear');
        }
        hints.push(
          'Make all numbers and key words clearly stronger and stressed; keep every pause short under 0.5 seconds, zero breathing sounds'
        );
        return hints.join('. ');
      };

      // Auto-split inline narrator + Papa quote lines like:
      // [curious] Papa ne puchha... "Beta, kitne paise hue?"
      // into narrator beat ("पापा ने पूछा,") + Papa deep-voice beat ("बेटा, कितने पैसे हुए?")
      const inlinePapaMatch = !canonicalSpeaker && !isDeepTagged
        ? cleanLine.match(
            /^((?:(?:फिर|Phir)\s+)?(?:पापा|Papa|Dad|Father)\s+(?:ने|ne)\s+(?:पूछा|कहा|बोला|puchha|pucha|kaha|bola)[^"“”]*?)([“"][^"“”]+[”"])\s*(.*)$/i
          )
        : null;

      if (inlinePapaMatch) {
        pendingPapaQuote = false;
        const leadInRaw = inlinePapaMatch[1].trim();
        const quotedRaw = inlinePapaMatch[2].replace(/^[“"]+|[”"]+$/g, '').trim();
        const trailingRaw = inlinePapaMatch[3]?.trim();

        if (leadInRaw) {
          processedLines.push(leadInRaw);
          beats.push({
            speaker: 'Zaid',
            text: leadInRaw,
            cue: lineCue,
            styleHint: buildHintsForLine(),
          });
        }
        if (quotedRaw) {
          processedLines.push(quotedRaw);
          beats.push({
            speaker: 'Papa',
            text: quotedRaw,
            cue: lineCue,
            styleHint: buildHintsForLine(),
          });
        }
        if (trailingRaw) {
          processedLines.push(trailingRaw);
          beats.push({
            speaker: 'Zaid',
            text: trailingRaw,
            cue: lineCue,
            styleHint: buildHintsForLine(),
          });
        }
      } else {
        const isQuotedLine = /^[“"][^"“”]+[”"]$/.test(cleanLine);
        const isCrossLinePapaQuote = !canonicalSpeaker && pendingPapaQuote && isQuotedLine;
        const beatSpeaker =
          canonicalSpeaker ?? (isDeepTagged || isCrossLinePapaQuote ? 'Papa' : null);
        const spokenSegmentText =
          isDeepTagged || isCrossLinePapaQuote
            ? cleanLine.replace(/^[“"]+|[”"]+$/g, '').trim()
            : cleanLine;

        pendingPapaQuote =
          !canonicalSpeaker &&
          /(?:पापा|Papa|Dad|Father)\s+(?:ने|ne)\s+(?:पूछा|कहा|बोला|puchha|pucha|kaha|bola)(?:,|\.\.\.|…|:|\s)*$/i.test(
            cleanLine
          );

        processedLines.push(spokenSegmentText);
        beats.push({
          speaker: beatSpeaker,
          text: spokenSegmentText,
          cue: lineCue,
          styleHint: buildHintsForLine(),
        });
      }
    }
  }

  const explicitSpeakers = Array.from(
    new Set(beats.map((b) => b.speaker).filter((s): s is string => Boolean(s)))
  );

  const hasDeepSpeaker = explicitSpeakers.some((s) => isDeepCharacterSpeaker(s));
  const isMultiSpeaker = explicitSpeakers.length >= 2 || hasDeepSpeaker;

  if (isMultiSpeaker) {
    const fallbackPrimarySpeaker = hasDeepSpeaker
      ? explicitSpeakers.find((s) => !isDeepCharacterSpeaker(s)) ?? 'Zaid'
      : explicitSpeakers.find((s) => s !== explicitSpeakers[explicitSpeakers.length - 1]) ?? 'Zaid';

    for (const beat of beats) {
      if (!beat.speaker) {
        beat.speaker = fallbackPrimarySpeaker;
      }
    }
  }

  const speakers = isMultiSpeaker
    ? Array.from(new Set(beats.map((b) => b.speaker).filter((s): s is string => Boolean(s))))
    : [];

  return {
    spokenText: processedLines.join('\n'),
    detectedCues: Array.from(cues),
    beats,
    speakers,
    isMultiSpeaker,
  };
}

/**
 * Parses a RIFF/WAVE PCM buffer, trims leading/trailing silence (no slow start),
 * compresses any internal silence gap > 0.46s down to 0.38s (strictly within 0.3–0.5s, < 0.6s max),
 * resamples cleanly to 44.1 kHz mono 16-bit PCM, and peak-normalizes to -1 dBFS.
 */
function postProcessStudioWav(
  base64Audio: string,
  targetSampleRate = 44100,
  continuousFlow = true,
  sourceMimeType?: string
): string {
  try {
    const raw = Buffer.from(base64Audio, 'base64');
    if (raw.length < 4) {
      return base64Audio;
    }

    const isRiffWave =
      raw.length >= 44 &&
      raw.toString('ascii', 0, 4) === 'RIFF' &&
      raw.toString('ascii', 8, 12) === 'WAVE';

    let audioFormat = 1;
    let channels = 1;
    let sampleRate = 24000;
    let bitsPerSample = 16;
    let dataOffset = -1;
    let dataSize = 0;

    if (isRiffWave) {
      let offset = 12;
      while (offset + 8 <= raw.length) {
        const chunkId = raw.toString('ascii', offset, offset + 4);
        const chunkSize = raw.readUInt32LE(offset + 4);
        const bodyStart = offset + 8;

        if (chunkId === 'fmt ' && chunkSize >= 16 && bodyStart + 16 <= raw.length) {
          audioFormat = raw.readUInt16LE(bodyStart);
          channels = raw.readUInt16LE(bodyStart + 2);
          sampleRate = raw.readUInt32LE(bodyStart + 4);
          bitsPerSample = raw.readUInt16LE(bodyStart + 14);
        } else if (chunkId === 'data') {
          dataOffset = bodyStart;
          dataSize = Math.min(chunkSize, raw.length - bodyStart);
          break;
        }

        offset = bodyStart + chunkSize + (chunkSize % 2);
      }
    } else {
      const normalizedMime = (sourceMimeType ?? '').toLowerCase();
      const headerSig = raw.toString('ascii', 0, Math.min(4, raw.length));
      const isCompressedContainer =
        headerSig === 'ID3' ||
        headerSig === 'OggS' ||
        headerSig === 'fLaC' ||
        normalizedMime.includes('mpeg') ||
        normalizedMime.includes('mp3') ||
        normalizedMime.includes('ogg') ||
        normalizedMime.includes('opus') ||
        normalizedMime.includes('webm');

      if (isCompressedContainer) {
        return base64Audio;
      }

      const rateMatch = normalizedMime.match(/rate=(\d+)/);
      const channelsMatch = normalizedMime.match(/channels=(\d+)/);
      sampleRate = rateMatch ? Math.max(8000, Math.min(96000, Number(rateMatch[1]))) : 24000;
      channels = channelsMatch ? Math.max(1, Math.min(2, Number(channelsMatch[1]))) : 1;
      audioFormat = 1;
      bitsPerSample = 16;
      dataOffset = 0;
      dataSize = raw.length - (raw.length % (channels * 2));
    }

    if (audioFormat !== 1 || bitsPerSample !== 16 || dataOffset < 0 || dataSize < 4 || channels < 1) {
      return base64Audio;
    }

    const totalFrames = Math.floor(dataSize / (channels * 2));
    const mono = new Float32Array(totalFrames);
    for (let i = 0; i < totalFrames; i++) {
      let sum = 0;
      for (let ch = 0; ch < channels; ch++) {
        sum += raw.readInt16LE(dataOffset + (i * channels + ch) * 2);
      }
      mono[i] = sum / channels / 32768;
    }

    // 1) Silence & Pause Compressor (10ms frames)
    const frameLen = Math.max(1, Math.round(sampleRate * 0.01));
    const numFrames = Math.ceil(mono.length / frameLen);
    const frameSilent = new Uint8Array(numFrames);
    const silenceThreshold = continuousFlow ? 0.011 : 0.008;

    for (let f = 0; f < numFrames; f++) {
      const start = f * frameLen;
      const end = Math.min(mono.length, start + frameLen);
      let peak = 0;
      for (let i = start; i < end; i++) {
        const v = Math.abs(mono[i]);
        if (v > peak) peak = v;
      }
      frameSilent[f] = peak < silenceThreshold ? 1 : 0;
    }

    // Find active speech bounds (no slow start)
    let firstActive = 0;
    while (firstActive < numFrames && frameSilent[firstActive]) firstActive++;
    if (firstActive >= numFrames) return base64Audio;

    let lastActive = numFrames - 1;
    while (lastActive > firstActive && frameSilent[lastActive]) lastActive--;

    const leadFrames = Math.max(0, firstActive - 1);
    const trailFrames = Math.min(numFrames - 1, lastActive + (continuousFlow ? 3 : 5));
    const maxSilentFrames = continuousFlow ? 16 : 42; // 0.16s max in continuous mode, 0.42s otherwise
    const targetGapFrames = continuousFlow ? 10 : 34; // 0.10s tight continuous breath vs 0.34s pause
    const fadeSamples = Math.min(Math.round(sampleRate * 0.012), frameLen);

    const keptSegments: Float32Array[] = [];
    let f = leadFrames;
    while (f <= trailFrames) {
      if (frameSilent[f]) {
        let runEnd = f;
        while (runEnd <= trailFrames && frameSilent[runEnd]) runEnd++;
        const runLen = runEnd - f;
        if (runLen > maxSilentFrames) {
          const halfKeep = Math.floor(targetGapFrames / 2);
          const firstSliceEnd = Math.min(mono.length, (f + halfKeep) * frameLen);
          const firstSliceStart = f * frameLen;
          if (firstSliceEnd > firstSliceStart) {
            const head = mono.slice(firstSliceStart, firstSliceEnd);
            for (let k = 0; k < Math.min(fadeSamples, head.length); k++) {
              head[head.length - 1 - k] *= k / fadeSamples;
            }
            keptSegments.push(head);
          }

          const secondSliceStart = Math.max(0, (runEnd - (targetGapFrames - halfKeep)) * frameLen);
          const secondSliceEnd = Math.min(mono.length, runEnd * frameLen);
          if (secondSliceEnd > secondSliceStart) {
            const tail = mono.slice(secondSliceStart, secondSliceEnd);
            for (let k = 0; k < Math.min(fadeSamples, tail.length); k++) {
              tail[k] *= k / fadeSamples;
            }
            keptSegments.push(tail);
          }
        } else {
          const s = f * frameLen;
          const e = Math.min(mono.length, runEnd * frameLen);
          keptSegments.push(mono.slice(s, e));
        }
        f = runEnd;
      } else {
        let runEnd = f;
        while (runEnd <= trailFrames && !frameSilent[runEnd]) runEnd++;
        const s = f * frameLen;
        const e = Math.min(mono.length, runEnd * frameLen);
        keptSegments.push(mono.slice(s, e));
        f = runEnd;
      }
    }

    const compactedLen = keptSegments.reduce((acc, seg) => acc + seg.length, 0);
    const compacted = new Float32Array(compactedLen);
    let writePos = 0;
    for (const seg of keptSegments) {
      compacted.set(seg, writePos);
      writePos += seg.length;
    }

    // 2) Clean Cubic Hermite Resampling to 44.1 kHz
    const outLen = Math.max(1, Math.round((compacted.length * targetSampleRate) / sampleRate));
    const resampled = new Float32Array(outLen);
    const ratio = sampleRate / targetSampleRate;

    for (let i = 0; i < outLen; i++) {
      const srcIdx = i * ratio;
      const idx1 = Math.floor(srcIdx);
      const frac = srcIdx - idx1;

      const y0 = compacted[Math.max(0, idx1 - 1)];
      const y1 = compacted[Math.min(compacted.length - 1, idx1)];
      const y2 = compacted[Math.min(compacted.length - 1, idx1 + 1)];
      const y3 = compacted[Math.min(compacted.length - 1, idx1 + 2)];

      const c0 = y1;
      const c1 = 0.5 * (y2 - y0);
      const c2 = y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3;
      const c3 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2);
      resampled[i] = ((c3 * frac + c2) * frac + c1) * frac + c0;
    }

    // 3) Gentle Studio Peak Normalization (-1 dBFS) & Write 44.1 kHz RIFF WAV
    let peak = 0;
    for (let i = 0; i < resampled.length; i++) {
      const abs = Math.abs(resampled[i]);
      if (abs > peak) peak = abs;
    }
    const targetPeak = 0.891; // -1 dBFS
    const gain = peak > 0.02 ? Math.min(1.8, targetPeak / peak) : 1.0;

    const outByteLen = resampled.length * 2;
    const outBuf = Buffer.allocUnsafe(44 + outByteLen);
    outBuf.write('RIFF', 0, 'ascii');
    outBuf.writeUInt32LE(36 + outByteLen, 4);
    outBuf.write('WAVE', 8, 'ascii');
    outBuf.write('fmt ', 12, 'ascii');
    outBuf.writeUInt32LE(16, 16);
    outBuf.writeUInt16LE(1, 20);
    outBuf.writeUInt16LE(1, 22);
    outBuf.writeUInt32LE(targetSampleRate, 24);
    outBuf.writeUInt32LE(targetSampleRate * 2, 28);
    outBuf.writeUInt16LE(2, 32);
    outBuf.writeUInt16LE(16, 34);
    outBuf.write('data', 36, 'ascii');
    outBuf.writeUInt32LE(outByteLen, 40);

    for (let i = 0; i < resampled.length; i++) {
      const clamped = Math.max(-1, Math.min(1, resampled[i] * gain));
      outBuf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
    }

    return outBuf.toString('base64');
  } catch (err) {
    console.warn('postProcessStudioWav fallback to raw audio:', err);
    return base64Audio;
  }
}

function resolvePrebuiltVoiceName(requestedVoice: string, model: string): string {
  if (requestedVoice === 'ZaidClearConfident') {
    return model === 'gemini-2.5-flash-preview-tts' ? 'Charon' : 'Orus';
  }
  return requestedVoice;
}

let cachedAudioAiClient: { apiKey: string; client: GoogleGenAI } | null = null;
const modelQuotaBlockedUntil = new Map<string, number>();

function isModelQuotaBlocked(model: string): boolean {
  return Date.now() < (modelQuotaBlockedUntil.get(model) ?? 0);
}

function markModelQuotaBlocked(model: string, rawMessage: string): void {
  modelQuotaBlockedUntil.set(model, Date.now() + parseRetryCooldownMs(rawMessage));
}

function getAudioAiClient(apiKey: string): GoogleGenAI {
  if (cachedAudioAiClient && cachedAudioAiClient.apiKey === apiKey) {
    return cachedAudioAiClient.client;
  }
  const client = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
      timeout: 35000,
    },
  });
  cachedAudioAiClient = { apiKey, client };
  return client;
}

function isQuotaExhaustedError(rawMessage: string): boolean {
  return (
    rawMessage.includes('429') ||
    rawMessage.includes('RESOURCE_EXHAUSTED') ||
    /quota exceeded|rate limit|rate-limits/i.test(rawMessage)
  );
}

function parseRetryCooldownMs(rawMessage: string): number {
  const match = rawMessage.match(/"retryDelay"\s*:\s*"(\d+)s"/);
  if (match) {
    const secs = Number(match[1]);
    if (Number.isFinite(secs) && secs > 0) {
      return Math.min(Math.max(secs * 1000, 60_000), 12 * 60 * 60 * 1000);
    }
  }
  return 60 * 60 * 1000;
}

function formatReadableTtsError(rawMessage: string): string {
  if (isQuotaExhaustedError(rawMessage)) {
    return 'TTS daily rate limit reached on the current API key. Please add a billing-enabled API key in Settings > Secrets or try again later.';
  }
  if (rawMessage.includes('503') || rawMessage.includes('UNAVAILABLE')) {
    return 'TTS voice model is temporarily busy. Please try again in a moment.';
  }
  try {
    const parsed = JSON.parse(rawMessage) as { error?: { message?: string } };
    if (parsed?.error?.message) {
      return parsed.error.message;
    }
  } catch {
    // Non-JSON error message
  }
  return rawMessage;
}

async function synthesizeSpeech(
  apiKey: string,
  spokenText: string,
  beats: ScriptBeatSegment[],
  styleSummary: string,
  voiceName: string,
  continuousFlow: boolean,
  speakers: string[] = [],
  secondaryVoiceName = 'Fenrir',
  globalEmotionDirective = ''
): Promise<{ audioBase64: string; mimeType: string; modelUsed: string; sampleRate: number }> {
  let lastError = 'Failed to generate voiceover audio.';
  const audioAi = getAudioAiClient(apiKey);

  const isMultiSpeaker = speakers.length >= 2 && beats.length > 0;
  const deepFatherStyle =
    'Deep, heavy, mature 48-year-old Indian father voice, noticeably lower pitch and strong chest bass resonance, warm paternal North Indian Hinglish tone, grounded authority, zero breathing sounds';
  const chachaCharacterStyle =
    'Expressive, mischievous 55-year-old Indian uncle (Champak Chacha) character voice, noticeably older mature chest tone, deadpan comedic confidence and dramatic storytelling flair, zero breathing sounds';

  const getDeepSpeakerDirection = (speakerLabel: string) =>
    /chacha|champak|dada|nana/i.test(speakerLabel) ? chachaCharacterStyle : deepFatherStyle;

  if (isMultiSpeaker) {
    const buildInteractionInput = () =>
      beats.map((beat) => {
        const speakerLabel = beat.speaker || speakers[0];
        const deepVoice = isDeepCharacterSpeaker(speakerLabel);
        const isYellBeat = /chachaaa|चाचा!!/i.test(beat.text);
        const emotionSuffix = globalEmotionDirective ? ` ${globalEmotionDirective}` : '';
        const turnStyle = deepVoice
          ? `${getDeepSpeakerDirection(speakerLabel)}.${emotionSuffix} ${beat.styleHint}`
          : `${styleSummary} ${isYellBeat ? 'Loud comedic panicked shout at Chacha, shocked dramatic rise.' : beat.styleHint}`;
        return {
          type: 'text' as const,
          // Keep pure spoken dialogue ONLY so Gemini TTS never speaks speaker names aloud;
          // speech_metadata.speaker + speech_config.speakers handle all voice routing.
          text: beat.text,
          annotations: [
            {
              type: 'speech_metadata' as const,
              speaker: speakerLabel,
              style: turnStyle,
            },
          ],
        };
      });

    const multiSpeakerModels = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'].filter(
      (model) => !isModelQuotaBlocked(model)
    );

    for (const multiModel of multiSpeakerModels) {
      try {
        const speakerVoices = speakers.map((sp) => ({
          speaker: sp,
          voice: isDeepCharacterSpeaker(sp)
            ? resolvePrebuiltVoiceName(secondaryVoiceName, multiModel)
            : resolvePrebuiltVoiceName(voiceName, multiModel),
        }));

        const interaction = await (audioAi.interactions as unknown as {
          create: (req: Record<string, unknown>) => Promise<{
            output_audio?: { data?: string; mime_type?: string };
          }>;
        }).create({
          model: multiModel,
          input: buildInteractionInput(),
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: {
              speakers: speakerVoices,
            },
          },
          store: false,
        });

        const rawBase64 = interaction?.output_audio?.data;
        if (rawBase64) {
          const processedBase64 = postProcessStudioWav(
            rawBase64,
            44100,
            continuousFlow,
            interaction?.output_audio?.mime_type
          );
          return {
            audioBase64: processedBase64,
            mimeType: 'audio/wav',
            modelUsed: `${multiModel} (multi-speaker)`,
            sampleRate: 44100,
          };
        }
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err);
        if (isQuotaExhaustedError(lastError)) {
          markModelQuotaBlocked(multiModel, lastError);
          console.info(`${multiModel} daily quota reached; routing to next available TTS model.`);
          continue;
        }
        console.warn(`Multi-speaker Interactions TTS failed (${multiModel}):`, formatReadableTtsError(lastError));
      }
    }

    // Fallback multi-speaker path via generateContent + multiSpeakerVoiceConfig
    const multiSpeakerTranscript = beats.map((b) => `${b.speaker}: ${b.text}`).join('\n');
    const fallbackMultiModels = [
      'gemini-3.8-flash-tts',
      'gemini-3.1-flash-tts-preview',
      'gemini-2.5-flash-preview-tts',
    ].filter((model) => !isModelQuotaBlocked(model));

    const deepSpeakerName = speakers.find((sp) => isDeepCharacterSpeaker(sp)) || 'Papa';
    const primarySpeakerName = speakers.find((sp) => !isDeepCharacterSpeaker(sp)) || 'Zaid';
    const deepSpeakerGuide = getDeepSpeakerDirection(deepSpeakerName);

    for (const multiModel of fallbackMultiModels) {
      try {
        const directorPrompt =
          `TTS the following Hinglish dialogue verbatim between speakers WITHOUT reading speaker labels aloud. ` +
          `Any line for ${deepSpeakerName} must use (${deepSpeakerGuide}${globalEmotionDirective ? `. ${globalEmotionDirective}` : ''}). ` +
          `Lines for ${primarySpeakerName} / narrator must use ${styleSummary}.\n\n${multiSpeakerTranscript}`;

        const response = await audioAi.models.generateContent({
          model: multiModel,
          contents: [{ role: 'user', parts: [{ text: directorPrompt }] }],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              multiSpeakerVoiceConfig: {
                speakerVoiceConfigs: speakers.map((sp) => ({
                  speaker: sp,
                  voiceConfig: {
                    prebuiltVoiceConfig: {
                      voiceName: isDeepCharacterSpeaker(sp)
                        ? resolvePrebuiltVoiceName(secondaryVoiceName, multiModel)
                        : resolvePrebuiltVoiceName(voiceName, multiModel),
                    },
                  },
                })),
              },
            },
          } as Record<string, unknown>,
        });

        const audioPart = response.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
        const rawBase64 = audioPart?.inlineData?.data;
        if (rawBase64) {
          const processedBase64 = postProcessStudioWav(
            rawBase64,
            44100,
            continuousFlow,
            audioPart?.inlineData?.mimeType
          );
          return {
            audioBase64: processedBase64,
            mimeType: 'audio/wav',
            modelUsed: `${multiModel} (multi-speaker)`,
            sampleRate: 44100,
          };
        }
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err);
        if (isQuotaExhaustedError(lastError)) {
          markModelQuotaBlocked(multiModel, lastError);
          console.info(`${multiModel} daily quota reached; falling back cleanly.`);
        } else {
          console.warn(
            `Multi-speaker generateContent fallback failed (${multiModel}):`,
            formatReadableTtsError(lastError)
          );
        }
      }
    }
  }

  const singleSpeakerText = isMultiSpeaker
    ? beats.map((b) => b.text).join('\n')
    : spokenText;
  const continuousText = continuousFlow ? singleSpeakerText.replace(/\n+/g, ' ') : singleSpeakerText;

  // Primary single-speaker Interactions API path
  const singleInteractionModels = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'].filter(
    (model) => !isModelQuotaBlocked(model)
  );

  for (const ttsModel of singleInteractionModels) {
    try {
      const resolvedPrebuiltVoice = resolvePrebuiltVoiceName(voiceName, ttsModel);
      const interaction = await (audioAi.interactions as unknown as {
        create: (req: Record<string, unknown>) => Promise<{
          output_audio?: { data?: string; mime_type?: string };
        }>;
      }).create({
        model: ttsModel,
        input: [
          {
            type: 'text',
            text: continuousText,
            annotations: [
              {
                type: 'speech_metadata',
                style: styleSummary,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              voice: resolvedPrebuiltVoice,
            },
          ],
        },
        store: false,
      });

      const rawBase64 = interaction?.output_audio?.data;
      if (rawBase64) {
        const processedBase64 = postProcessStudioWav(
          rawBase64,
          44100,
          continuousFlow,
          interaction?.output_audio?.mime_type
        );
        return {
          audioBase64: processedBase64,
          mimeType: 'audio/wav',
          modelUsed: ttsModel,
          sampleRate: 44100,
        };
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      if (isQuotaExhaustedError(lastError)) {
        markModelQuotaBlocked(ttsModel, lastError);
        console.info(`${ttsModel} daily quota reached; routing to next available TTS model.`);
      } else {
        console.warn(`Interactions TTS failed (${ttsModel}):`, formatReadableTtsError(lastError));
      }
    }
  }

  // Fallback generateContent path on active preview TTS models (raw L16 PCM converted to 44.1 kHz RIFF WAV)
  const fallbackModels = ['gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts'].filter(
    (model) => !isModelQuotaBlocked(model)
  );
  for (const fallbackModel of fallbackModels) {
    try {
      const resolvedPrebuiltVoice = resolvePrebuiltVoiceName(voiceName, fallbackModel);
      const response = await audioAi.models.generateContent({
        model: fallbackModel,
        contents: [
          {
            role: 'user',
            parts: [{ text: `TTS the following verbatim in a ${styleSummary}:\n\n${continuousText}` }],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: resolvedPrebuiltVoice,
              },
            },
          },
        } as Record<string, unknown>,
      });

      const audioPart = response.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      const rawBase64 = audioPart?.inlineData?.data;
      if (rawBase64) {
        const processedBase64 = postProcessStudioWav(
          rawBase64,
          44100,
          continuousFlow,
          audioPart?.inlineData?.mimeType
        );
        return {
          audioBase64: processedBase64,
          mimeType: 'audio/wav',
          modelUsed: fallbackModel,
          sampleRate: 44100,
        };
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      if (isQuotaExhaustedError(lastError)) {
        markModelQuotaBlocked(fallbackModel, lastError);
        console.info(`${fallbackModel} daily quota reached; routing to next available TTS model.`);
      } else {
        console.warn(`Fallback TTS failed (${fallbackModel}):`, formatReadableTtsError(lastError));
      }
    }
  }

  throw new Error(formatReadableTtsError(lastError));
}

interface SubtitleCue {
  id: number;
  startSec: number;
  endSec: number;
  speaker: string;
  text: string;
}

const EXTENSION_MIME_MAP: Record<string, string> = {
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.wave': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.ogg': 'audio/ogg',
  '.oga': 'audio/ogg',
  '.flac': 'audio/flac',
  '.opus': 'audio/opus',
  '.weba': 'audio/webm',
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.mkv': 'video/x-matroska',
  '.mpeg': 'video/mpeg',
  '.mpg': 'video/mpeg',
};

function resolveMediaMimeType(rawMime: string, fileName: string): string | null {
  const cleaned = rawMime.split(';')[0].trim().toLowerCase();
  const normalizedAlias =
    cleaned === 'audio/x-wav' || cleaned === 'audio/wave'
      ? 'audio/wav'
      : cleaned === 'audio/x-m4a' || cleaned === 'audio/m4a'
      ? 'audio/mp4'
      : cleaned === 'audio/mp3'
      ? 'audio/mpeg'
      : cleaned;

  if (
    normalizedAlias.startsWith('audio/') ||
    normalizedAlias.startsWith('video/')
  ) {
    return normalizedAlias;
  }

  const ext = path.extname(fileName).toLowerCase();
  return EXTENSION_MIME_MAP[ext] ?? null;
}

function formatSrtTime(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = Math.floor(clamped % 60);
  const millis = Math.round((clamped - Math.floor(clamped)) * 1000) % 1000;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')},${String(millis).padStart(3, '0')}`;
}

function formatVttTime(totalSeconds: number): string {
  return formatSrtTime(totalSeconds).replace(',', '.');
}

function normalizeSpeakerLabel(raw: unknown, seenMap: Map<string, string>): string {
  const cleaned = typeof raw === 'string' ? raw.trim() : '';
  if (!cleaned) {
    if (!seenMap.has('__default__')) {
      seenMap.set('__default__', `Person ${seenMap.size + 1}`);
    }
    return seenMap.get('__default__')!;
  }

  const numbered = cleaned.match(/^(?:person|speaker|voice|p)\s*[-_#:]?\s*(\d+)$/i) ?? cleaned.match(/^(\d+)$/);
  if (numbered) {
    const canonical = `Person ${Number(numbered[1]) || 1}`;
    if (!seenMap.has(canonical.toLowerCase())) {
      seenMap.set(canonical.toLowerCase(), canonical);
    }
    return canonical;
  }

  const key = cleaned.toLowerCase();
  if (!seenMap.has(key)) {
    seenMap.set(key, `Person ${seenMap.size + 1}`);
  }
  return seenMap.get(key)!;
}

function buildSrtFromCues(cues: SubtitleCue[], includeSpeakers = true): string {
  return cues
    .map((cue, index) => {
      const line = includeSpeakers && cue.speaker ? `${cue.speaker}: ${cue.text}` : cue.text;
      return `${index + 1}\n${formatSrtTime(cue.startSec)} --> ${formatSrtTime(cue.endSec)}\n${line}`;
    })
    .join('\n\n');
}

function buildVttFromCues(cues: SubtitleCue[], includeSpeakers = true): string {
  const body = cues
    .map((cue) => {
      const line = includeSpeakers && cue.speaker ? `${cue.speaker}: ${cue.text}` : cue.text;
      return `${formatVttTime(cue.startSec)} --> ${formatVttTime(cue.endSec)}\n${line}`;
    })
    .join('\n\n');
  return `WEBVTT\n\n${body}`;
}

async function transcribeMediaToSubtitles(params: {
  apiKey: string;
  buffer: Buffer;
  mimeType: string;
  fileName: string;
  languageMode: string;
  captionStyle: string;
  includeSpeakers?: boolean;
}): Promise<{
  detectedLanguage: string;
  speakers: string[];
  speakerCount: number;
  fullTranscript: string;
  cues: SubtitleCue[];
  srt: string;
  vtt: string;
  modelUsed: string;
}> {
  const {
    apiKey,
    buffer,
    mimeType,
    fileName,
    languageMode,
    captionStyle,
    includeSpeakers = true,
  } = params;

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
      timeout: 120000,
    },
  });

  const languageInstruction =
    languageMode === 'hindi'
      ? 'Transcribe spoken Hindi/Hinglish into clean Hindi Devanagari script while keeping clear English technical terms or brand names readable.'
      : languageMode === 'english'
      ? 'Transcribe and translate the spoken dialogue into natural, accurate English subtitles.'
      : languageMode === 'auto'
      ? 'Transcribe verbatim in the original spoken language(s) exactly as spoken.'
      : 'Transcribe Hindi/Hinglish speech into natural, clean Roman Hinglish (e.g., "Kal maine poocha tha... total kitna hoga?") while keeping English words spelled cleanly.';

  const pacingInstruction =
    captionStyle === 'sentences'
      ? 'Group subtitles into natural complete clauses or sentences (roughly 5 to 12 words per cue) aligned tightly to speech timing.'
      : 'Split subtitles into crisp, punchy short-form reel phrases (roughly 2 to 6 words per cue) so each caption pops on beat with the speaker.';

  const prompt = [
    'You are a precision subtitle transcription and speaker diarization engine for audio and video reels.',
    'Listen carefully to the entire speech track, distinguish different voices/speakers by vocal timbre, pitch, and cadence, and produce exact, non-overlapping timestamped subtitle cues.',
    'Assign each segment a consistent speaker label formatted strictly as "Person 1", "Person 2", "Person 3", etc. in order of first appearance.',
    'Whenever the same voice speaks again later, reuse the exact same Person label. Whenever a different voice starts speaking, start a new segment so two different speakers are never combined in one cue. If there is only one voice in the recording, label every segment "Person 1".',
    languageInstruction,
    pacingInstruction,
    'Ensure startSec and endSec match when each phrase is actually spoken (in seconds with 2 decimal places).',
    'Never invent words that are not spoken, and never omit spoken lines.',
  ].join(' ');

  const subtitleSchema = {
    type: Type.OBJECT,
    properties: {
      detectedLanguage: {
        type: Type.STRING,
        description: 'Primary spoken language detected, e.g. Hinglish, Hindi, English.',
      },
      speakerCount: {
        type: Type.NUMBER,
        description: 'Total number of distinct voices/speakers detected in the audio/video.',
      },
      fullTranscript: {
        type: Type.STRING,
        description: 'Clean plain-text transcript including speaker labels like Person 1: ...',
      },
      segments: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            startSec: { type: Type.NUMBER },
            endSec: { type: Type.NUMBER },
            speaker: {
              type: Type.STRING,
              description: 'Speaker label such as "Person 1", "Person 2", etc.',
            },
            text: { type: Type.STRING },
          },
          required: ['startSec', 'endSec', 'speaker', 'text'],
        },
      },
    },
    required: ['detectedLanguage', 'speakerCount', 'fullTranscript', 'segments'],
  };

  const INLINE_BYTES_LIMIT = 12 * 1024 * 1024;
  let uploadedFileName: string | null = null;
  let mediaPart:
    | { inlineData: { mimeType: string; data: string } }
    | { fileData: { fileUri: string; mimeType: string } };

  try {
    if (buffer.byteLength <= INLINE_BYTES_LIMIT) {
      mediaPart = {
        inlineData: {
          mimeType,
          data: buffer.toString('base64'),
        },
      };
    } else {
      const uploaded = await ai.files.upload({
        file: new Blob([new Uint8Array(buffer)], { type: mimeType }),
        config: {
          mimeType,
          displayName: fileName.slice(0, 80),
        },
      });
      uploadedFileName = uploaded.name ?? null;

      let fileUri = uploaded.uri;
      let fileState = uploaded.state;
      const pollStart = Date.now();
      while (fileState === 'PROCESSING' && uploadedFileName && Date.now() - pollStart < 60000) {
        await new Promise((r) => setTimeout(r, 1500));
        const checked = await ai.files.get({ name: uploadedFileName });
        fileState = checked.state;
        fileUri = checked.uri ?? fileUri;
      }

      if (fileState === 'FAILED') {
        throw new Error('Uploaded media file failed Gemini processing. Try a standard MP4, MP3, or WAV file.');
      }
      if (!fileUri) {
        throw new Error('Uploaded media file did not return a playable URI.');
      }

      mediaPart = {
        fileData: {
          fileUri,
          mimeType,
        },
      };
    }

    const modelCandidates: Array<{ model: string; useThinkingLow: boolean }> =
      mimeType.startsWith('audio/') && buffer.byteLength <= INLINE_BYTES_LIMIT
        ? [
            { model: 'gemini-3.5-transcribe', useThinkingLow: false },
            { model: 'gemini-4-hydrogen', useThinkingLow: true },
            { model: 'gemini-3.5-flash-lite', useThinkingLow: false },
          ]
        : [
            { model: 'gemini-4-hydrogen', useThinkingLow: true },
            { model: 'gemini-3.5-flash-lite', useThinkingLow: false },
          ];

    let lastErr = 'Failed to transcribe uploaded media.';

    const formatReadableError = (rawMessage: string): string => {
      if (isQuotaExhaustedError(rawMessage)) {
        return 'Subtitle model rate limit reached on the current key. Please check Settings > Secrets or retry shortly.';
      }
      try {
        const parsed = JSON.parse(rawMessage) as { error?: { code?: number; message?: string; status?: string } };
        if (parsed?.error?.message) {
          if (parsed.error.code === 503 || parsed.error.status === 'UNAVAILABLE') {
            return 'Transcription model is temporarily overloaded. Please wait a moment and try again.';
          }
          return parsed.error.message;
        }
      } catch {
        // Ignore JSON parse failures
      }
      return rawMessage;
    };

    for (const candidate of modelCandidates) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await ai.models.generateContent({
            model: candidate.model,
            contents: {
              parts: [mediaPart, { text: prompt }],
            },
            config: {
              responseMimeType: 'application/json',
              responseSchema: subtitleSchema,
              ...(candidate.useThinkingLow
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          });

          const rawJson = (response.text ?? '').trim();
          if (!rawJson) {
            throw new Error('Model returned an empty subtitle payload.');
          }

          const parsed = JSON.parse(rawJson) as {
            detectedLanguage?: string;
            speakerCount?: number;
            fullTranscript?: string;
            segments?: Array<{
              startSec?: number;
              endSec?: number;
              speaker?: string;
              text?: string;
            }>;
          };

          const rawSegments = Array.isArray(parsed.segments) ? parsed.segments : [];
          const speakerMap = new Map<string, string>();
          const sorted = rawSegments
            .map((seg) => ({
              startSec:
                typeof seg.startSec === 'number' && Number.isFinite(seg.startSec)
                  ? Math.max(0, seg.startSec)
                  : 0,
              endSec:
                typeof seg.endSec === 'number' && Number.isFinite(seg.endSec)
                  ? Math.max(0, seg.endSec)
                  : 0,
              speaker: normalizeSpeakerLabel(seg.speaker, speakerMap),
              text: typeof seg.text === 'string' ? seg.text.trim() : '',
            }))
            .filter((seg) => seg.text.length > 0)
            .sort((a, b) => a.startSec - b.startSec);

          const cues: SubtitleCue[] = [];
          for (let i = 0; i < sorted.length; i++) {
            const prevEnd = cues.length > 0 ? cues[cues.length - 1].endSec : 0;
            const startSec = Math.max(prevEnd, Number(sorted[i].startSec.toFixed(2)));
            const endSec = Math.max(
              Number((startSec + 0.35).toFixed(2)),
              Number(sorted[i].endSec.toFixed(2))
            );
            cues.push({
              id: i + 1,
              startSec,
              endSec,
              speaker: sorted[i].speaker,
              text: sorted[i].text,
            });
          }

          if (cues.length === 0 && parsed.fullTranscript?.trim()) {
            cues.push({
              id: 1,
              startSec: 0,
              endSec: 5,
              speaker: 'Person 1',
              text: parsed.fullTranscript.trim(),
            });
          }

          if (cues.length === 0) {
            throw new Error('No spoken speech detected in the uploaded file.');
          }

          const speakers = Array.from(new Set(cues.map((c) => c.speaker)));
          const fullTranscript = cues
            .map((c) => (includeSpeakers ? `${c.speaker}: ${c.text}` : c.text))
            .join('\n');

          return {
            detectedLanguage: parsed.detectedLanguage?.trim() || 'Detected Speech',
            speakers,
            speakerCount: speakers.length,
            fullTranscript,
            cues,
            srt: buildSrtFromCues(cues, includeSpeakers),
            vtt: buildVttFromCues(cues, includeSpeakers),
            modelUsed: candidate.model,
          };
        } catch (err) {
          const rawMessage = err instanceof Error ? err.message : String(err);
          lastErr = formatReadableError(rawMessage);
          if (isQuotaExhaustedError(rawMessage)) {
            console.info(`Subtitle model quota reached (${candidate.model}); trying next candidate.`);
            break;
          }
          console.warn(
            `Subtitle transcription attempt ${attempt + 1} failed (${candidate.model}):`,
            lastErr
          );
          const isTransient =
            rawMessage.includes('503') ||
            rawMessage.includes('UNAVAILABLE');
          if (isTransient && attempt === 0) {
            await new Promise((r) => setTimeout(r, 1200));
            continue;
          }
          break;
        }
      }
    }

    throw new Error(lastErr);
  } finally {
    if (uploadedFileName) {
      await ai.files.delete({ name: uploadedFileName }).catch(() => {});
    }
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), microphone=()');
    next();
  });

  app.post(
    '/api/subtitles/transcribe',
    express.raw({ limit: '80mb', type: () => true }),
    async (req: Request, res: Response) => {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured yet. Add it in Settings > Secrets to extract subtitles.',
        });
        return;
      }

      const fileBuffer = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
      if (fileBuffer.byteLength === 0) {
        res.status(400).json({ error: 'Please upload an audio or video file first.' });
        return;
      }

      const rawNameHeader = req.headers['x-file-name'];
      const fileName =
        typeof rawNameHeader === 'string' && rawNameHeader
          ? decodeURIComponent(rawNameHeader)
          : 'uploaded-media';
      const rawMime =
        typeof req.headers['content-type'] === 'string' ? req.headers['content-type'] : '';
      const mimeType = resolveMediaMimeType(rawMime, fileName);

      if (!mimeType) {
        res.status(400).json({
          error:
            'Unsupported file format. Please upload MP3, WAV, M4A, AAC, OGG, FLAC, MP4, MOV, or WEBM.',
        });
        return;
      }

      const languageMode =
        typeof req.query.languageMode === 'string' ? req.query.languageMode : 'hinglish';
      const captionStyle =
        typeof req.query.captionStyle === 'string' ? req.query.captionStyle : 'reel';
      const includeSpeakers = req.query.includeSpeakers !== 'false';

      try {
        const result = await transcribeMediaToSubtitles({
          apiKey,
          buffer: fileBuffer,
          mimeType,
          fileName,
          languageMode,
          captionStyle,
          includeSpeakers,
        });
        res.json(result);
      } catch (err) {
        const message = sanitizePublicError(err, 'Failed to extract subtitles.');
        res.status(502).json({ error: message });
      }
    }
  );

  async function buildVoiceoverTake(params: {
    apiKey: string;
    rawScript: string;
    voiceName: string;
    secondaryVoiceName?: string;
    styleDirection?: string;
    emotionTone?: string;
    emotionIntensity?: string;
    matchReferenceAccent: boolean;
    continuousFlow: boolean;
    tempo: number;
  }) {
    const {
      apiKey,
      rawScript,
      voiceName: requestedVoice,
      secondaryVoiceName: requestedSecondaryVoice,
      styleDirection,
      emotionTone: requestedTone,
      emotionIntensity: requestedIntensity,
      matchReferenceAccent,
      continuousFlow,
      tempo: rawTempo,
    } = params;

    const voiceName = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : 'ZaidClearConfident';
    const secondaryVoiceName =
      typeof requestedSecondaryVoice === 'string' && ALLOWED_VOICES.has(requestedSecondaryVoice)
        ? requestedSecondaryVoice
        : 'Fenrir';
    const tempo = Number.isFinite(rawTempo) ? Math.max(0.8, Math.min(1.35, rawTempo)) : 1.1;
    const tempoCue =
      tempo <= 0.92
        ? 'Speak at a calm, unhurried, measured pace.'
        : tempo >= 1.2
        ? 'Speak at a fast, punchy, high-energy 1.25x reel pace.'
        : tempo >= 1.08
        ? 'Speak at a punchy, high-energy ~1.1x reel narrator pace with zero slow start.'
        : 'Speak at a natural conversational tempo.';

    const flowDirection = continuousFlow
      ? 'Keep the delivery completely continuous in one flowing take—remove any unwanted gaps or pauses between lines while smoothly shifting emotional tone.'
      : 'Keep pauses short (0.3s to 0.45s, never over 0.5s).';

    const clearConfidentProfile =
      'Young Indian male (about 19), casual Hinglish reel narrator, warm and relatable, never stiff like a news anchor. High, punchy energy with fast, loud, rising opening hook and no slow start. Stress key words and numbers clearly. No breathing sounds, no background noise, no music';

    const referenceVoiceProfile =
      voiceName === 'ZaidClearConfident'
        ? clearConfidentProfile
        : 'Young Indian male (about 19), casual Hinglish reel narrator, warm mid-low chest tone, relatable and never like a news anchor, punchy hooks, clean studio take with zero breathing sounds';

    const customDirection =
      typeof styleDirection === 'string' && styleDirection.trim()
        ? styleDirection.trim().slice(0, 420)
        : referenceVoiceProfile;

    const { spokenText, detectedCues, beats, speakers, isMultiSpeaker } = parseTaggedScript(
      rawScript,
      matchReferenceAccent,
      continuousFlow
    );
    if (!spokenText) {
      throw new Error('No speakable lines found after parsing script tags.');
    }

    const isCharacterStyle = /pirate|kaptaan|buccaneer|theatrical|ahoy/i.test(
      `${customDirection} ${rawScript}`
    );
    const pirateStylePrefix =
      'Theatrical, gravelly, booming Indian pirate captain (Kaptaan) character voice—bold raspy sea-captain swagger, playful adventurous cadence, dramatic treasure-hunt pauses and punch on key Hindi/English words, zero breathing sounds.';

    const emotionTone: EmotionToneId =
      typeof requestedTone === 'string' && Object.hasOwn(EMOTION_TONE_DIRECTIVES, requestedTone)
        ? (requestedTone as EmotionToneId)
        : 'auto';
    const emotionIntensity: EmotionIntensityId =
      typeof requestedIntensity === 'string' &&
      Object.hasOwn(EMOTION_INTENSITY_DIRECTIVES, requestedIntensity)
        ? (requestedIntensity as EmotionIntensityId)
        : 'balanced';

    const toneDirective = EMOTION_TONE_DIRECTIVES[emotionTone] || '';
    const intensityDirective =
      emotionTone !== 'auto' || emotionIntensity !== 'balanced'
        ? EMOTION_INTENSITY_DIRECTIVES[emotionIntensity] || ''
        : '';
    const globalEmotionDirective = [
      toneDirective ? `OVERALL EMOTIONAL TONE (${emotionTone}): ${toneDirective}` : '',
      intensityDirective,
    ]
      .filter(Boolean)
      .join(' ');

    const baseStyle = isCharacterStyle
      ? /pirate/i.test(customDirection)
        ? customDirection
        : `${pirateStylePrefix} ${customDirection}`
      : matchReferenceAccent
      ? `${referenceVoiceProfile}. ${customDirection}`
      : customDirection;
    const cueDirective =
      detectedCues.length > 0
        ? emotionTone === 'auto'
          ? `Switch emotions distinctly across cues (${detectedCues.slice(0, 10).join(', ')}).`
          : `Maintain the overall ${emotionTone} emotional tone while letting individual cues (${detectedCues.slice(0, 10).join(', ')}) add natural nuance.`
        : '';
    const styleSummary = [globalEmotionDirective, baseStyle, flowDirection, tempoCue, cueDirective]
      .filter(Boolean)
      .join(' ');

    const result = await synthesizeSpeech(
      apiKey,
      spokenText,
      beats,
      styleSummary,
      voiceName,
      continuousFlow,
      speakers,
      secondaryVoiceName,
      globalEmotionDirective
    );

    return {
      audioBase64: result.audioBase64,
      mimeType: result.mimeType,
      sampleRate: result.sampleRate,
      voiceName,
      secondaryVoiceName: isMultiSpeaker ? secondaryVoiceName : undefined,
      speakers: isMultiSpeaker ? speakers : undefined,
      modelUsed: result.modelUsed,
      emotionTone,
      emotionIntensity,
      styleApplied: styleSummary,
      detectedCues,
      conditionedText: spokenText,
    };
  }

  const internalApiBaseUrl = `http://127.0.0.1:${PORT}`;
  const publicAssetsDir = path.resolve(__dirname, 'public/assets/aistudio');

  const sampleScriptsCatalog = [
    {
      id: 'birth-year-prompt',
      title: 'Birth Year × ChatGPT — 1800 Din & "prompt" DM Reel',
      tags: ['curious', 'excited', 'playful', 'soft', 'serious', 'confident'],
      script: BIRTH_YEAR_PROMPT_TAGGED_SCRIPT,
    },
    {
      id: 'earnings-2147',
      title: 'Badi Chhalaang — ₹27 Supporters + ₹2,147.29 Apni Kamai',
      tags: ['excited', 'curious', 'serious', 'playful', 'dual-speaker'],
      script: EARNINGS_2147_TAGGED_SCRIPT,
    },
    {
      id: 'day14-nikubaman',
      title: 'Day 14 — ₹23 se ₹27 (nikubaman10 & Papa Reaction)',
      tags: ['excited', 'curious', 'playful', 'serious', 'dual-speaker'],
      script: DAY14_NIKUBAMAN_TAGGED_SCRIPT,
    },
    {
      id: 'champak-gravity',
      title: 'Gravity Kisne Dhoondhi? — Raju & Champak Chacha Skit',
      tags: ['character', 'comedy', 'dual-speaker', 'raju', 'champak-chacha'],
      script: CHAMPAK_GRAVITY_TAGGED_SCRIPT,
    },
    {
      id: 'pehli-video-4steps',
      title: 'Pehli Video? Sirf Chaar Steps — Bina Clip AI Skill',
      tags: ['curious', 'serious', 'playful', 'excited'],
      script: PEHLI_VIDEO_4_STEPS_TAGGED_SCRIPT,
    },
    {
      id: 'papa-redbull-order',
      title: 'Papa Ka Pehla Order — Redbull Monster vs PS5 (₹23)',
      tags: ['excited', 'curious', 'playful', 'serious', 'dual-speaker'],
      script: PAPA_REDBULL_ORDER_TAGGED_SCRIPT,
    },
    {
      id: 'claude-windsor-ig',
      title: 'Claude × Instagram — Windsor.ai Analytics & Monday Automation',
      tags: ['excited', 'curious', 'serious', 'playful'],
      script: WINDSOR_IG_ANALYTICS_TAGGED_SCRIPT,
    },
    {
      id: 'pirate-treasure',
      title: 'Ahoy! Khazane Ka Naksha — Pirate Viral Reel Map',
      tags: ['excited', 'curious', 'serious', 'confident', 'short pause', 'pirate'],
      script: PIRATE_TREASURE_TAGGED_SCRIPT,
    },
    {
      id: 'papa-blinkit',
      title: 'Papa & Blinkit — ₹22 & Sakharam Ka Pehla Order (Deep Voice)',
      tags: ['curious', 'serious', 'soft', 'playful', 'excited', 'dual-speaker'],
      script: PAPA_BLINKIT_TAGGED_SCRIPT,
    },
    {
      id: 'day10-stakes',
      title: '20 Din Bache — ₹21 & Sakharam Re-Hook Cut',
      tags: ['serious', 'curious', 'playful', 'short pause', 'excited', 'soft'],
      script: DAY10_STAKES_TAGGED_SCRIPT,
    },
    {
      id: '96k-5steps',
      title: '96K Views — Paanch Steps Bina Clip AI Reel',
      tags: ['excited', 'serious', 'curious', 'playful'],
      script: REEL_96K_STEPS_TAGGED_SCRIPT,
    },
    {
      id: 'day9-sakharam',
      title: 'Day 9 — Scooty Ka Naam: Sakharam!',
      tags: ['excited', 'curious', 'playful', 'soft'],
      script: DAY9_TAGGED_SCRIPT,
    },
    {
      id: '100-hooks',
      title: '100 Hooks — Pehli Line Hi Game Hai',
      tags: ['curious', 'serious', 'short pause', 'excited', 'confident', 'soft'],
      script: HOOKS_100_TAGGED_SCRIPT,
    },
    {
      id: 'cartoon-skill',
      title: 'Cartoon Story Reel — Bina Drawing AI Skill',
      tags: ['excited', 'confident', 'short pause', 'curious'],
      script: CARTOON_SKILL_TAGGED_SCRIPT,
    },
    {
      id: 'day8-scooty-poll',
      title: 'Day 8 — ₹17 & Scooty Ka Naam Poll',
      tags: ['curious', 'excited', 'playful', 'soft'],
      script: DAY8_TAGGED_SCRIPT,
    },
    {
      id: 'dekisugi-story',
      title: 'Dekisugi — Paanch Baar Galat Samjha',
      tags: ['curious', 'normal pace', 'slower', 'softer', 'long pause', 'beat'],
      script: DEKISUGI_TAGGED_SCRIPT,
    },
    {
      id: '91k-ai-guide',
      title: '91K Views — Bina Camera AI Guide',
      tags: ['excited', 'confident', 'curious', 'short pause'],
      script: AI_91K_GUIDE_TAGGED_SCRIPT,
    },
    {
      id: 'day7-boond',
      title: 'Day 7 — Paani Ki Boond Storytelling',
      tags: ['calm', 'slow', 'serious', 'soft', 'building', 'warm', 'sincere'],
      script: DAY7_TAGGED_SCRIPT,
    },
  ];

  // Enforce optional MCP_AUTH_TOKEN Bearer auth on Studio automation API routes when configured.
  const requireStudioAuth = (req: Request, res: Response, next: NextFunction) => {
    const auth = isMcpAuthorized(req);
    if (!auth.ok) {
      res
        .status(401)
        .json({ error: 'Unauthorized request. Provide Authorization: Bearer <MCP_AUTH_TOKEN>.' });
      return;
    }
    next();
  };

  const pushScriptSchema = z.object({
    title: z.string().trim().min(1).max(STUDIO_LIMITS.maxTitleChars).optional(),
    script: z.string().trim().min(1).max(STUDIO_LIMITS.maxScriptChars),
  });

  const studioVoiceoverSchema = z.object({
    script: z.string().trim().min(1).max(STUDIO_LIMITS.maxScriptChars),
    voiceName: z.enum(VOICE_ID_ENUM).optional().default('ZaidClearConfident'),
    secondaryVoiceName: z.enum(VOICE_ID_ENUM).optional().default('Fenrir'),
    emotionTone: z.enum(EMOTION_TONE_ENUM).optional().default('auto'),
    emotionIntensity: z.enum(EMOTION_INTENSITY_ENUM).optional().default('balanced'),
    tempo: z
      .number()
      .min(STUDIO_LIMITS.minTempo)
      .max(STUDIO_LIMITS.maxTempo)
      .optional()
      .default(STUDIO_LIMITS.defaultTempo),
    continuousFlow: z.boolean().optional().default(true),
    matchReferenceAccent: z.boolean().optional().default(true),
    styleDirection: z.string().trim().max(STUDIO_LIMITS.maxStyleDirectionChars).optional(),
    title: z.string().trim().max(STUDIO_LIMITS.maxTitleChars).optional(),
  });

  const studioSubtitleSchema = z.object({
    sampleId: z.enum(SAMPLE_ID_ENUM).optional(),
    mediaUrl: z.string().trim().url().max(2048).optional(),
    mediaBase64: z.string().max(17_000_000).optional(),
    mimeType: z.string().trim().max(100).optional(),
    languageMode: z.enum(LANGUAGE_MODE_ENUM).optional().default('hinglish'),
    captionStyle: z.enum(CAPTION_STYLE_ENUM).optional().default('reel'),
    includeSpeakers: z.boolean().optional().default(true),
  });

  const confirmDeleteSchema = z.object({
    confirm: z.boolean().optional(),
    clearArtifacts: z.boolean().optional(),
  });

  // Server-side Studio REST API routes (used by both MCP server tools and automation clients)
  app.get('/api/studio/options', requireStudioAuth, (_req: Request, res: Response) => {
    res.json({
      voices: ALLOWED_STUDIO_VOICES,
      defaultVoice: 'ZaidClearConfident',
      emotionTones: EMOTION_TONE_ENUM,
      emotionIntensities: EMOTION_INTENSITY_ENUM,
      tempoRange: {
        min: STUDIO_LIMITS.minTempo,
        max: STUDIO_LIMITS.maxTempo,
        default: STUDIO_LIMITS.defaultTempo,
      },
      sampleReelIds: SAMPLE_ID_ENUM,
      supportedTags: SUPPORTED_DELIVERY_TAGS,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.get('/api/studio/scripts', requireStudioAuth, (req: Request, res: Response) => {
    const rawLimit = Number(req.query.limit ?? 5);
    const limit = Number.isFinite(rawLimit)
      ? Math.max(1, Math.min(STUDIO_LIMITS.maxSampleLimit, Math.floor(rawLimit)))
      : 5;
    const rawQuery = typeof req.query.query === 'string' ? req.query.query.trim() : '';
    const query = rawQuery.slice(0, STUDIO_LIMITS.maxSearchQueryChars).toLowerCase();

    const filtered = query
      ? sampleScriptsCatalog.filter(
          (item) =>
            item.title.toLowerCase().includes(query) ||
            item.id.toLowerCase().includes(query) ||
            item.tags.some((t) => t.toLowerCase().includes(query)) ||
            item.script.toLowerCase().includes(query)
        )
      : sampleScriptsCatalog;

    res.json({
      total: filtered.length,
      scripts: filtered.slice(0, limit),
    });
  });

  app.post(
    '/api/studio/scripts',
    requireStudioAuth,
    express.json({ limit: '64kb' }),
    (req: Request, res: Response) => {
      const parsed = pushScriptSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Invalid script payload.',
        });
        return;
      }

      const title = parsed.data.title || 'Claude Automation Script';
      const entry = {
        id: `act_${crypto.randomUUID()}`,
        kind: 'script' as const,
        title,
        summary: `${parsed.data.script.length} characters ready to load into Voiceover Studio`,
        createdAt: new Date().toISOString(),
        script: parsed.data.script,
      };
      pushActivity(entry);
      res.status(201).json({ status: 'queued', item: entry });
    }
  );

  app.post(
    '/api/studio/voiceovers',
    requireStudioAuth,
    express.json({ limit: '64kb' }),
    async (req: Request, res: Response) => {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server yet.',
        });
        return;
      }

      const parsed = studioVoiceoverSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Invalid voiceover parameters.',
        });
        return;
      }

      const data = parsed.data;
      try {
        const result = await buildVoiceoverTake({
          apiKey,
          rawScript: data.script,
          voiceName: data.voiceName,
          secondaryVoiceName: data.secondaryVoiceName,
          styleDirection: data.styleDirection,
          emotionTone: data.emotionTone,
          emotionIntensity: data.emotionIntensity,
          matchReferenceAccent: data.matchReferenceAccent,
          continuousFlow: data.continuousFlow,
          tempo: data.tempo,
        });

        const wavBuffer = Buffer.from(result.audioBase64, 'base64');
        const durationSec = estimateWavDurationSec(wavBuffer, result.sampleRate);
        const fileName = storeArtifact('wav', 'audio/wav', wavBuffer);
        const artifactPath = `/api/mcp/artifacts/${fileName}`;
        const title =
          data.title ||
          data.script.replace(/\[[^\]]+\]/g, '').trim().slice(0, 56) ||
          'Claude Voiceover';
        const activityId = `act_${crypto.randomUUID()}`;

        pushActivity({
          id: activityId,
          kind: 'voiceover',
          title,
          summary: `${result.voiceName} · ${result.emotionTone} (${result.emotionIntensity}) · ${durationSec}s`,
          createdAt: new Date().toISOString(),
          voiceName: result.voiceName,
          durationSec,
          artifactUrl: artifactPath,
          script: data.script,
        });

        res.json({
          status: 'ready',
          activityId,
          artifactPath,
          durationSec,
          sampleRate: result.sampleRate,
          voiceName: result.voiceName,
          secondaryVoiceName: result.secondaryVoiceName,
          emotionTone: result.emotionTone,
          emotionIntensity: result.emotionIntensity,
          modelUsed: result.modelUsed,
          detectedCues: result.detectedCues,
          conditionedText: result.conditionedText,
        });
      } catch (err) {
        const message = sanitizePublicError(err, 'Failed to generate voiceover audio.');
        const status = message.includes('No speakable lines') ? 400 : 502;
        res.status(status).json({ error: message });
      }
    }
  );

  app.post(
    '/api/studio/subtitles',
    requireStudioAuth,
    express.json({ limit: '18mb' }),
    async (req: Request, res: Response) => {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server yet.',
        });
        return;
      }

      const parsed = studioSubtitleSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Invalid subtitle request payload.',
        });
        return;
      }

      const { sampleId, mediaUrl, mediaBase64, mimeType, languageMode, captionStyle, includeSpeakers } =
        parsed.data;
      const providedSources = [sampleId, mediaUrl, mediaBase64].filter(Boolean).length;
      if (providedSources !== 1) {
        res.status(400).json({
          error: 'Provide exactly one source: sampleId, mediaUrl, or mediaBase64.',
        });
        return;
      }

      try {
        let buffer: Buffer;
        let resolvedMime: string;
        let fileName: string;

        if (sampleId) {
          const sample = SAMPLE_VIDEO_MAP[sampleId];
          const baseDir = path.resolve(publicAssetsDir);
          const resolved = path.resolve(baseDir, sample.fileName);
          if (!resolved.startsWith(baseDir + path.sep)) {
            res.status(400).json({ error: 'Invalid sample path resolution.' });
            return;
          }
          buffer = fs.readFileSync(resolved);
          resolvedMime = sample.mimeType;
          fileName = sample.fileName;
        } else if (mediaUrl) {
          const fetched = await fetchSafePublicMedia(mediaUrl);
          buffer = fetched.buffer;
          resolvedMime =
            resolveMediaMimeType(mimeType || fetched.mimeType, fetched.fileName) ?? 'video/mp4';
          fileName = fetched.fileName;
        } else {
          const cleaned = (mediaBase64 || '').replace(/^data:[^;]+;base64,/i, '');
          buffer = Buffer.from(cleaned, 'base64');
          if (
            buffer.byteLength === 0 ||
            buffer.byteLength > STUDIO_LIMITS.maxMediaBase64DecodedBytes
          ) {
            res.status(400).json({
              error: 'mediaBase64 must decode to between 1 byte and 12 MB.',
            });
            return;
          }
          resolvedMime = resolveMediaMimeType(mimeType || 'audio/mpeg', 'uploaded-media') ?? '';
          if (!resolvedMime) {
            res.status(400).json({ error: 'Unsupported media MIME type.' });
            return;
          }
          fileName = 'uploaded-media';
        }

        const subResult = await transcribeMediaToSubtitles({
          apiKey,
          buffer,
          mimeType: resolvedMime,
          fileName,
          languageMode,
          captionStyle,
          includeSpeakers,
        });

        const srtFile = storeArtifact(
          'srt',
          'application/x-subrip;charset=utf-8',
          Buffer.from(subResult.srt, 'utf8')
        );
        const srtPath = `/api/mcp/artifacts/${srtFile}`;
        const activityId = `act_${crypto.randomUUID()}`;

        pushActivity({
          id: activityId,
          kind: 'subtitles',
          title: fileName,
          summary: `${subResult.cues.length} cues · ${subResult.speakerCount} voice(s) · ${subResult.detectedLanguage}`,
          createdAt: new Date().toISOString(),
          srtUrl: srtPath,
          script: subResult.fullTranscript,
        });

        res.json({
          activityId,
          detectedLanguage: subResult.detectedLanguage,
          speakerCount: subResult.speakerCount,
          speakers: subResult.speakers,
          srtPath,
          cues: subResult.cues,
          srt: subResult.srt,
          vtt: subResult.vtt,
          fullTranscript: subResult.fullTranscript,
        });
      } catch (err) {
        const message = sanitizePublicError(err, 'Failed to extract subtitles.');
        res.status(502).json({ error: message });
      }
    }
  );

  // Official MCP SDK HTTP endpoints (tools call the Express REST routes above on loopback)
  app.options(['/mcp', '/api/mcp'], (req: Request, res: Response) => {
    const authConfigured = Boolean(process.env.MCP_AUTH_TOKEN?.trim());
    applyMcpCorsHeaders(req, res, authConfigured);
    res.status(204).end();
  });

  app.get(['/mcp', '/api/mcp'], (req: Request, res: Response) => {
    void handleMcpGet(req, res, internalApiBaseUrl);
  });

  app.post(
    ['/mcp', '/api/mcp'],
    express.json({ limit: '18mb' }),
    (req: Request, res: Response) => {
      void handleMcpPost(req, res, internalApiBaseUrl);
    }
  );

  app.delete(['/mcp', '/api/mcp'], (req: Request, res: Response) => {
    void handleMcpDelete(req, res);
  });

  app.get('/api/mcp/artifacts/:file', (req: Request, res: Response) => {
    const rawFile = typeof req.params.file === 'string' ? req.params.file : '';
    const artifact = getStoredArtifact(rawFile);
    if (!artifact) {
      res.status(404).json({ error: 'Artifact not found or expired.' });
      return;
    }
    res.setHeader('Content-Type', artifact.mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${artifact.id}.${artifact.ext}"`
    );
    res.send(artifact.buffer);
  });

  app.get('/api/mcp/activity', (req: Request, res: Response) => {
    const rawLimit = Number(req.query.limit ?? STUDIO_LIMITS.maxActivityLimit);
    const limit = Number.isFinite(rawLimit) ? rawLimit : STUDIO_LIMITS.maxActivityLimit;
    res.json({
      authRequired: Boolean(process.env.MCP_AUTH_TOKEN?.trim()),
      items: getRecentMcpActivity(limit),
    });
  });

  app.delete(
    '/api/mcp/activity/:id',
    requireStudioAuth,
    express.json({ limit: '8kb' }),
    (req: Request, res: Response) => {
      const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
      if (!/^act_[a-f0-9-]{8,64}$/i.test(id)) {
        res.status(400).json({ error: 'Invalid activity ID format.' });
        return;
      }

      const parsed = confirmDeleteSchema.safeParse(req.body ?? {});
      const confirmed = parsed.success && (parsed.data.confirm === true || req.query.confirm === 'true');
      if (!confirmed) {
        res.status(400).json({
          error: 'Explicit confirmation required. Pass { "confirm": true } to delete this item.',
        });
        return;
      }

      const deleted = deleteActivityById(id);
      if (!deleted) {
        res.status(404).json({ error: 'Activity item not found.' });
        return;
      }
      res.json({ deletedId: id });
    }
  );

  app.delete(
    '/api/mcp/activity',
    requireStudioAuth,
    express.json({ limit: '8kb' }),
    (req: Request, res: Response) => {
      const parsed = confirmDeleteSchema.safeParse(req.body ?? {});
      const confirmed = parsed.success && (parsed.data.confirm === true || req.query.confirm === 'true');
      if (!confirmed) {
        res.status(400).json({
          error: 'Explicit confirmation required. Pass { "confirm": true } to clear studio activity.',
        });
        return;
      }

      const removedItems = clearAllActivity();
      const removedArtifacts =
        parsed.success && parsed.data.clearArtifacts === true ? clearStoredArtifacts() : 0;
      res.json({ removedItems, removedArtifacts });
    }
  );

  app.get(
    [
      '/.well-known/oauth-protected-resource',
      '/.well-known/oauth-protected-resource/*',
      '/.well-known/oauth-authorization-server',
      '/.well-known/oauth-authorization-server/*',
    ],
    (_req: Request, res: Response) => {
      res.status(404).json({
        error: 'OAuth discovery is not enabled on this MCP server; connect directly to /mcp.',
      });
    }
  );

  app.use(express.json({ limit: '64kb' }));

  app.post('/api/voiceover/generate', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as TtsRequestBody;
    const rawScript = typeof body.script === 'string' ? body.script.trim() : '';

    if (!rawScript) {
      res.status(400).json({ error: 'Please provide a voiceover script before generating audio.' });
      return;
    }
    if (rawScript.length > 3500) {
      res.status(400).json({ error: 'Script is too long for a single take (max 3,500 characters).' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured yet. Add it in Settings > Secrets to synthesize studio voiceovers.',
      });
      return;
    }

    const requestedVoice =
      typeof body.voiceName === 'string' ? body.voiceName.trim() : 'ZaidClearConfident';
    const requestedSecondaryVoice =
      typeof body.secondaryVoiceName === 'string' ? body.secondaryVoiceName.trim() : 'Fenrir';
    const matchReferenceAccent = body.matchReferenceAccent !== false;
    const continuousFlow = body.continuousFlow !== false;
    const rawTempo = typeof body.tempo === 'number' ? body.tempo : 1.1;
    const styleDirection = typeof body.styleDirection === 'string' ? body.styleDirection : undefined;
    const emotionTone = typeof body.emotionTone === 'string' ? body.emotionTone.trim() : 'auto';
    const emotionIntensity =
      typeof body.emotionIntensity === 'string' ? body.emotionIntensity.trim() : 'balanced';

    try {
      const result = await buildVoiceoverTake({
        apiKey,
        rawScript,
        voiceName: requestedVoice,
        secondaryVoiceName: requestedSecondaryVoice,
        styleDirection,
        emotionTone,
        emotionIntensity,
        matchReferenceAccent,
        continuousFlow,
        tempo: rawTempo,
      });
      res.json(result);
    } catch (err) {
      const message = sanitizePublicError(err, 'Failed to generate voiceover audio.');
      const status = message.includes('No speakable lines') ? 400 : 502;
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Zaid Voiceover server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
