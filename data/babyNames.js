/**
 * AstroLife - Authentic Tamil & English Baby Names Database with Meanings
 * Covers all 27 Nakshatra Pada starting syllables for Boys & Girls
 */
(function (global) {
  'use strict';

  // English phonetic prefixes for each of the 27 Nakshatras' 4 padas (for custom name matching)
  const NAKSHATRA_EN_PADAS = [
    ['Chu,Che,Choo', 'Che,Chay', 'Cho', 'La'],              // 0 Ashwini
    ['Li,Lee', 'Lu,Loo', 'Le,Lay', 'Lo'],                   // 1 Bharani
    ['A,Aa', 'I,Ee', 'U,Oo', 'E,Ey'],                       // 2 Krittika
    ['O,Oh', 'Va,Vaa,Wa', 'Vi,Vee,Wi', 'Vu,Voo'],           // 3 Rohini
    ['Ve,Vay', 'Vo', 'Ka,Kaa', 'Ki,Kee'],                   // 4 Mrigashira
    ['Ku,Koo', 'Kha,Ga,Gha', 'Nga,Na', 'Cha,Chha'],         // 5 Ardra
    ['Ke,Kay', 'Ko', 'Ha,Haa', 'Hi,Hee'],                   // 6 Punarvasu
    ['Hu,Hoo', 'He,Hay', 'Ho', 'Da,Daa'],                   // 7 Pushya
    ['Di,Dee', 'Du,Doo', 'De,Day', 'Do'],                   // 8 Ashlesha
    ['Ma,Maa', 'Mi,Mee', 'Mu,Moo', 'Me,May'],               // 9 Magha
    ['Mo', 'Ta,Taa', 'Ti,Tee', 'Tu,Too'],                   // 10 Purva Phalguni
    ['Te,Tay', 'To', 'Pa,Paa', 'Pi,Pee'],                   // 11 Uttara Phalguni
    ['Pu,Poo', 'Sha', 'Na,Nha', 'Tha,Da'],                  // 12 Hasta
    ['Pe,Pay', 'Po', 'Ra,Raa', 'Ri,Ree'],                   // 13 Chitra
    ['Ru,Roo', 'Re,Ray', 'Ro', 'Ta,Taa,Tha'],               // 14 Swati
    ['Ti,Tee,Thi', 'Tu,Too,Thu', 'Te,Tay,The', 'To,Tho'],   // 15 Vishakha
    ['Na,Naa', 'Ni,Nee', 'Nu,Noo', 'Ne,Nay'],               // 16 Anuradha
    ['No', 'Ya,Yaa', 'Yi,Yee', 'Yu,Yoo'],                   // 17 Jyeshtha
    ['Ye,Yay', 'Yo', 'Ba,Baa,Pa', 'Bi,Bee,Pi'],             // 18 Mula
    ['Bu,Boo,Pu', 'Dha,Tha', 'Pha,Bha,Pa', 'Da,Dha'],       // 19 Purva Ashadha
    ['Be,Bay,Pe', 'Bo,Po', 'Ja,Jaa', 'Ji,Jee'],             // 20 Uttara Ashadha
    ['Ju,Joo,Khi', 'Je,Jay,Khe', 'Jo,Kho', 'Ga,Gaa,Ka'],    // 21 Shravana
    ['Gi,Gee,Ki', 'Gu,Goo,Ku', 'Ge,Gay,Ke', 'Go,Ko'],       // 22 Dhanishta
    ['Go,Ko', 'Sa,Saa', 'Si,See', 'Su,Soo'],                // 23 Shatabhisha
    ['Se,Say', 'So', 'Da,Daa,Tha', 'Di,Dee,Thi'],           // 24 Purva Bhadrapada
    ['Du,Doo,Thu', 'Tha,Sha', 'Jha,Nya,Gya', 'Da,Daa,Tha'], // 25 Uttara Bhadrapada
    ['De,Day,The', 'Do,Tho', 'Cha,Saa', 'Chi,See']          // 26 Revati
  ];

  // Curated Baby Names (Tamil + English + Meanings + Phonetic Syllable Group)
  // key = normalized starting sound key for fast matching + phonetic scan
  const BABY_NAMES = [
    // A / Aa / I / U / E / O (Krittika, Rohini)
    { en: 'Aadhav', ta: 'ஆதவ்', g: 'boy', syl: 'அ', meaningTa: 'சூரியன், ஒளி வீசுபவன்', meaningEn: 'Sun, Radiant Ruler' },
    { en: 'Aarav', ta: 'ஆரவ்', g: 'boy', syl: 'அ', meaningTa: 'அமைதியானவன், இனிய ஒலி', meaningEn: 'Peaceful, Melodious' },
    { en: 'Anbu', ta: 'அன்பு', g: 'boy', syl: 'அ', meaningTa: 'கருணை, நேசம் நிறைந்தவன்', meaningEn: 'Love, Kindness' },
    { en: 'Arjun', ta: 'அர்ஜுன்', g: 'boy', syl: 'அ', meaningTa: 'தூய்மையானவன், வீரன்', meaningEn: 'Pure, Bright Warrior' },
    { en: 'Aadhira', ta: 'ஆதிரா', g: 'girl', syl: 'அ', meaningTa: 'சந்திரன், வலிமையானவள்', meaningEn: 'Moon, Strong & Graceful' },
    { en: 'Amudha', ta: 'அமுதா', g: 'girl', syl: 'அ', meaningTa: 'அமிர்தம் போன்ற இனியவள்', meaningEn: 'Nectar, Sweet & Pure' },
    { en: 'Ananya', ta: 'அனன்யா', g: 'girl', syl: 'அ', meaningTa: 'ஒப்பற்றவள், தனித்துவமானவள்', meaningEn: 'Unique, Matchless' },
    { en: 'Iniyan', ta: 'இனியன்', g: 'boy', syl: 'இ', meaningTa: 'இனிமையான குணம் கொண்டவன்', meaningEn: 'Sweet, Pleasant Person' },
    { en: 'Ilamaran', ta: 'இளமாறன்', g: 'boy', syl: 'இ', meaningTa: 'இளமை & வீரம் கொண்டவன்', meaningEn: 'Youthful & Brave' },
    { en: 'Ilakiya', ta: 'இலக்கியா', g: 'girl', syl: 'இ', meaningTa: 'இலக்கியம் போல் சிறந்தவள்', meaningEn: 'Classic, Literary Beauty' },
    { en: 'Iniya', ta: 'இனியா', g: 'girl', syl: 'இ', meaningTa: 'இனிமையானவள்', meaningEn: 'Sweet & Gentle' },
    { en: 'Udhayan', ta: 'உதயன்', g: 'boy', syl: 'உ', meaningTa: 'உதிக்கும் சூரியன், முன்னேற்றம்', meaningEn: 'Rising Sun, Dawn' },
    { en: 'Uthra', ta: 'உத்ரா', g: 'girl', syl: 'உ', meaningTa: 'உயர்ந்தவள், நட்சத்திரப் பெயர்', meaningEn: 'Superior, Star Name' },
    { en: 'Ezhil', ta: 'எழில்', g: 'boy', syl: 'எ', meaningTa: 'அழகு, கம்பீரம்', meaningEn: 'Grace, Beauty' },
    { en: 'Ezhilarasi', ta: 'எழிலரசி', g: 'girl', syl: 'எ', meaningTa: 'அழகின் அரசி', meaningEn: 'Queen of Beauty' },
    { en: 'Oviya', ta: 'ஓவியா', g: 'girl', syl: 'ஓ', meaningTa: 'அழகிய ஓவியம் போன்றவள்', meaningEn: 'Masterpiece Painting' },
    { en: 'Omkar', ta: 'ஓம்கார்', g: 'boy', syl: 'ஓ', meaningTa: 'பிரணவ மந்திர வடிவானவன்', meaningEn: 'Sacred Sound Om' },

    // Va / Vi / Vu / Ve / Vo (Rohini, Mrigashira)
    { en: 'Vasanth', ta: 'வசந்த்', g: 'boy', syl: 'வா', meaningTa: 'வசந்த காலம், மகிழ்ச்சி', meaningEn: 'Spring Season, Joy' },
    { en: 'Varun', ta: 'வருண்', g: 'boy', syl: 'வா', meaningTa: 'மழைக் கடவுள், வான் மழை', meaningEn: 'Lord of Rain & Sky' },
    { en: 'Vaishnavi', ta: 'வைஷ்ணவி', g: 'girl', syl: 'வா', meaningTa: 'மகாவிஷ்ணுவின் அருள்', meaningEn: 'Devotee of Vishnu, Shakti' },
    { en: 'Vanmathi', ta: 'வான்மதி', g: 'girl', syl: 'வா', meaningTa: 'வானில் ஒளிரும் நிலவு', meaningEn: 'Moon in the Sky' },
    { en: 'Vihaan', ta: 'விகான்', g: 'boy', syl: 'வி', meaningTa: 'அதிகாலை ஒளி, புதிய தொடக்கம்', meaningEn: 'Dawn, Morning Ray' },
    { en: 'Vikram', ta: 'விக்ரம்', g: 'boy', syl: 'வி', meaningTa: 'வீரம், வெற்றி கொண்டவன்', meaningEn: 'Valour, Heroism' },
    { en: 'Vidya', ta: 'வித்யா', g: 'girl', syl: 'வி', meaningTa: 'கல்வி, ஞானம்', meaningEn: 'Knowledge, Wisdom' },
    { en: 'Vennila', ta: 'வெண்ணிலா', g: 'girl', syl: 'வே', meaningTa: 'வெண்மையான முழு நிலவு', meaningEn: 'Bright White Full Moon' },
    { en: 'Vetrivel', ta: 'வெற்றிவேல்', g: 'boy', syl: 'வே', meaningTa: 'வெற்றி தரும் முருகன் வேல்', meaningEn: 'Victorious Spear of Murugan' },
    { en: 'Vignesh', ta: 'விக்னேஷ்', g: 'boy', syl: 'வி', meaningTa: 'தடைகளை நீக்கும் விநாயகர்', meaningEn: 'Lord Ganesha, Remover of Obstacles' },

    // Chu / Che / Cho / Cha / Chi (Ashwini, Ardra, Revati)
    { en: 'Surya', ta: 'சூர்யா', g: 'boy', syl: 'சு', meaningTa: 'சூரிய பகவான், ஆற்றல்', meaningEn: 'The Sun, Radiant Power' },
    { en: 'Sudarshan', ta: 'சுதர்சன்', g: 'boy', syl: 'சு', meaningTa: 'நல்ல காட்சி, திருமால் சக்கரம்', meaningEn: 'Auspicious Vision, Discus' },
    { en: 'Suhana', ta: 'சுஹானா', g: 'girl', syl: 'சு', meaningTa: 'மகிழ்ச்சி & அழகு கொண்டவள்', meaningEn: 'Pleasant, Charming' },
    { en: 'Subiksha', ta: 'சுபிக்ஷா', g: 'girl', syl: 'சு', meaningTa: 'வளமை, சௌபாக்கியம்', meaningEn: 'Prosperity, Abundance' },
    { en: 'Chezhian', ta: 'செழியன்', g: 'boy', syl: 'சே', meaningTa: 'செழுமையானவன், பாண்டிய மன்னன்', meaningEn: 'Prosperous, Pandya King' },
    { en: 'Selvi', ta: 'செல்வி', g: 'girl', syl: 'சே', meaningTa: 'செல்வம் நிறைந்தவள்', meaningEn: 'Prosperous, Fortunate Lady' },
    { en: 'Cholan', ta: 'சோழன்', g: 'boy', syl: 'சோ', meaningTa: 'சோழப் பேரரசன், வீரன்', meaningEn: 'Chola Emperor, Noble' },
    { en: 'Charan', ta: 'சரண்', g: 'boy', syl: 'ச', meaningTa: 'அடைக்கலம், பணிவு', meaningEn: 'Refuge, Humble Devotion' },
    { en: 'Charulatha', ta: 'சாருலதா', g: 'girl', syl: 'சா', meaningTa: 'அழகிய கொடி போன்றவள்', meaningEn: 'Beautiful Creeper, Graceful' },
    { en: 'Chitra', ta: 'சித்ரா', g: 'girl', syl: 'சி', meaningTa: 'அழகிய ஓவியம், சித்திரை விண்மீன்', meaningEn: 'Bright Star, Picture-perfect' },
    { en: 'Santhosh', ta: 'சந்தோஷ்', g: 'boy', syl: 'சா', meaningTa: 'மகிழ்ச்சி நிறைந்தவன்', meaningEn: 'Happiness, Contentment' },
    { en: 'Siddharth', ta: 'சித்தார்த்', g: 'boy', syl: 'சி', meaningTa: 'லட்சியத்தை அடைந்தவன்', meaningEn: 'One Who Accomplishes Goals' },

    // La / Li / Lu / Le / Lo (Ashwini, Bharani)
    { en: 'Lakshman', ta: 'லக்ஷ்மண்', g: 'boy', syl: 'ல', meaningTa: 'நற்பண்பு & அறம் கொண்டவன்', meaningEn: 'Virtuous, Auspicious' },
    { en: 'Lavanya', ta: 'லாவண்யா', g: 'girl', syl: 'ல', meaningTa: 'அழகு, நளினம்', meaningEn: 'Grace, Elegance' },
    { en: 'Lakshmi', ta: 'லக்ஷ்மி', g: 'girl', syl: 'ல', meaningTa: 'செல்வத் திருமகள்', meaningEn: 'Goddess of Wealth & Fortune' },
    { en: 'Likith', ta: 'லிகித்', g: 'boy', syl: 'லி', meaningTa: 'எழுத்தாளன், அறிஞன்', meaningEn: 'Writer, Scholar' },
    { en: 'Likhitha', ta: 'லிகிதா', g: 'girl', syl: 'லி', meaningTa: 'விதியால் அழகாக எழுதப்பட்டவள்', meaningEn: 'Gracefully Written' },
    { en: 'Logesh', ta: 'லோகேஷ்', g: 'boy', syl: 'லோ', meaningTa: 'உலகின் தலைவன், சிவன்', meaningEn: 'Lord of the World' },
    { en: 'Lochana', ta: 'லோச்சனா', g: 'girl', syl: 'லோ', meaningTa: 'அழகிய கண்கள் கொண்டவள்', meaningEn: 'Bright Beautiful Eyes' },

    // Ka / Ki / Ku / Ke / Ko / Ga / Gi / Gu / Go (Mrigashira, Ardra, Punarvasu, Shravana, Dhanishta, Shatabhisha)
    { en: 'Kavin', ta: 'கவின்', g: 'boy', syl: 'கா', meaningTa: 'அழகு, கவிதை, நேர்த்தி', meaningEn: 'Handsome, Poetic Grace' },
    { en: 'Karthik', ta: 'கார்த்திக்', g: 'boy', syl: 'கா', meaningTa: 'முருகப்பெருமான், துணிச்சல்', meaningEn: 'Lord Murugan, Courageous' },
    { en: 'Kayalvizhi', ta: 'கயல்விழி', g: 'girl', syl: 'கா', meaningTa: 'கயல் மீன் போன்ற அழகிய கண்', meaningEn: 'Fish-eyed Beauty' },
    { en: 'Kavya', ta: 'காவ்யா', g: 'girl', syl: 'கா', meaningTa: 'இனிய காவியம் போன்றவள்', meaningEn: 'Poetry in Motion' },
    { en: 'Kiran', ta: 'கிரண்', g: 'boy', syl: 'கி', meaningTa: 'சூரியக் கதிர், ஒளி', meaningEn: 'Ray of Light' },
    { en: 'Kiruthika', ta: 'கிருத்திகா', g: 'girl', syl: 'கி', meaningTa: 'கார்த்திகை நட்சத்திரம்', meaningEn: 'Star Krittika, Radiant' },
    { en: 'Kumaran', ta: 'குமரன்', g: 'boy', syl: 'கு', meaningTa: 'முருகப்பெருமான், இளைஞன்', meaningEn: 'Lord Murugan, Youthful' },
    { en: 'Kuzhali', ta: 'குழலி', g: 'girl', syl: 'கு', meaningTa: 'புல்லாங்குழல் போல் இனிய குரல்', meaningEn: 'Sweet Flute Voice' },
    { en: 'Keshav', ta: 'கேசவ்', g: 'boy', syl: 'கே', meaningTa: 'கண்ணன், மகாவிஷ்ணு', meaningEn: 'Lord Krishna' },
    { en: 'Keerthana', ta: 'கீர்த்தனா', g: 'girl', syl: 'கி', meaningTa: 'இறைப் பாடல், புகழ்', meaningEn: 'Sacred Song, Fame' },
    { en: 'Gokul', ta: 'கோகுல்', g: 'boy', syl: 'கோ', meaningTa: 'கண்ணன் வளர்ந்த புண்ணிய பூமி', meaningEn: 'Abode of Lord Krishna' },
    { en: 'Gowtham', ta: 'கௌதம்', g: 'boy', syl: 'கோ', meaningTa: 'இருள் நீக்கும் ஞான ஒளி', meaningEn: 'Remover of Darkness, Enlightened' },
    { en: 'Gomathi', ta: 'கோமதி', g: 'girl', syl: 'கோ', meaningTa: 'புண்ணிய நதி, அம்பாள்', meaningEn: 'Sacred River, Goddess' },
    { en: 'Gowri', ta: 'கௌரி', g: 'girl', syl: 'கோ', meaningTa: 'பார்வதி தேவி, பொன் நிறத்தவள்', meaningEn: 'Goddess Parvati, Golden' },

    // Ha / Hi / Hu / He / Ho (Punarvasu, Pushya)
    { en: 'Harish', ta: 'ஹரிஷ்', g: 'boy', syl: 'ஹா', meaningTa: 'மகாவிஷ்ணு & சிவனின் வடிவம்', meaningEn: 'Lord Shiva & Vishnu' },
    { en: 'Hariharan', ta: 'ஹரிஹரன்', g: 'boy', syl: 'ஹா', meaningTa: 'விஷ்ணு மற்றும் சிவனின் ஒருமை', meaningEn: 'Union of Vishnu & Shiva' },
    { en: 'Harini', ta: 'ஹரிணி', g: 'girl', syl: 'ஹா', meaningTa: 'மான் போன்ற அழகியவள்', meaningEn: 'Graceful like a Deer' },
    { en: 'Harshini', ta: 'ஹர்ஷினி', g: 'girl', syl: 'ஹா', meaningTa: 'மகிழ்ச்சி தருபவள்', meaningEn: 'Joyful, Cheerful' },
    { en: 'Hitesh', ta: 'ஹிதேஷ்', g: 'boy', syl: 'ஹி', meaningTa: 'நல்லெண்ணம் கொண்டவன்', meaningEn: 'Well-wisher, Benevolent' },
    { en: 'Hema', ta: 'ஹேமா', g: 'girl', syl: 'ஹே', meaningTa: 'தங்கம் போன்றவள்', meaningEn: 'Golden, Precious' },
    { en: 'Hemanth', ta: 'ஹேமந்த்', g: 'boy', syl: 'ஹே', meaningTa: 'பனிக்காலம், பொன் மனம்', meaningEn: 'Golden Winter Season' },

    // Da / Di / Du / De / Do / Tha / Thi / Thu / The / Tho (Pushya, Ashlesha, Swati, Vishakha, Purva Bhadrapada, Revati)
    { en: 'Dharshan', ta: 'தர்ஷன்', g: 'boy', syl: 'தா', meaningTa: 'நல்ல தரிசனம், தத்துவம்', meaningEn: 'Sacred Vision, Philosophy' },
    { en: 'Dhanush', ta: 'தனுஷ்', g: 'boy', syl: 'தா', meaningTa: 'வில் வீரன், தனுசு', meaningEn: 'Archer, Bow of Light' },
    { en: 'Dharani', ta: 'தரணி', g: 'girl', syl: 'தா', meaningTa: 'பூமித் தாய், பொறுமை', meaningEn: 'Mother Earth, Steadfast' },
    { en: 'Dhanya', ta: 'தன்யா', g: 'girl', syl: 'தா', meaningTa: 'பாக்கியவதி, நன்றிக்குரியவள்', meaningEn: 'Blessed, Fortunate' },
    { en: 'Divya', ta: 'திவ்யா', g: 'girl', syl: 'தி', meaningTa: 'தெய்வீக ஒளி கொண்டவள்', meaningEn: 'Divine, Heavenly' },
    { en: 'Dinesh', ta: 'தினேஷ்', g: 'boy', syl: 'தி', meaningTa: 'பகலவன், சூரியன்', meaningEn: 'Lord of the Day, Sun' },
    { en: 'Dhruv', ta: 'துருவ்', g: 'boy', syl: 'து', meaningTa: 'துருவ நட்சத்திரம், உறுதியானவன்', meaningEn: 'Pole Star, Unshakeable' },
    { en: 'Thulasi', ta: 'துளசி', g: 'girl', syl: 'து', meaningTa: 'புனித துளசி, தூய்மை', meaningEn: 'Sacred Basil, Pure' },
    { en: 'Dev', ta: 'தேவ்', g: 'boy', syl: 'தே', meaningTa: 'தெய்வீகமானவன், தேவன்', meaningEn: 'Divine, Celestial' },
    { en: 'Devika', ta: 'தேவிகா', g: 'girl', syl: 'தே', meaningTa: 'சிறு தேவதை, தெய்வ அருள்', meaningEn: 'Little Goddess' },
    { en: 'Thenmozhi', ta: 'தேன்மொழி', g: 'girl', syl: 'தே', meaningTa: 'தேன் போன்ற இனிய பேச்சு', meaningEn: 'Honey-sweet Speech' },
    { en: 'Tharun', ta: 'தருண்', g: 'boy', syl: 'தா', meaningTa: 'இளமையானவன், புதுமை', meaningEn: 'Young, Dynamic' },

    // Ma / Mi / Mu / Me / Mo (Magha, Purva Phalguni)
    { en: 'Magizh', ta: 'மகிழ்', g: 'boy', syl: 'மா', meaningTa: 'மகிழ்ச்சி, மகிழ மலர்', meaningEn: 'Joy, Fragrant Flower' },
    { en: 'Madhan', ta: 'மதன்', g: 'boy', syl: 'மா', meaningTa: 'அழகன், இனியவன்', meaningEn: 'Charming, Delightful' },
    { en: 'Madhumitha', ta: 'மதுமிதா', g: 'girl', syl: 'மா', meaningTa: 'தேன் போல் இனிய நண்பி', meaningEn: 'Sweet Friend' },
    { en: 'Malathi', ta: 'மாலதி', g: 'girl', syl: 'மா', meaningTa: 'மல்லிகை மலர், மென்மை', meaningEn: 'Jasmine Flower' },
    { en: 'Mithran', ta: 'மித்ரன்', g: 'boy', syl: 'மி', meaningTa: 'நண்பன், சூரியன்', meaningEn: 'True Friend, Sun' },
    { en: 'Mithra', ta: 'மித்ரா', g: 'girl', syl: 'மி', meaningTa: 'நட்புணர்வு கொண்டவள்', meaningEn: 'Friendly, Compassionate' },
    { en: 'Mugilan', ta: 'முகிலன்', g: 'boy', syl: 'மு', meaningTa: 'மழை மேகம், வள்ளல்', meaningEn: 'Rain Cloud, Generous' },
    { en: 'Mullai', ta: 'முல்லை', g: 'girl', syl: 'மு', meaningTa: 'முல்லை மலர், கற்பு & அறம்', meaningEn: 'Jasmine, Purity' },
    { en: 'Meenakshi', ta: 'மீனாட்சி', g: 'girl', syl: 'மி', meaningTa: 'மதுரை அங்கயற்கண்ணி அம்மன்', meaningEn: 'Goddess Meenakshi' },
    { en: 'Meganathan', ta: 'மேகநாதன்', g: 'boy', syl: 'மே', meaningTa: 'மேகங்களின் தலைவன்', meaningEn: 'Lord of Clouds' },
    { en: 'Mohan', ta: 'மோகன்', g: 'boy', syl: 'மோ', meaningTa: 'மனதைக் கவரும் கண்ணன்', meaningEn: 'Enchanting, Lord Krishna' },
    { en: 'Mohana', ta: 'மோகனா', g: 'girl', syl: 'மோ', meaningTa: 'அழகால் கவர்பவள்', meaningEn: 'Graceful, Enchantress' },

    // Na / Ni / Nu / Ne / No (Hasta, Anuradha, Jyeshtha)
    { en: 'Nandha', ta: 'நந்தா', g: 'boy', syl: 'நா', meaningTa: 'மகிழ்ச்சி, கண்ணன் தந்தை', meaningEn: 'Joyful, Prosperous' },
    { en: 'Nandhini', ta: 'நந்தினி', g: 'girl', syl: 'நா', meaningTa: 'மகிழ்ச்சி தருபவள், அம்பாள்', meaningEn: 'Bringer of Joy, Goddess' },
    { en: 'Nithilan', ta: 'நித்திலன்', g: 'boy', syl: 'நி', meaningTa: 'நல்முத்து போன்றவன்', meaningEn: 'Precious Pearl' },
    { en: 'Nithila', ta: 'நித்திலா', g: 'girl', syl: 'நி', meaningTa: 'தூய முத்து', meaningEn: 'Pure Pearl' },
    { en: 'Nithya', ta: 'நித்யா', g: 'girl', syl: 'நி', meaningTa: 'நிலையானவள், நித்தியம்', meaningEn: 'Eternal, Everlasting' },
    { en: 'Niranjan', ta: 'நிரஞ்சன்', g: 'boy', syl: 'நி', meaningTa: 'மாசற்றவன், சிவன்', meaningEn: 'Spotless, Pure Shiva' },
    { en: 'Nethra', ta: 'நேத்ரா', g: 'girl', syl: 'நே', meaningTa: 'அழகிய கண்கள், வழிகாட்டி', meaningEn: 'Beautiful Eyes, Leader' },
    { en: 'Nehru', ta: 'நேரு', g: 'boy', syl: 'நே', meaningTa: 'கால்வாய், முன்னோடி', meaningEn: 'Pathmaker, Pioneer' },

    // Pa / Pi / Pu / Pe / Po / Ba / Bi / Bu (Uttara Phalguni, Hasta, Chitra, Mula, Purva Ashadha, Uttara Ashadha)
    { en: 'Pranav', ta: 'பிரணவ்', g: 'boy', syl: 'பா', meaningTa: 'ஓம் மந்திரம், தூய்மை', meaningEn: 'Sacred Syllable Om' },
    { en: 'Parthiban', ta: 'பார்த்திபன்', g: 'boy', syl: 'பா', meaningTa: 'அர்ஜுனன், அரசன்', meaningEn: 'King, Arjuna' },
    { en: 'Pavithra', ta: 'பவித்ரா', g: 'girl', syl: 'பா', meaningTa: 'பரிசுத்தமானவள்', meaningEn: 'Pure, Sacred' },
    { en: 'Priya', ta: 'பிரியா', g: 'girl', syl: 'பி', meaningTa: 'அன்பானவள், பிரியமானவள்', meaningEn: 'Beloved, Dear' },
    { en: 'Pugazh', ta: 'புகழ்', g: 'boy', syl: 'பூ', meaningTa: 'கீர்த்தி, பெருமை', meaningEn: 'Glory, Fame' },
    { en: 'Poongodi', ta: 'பூங்கொடி', g: 'girl', syl: 'பூ', meaningTa: 'மலர்க்கொடி போன்றவள்', meaningEn: 'Flowering Creeper' },
    { en: 'Poornima', ta: 'பூர்ணிமா', g: 'girl', syl: 'பூ', meaningTa: 'பௌர்ணமி முழு நிலவு', meaningEn: 'Full Moon' },
    { en: 'Ponni', ta: 'பொன்னி', g: 'girl', syl: 'போ', meaningTa: 'காவிரி நதி, பொன் போன்றவள்', meaningEn: 'Golden River Kaveri' },
    { en: 'Bala', ta: 'பாலா', g: 'boy', syl: 'பா', meaningTa: 'வலிமை, இளமை', meaningEn: 'Strength, Youth' },
    { en: 'Bhavani', ta: 'பவானி', g: 'girl', syl: 'பா', meaningTa: 'சக்தி, பார்வதி தேவி', meaningEn: 'Goddess Parvati, Giver of Life' },

    // Ra / Ri / Ru / Re / Ro (Chitra, Swati)
    { en: 'Raghav', ta: 'ராகவ்', g: 'boy', syl: 'ரா', meaningTa: 'ஸ்ரீராமர், மேன்மையானவன்', meaningEn: 'Lord Rama, Noble' },
    { en: 'Ramya', ta: 'ரம்யா', g: 'girl', syl: 'ரா', meaningTa: 'அழகிய, மனமகிழ்வானவள்', meaningEn: 'Delightful, Charming' },
    { en: 'Rithvik', ta: 'ரித்விக்', g: 'boy', syl: 'ரி', meaningTa: 'வேத அறிஞர், புனிதர்', meaningEn: 'Vedic Priest, Scholar' },
    { en: 'Rithika', ta: 'ரித்திகா', g: 'girl', syl: 'ரி', meaningTa: 'சிறிய நதி, உண்மை', meaningEn: 'Stream of Truth' },
    { en: 'Rudhran', ta: 'ருத்ரன்', g: 'boy', syl: 'ரு', meaningTa: 'சிவபெருமான், ஆற்றல்', meaningEn: 'Lord Shiva, Mighty' },
    { en: 'Revathi', ta: 'ரேவதி', g: 'girl', syl: 'ரே', meaningTa: 'செல்வம், 27-ம் நட்சத்திரம்', meaningEn: 'Prosperity, Star Revati' },
    { en: 'Rohan', ta: 'ரோஹன்', g: 'boy', syl: 'ரோ', meaningTa: 'மேல்நோக்கி வளர்பவன்', meaningEn: 'Ascending, Growing' },
    { en: 'Rohini', ta: 'ரோகிணி', g: 'girl', syl: 'ரோ', meaningTa: 'சந்திரனின் பிரிய நட்சத்திரம்', meaningEn: 'Ascending Star, Moon Queen' },

    // Ya / Yi / Yu / Ye / Yo (Jyeshtha, Mula)
    { en: 'Yazhini', ta: 'யாழினி', g: 'girl', syl: 'யா', meaningTa: 'யாழ் இசை போல் இனியவள்', meaningEn: 'Melodious like Yazh Harp' },
    { en: 'Yashwanth', ta: 'யஷ்வந்த்', g: 'boy', syl: 'யா', meaningTa: 'புகழும் வெற்றியும் உடையவன்', meaningEn: 'Glorious, Famous' },
    { en: 'Yuvan', ta: 'யுவன்', g: 'boy', syl: 'யு', meaningTa: 'இளமையானவன், ஆற்றல்', meaningEn: 'Youthful, Energetic' },
    { en: 'Yuvika', ta: 'யுவிகா', g: 'girl', syl: 'யு', meaningTa: 'இளம்பெண், நல்வாழ்வு', meaningEn: 'Young & Graceful' },
    { en: 'Yogesh', ta: 'யோகேஷ்', g: 'boy', syl: 'யோ', meaningTa: 'யோகங்களின் தலைவன், சிவன்', meaningEn: 'Lord of Yoga' },
    { en: 'Yogitha', ta: 'யோகிதா', g: 'girl', syl: 'யோ', meaningTa: 'மன ஒருமைப்பாடு கொண்டவள்', meaningEn: 'Focused, Serene' },

    // Ja / Ji / Ju / Je / Jo (Uttara Ashadha, Shravana)
    { en: 'Janani', ta: 'ஜனனி', g: 'girl', syl: 'ஜா', meaningTa: 'தாய், உயிர் அளிப்பவள்', meaningEn: 'Mother, Giver of Life' },
    { en: 'Jai', ta: 'ஜெய்', g: 'boy', syl: 'ஜா', meaningTa: 'வெற்றி பெறுபவன்', meaningEn: 'Victory, Triumph' },
    { en: 'Jeeva', ta: 'ஜீவா', g: 'boy', syl: 'ஜி', meaningTa: 'உயிர், வாழ்வாதாரம்', meaningEn: 'Life, Living Soul' },
    { en: 'Jeevitha', ta: 'ஜீவிதா', g: 'girl', syl: 'ஜி', meaningTa: 'வாழ்க்கை, உற்சாகம்', meaningEn: 'Full of Life' },
    { en: 'Jyothi', ta: 'ஜோதி', g: 'girl', syl: 'ஜோ', meaningTa: 'தெய்வீக ஒளி', meaningEn: 'Divine Flame, Light' },
    { en: 'Jothish', ta: 'ஜோதிஷ்', g: 'boy', syl: 'ஜோ', meaningTa: 'ஒளிமயமானவன், அறிஞன்', meaningEn: 'Bright Light, Wise' }
  ];

  // Chaldean Numerology Harmony Table (Friendly single digits 1..9)
  const NUMBER_FRIENDS = {
    1: [1, 2, 3, 5, 9],
    2: [1, 2, 3, 5],
    3: [1, 2, 3, 5, 9],
    4: [1, 5, 6, 8],
    5: [1, 4, 5, 6],
    6: [4, 5, 6, 8],
    7: [1, 2, 3, 5, 6],
    8: [4, 5, 6, 8],
    9: [1, 2, 3, 5, 9]
  };

  global.AstroBabyNames = {
    NAKSHATRA_EN_PADAS,
    BABY_NAMES,
    NUMBER_FRIENDS
  };
})(window);
