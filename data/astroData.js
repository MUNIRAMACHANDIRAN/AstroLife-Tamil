/**
 * AstroLife - Authentic Tamil Vedic Astrology Constants & Reference Tables
 */
(function (global) {
  'use strict';

  const RASIS = [
    { id: 0, en: 'Mesha (Aries)', ta: 'மேஷம்', shortTa: 'மேஷ', lord: 'mars', element: 'Fire', elementTa: 'நெருப்பு', quality: 'Movable', qualityTa: 'சரம்', genderTa: 'ஆண்', symbol: '♈', dirTa: 'கிழக்கு' },
    { id: 1, en: 'Rishabha (Taurus)', ta: 'ரிஷபம்', shortTa: 'ரிஷ', lord: 'venus', element: 'Earth', elementTa: 'நிலம்', quality: 'Fixed', qualityTa: 'ஸ்திரம்', genderTa: 'பெண்', symbol: '♉', dirTa: 'தெற்கு' },
    { id: 2, en: 'Mithuna (Gemini)', ta: 'மிதுனம்', shortTa: 'மிது', lord: 'mercury', element: 'Air', elementTa: 'காற்று', quality: 'Dual', qualityTa: 'உபயம்', genderTa: 'ஆண்', symbol: '♊', dirTa: 'மேற்கு' },
    { id: 3, en: 'Kataka (Cancer)', ta: 'கடகம்', shortTa: 'கட', lord: 'moon', element: 'Water', elementTa: 'நீர்', quality: 'Movable', qualityTa: 'சரம்', genderTa: 'பெண்', symbol: '♋', dirTa: 'வடக்கு' },
    { id: 4, en: 'Simha (Leo)', ta: 'சிம்மம்', shortTa: 'சிம்', lord: 'sun', element: 'Fire', elementTa: 'நெருப்பு', quality: 'Fixed', qualityTa: 'ஸ்திரம்', genderTa: 'ஆண்', symbol: '♌', dirTa: 'கிழக்கு' },
    { id: 5, en: 'Kanni (Virgo)', ta: 'கன்னி', shortTa: 'கன்', lord: 'mercury', element: 'Earth', elementTa: 'நிலம்', quality: 'Dual', qualityTa: 'உபயம்', genderTa: 'பெண்', symbol: '♍', dirTa: 'தெற்கு' },
    { id: 6, en: 'Thula (Libra)', ta: 'துலாம்', shortTa: 'துலா', lord: 'venus', element: 'Air', elementTa: 'காற்று', quality: 'Movable', qualityTa: 'சரம்', genderTa: 'ஆண்', symbol: '♎', dirTa: 'மேற்கு' },
    { id: 7, en: 'Vrischika (Scorpio)', ta: 'விருச்சிகம்', shortTa: 'விரு', lord: 'mars', element: 'Water', elementTa: 'நீர்', quality: 'Fixed', qualityTa: 'ஸ்திரம்', genderTa: 'பெண்', symbol: '♏', dirTa: 'வடக்கு' },
    { id: 8, en: 'Dhanus (Sagittarius)', ta: 'தனுசு', shortTa: 'தனு', lord: 'jupiter', element: 'Fire', elementTa: 'நெருப்பு', quality: 'Dual', qualityTa: 'உபயம்', genderTa: 'ஆண்', symbol: '♐', dirTa: 'கிழக்கு' },
    { id: 9, en: 'Makara (Capricorn)', ta: 'மகரம்', shortTa: 'மக', lord: 'saturn', element: 'Earth', elementTa: 'நிலம்', quality: 'Movable', qualityTa: 'சரம்', genderTa: 'பெண்', symbol: '♑', dirTa: 'தெற்கு' },
    { id: 10, en: 'Kumbha (Aquarius)', ta: 'கும்பம்', shortTa: 'கும்', lord: 'saturn', element: 'Air', elementTa: 'காற்று', quality: 'Fixed', qualityTa: 'ஸ்திரம்', genderTa: 'ஆண்', symbol: '♒', dirTa: 'மேற்கு' },
    { id: 11, en: 'Meena (Pisces)', ta: 'மீனம்', shortTa: 'மீன', lord: 'jupiter', element: 'Water', elementTa: 'நீர்', quality: 'Dual', qualityTa: 'உபயம்', genderTa: 'பெண்', symbol: '♓', dirTa: 'வடக்கு' }
  ];

  // South Indian Chart 4x4 Grid mapping: [row, col] -> rasiId (or -1 for center)
  // Top row: Meena(11), Mesha(0), Rishabha(1), Mithuna(2)
  // Right col: Kataka(3), Simha(4)
  // Bottom row: Vrischika(7), Thula(6), Kanni(5) + Dhanus(8) at bottom-right
  // Left col: Kumbha(10), Makara(9)
  const SOUTH_INDIAN_GRID = [
    11,  0,  1,  2,
    10, -1, -1,  3,
     9, -1, -1,  4,
     8,  7,  6,  5
  ];

  const GRAHAS = {
    sun: {
      id: 'sun', en: 'Sun', ta: 'சூரியன்', shortTa: 'சூரி', symbol: '☉', color: '#f59e0b',
      exaltRasi: 0, exaltDeg: 10, debilRasi: 6, debilDeg: 10, ownRasis: [4],
      moola: { rasi: 4, start: 0, end: 20 },
      friends: ['moon', 'mars', 'jupiter'], neutrals: ['mercury'], enemies: ['venus', 'saturn', 'rahu', 'ketu'],
      combustOrb: 0, aspects: [7], gemTa: 'மாணிக்கம் (Ruby)', deityTa: 'சிவபெருமான் / சூரிய நாராயணர்', dayTa: 'ஞாயிறு'
    },
    moon: {
      id: 'moon', en: 'Moon', ta: 'சந்திரன்', shortTa: 'சந்', symbol: '☽', color: '#e2e8f0',
      exaltRasi: 1, exaltDeg: 3, debilRasi: 7, debilDeg: 3, ownRasis: [3],
      moola: { rasi: 1, start: 3, end: 30 },
      friends: ['sun', 'mercury'], neutrals: ['mars', 'jupiter', 'venus', 'saturn'], enemies: ['rahu', 'ketu'],
      combustOrb: 12, aspects: [7], gemTa: 'முத்து (Pearl)', deityTa: 'அம்பாள் / பார்வதி', dayTa: 'திங்கள்'
    },
    mars: {
      id: 'mars', en: 'Mars', ta: 'செவ்வாய்', shortTa: 'செவ்', symbol: '♂', color: '#ef4444',
      exaltRasi: 9, exaltDeg: 28, debilRasi: 3, debilDeg: 28, ownRasis: [0, 7],
      moola: { rasi: 0, start: 0, end: 12 },
      friends: ['sun', 'moon', 'jupiter'], neutrals: ['venus', 'saturn'], enemies: ['mercury', 'rahu', 'ketu'],
      combustOrb: 17, aspects: [4, 7, 8], gemTa: 'பவளம் (Red Coral)', deityTa: 'முருகப்பெருமான்', dayTa: 'செவ்வாய்'
    },
    mercury: {
      id: 'mercury', en: 'Mercury', ta: 'புதன்', shortTa: 'புத', symbol: '☿', color: '#10b981',
      exaltRasi: 5, exaltDeg: 15, debilRasi: 11, debilDeg: 15, ownRasis: [2, 5],
      moola: { rasi: 5, start: 15, end: 20 },
      friends: ['sun', 'venus'], neutrals: ['mars', 'jupiter', 'saturn'], enemies: ['moon'],
      combustOrb: 14, combustOrbRetro: 12, aspects: [7], gemTa: 'மரகதம் (Emerald)', deityTa: 'மகாவிஷ்ணு', dayTa: 'புதன்'
    },
    jupiter: {
      id: 'jupiter', en: 'Jupiter', ta: 'குரு', shortTa: 'குரு', symbol: '♃', color: '#eab308',
      exaltRasi: 3, exaltDeg: 5, debilRasi: 9, debilDeg: 5, ownRasis: [8, 11],
      moola: { rasi: 8, start: 0, end: 10 },
      friends: ['sun', 'moon', 'mars'], neutrals: ['saturn'], enemies: ['mercury', 'venus'],
      combustOrb: 11, aspects: [5, 7, 9], gemTa: 'கனக புஷ்பராகம் (Yellow Sapphire)', deityTa: 'தட்சிணாமூர்த்தி', dayTa: 'வியாழன்'
    },
    venus: {
      id: 'venus', en: 'Venus', ta: 'சுக்கிரன்', shortTa: 'சுக்', symbol: '♀', color: '#ec4899',
      exaltRasi: 11, exaltDeg: 27, debilRasi: 5, debilDeg: 27, ownRasis: [1, 6],
      moola: { rasi: 6, start: 0, end: 15 },
      friends: ['mercury', 'saturn'], neutrals: ['mars', 'jupiter'], enemies: ['sun', 'moon'],
      combustOrb: 10, combustOrbRetro: 8, aspects: [7], gemTa: 'வைரம் (Diamond)', deityTa: 'மகாலட்சுமி / ஸ்ரீரங்கநாதர்', dayTa: 'வெள்ளி'
    },
    saturn: {
      id: 'saturn', en: 'Saturn', ta: 'சனி', shortTa: 'சனி', symbol: '♄', color: '#6366f1',
      exaltRasi: 6, exaltDeg: 20, debilRasi: 0, debilDeg: 20, ownRasis: [9, 10],
      moola: { rasi: 10, start: 0, end: 20 },
      friends: ['mercury', 'venus'], neutrals: ['jupiter'], enemies: ['sun', 'moon', 'mars'],
      combustOrb: 15, aspects: [3, 7, 10], gemTa: 'நீலம் (Blue Sapphire)', deityTa: 'சாஸ்தா / ஆஞ்சநேயர்', dayTa: 'சனி'
    },
    rahu: {
      id: 'rahu', en: 'Rahu', ta: 'ராகு', shortTa: 'ராகு', symbol: '☊', color: '#8b5cf6',
      exaltRasi: 1, exaltDeg: 20, debilRasi: 7, debilDeg: 20, ownRasis: [10],
      moola: null,
      friends: ['mercury', 'venus', 'saturn'], neutrals: ['jupiter'], enemies: ['sun', 'moon', 'mars'],
      combustOrb: 0, aspects: [5, 7, 9], gemTa: 'கோமேதகம் (Hessonite)', deityTa: 'துர்க்கை அம்மன்', dayTa: 'ஞாயிறு / செவ்வாய்'
    },
    ketu: {
      id: 'ketu', en: 'Ketu', ta: 'கேது', shortTa: 'கேது', symbol: '☋', color: '#a855f7',
      exaltRasi: 7, exaltDeg: 20, debilRasi: 1, debilDeg: 20, ownRasis: [7],
      moola: null,
      friends: ['mars', 'venus', 'saturn'], neutrals: ['mercury', 'jupiter'], enemies: ['sun', 'moon'],
      combustOrb: 0, aspects: [5, 7, 9], gemTa: 'வைடூரியம் (Cat\'s Eye)', deityTa: 'விநாயகர்', dayTa: 'செவ்வாய் / வியாழன்'
    }
  };

  const GRAHA_ORDER = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'];

  // Vimshottari Dasa Sequence & Years (Total = 120 years)
  const DASA_SEQUENCE = [
    { lord: 'ketu', years: 7, ta: 'கேது' },
    { lord: 'venus', years: 20, ta: 'சுக்கிரன்' },
    { lord: 'sun', years: 6, ta: 'சூரியன்' },
    { lord: 'moon', years: 10, ta: 'சந்திரன்' },
    { lord: 'mars', years: 7, ta: 'செவ்வாய்' },
    { lord: 'rahu', years: 18, ta: 'ராகு' },
    { lord: 'jupiter', years: 16, ta: 'குரு' },
    { lord: 'saturn', years: 19, ta: 'சனி' },
    { lord: 'mercury', years: 17, ta: 'புதன்' }
  ];

  // 27 Nakshatras with complete Tamil Porutham & traditional attributes
  // Rajju: 0=Paadha(பாதம்), 1=Thodai(தொடை), 2=Udhara/Vayiru(வயிறு), 3=Kantham/Kazhuthu(கழுத்து), 4=Siras(தலை)
  // Gana: Deva(தேவ), Manushya(மனுஷ), Rakshasa(ராட்சச)
  // Nadi: Adi(ஆதி), Madhya(மத்ய), Antya(அந்த்ய)
  const NAKSHATRAS = [
    { id: 0, en: 'Ashwini', ta: 'அஸ்வினி', lord: 'ketu', gana: 'Deva', ganaTa: 'தேவ கணம்', yoni: 'Horse (M)', yoniTa: 'ஆண் குதிரை', rajju: 'Paadha', rajjuTa: 'பாத ரஜ்ஜு (ஆரோகணம்)', nadi: 'Adi', nadiTa: 'ஆதி நாடி', birdTa: 'ராஜாளி', treeTa: 'எட்டி மரம்', deityTa: 'அஸ்வினி தேவர்கள்', padas: ['சு', 'சே', 'சோ', 'ல'] },
    { id: 1, en: 'Bharani', ta: 'பரணி', lord: 'venus', gana: 'Manushya', ganaTa: 'மனுஷ கணம்', yoni: 'Elephant (M)', yoniTa: 'ஆண் யானை', rajju: 'Thodai', rajjuTa: 'தொடை ரஜ்ஜு (ஆரோகணம்)', nadi: 'Madhya', nadiTa: 'மத்ய நாடி', birdTa: 'காகம்', treeTa: 'நெல்லி மரம்', deityTa: 'யமதர்மன்', padas: ['லி', 'லு', 'லே', 'லோ'] },
    { id: 2, en: 'Krittika', ta: 'கார்த்திகை', lord: 'sun', gana: 'Rakshasa', ganaTa: 'ராட்சச கணம்', yoni: 'Sheep (F)', yoniTa: 'பெண் ஆடு', rajju: 'Udhara', rajjuTa: 'வயிறு ரஜ்ஜு (ஆரோகணம்)', nadi: 'Antya', nadiTa: 'அந்த்ய நாடி', birdTa: 'மயில்', treeTa: 'அத்தி மரம்', deityTa: 'அக்னி பகவான்', padas: ['அ', 'இ', 'உ', 'எ'] },
    { id: 3, en: 'Rohini', ta: 'ரோகிணி', lord: 'moon', gana: 'Manushya', ganaTa: 'மனுஷ கணம்', yoni: 'Serpent (M)', yoniTa: 'ஆண் நாகம்', rajju: 'Kantham', rajjuTa: 'கழுத்து ரஜ்ஜு (ஆரோகணம்)', nadi: 'Antya', nadiTa: 'அந்த்ய நாடி', birdTa: 'ஆந்தை', treeTa: 'நாவல் மரம்', deityTa: 'பிரம்மா', padas: ['ஓ', 'வா', 'வி', 'வு'] },
    { id: 4, en: 'Mrigashira', ta: 'மிருகசீரிடம்', lord: 'mars', gana: 'Deva', ganaTa: 'தேவ கணம்', yoni: 'Serpent (F)', yoniTa: 'பெண் நாகம்', rajju: 'Siras', rajjuTa: 'சிரசு (தலை) ரஜ்ஜு', nadi: 'Madhya', nadiTa: 'மத்ய நாடி', birdTa: 'கோழி', treeTa: 'கருங்காலி மரம்', deityTa: 'சந்திரன்', padas: ['வே', 'வோ', 'கா', 'கி'] },
    { id: 5, en: 'Ardra', ta: 'திருவாதிரை', lord: 'rahu', gana: 'Manushya', ganaTa: 'மனுஷ கணம்', yoni: 'Dog (F)', yoniTa: 'பெண் நாய்', rajju: 'Kantham', rajjuTa: 'கழுத்து ரஜ்ஜு (அவரோகணம்)', nadi: 'Adi', nadiTa: 'ஆதி நாடி', birdTa: 'அன்றில்', treeTa: 'செங்கருங்காலி', deityTa: 'ருத்ரன் (சிவன்)', padas: ['கு', 'க', 'ங', 'ச'] },
    { id: 6, en: 'Punarvasu', ta: 'புனர்பூசம்', lord: 'jupiter', gana: 'Deva', ganaTa: 'தேவ கணம்', yoni: 'Cat (F)', yoniTa: 'பெண் பூனை', rajju: 'Udhara', rajjuTa: 'வயிறு ரஜ்ஜு (அவரோகணம்)', nadi: 'Adi', nadiTa: 'ஆதி நாடி', birdTa: 'அன்னம்', treeTa: 'மூங்கில்', deityTa: 'அதிதி தேவி', padas: ['கே', 'கோ', 'ஹா', 'ஹி'] },
    { id: 7, en: 'Pushya', ta: 'பூசம்', lord: 'saturn', gana: 'Deva', ganaTa: 'தேவ கணம்', yoni: 'Sheep (M)', yoniTa: 'ஆண் ஆடு', rajju: 'Thodai', rajjuTa: 'தொடை ரஜ்ஜு (அவரோகணம்)', nadi: 'Madhya', nadiTa: 'மத்ய நாடி', birdTa: 'நீர்க்காகம்', treeTa: 'அரச மரம்', deityTa: 'பிருஹஸ்பதி (குரு)', padas: ['ஹு', 'ஹே', 'ஹோ', 'டா'] },
    { id: 8, en: 'Ashlesha', ta: 'ஆயில்யம்', lord: 'mercury', gana: 'Rakshasa', ganaTa: 'ராட்சச கணம்', yoni: 'Cat (M)', yoniTa: 'ஆண் பூனை', rajju: 'Paadha', rajjuTa: 'பாத ரஜ்ஜு (அவரோகணம்)', nadi: 'Antya', nadiTa: 'அந்த்ய நாடி', birdTa: 'கிச்சிலி', treeTa: 'புன்னை மரம்', deityTa: 'சர்ப்ப தேவதைகள்', padas: ['டி', 'டு', 'டே', 'டோ'] },
    { id: 9, en: 'Magha', ta: 'மகம்', lord: 'ketu', gana: 'Rakshasa', ganaTa: 'ராட்சச கணம்', yoni: 'Rat (M)', yoniTa: 'ஆண் எலி', rajju: 'Paadha', rajjuTa: 'பாத ரஜ்ஜு (ஆரோகணம்)', nadi: 'Antya', nadiTa: 'அந்த்ய நாடி', birdTa: 'ஆண் கழுகு', treeTa: 'ஆலமரம்', deityTa: 'பித்ருக்கள்', padas: ['மா', 'மி', 'மு', 'மே'] },
    { id: 10, en: 'Purva Phalguni', ta: 'பூரம்', lord: 'venus', gana: 'Manushya', ganaTa: 'மனுஷ கணம்', yoni: 'Rat (F)', yoniTa: 'பெண் எலி', rajju: 'Thodai', rajjuTa: 'தொடை ரஜ்ஜு (ஆரோகணம்)', nadi: 'Madhya', nadiTa: 'மத்ய நாடி', birdTa: 'பெண் கழுகு', treeTa: 'புரசு மரம்', deityTa: 'பகன் (சூரியன்)', padas: ['மோ', 'டா', 'டி', 'டு'] },
    { id: 11, en: 'Uttara Phalguni', ta: 'உத்திரம்', lord: 'sun', gana: 'Manushya', ganaTa: 'மனுஷ கணம்', yoni: 'Cow (M)', yoniTa: 'ஆண் பசு (காளை)', rajju: 'Udhara', rajjuTa: 'வயிறு ரஜ்ஜு (ஆரோகணம்)', nadi: 'Adi', nadiTa: 'ஆதி நாடி', birdTa: 'காகம்', treeTa: 'அலரி மரம்', deityTa: 'ஆர்யமான்', padas: ['டே', 'டோ', 'பா', 'பி'] },
    { id: 12, en: 'Hasta', ta: 'ஹஸ்தம்', lord: 'moon', gana: 'Deva', ganaTa: 'தேவ கணம்', yoni: 'Buffalo (F)', yoniTa: 'பெண் எருமை', rajju: 'Kantham', rajjuTa: 'கழுத்து ரஜ்ஜு (ஆரோகணம்)', nadi: 'Adi', nadiTa: 'ஆதி நாடி', birdTa: 'பருந்து', treeTa: 'அத்தி மரம்', deityTa: 'சவிதா (சூரியன்)', padas: ['பூ', 'ஷ', 'ண', 'ட'] },
    { id: 13, en: 'Chitra', ta: 'சித்திரை', lord: 'mars', gana: 'Rakshasa', ganaTa: 'ராட்சச கணம்', yoni: 'Tiger (F)', yoniTa: 'பெண் புலி', rajju: 'Siras', rajjuTa: 'சிரசு (தலை) ரஜ்ஜு', nadi: 'Madhya', nadiTa: 'மத்ய நாடி', birdTa: 'மரங்கொத்தி', treeTa: 'வில்வ மரம்', deityTa: 'விஸ்வகர்மா', padas: ['பே', 'போ', 'ரா', 'ரி'] },
    { id: 14, en: 'Swati', ta: 'சுவாதி', lord: 'rahu', gana: 'Deva', ganaTa: 'தேவ கணம்', yoni: 'Buffalo (M)', yoniTa: 'ஆண் எருமை', rajju: 'Kantham', rajjuTa: 'கழுத்து ரஜ்ஜு (அவரோகணம்)', nadi: 'Antya', nadiTa: 'அந்த்ய நாடி', birdTa: 'தேனீ / சிட்டு', treeTa: 'மருத மரம்', deityTa: 'வாயு பகவான்', padas: ['ரு', 'ரே', 'ரோ', 'தா'] },
    { id: 15, en: 'Vishakha', ta: 'விசாகம்', lord: 'jupiter', gana: 'Rakshasa', ganaTa: 'ராட்சச கணம்', yoni: 'Tiger (M)', yoniTa: 'ஆண் புலி', rajju: 'Udhara', rajjuTa: 'வயிறு ரஜ்ஜு (அவரோகணம்)', nadi: 'Antya', nadiTa: 'அந்த்ய நாடி', birdTa: 'செம்பருந்து', treeTa: 'விளா மரம்', deityTa: 'இந்திராக்னி', padas: ['தி', 'து', 'தே', 'தோ'] },
    { id: 16, en: 'Anuradha', ta: 'அனுஷம்', lord: 'saturn', gana: 'Deva', ganaTa: 'தேவ கணம்', yoni: 'Deer (F)', yoniTa: 'பெண் மான்', rajju: 'Thodai', rajjuTa: 'தொடை ரஜ்ஜு (அவரோகணம்)', nadi: 'Madhya', nadiTa: 'மத்ய நாடி', birdTa: 'வானம்பாடி', treeTa: 'மகிழ மரம்', deityTa: 'மித்ரன்', padas: ['நா', 'நி', 'நு', 'நே'] },
    { id: 17, en: 'Jyeshtha', ta: 'கேட்டை', lord: 'mercury', gana: 'Rakshasa', ganaTa: 'ராட்சச கணம்', yoni: 'Deer (M)', yoniTa: 'ஆண் மான்', rajju: 'Paadha', rajjuTa: 'பாத ரஜ்ஜு (அவரோகணம்)', nadi: 'Adi', nadiTa: 'ஆதி நாடி', birdTa: 'சக்கரவாகம்', treeTa: 'பிராய் மரம்', deityTa: 'இந்திரன்', padas: ['நோ', 'யா', 'யி', 'யு'] },
    { id: 18, en: 'Mula', ta: 'மூலம்', lord: 'ketu', gana: 'Rakshasa', ganaTa: 'ராட்சச கணம்', yoni: 'Dog (M)', yoniTa: 'ஆண் நாய்', rajju: 'Paadha', rajjuTa: 'பாத ரஜ்ஜு (ஆரோகணம்)', nadi: 'Adi', nadiTa: 'ஆதி நாடி', birdTa: 'செம்போத்து', treeTa: 'மரா மரம்', deityTa: 'நிருதி', padas: ['யே', 'யோ', 'பா', 'பி'] },
    { id: 19, en: 'Purva Ashadha', ta: 'பூராடம்', lord: 'venus', gana: 'Manushya', ganaTa: 'மனுஷ கணம்', yoni: 'Monkey (M)', yoniTa: 'ஆண் குரங்கு', rajju: 'Thodai', rajjuTa: 'தொடை ரஜ்ஜு (ஆரோகணம்)', nadi: 'Madhya', nadiTa: 'மத்ய நாடி', birdTa: 'கவுதாரி', treeTa: 'வஞ்சி மரம்', deityTa: 'ஆபஸ் (நீர் தேவதை)', padas: ['பூ', 'தா', 'பா', 'டா'] },
    { id: 20, en: 'Uttara Ashadha', ta: 'உத்திராடம்', lord: 'sun', gana: 'Manushya', ganaTa: 'மனுஷ கணம்', yoni: 'Mongoose (M)', yoniTa: 'ஆண் கீரி', rajju: 'Udhara', rajjuTa: 'வயிறு ரஜ்ஜு (ஆரோகணம்)', nadi: 'Antya', nadiTa: 'அந்த்ய நாடி', birdTa: 'வலியன்', treeTa: 'பலா மரம்', deityTa: 'விஸ்வேதேவர்', padas: ['பே', 'போ', 'ஜா', 'ஜி'] },
    { id: 21, en: 'Shravana', ta: 'திருவோணம்', lord: 'moon', gana: 'Deva', ganaTa: 'தேவ கணம்', yoni: 'Monkey (F)', yoniTa: 'பெண் குரங்கு', rajju: 'Kantham', rajjuTa: 'கழுத்து ரஜ்ஜு (ஆரோகணம்)', nadi: 'Antya', nadiTa: 'அந்த்ய நாடி', birdTa: 'நாரை', treeTa: 'எருக்கு மரம்', deityTa: 'மகாவிஷ்ணு', padas: ['ஜு', 'ஜே', 'ஜோ', 'கா'] },
    { id: 22, en: 'Dhanishta', ta: 'அவிட்டம்', lord: 'mars', gana: 'Rakshasa', ganaTa: 'ராட்சச கணம்', yoni: 'Lion (F)', yoniTa: 'பெண் சிங்கம்', rajju: 'Siras', rajjuTa: 'சிரசு (தலை) ரஜ்ஜு', nadi: 'Madhya', nadiTa: 'மத்ய நாடி', birdTa: 'மயில்', treeTa: 'வன்னி மரம்', deityTa: 'அஷ்டவசுக்கள்', padas: ['கி', 'கு', 'கே', 'கோ'] },
    { id: 23, en: 'Shatabhisha', ta: 'சதயம்', lord: 'rahu', gana: 'Rakshasa', ganaTa: 'ராட்சச கணம்', yoni: 'Horse (F)', yoniTa: 'பெண் குதிரை', rajju: 'Kantham', rajjuTa: 'கழுத்து ரஜ்ஜு (அவரோகணம்)', nadi: 'Adi', nadiTa: 'ஆதி நாடி', birdTa: 'அண்டங்காக்கை', treeTa: 'கடம்பு மரம்', deityTa: 'வருண பகவான்', padas: ['கோ', 'சா', 'சி', 'சு'] },
    { id: 24, en: 'Purva Bhadrapada', ta: 'பூரட்டாதி', lord: 'jupiter', gana: 'Manushya', ganaTa: 'மனுஷ கணம்', yoni: 'Lion (M)', yoniTa: 'ஆண் சிங்கம்', rajju: 'Udhara', rajjuTa: 'வயிறு ரஜ்ஜு (அவரோகணம்)', nadi: 'Adi', nadiTa: 'ஆதி நாடி', birdTa: 'உள்ளான்', treeTa: 'தேமா மரம்', deityTa: 'அஜைகபாதர்', padas: ['சே', 'சோ', 'தா', 'தி'] },
    { id: 25, en: 'Uttara Bhadrapada', ta: 'உத்திரட்டாதி', lord: 'saturn', gana: 'Manushya', ganaTa: 'மனுஷ கணம்', yoni: 'Cow (F)', yoniTa: 'பெண் பசு', rajju: 'Thodai', rajjuTa: 'தொடை ரஜ்ஜு (அவரோகணம்)', nadi: 'Madhya', nadiTa: 'மத்ய நாடி', birdTa: 'கொக்கு', treeTa: 'வேம்பு மரம்', deityTa: 'அஹிர்புத்ந்யர்', padas: ['து', 'த', 'ஞ', 'தா'] },
    { id: 26, en: 'Revati', ta: 'ரேவதி', lord: 'mercury', gana: 'Deva', ganaTa: 'தேவ கணம்', yoni: 'Elephant (F)', yoniTa: 'பெண் யானை', rajju: 'Paadha', rajjuTa: 'பாத ரஜ்ஜு (அவரோகணம்)', nadi: 'Antya', nadiTa: 'அந்த்ய நாடி', birdTa: 'வல்லூறு', treeTa: 'இலுப்பை மரம்', deityTa: 'பூஷா தேவன்', padas: ['தே', 'தோ', 'சா', 'சி'] }
  ];

  // 30 Tithis (0..14 = Shukla Paksha, 15..29 = Krishna Paksha)
  const TITHI_NAMES = [
    { en: 'Pratipada', ta: 'பிரதமை' },
    { en: 'Dwitiya', ta: 'துவிதியை' },
    { en: 'Tritiya', ta: 'திருதியை' },
    { en: 'Chaturthi', ta: 'சதுர்த்தி' },
    { en: 'Panchami', ta: 'பஞ்சமி' },
    { en: 'Shashthi', ta: 'சஷ்டி' },
    { en: 'Saptami', ta: 'சப்தமி' },
    { en: 'Ashtami', ta: 'அஷ்டமி' },
    { en: 'Navami', ta: 'நவமி' },
    { en: 'Dashami', ta: 'தசமி' },
    { en: 'Ekadashi', ta: 'ஏகாதசி' },
    { en: 'Dwadashi', ta: 'துவாதசி' },
    { en: 'Trayodashi', ta: 'திரயோதசி' },
    { en: 'Chaturdashi', ta: 'சதுர்த்தசி' },
    { en: 'Purnima', ta: 'பௌர்ணமி' }
  ];

  // 27 Nithya Yogas
  const YOGAS = [
    { en: 'Vishkambha', ta: 'விஷ்கம்பம்', natureTa: 'அசுபம் (முதல் 3 நாழிகை)' },
    { en: 'Priti', ta: 'பிரீதி', natureTa: 'சுபம்' },
    { en: 'Ayushman', ta: 'ஆயுஷ்மான்', natureTa: 'சுபம்' },
    { en: 'Saubhagya', ta: 'சௌபாக்கியம்', natureTa: 'சுபம்' },
    { en: 'Shobhana', ta: 'சோபனம்', natureTa: 'சுபம்' },
    { en: 'Atiganda', ta: 'அதிகண்டம்', natureTa: 'அசுபம்' },
    { en: 'Sukarma', ta: 'சுகர்மம்', natureTa: 'சுபம்' },
    { en: 'Dhriti', ta: 'திருதி', natureTa: 'சுபம்' },
    { en: 'Shula', ta: 'சூலம்', natureTa: 'அசுபம்' },
    { en: 'Ganda', ta: 'கண்டம்', natureTa: 'அசுபம்' },
    { en: 'Vriddhi', ta: 'விருத்தி', natureTa: 'சுபம்' },
    { en: 'Dhruva', ta: 'துருவம்', natureTa: 'சுபம்' },
    { en: 'Vyaghata', ta: 'வியாகாதம்', natureTa: 'அசுபம்' },
    { en: 'Harshana', ta: 'ஹர்ஷணம்', natureTa: 'சுபம்' },
    { en: 'Vajra', ta: 'வஜ்ரம்', natureTa: 'அசுபம்' },
    { en: 'Siddhi', ta: 'சித்தி', natureTa: 'மகா சுபம்' },
    { en: 'Vyatipata', ta: 'வியதீபாதம்', natureTa: 'அசுபம்' },
    { en: 'Variyan', ta: 'வரியான்', natureTa: 'சுபம்' },
    { en: 'Parigha', ta: 'பரிகம்', natureTa: 'அசுபம்' },
    { en: 'Shiva', ta: 'சிவம்', natureTa: 'மகா சுபம்' },
    { en: 'Siddha', ta: 'சித்தம்', natureTa: 'மகா சுபம்' },
    { en: 'Sadhya', ta: 'சாத்தியம்', natureTa: 'சுபம்' },
    { en: 'Shubha', ta: 'சுபம்', natureTa: 'மகா சுபம்' },
    { en: 'Shukla', ta: 'சுக்லம்', natureTa: 'சுபம்' },
    { en: 'Brahma', ta: 'பிரம்மம்', natureTa: 'சுபம்' },
    { en: 'Indra', ta: 'இந்திரம்', natureTa: 'சுபம்' },
    { en: 'Vaidhriti', ta: 'வைதிருதி', natureTa: 'அசுபம்' }
  ];

  // Karanas: 0..59 half-tithis
  const MOVABLE_KARANAS = [
    { en: 'Bava', ta: 'பவம்' },
    { en: 'Balava', ta: 'பாலவம்' },
    { en: 'Kaulava', ta: 'கௌலவம்' },
    { en: 'Taitila', ta: 'தைதுலம்' },
    { en: 'Gara', ta: 'கரஜை' },
    { en: 'Vanija', ta: 'வணிஜை' },
    { en: 'Vishti (Bhadra)', ta: 'பத்திரை (விஷ்டி)' }
  ];
  const FIXED_KARANAS = {
    0: { en: 'Kimstughna', ta: 'கிம்ஸ்துக்னம்' },
    57: { en: 'Shakuni', ta: 'சகுனி' },
    58: { en: 'Chatushpada', ta: 'சதுஷ்பாதம்' },
    59: { en: 'Naga', ta: 'நாகவம்' }
  };

  // 7 Weekdays (0 = Sunday) + 1-indexed daytime 8-part segments for Rahu, Yama, Kuligai
  const WEEKDAYS = [
    { id: 0, en: 'Sunday', ta: 'ஞாயிறு', lord: 'sun', rahuSlot: 8, yamaSlot: 5, kuligaiSlot: 7 },
    { id: 1, en: 'Monday', ta: 'திங்கள்', lord: 'moon', rahuSlot: 2, yamaSlot: 4, kuligaiSlot: 6 },
    { id: 2, en: 'Tuesday', ta: 'செவ்வாய்', lord: 'mars', rahuSlot: 7, yamaSlot: 3, kuligaiSlot: 5 },
    { id: 3, en: 'Wednesday', ta: 'புதன்', lord: 'mercury', rahuSlot: 5, yamaSlot: 2, kuligaiSlot: 4 },
    { id: 4, en: 'Thursday', ta: 'வியாழன்', lord: 'jupiter', rahuSlot: 6, yamaSlot: 1, kuligaiSlot: 3 },
    { id: 5, en: 'Friday', ta: 'வெள்ளி', lord: 'venus', rahuSlot: 4, yamaSlot: 7, kuligaiSlot: 2 },
    { id: 6, en: 'Saturday', ta: 'சனி', lord: 'saturn', rahuSlot: 3, yamaSlot: 6, kuligaiSlot: 1 }
  ];

  // 12 Tamil Solar Months (index = Sun's Sidereal Rasi 0..11)
  const TAMIL_MONTHS = [
    { en: 'Chithirai', ta: 'சித்திரை' },
    { en: 'Vaikasi', ta: 'வைகாசி' },
    { en: 'Aani', ta: 'ஆனி' },
    { en: 'Aadi', ta: 'ஆடி' },
    { en: 'Aavani', ta: 'ஆவணி' },
    { en: 'Purattasi', ta: 'புரட்டாசி' },
    { en: 'Aippasi', ta: 'ஐப்பசி' },
    { en: 'Karthigai', ta: 'கார்த்திகை' },
    { en: 'Margazhi', ta: 'மார்கழி' },
    { en: 'Thai', ta: 'தை' },
    { en: 'Maasi', ta: 'மாசி' },
    { en: 'Panguni', ta: 'பங்குனி' }
  ];

  // 60 Tamil Jovian Years (Prabhava = index 0 at solar year 1987-88, 1927-28, 2047-48)
  const TAMIL_YEARS = [
    { en: 'Prabhava', ta: 'பிரபவ' },
    { en: 'Vibhava', ta: 'விபவ' },
    { en: 'Shukla', ta: 'சுக்ல' },
    { en: 'Pramodoota', ta: 'பிரமோதூத' },
    { en: 'Prajothpatti', ta: 'பிரஜோத்பத்தி' },
    { en: 'Aangirasa', ta: 'ஆங்கீரச' },
    { en: 'Shrimukha', ta: 'ஸ்ரீமுக' },
    { en: 'Bhava', ta: 'பவ' },
    { en: 'Yuva', ta: 'யுவ' },
    { en: 'Dhatu', ta: 'தாது' },
    { en: 'Ishvara', ta: 'ஈஸ்வர' },
    { en: 'Bahudhanya', ta: 'வெகுதான்ய' },
    { en: 'Pramathi', ta: 'பிரமாதி' },
    { en: 'Vikrama', ta: 'விக்ரம' },
    { en: 'Vishu', ta: 'விஷு' },
    { en: 'Chitrabhanu', ta: 'சித்திரபானு' },
    { en: 'Subhanu', ta: 'சுபானு' },
    { en: 'Tarana', ta: 'தாரண' },
    { en: 'Parthiva', ta: 'பார்த்திப' },
    { en: 'Vyaya', ta: 'வியய' },
    { en: 'Sarvajit', ta: 'சர்வஜித்' },
    { en: 'Sarvadhari', ta: 'சர்வதாரி' },
    { en: 'Virodhi', ta: 'விரோதி' },
    { en: 'Vikruti', ta: 'விக்ருதி' },
    { en: 'Khara', ta: 'கர' },
    { en: 'Nandana', ta: 'நந்தன' },
    { en: 'Vijaya', ta: 'விஜய' },
    { en: 'Jaya', ta: 'ஜய' },
    { en: 'Manmatha', ta: 'மன்மத' },
    { en: 'Durmukhi', ta: 'துன்முகி' },
    { en: 'Hevilambi', ta: 'ஹேவிளம்பி' },
    { en: 'Vilambi', ta: 'விளம்பி' },
    { en: 'Vikari', ta: 'விகாரி' },
    { en: 'Sharvari', ta: 'சார்வரி' },
    { en: 'Plava', ta: 'பிலவ' },
    { en: 'Shubhakrit', ta: 'சுபகிருது' },
    { en: 'Shobhakrit', ta: 'சோபகிருது' },
    { en: 'Krodhi', ta: 'குரோதி' },
    { en: 'Vishvavasu', ta: 'விசுவாவசு' },
    { en: 'Parabhava', ta: 'பராபவ' },
    { en: 'Plavanga', ta: 'பிலவங்க' },
    { en: 'Kilaka', ta: 'கீலக' },
    { en: 'Saumya', ta: 'சௌம்ய' },
    { en: 'Sadharana', ta: 'சாதாரண' },
    { en: 'Virodhikrit', ta: 'விரோதிகிருது' },
    { en: 'Paridhabi', ta: 'பரிதாபி' },
    { en: 'Pramadhicha', ta: 'பிரமாதீச' },
    { en: 'Ananda', ta: 'ஆனந்த' },
    { en: 'Rakshasa', ta: 'ராட்சச' },
    { en: 'Nala', ta: 'நள' },
    { en: 'Pingala', ta: 'பிங்கள' },
    { en: 'Kalayukti', ta: 'காளயுக்தி' },
    { en: 'Siddharthi', ta: 'சித்தார்த்தி' },
    { en: 'Raudri', ta: 'ரௌத்ரி' },
    { en: 'Durmathi', ta: 'துர்மதி' },
    { en: 'Dundubhi', ta: 'துந்துபி' },
    { en: 'Rudhirodgari', ta: 'ருத்ரோத்காரி' },
    { en: 'Raktakshi', ta: 'ரக்தாக்ஷி' },
    { en: 'Krodhana', ta: 'குரோதன' },
    { en: 'Akshaya', ta: 'அட்சய' }
  ];

  // 12 Bhavas (Houses) in Tamil
  const BHAVAS = [
    { num: 1, en: 'Lagna (Tanu)', ta: 'லக்னம் (தனு பாவம்)', domainTa: 'உடல், தோற்றம், ஆளுமை, ஆயுள்' },
    { num: 2, en: 'Dhana', ta: 'தன பாவம்', domainTa: 'செல்வம், குடும்பம், வாக்கு, கல்வி' },
    { num: 3, en: 'Sahaja', ta: 'சகோதர பாவம்', domainTa: 'தைரியம், இளைய சகோதரம், முயற்சி' },
    { num: 4, en: 'Sukha', ta: 'சுக பாவம்', domainTa: 'தாய், வீடு, வாகனம், நிலபுலன்கள், சுகம்' },
    { num: 5, en: 'Putra', ta: 'புத்திர பாவம்', domainTa: 'குழந்தைகள், பூர்வ புண்ணியம், புத்தி, காதல்' },
    { num: 6, en: 'Ripu / Roga', ta: 'சத்ரு / ரோக பாவம்', domainTa: 'நோய், கடன், எதிரி, போட்டி வெற்றி' },
    { num: 7, en: 'Kalatra', ta: 'களத்திர பாவம்', domainTa: 'திருமணம், வாழ்க்கைத் துணை, கூட்டுத் தொழில்' },
    { num: 8, en: 'Ayur', ta: 'ஆயுள் பாவம்', domainTa: 'ஆயுள், திடீர் அதிர்ஷ்டம், ஆராய்ச்சி, தடைகள்' },
    { num: 9, en: 'Bhagya', ta: 'பாக்கிய பாவம்', domainTa: 'தந்தை, அதிர்ஷ்டம், தர்மம், உயர் கல்வி, ஆன்மீகம்' },
    { num: 10, en: 'Karma', ta: 'கர்ம பாவம்', domainTa: 'தொழில், உத்தியோகம், பதவி, புகழ்' },
    { num: 11, en: 'Labha', ta: 'லாப பாவம்', domainTa: 'வருமானம், லாபம், மூத்த சகோதரம், ஆசை நிறைவேறுதல்' },
    { num: 12, en: 'Vyaya', ta: 'விரய பாவம்', domainTa: 'செலவு, வெளிநாட்டுப் பயணம், மோட்சம், சயன சுகம்' }
  ];

  global.AstroData = {
    RASIS,
    SOUTH_INDIAN_GRID,
    GRAHAS,
    GRAHA_ORDER,
    DASA_SEQUENCE,
    NAKSHATRAS,
    TITHI_NAMES,
    YOGAS,
    MOVABLE_KARANAS,
    FIXED_KARANAS,
    WEEKDAYS,
    TAMIL_MONTHS,
    TAMIL_YEARS,
    BHAVAS
  };
})(window);
