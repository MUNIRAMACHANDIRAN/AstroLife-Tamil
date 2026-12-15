/**
 * AstroLife - Complete Tamil Vedic Astrology & Deep Prediction Engine
 */
(function (global) {
  'use strict';

  const E = global.AstroEphemeris;
  const D = global.AstroData;

  function getRasi(sidLon) {
    const norm = E.norm360(sidLon);
    const id = Math.floor(norm / 30) % 12;
    const degInRasi = norm % 30;
    return { id, degInRasi, meta: D.RASIS[id] };
  }

  function getNavamsa(sidLon) {
    const norm = E.norm360(sidLon);
    const padaSize = 360 / 108; // 3° 20'
    const navIndex = Math.floor(norm / padaSize) % 12;
    const degInNav = ((norm % padaSize) / padaSize) * 30;
    return { id: navIndex, degInNav, meta: D.RASIS[navIndex] };
  }

  function getNakshatra(sidLon) {
    const norm = E.norm360(sidLon);
    const nakArc = 360 / 27; // 13° 20'
    const id = Math.floor(norm / nakArc) % 27;
    const degInNak = norm % nakArc;
    const pada = Math.floor(degInNak / (nakArc / 4)) + 1;
    const elapsedFrac = degInNak / nakArc;
    const remainingFrac = 1 - elapsedFrac;
    return {
      id,
      pada,
      degInNak,
      elapsedFrac,
      remainingFrac,
      meta: D.NAKSHATRAS[id],
      syllable: D.NAKSHATRAS[id].padas[pada - 1]
    };
  }

  /**
   * Compute planetary dignity & 5-fold friendship (Panchadha Maitri)
   */
  function evaluateDignity(grahaId, rasiId, degInRasi, allGrahaRasis) {
    const g = D.GRAHAS[grahaId];
    if (rasiId === g.exaltRasi) {
      const peak = Math.abs(degInRasi - g.exaltDeg) <= 3;
      return { code: 'exalted', ta: peak ? 'பரமோச்சம்' : 'உச்சம்', score: 95 };
    }
    if (rasiId === g.debilRasi) {
      const deep = Math.abs(degInRasi - g.debilDeg) <= 3;
      return { code: 'debilitated', ta: deep ? 'பரம நீசம்' : 'நீசம்', score: 20 };
    }
    if (g.moola && rasiId === g.moola.rasi && degInRasi >= g.moola.start && degInRasi < g.moola.end) {
      return { code: 'moolatrikona', ta: 'மூலத்திரிகோணம்', score: 88 };
    }
    if (g.ownRasis.includes(rasiId)) {
      return { code: 'own', ta: 'ஆட்சி', score: 82 };
    }

    // Sign lord relationship (Naisargika + Tatkalika)
    const signLord = D.RASIS[rasiId].lord;
    if (signLord === grahaId) return { code: 'own', ta: 'ஆட்சி', score: 82 };

    let nat = 0; // +1 friend, 0 neutral, -1 enemy
    if (g.friends.includes(signLord)) nat = 1;
    else if (g.enemies.includes(signLord)) nat = -1;

    // Tatkalika Maitri: planets in 2,3,4,10,11,12 from planet's rasi are temporary friends
    const lordRasi = allGrahaRasis[signLord];
    const diff = ((lordRasi - rasiId + 12) % 12) + 1;
    const tat = [2, 3, 4, 10, 11, 12].includes(diff) ? 1 : -1;

    const total = nat + tat;
    if (total === 2) return { code: 'great_friend', ta: 'அதிநட்பு', score: 75 };
    if (total === 1) return { code: 'friend', ta: 'நட்பு', score: 65 };
    if (total === 0) return { code: 'neutral', ta: 'சமம்', score: 52 };
    if (total === -1) return { code: 'enemy', ta: 'பகை', score: 38 };
    return { code: 'great_enemy', ta: 'அதிபகை', score: 28 };
  }

  /**
   * Calculate exact Tamil Solar Month Day by finding when Sun crossed rasi * 30°
   */
  function calcTamilCalendar(birthJdUT, sunSidLon, sunRasiId, ayanamsaMode, tzHours) {
    const targetLon = sunRasiId * 30;
    // Estimate days since ingress
    let diffDeg = E.norm360(sunSidLon - targetLon);
    let estJd = birthJdUT - diffDeg / 0.9856;

    // Refine Sun ingress JD using Newton/secant steps
    for (let i = 0; i < 4; i++) {
      const dt = E.calcDeltaT(2020, 6);
      const jde = estJd + dt / 86400;
      const T = (jde - 2451545.0) / 36525.0;
      const nut = E.calcNutation(T);
      const ay = E.calcAyanamsa(T, nut, ayanamsaMode).trueAyanamsa;
      const sun = E.calcSun(T, nut);
      const sid = E.norm360(sun.apparentLon - ay);
      const err = E.norm180(sid - targetLon);
      estJd -= err / 1.0;
    }

    const ingressLocal = E.jdToLocal(estJd, tzHours);
    const birthLocal = E.jdToLocal(birthJdUT, tzHours);

    // Traditional Tamil Sankranti rule: if ingress occurs before sunset (~18:00), that day is Day 1
    const ingressHr = ingressLocal.hour + ingressLocal.minute / 60;
    const ingressDayCount = ingressHr < 18 ? 0 : 1;

    const ingressMidnightJD = E.toJulianDay(ingressLocal.year, ingressLocal.month, ingressLocal.day, 0, 0, 0, tzHours);
    const birthMidnightJD = E.toJulianDay(birthLocal.year, birthLocal.month, birthLocal.day, 0, 0, 0, tzHours);
    let tamilDay = Math.round(birthMidnightJD - ingressMidnightJD) + 1 - ingressDayCount;
    if (tamilDay < 1) tamilDay = 1;

    // Tamil Solar Year (Chithirai = rasi 0 begins new year)
    let solarYear = birthLocal.year;
    if (birthLocal.month <= 4 && sunRasiId >= 9) {
      solarYear -= 1;
    }
    const yearIdx = ((solarYear - 1987) % 60 + 60) % 60;

    return {
      year: D.TAMIL_YEARS[yearIdx],
      month: D.TAMIL_MONTHS[sunRasiId],
      day: tamilDay,
      ingressLocal
    };
  }

  /**
   * Compute Full Panchangam details for a snapshot
   */
  function computePanchangam(snapshot, input) {
    const sunLon = snapshot.grahas.sun.sidLon;
    const moonLon = snapshot.grahas.moon.sidLon;
    const sunRasi = getRasi(sunLon);
    const moonNak = getNakshatra(moonLon);

    // Tithi
    const tithiDiff = E.norm360(moonLon - sunLon);
    const tithiIdx = Math.floor(tithiDiff / 12) % 30;
    const tithiDegRem = 12 - (tithiDiff % 12);
    const tithiRemPct = (tithiDegRem / 12) * 100;
    const relSpeed = Math.max(8, snapshot.grahas.moon.speedPerDay - snapshot.grahas.sun.speedPerDay);
    const tithiHoursLeft = (tithiDegRem / relSpeed) * 24;

    let tithiNameObj;
    let pakshaTa, pakshaEn;
    if (tithiIdx < 15) {
      pakshaTa = 'சுக்ல பட்சம் (வளர்பிறை)';
      pakshaEn = 'Shukla Paksha';
      tithiNameObj = D.TITHI_NAMES[tithiIdx];
    } else {
      pakshaTa = 'கிருஷ்ண பட்சம் (தேய்பிறை)';
      pakshaEn = 'Krishna Paksha';
      tithiNameObj = (tithiIdx === 29)
        ? { en: 'Amavasya', ta: 'அமாவாசை' }
        : D.TITHI_NAMES[tithiIdx - 15];
    }

    // Nakshatra end time estimate
    const nakDegRem = (360 / 27) - moonNak.degInNak;
    const nakHoursLeft = (nakDegRem / Math.max(10, snapshot.grahas.moon.speedPerDay)) * 24;

    // Yoga
    const yogaSum = E.norm360(sunLon + moonLon);
    const yogaIdx = Math.floor(yogaSum / (360 / 27)) % 27;
    const yogaDegRem = (360 / 27) - (yogaSum % (360 / 27));
    const yogaRemPct = (yogaDegRem / (360 / 27)) * 100;

    // Karana
    const karanaIdx = Math.floor(tithiDiff / 6) % 60;
    const karanaObj = D.FIXED_KARANAS[karanaIdx] || D.MOVABLE_KARANAS[(karanaIdx - 1) % 7];

    // Vedic Weekday (Sunrise to Sunrise rule)
    const birthLocal = E.jdToLocal(snapshot.jdUT, input.tz);
    const birthHours = input.hour + input.minute / 60 + (input.second || 0) / 3600;
    const sr = snapshot.sunTimes.sunriseHours ?? 6.0;
    const ss = snapshot.sunTimes.sunsetHours ?? 18.0;
    const isBeforeSunrise = birthHours < sr;
    const vedicDow = isBeforeSunrise ? (birthLocal.dow + 6) % 7 : birthLocal.dow;
    const weekday = D.WEEKDAYS[vedicDow];
    const civilWeekday = D.WEEKDAYS[birthLocal.dow];

    // Rahu Kalam, Yamagandam, Kuligai based on exact Sunrise-Sunset
    const slotLen = (ss - sr) / 8;
    const formatSlot = (slotIdx) => {
      const start = sr + (slotIdx - 1) * slotLen;
      const end = sr + slotIdx * slotLen;
      return `${E.formatHoursHM(start)} – ${E.formatHoursHM(end)}`;
    };

    const abhijitStart = snapshot.sunTimes.noonHours - 0.4;
    const abhijitEnd = snapshot.sunTimes.noonHours + 0.4;

    const tamilCal = calcTamilCalendar(snapshot.jdUT, sunLon, sunRasi.id, snapshot.ayanamsaMode, input.tz);

    return {
      weekday,
      civilWeekday,
      isBeforeSunrise,
      tamilCal,
      pakshaTa,
      pakshaEn,
      tithi: {
        index: tithiIdx + 1,
        ...tithiNameObj,
        remPct: tithiRemPct,
        hoursLeft: tithiHoursLeft,
        endTimeFormatted: E.formatHoursHM((birthHours + tithiHoursLeft) % 24)
      },
      nakshatra: {
        ...moonNak,
        remPct: moonNak.remainingFrac * 100,
        hoursLeft: nakHoursLeft,
        endTimeFormatted: E.formatHoursHM((birthHours + nakHoursLeft) % 24)
      },
      yoga: {
        index: yogaIdx + 1,
        ...D.YOGAS[yogaIdx],
        remPct: yogaRemPct
      },
      karana: {
        index: karanaIdx + 1,
        ...karanaObj
      },
      sunrise: E.formatHoursHM(sr),
      sunset: E.formatHoursHM(ss),
      rahuKalam: formatSlot(weekday.rahuSlot),
      yamagandam: formatSlot(weekday.yamaSlot),
      kuligai: formatSlot(weekday.kuligaiSlot),
      abhijit: `${E.formatHoursHM(abhijitStart)} – ${E.formatHoursHM(abhijitEnd)}`,
      dinamanaHours: snapshot.sunTimes.dayLengthHours
    };
  }

  /**
   * Vimshottari Dasa, Bhukti, Antardasa Calculation
   * Uses 365.2425 days per year (standard Gregorian tropical year matching Drik Panchang)
   */
  const DAYS_PER_YEAR = 365.2425;

  function addDaysToJD(jd, days) {
    return jd + days;
  }

  function formatDurationYMD(totalYears) {
    const y = Math.floor(totalYears);
    const remM = (totalYears - y) * 12;
    const m = Math.floor(remM);
    const d = Math.round((remM - m) * 30.436875);
    return { y, m, d, textTa: `${y} வரு ${m} மா ${d} நா`, textEn: `${y}y ${m}m ${d}d` };
  }

  function formatJDDate(jd, tz) {
    const dt = E.jdToLocal(jd, tz);
    return `${String(dt.day).padStart(2, '0')}-${String(dt.month).padStart(2, '0')}-${dt.year}`;
  }

  function computeVimshottariDasa(birthJdUT, moonNak, tz, nowJdUT) {
    const startLord = moonNak.meta.lord;
    const startIdx = D.DASA_SEQUENCE.findIndex((x) => x.lord === startLord);
    const firstTotalYears = D.DASA_SEQUENCE[startIdx].years;
    const balanceYears = firstTotalYears * moonNak.remainingFrac;
    const elapsedYears = firstTotalYears * moonNak.elapsedFrac;
    const balanceFormatted = formatDurationYMD(balanceYears);

    const dasas = [];
    // Cycle starts at birthJdUT - elapsedYears * DAYS_PER_YEAR
    let cursorJD = birthJdUT - elapsedYears * DAYS_PER_YEAR;

    for (let i = 0; i < 9; i++) {
      const seq = D.DASA_SEQUENCE[(startIdx + i) % 9];
      const fullEndJD = cursorJD + seq.years * DAYS_PER_YEAR;
      const effectiveStartJD = i === 0 ? birthJdUT : cursorJD;

      // Compute 9 Bhuktis inside this Mahadasa (using full theoretical start cursorJD)
      const bhuktis = [];
      let bCursor = cursorJD;
      for (let j = 0; j < 9; j++) {
        const bSeq = D.DASA_SEQUENCE[(startIdx + i + j) % 9];
        const bYears = (seq.years * bSeq.years) / 120;
        const bEnd = bCursor + bYears * DAYS_PER_YEAR;
        if (bEnd > birthJdUT) {
          const effBStart = Math.max(bCursor, birthJdUT);
          // Antardasas inside Bhukti
          const antars = [];
          let aCursor = bCursor;
          for (let k = 0; k < 9; k++) {
            const aSeq = D.DASA_SEQUENCE[(startIdx + i + j + k) % 9];
            const aYears = (bYears * aSeq.years) / 120;
            const aEnd = aCursor + aYears * DAYS_PER_YEAR;
            if (aEnd > birthJdUT) {
              const effAStart = Math.max(aCursor, birthJdUT);
              antars.push({
                lord: aSeq.lord,
                ta: aSeq.ta,
                startJD: effAStart,
                endJD: aEnd,
                startStr: formatJDDate(effAStart, tz),
                endStr: formatJDDate(aEnd, tz),
                isCurrent: nowJdUT >= effAStart && nowJdUT < aEnd
              });
            }
            aCursor = aEnd;
          }

          bhuktis.push({
            lord: bSeq.lord,
            ta: bSeq.ta,
            years: bYears,
            startJD: effBStart,
            endJD: bEnd,
            startStr: formatJDDate(effBStart, tz),
            endStr: formatJDDate(bEnd, tz),
            isCurrent: nowJdUT >= effBStart && nowJdUT < bEnd,
            antars
          });
        }
        bCursor = bEnd;
      }

      dasas.push({
        lord: seq.lord,
        ta: seq.ta,
        totalYears: seq.years,
        isBirthDasa: i === 0,
        startJD: effectiveStartJD,
        endJD: fullEndJD,
        startStr: formatJDDate(effectiveStartJD, tz),
        endStr: formatJDDate(fullEndJD, tz),
        isCurrent: nowJdUT >= effectiveStartJD && nowJdUT < fullEndJD,
        bhuktis
      });

      cursorJD = fullEndJD;
    }

    const currentMaha = dasas.find((d) => d.isCurrent) || dasas[0];
    const currentBhukti = currentMaha ? (currentMaha.bhuktis.find((b) => b.isCurrent) || currentMaha.bhuktis[0]) : null;
    const currentAntar = currentBhukti ? (currentBhukti.antars.find((a) => a.isCurrent) || currentBhukti.antars[0]) : null;

    return {
      balanceAtBirth: balanceFormatted,
      birthDasaLord: D.GRAHAS[startLord],
      dasas,
      current: {
        maha: currentMaha,
        bhukti: currentBhukti,
        antar: currentAntar
      }
    };
  }

  /**
   * Check if a planet aspects a target house (1-indexed house 1..12)
   */
  function getAspectedHouses(grahaId, houseNum) {
    const aspects = D.GRAHAS[grahaId].aspects;
    return aspects.map((a) => ((houseNum - 1 + a - 1) % 12) + 1);
  }

  /**
   * Dosha Analyzer (Sevvai, Kala Sarpa, Rahu-Ketu)
   */
  function analyzeDoshas(grahaTable, lagnaRasiId, moonRasiId, venusRasiId) {
    const mars = grahaTable.mars;
    const rahu = grahaTable.rahu;
    const ketu = grahaTable.ketu;
    const jup = grahaTable.jupiter;
    const moon = grahaTable.moon;

    // 1. Sevvai Dosha (Mangal / Kuja Dosha)
    const marsFromLagna = ((mars.rasi.id - lagnaRasiId + 12) % 12) + 1;
    const marsFromMoon = ((mars.rasi.id - moonRasiId + 12) % 12) + 1;
    const marsFromVenus = ((mars.rasi.id - venusRasiId + 12) % 12) + 1;

    const doshaHouses = [2, 4, 7, 8, 12];
    const inLagna = doshaHouses.includes(marsFromLagna);
    const inMoon = doshaHouses.includes(marsFromMoon);
    const inVenus = doshaHouses.includes(marsFromVenus);

    // Check cancellation / Parihara conditions
    const cancellations = [];
    if (mars.rasi.id === 0 || mars.rasi.id === 7) cancellations.push('செவ்வாய் ஆட்சி வீட்டில் (மேஷம்/விருச்சிகம்) உள்ளார்.');
    if (mars.rasi.id === 9) cancellations.push('செவ்வாய் உச்சம் (மகரம்) பெற்றுள்ளார்.');
    if (mars.rasi.id === jup.rasi.id || getAspectedHouses('jupiter', jup.house).includes(mars.house)) {
      cancellations.push('குரு பகவான் சேர்க்கை அல்லது சுபப் பார்வை பெற்றுள்ளார்.');
    }
    if (mars.rasi.id === moon.rasi.id) cancellations.push('சந்திர மங்கள யோகம் பெற்று தோஷம் குறைகிறது.');
    if ((marsFromLagna === 2 && (mars.rasi.id === 2 || mars.rasi.id === 5)) ||
        (marsFromLagna === 12 && (mars.rasi.id === 1 || mars.rasi.id === 6)) ||
        (marsFromLagna === 4 && (mars.rasi.id === 0 || mars.rasi.id === 7)) ||
        (marsFromLagna === 8 && (mars.rasi.id === 8 || mars.rasi.id === 11))) {
      cancellations.push('விதிவிலக்கு ராசியில் செவ்வாய் அமர்ந்துள்ளதால் தோஷ நிவர்த்தி.');
    }

    let sevvaiStatus = 'none';
    let sevvaiSummaryTa = 'லக்னம், சந்திரன், சுக்கிரன் ஆகியவற்றிலிருந்து 2, 4, 7, 8, 12-ம் இடங்களில் செவ்வாய் இல்லை. சுத்த ஜாதகம் (செவ்வாய் தோஷம் இல்லை).';
    if (inLagna || inMoon || inVenus) {
      if (cancellations.length > 0) {
        sevvaiStatus = 'cancelled';
        sevvaiSummaryTa = `லக்னத்திற்கு ${marsFromLagna}-ம் வீட்டிலும், சந்திரனுக்கு ${marsFromMoon}-ம் வீட்டிலும் செவ்வாய் இருந்தாலும், ${cancellations.join(' ')} எனவே செவ்வாய் தோஷம் நிவர்த்தியாகிறது (லேசான தோஷம் மட்டுமே).`;
      } else {
        sevvaiStatus = 'present';
        sevvaiSummaryTa = `லக்னத்திற்கு ${marsFromLagna}-ம் வீடு / சந்திரனுக்கு ${marsFromMoon}-ம் வீடு / சுக்கிரனுக்கு ${marsFromVenus}-ம் வீட்டில் செவ்வாய் உள்ளதால் செவ்வாய் தோஷம் உள்ளது. திருமணப் பொருத்தத்தின்போது தகுந்த செவ்வாய் தோஷ ஜாதகத்துடன் சேர்க்கவும்.`;
      }
    }

    // 2. Kala Sarpa Dosha
    const sevenPlanets = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
    const rLon = rahu.sidLon;
    const kLon = ketu.sidLon;
    // Check if all 7 lie in [rahu -> ketu] or [ketu -> rahu]
    let allRahuToKetu = true;
    let allKetuToRahu = true;
    sevenPlanets.forEach((pId) => {
      const pLon = grahaTable[pId].sidLon;
      const distRK = E.norm360(pLon - rLon);
      const spanRK = E.norm360(kLon - rLon);
      if (distRK > spanRK) allRahuToKetu = false;
      else allKetuToRahu = false;
    });

    const ksNames = [
      'அனந்த', 'குளிக', 'வாசுகி', 'சங்கபால', 'பத்ம', 'மகாபத்ம',
      'தக்ஷக', 'கார்கோடக', 'சங்கசூட', 'காதக', 'விஷ்தர', 'சேஷநாக'
    ];
    let kalaSarpa = { present: false, nameTa: 'இல்லை', summaryTa: 'அனைத்து கிரகங்களும் ராகு-கேது அச்சுக்குள் சிக்கவில்லை. கால சர்ப்ப தோஷம் இல்லை.' };
    if (allRahuToKetu || allKetuToRahu) {
      const ksName = ksNames[(rahu.house - 1) % 12];
      const dirTa = allRahuToKetu ? 'உதித்த (அபசவ்ய / தோஷ)' : 'அஸ்தமன (சவ்ய / யோக)';
      kalaSarpa = {
        present: true,
        nameTa: `${ksName} கால சர்ப்ப தோஷம்`,
        summaryTa: `7 கிரகங்களும் ராகு (${rahu.house}-ம் வீடு) மற்றும் கேது (${ketu.house}-ம் வீடு) இடையே அமைந்துள்ளன. இது ${ksName} கால சர்ப்ப அமைப்பாகும் (${dirTa}). 32 வயதுக்குப் பிறகு மிகுந்த முன்னேற்றம் தரும்.`
      };
    }

    // 3. Rahu-Ketu / Naga Dosha
    const rahuHouse = rahu.house;
    const rahuFromMoon = ((rahu.rasi.id - moonRasiId + 12) % 12) + 1;
    let rahuKetuStatus = 'none';
    let rahuKetuSummaryTa = '1/7 மற்றும் 2/8-ம் இடங்களில் ராகு-கேது இல்லாததால் சர்ப்ப/நாக தோஷம் இல்லை.';
    if ([1, 2, 7, 8].includes(rahuHouse) || [1, 2, 7, 8].includes(rahuFromMoon)) {
      rahuKetuStatus = 'present';
      rahuKetuSummaryTa = `லக்னத்திற்கு ${rahuHouse}-ம் வீட்டில் ராகு மற்றும் ${ketu.house}-ம் வீட்டில் கேது (சந்திரனுக்கு ${rahuFromMoon}-ல் ராகு) உள்ளதால் சர்ப்ப தோஷம் காணப்படுகிறது. ராகு-கேது பிரீதி மற்றும் பொருத்தத்தில் கவனிக்கவும்.`;
    }

    return {
      sevvai: { status: sevvaiStatus, marsFromLagna, marsFromMoon, marsFromVenus, cancellations, summaryTa: sevvaiSummaryTa },
      kalaSarpa,
      rahuKetu: { status: rahuKetuStatus, rahuHouse, rahuFromMoon, summaryTa: rahuKetuSummaryTa }
    };
  }

  /**
   * Detect Major Vedic Yogas
   */
  function analyzeYogas(grahaTable, lagnaRasiId, moonRasiId) {
    const yogas = [];
    const jup = grahaTable.jupiter;
    const moon = grahaTable.moon;
    const sun = grahaTable.sun;
    const merc = grahaTable.mercury;
    const mars = grahaTable.mars;
    const ven = grahaTable.venus;
    const sat = grahaTable.saturn;

    // 1. Gajakesari Yoga: Jupiter in Kendra (1,4,7,10) from Moon
    const jupFromMoon = ((jup.rasi.id - moonRasiId + 12) % 12) + 1;
    if ([1, 4, 7, 10].includes(jupFromMoon)) {
      yogas.push({
        nameTa: 'கஜகேசரி யோகம்',
        en: 'Gajakesari Yoga',
        strength: jup.dignity.score >= 65 ? 'உயர் நிலை' : 'நடுத்தர நிலை',
        descTa: 'சந்திரனுக்கு கேந்திரத்தில் (1, 4, 7, 10) குரு அமைந்துள்ளது. அறிவுக்கூர்மை, சமூக மதிப்பு, தலைமைப் பண்பு மற்றும் நீடித்த புகழ் தரும்.'
      });
    }

    // 2. Budhaditya Yoga: Sun & Mercury in same Rasi
    if (sun.rasi.id === merc.rasi.id) {
      yogas.push({
        nameTa: 'புதாதித்ய யோகம் (நிபுண யோகம்)',
        en: 'Budhaditya Yoga',
        strength: merc.isCombust ? 'சாதாரண நிலை (புதன் அஸ்தமனம்)' : 'மிகச் சிறப்பு',
        descTa: 'சூரியனும் புதனும் ஒரே ராசியில் இணைந்துள்ளனர். உயர்கல்வி, கணித/தொழில்நுட்பத் திறன், பேச்சாற்றல் மற்றும் நிர்வாகத் திறன் சிறக்கும்.'
      });
    }

    // 3. Chandra Mangala Yoga
    const marsFromMoon = ((mars.rasi.id - moonRasiId + 12) % 12) + 1;
    if (marsFromMoon === 1 || marsFromMoon === 7) {
      yogas.push({
        nameTa: 'சந்திர மங்கள யோகம்',
        en: 'Chandra Mangala Yoga',
        strength: 'சிறப்பு',
        descTa: 'சந்திரனும் செவ்வாயும் இணைந்து அல்லது சமசப்தமமாக உள்ளனர். பொருளாதார வளர்ச்சி, சொத்து சேர்க்கை மற்றும் சுய முயற்சியில் வெற்றி கிடைக்கும்.'
      });
    }

    // 4. Pancha Mahapurusha Yogas (Mars, Merc, Jup, Ven, Sat in Own/Exalt & Kendra from Lagna)
    const pmp = [
      { id: 'mars', nameTa: 'ருசக யோகம்', en: 'Ruchaka Yoga', descTa: 'செவ்வாய் ஆட்சி/உச்சம் பெற்று லக்ன கேந்திரத்தில் உள்ளார். அசாத்திய தைரியம், நிலபுலன், தலைமை மற்றும் போட்டி வெற்றி தரும்.' },
      { id: 'mercury', nameTa: 'பத்ர யோகம்', en: 'Bhadra Yoga', descTa: 'புதன் ஆட்சி/உச்சம் பெற்று லக்ன கேந்திரத்தில் உள்ளார். வியாபார நுணுக்கம், பேச்சுத்திறன், புத்திசாலித்தனம் மற்றும் எழுத்தாற்றல் தரும்.' },
      { id: 'jupiter', nameTa: 'ஹம்ச யோகம்', en: 'Hamsa Yoga', descTa: 'குரு ஆட்சி/உச்சம் பெற்று லக்ன கேந்திரத்தில் உள்ளார். தர்ம சிந்தனை, ஆன்மீக ஞானம், உயர்பதவி மற்றும் நிறைந்த செல்வம் தரும்.' },
      { id: 'venus', nameTa: 'மாளவ்ய யோகம்', en: 'Malavya Yoga', descTa: 'சுக்கிரன் ஆட்சி/உச்சம் பெற்று லக்ன கேந்திரத்தில் உள்ளார். கலைத்திறன், வசதி வாய்ப்புகள், மகிழ்ச்சியான இல்லறம் மற்றும் வாகன யோகம் தரும்.' },
      { id: 'saturn', nameTa: 'சச யோகம்', en: 'Sasa Yoga', descTa: 'சனி ஆட்சி/உச்சம் பெற்று லக்ன கேந்திரத்தில் உள்ளார். உழைப்பால் உயர்வு, மக்கள் செல்வாக்கு, தொழில்துறை வெற்றி மற்றும் நிர்வாக அதிகாரம் தரும்.' }
    ];
    pmp.forEach((p) => {
      const g = grahaTable[p.id];
      if ([1, 4, 7, 10].includes(g.house) && ['exalted', 'moolatrikona', 'own'].includes(g.dignity.code)) {
        yogas.push({ nameTa: p.nameTa, en: p.en, strength: 'மகா யோகம்', descTa: p.descTa });
      }
    });

    // 5. House Lord Map for Raja, Dhana, Vipareeta Raja Yogas
    const houseLords = {};
    for (let h = 1; h <= 12; h++) {
      const rId = (lagnaRasiId + h - 1) % 12;
      houseLords[h] = D.RASIS[rId].lord;
    }

    const kendraLords = new Set([houseLords[1], houseLords[4], houseLords[7], houseLords[10]]);
    const trikonaLords = new Set([houseLords[1], houseLords[5], houseLords[9]]);
    const dhanaLords = new Set([houseLords[2], houseLords[5], houseLords[9], houseLords[11]]);

    // Conjunction of Kendra & Trikona Lords
    let rajaFound = false;
    kendraLords.forEach((kl) => {
      trikonaLords.forEach((tl) => {
        if (kl !== tl && grahaTable[kl].rasi.id === grahaTable[tl].rasi.id && !rajaFound) {
          rajaFound = true;
          yogas.push({
            nameTa: `ராஜ யோகம் (${D.GRAHAS[kl].ta} + ${D.GRAHAS[tl].ta})`,
            en: 'Kendra-Trikona Raja Yoga',
            strength: 'உயர் யோகம்',
            descTa: `கேந்திர அதிபதி ${D.GRAHAS[kl].ta} மற்றும் திரிகோண அதிபதி ${D.GRAHAS[tl].ta} இணைந்துள்ளதால் வாழ்வில் உயர்பதவி, செல்வாக்கு மற்றும் வெற்றி கிடைக்கும்.`
          });
        }
      });
    });

    // Dhana Yoga (2nd & 11th or 2nd & 5th/9th conjunction or exchange)
    const l2 = houseLords[2], l11 = houseLords[11], l9 = houseLords[9], l5 = houseLords[5];
    if ((l2 !== l11 && grahaTable[l2].rasi.id === grahaTable[l11].rasi.id) ||
        (l2 !== l9 && grahaTable[l2].rasi.id === grahaTable[l9].rasi.id) ||
        (l5 !== l11 && grahaTable[l5].rasi.id === grahaTable[l11].rasi.id)) {
      yogas.push({
        nameTa: 'தன யோகம்',
        en: 'Dhana Yoga',
        strength: 'செல்வ யோகம்',
        descTa: 'தன, பாக்கிய, லாப ஸ்தான அதிபதிகளின் சுப இணைவு இருப்பதால் நிலையான பொருளாதார வளமும் செல்வச் செழிப்பும் உண்டாகும்.'
      });
    }

    // Vipareeta Raja Yoga: 6, 8, 12 lords in 6, 8, 12
    const dusthanaHouses = [6, 8, 12];
    const vryLabels = { 6: 'ஹர்ஷ யோகம்', 8: 'சரள யோகம்', 12: 'விமல யோகம்' };
    [6, 8, 12].forEach((h) => {
      const lord = houseLords[h];
      const lordHouse = grahaTable[lord].house;
      if (dusthanaHouses.includes(lordHouse)) {
        yogas.push({
          nameTa: `விபரீத ராஜ யோகம் (${vryLabels[h]})`,
          en: `Vipareeta Raja Yoga`,
          strength: 'சிறப்பு யோகம்',
          descTa: `${h}-ம் அதிபதி ${D.GRAHAS[lord].ta} ${lordHouse}-ம் வீட்டில் உள்ளதால் தடைகளைத் தாண்டி எதிர்பாராத திருப்புமுனை வெற்றிகள் கிடைக்கும்.`
        });
      }
    });

    // Neecha Bhanga Check
    D.GRAHA_ORDER.slice(0, 7).forEach((gId) => {
      const g = grahaTable[gId];
      if (g.dignity.code === 'debilitated') {
        const debSignLord = D.RASIS[g.rasi.id].lord;
        const exaltSignLord = D.RASIS[D.GRAHAS[gId].exaltRasi].lord;
        const l1 = grahaTable[debSignLord];
        const l2 = grahaTable[exaltSignLord];
        const inKendra = (pl) => [1, 4, 7, 10].includes(pl.house) || [1, 4, 7, 10].includes(((pl.rasi.id - moonRasiId + 12) % 12) + 1);
        if (inKendra(l1) || inKendra(l2)) {
          yogas.push({
            nameTa: `நீசபங்க ராஜ யோகம் (${D.GRAHAS[gId].ta})`,
            en: 'Neecha Bhanga Raja Yoga',
            strength: 'வலிமையான யோகம்',
            descTa: `நீசம் பெற்ற ${D.GRAHAS[gId].ta}-ன் ராசி/உச்ச அதிபதி கேந்திரத்தில் உள்ளதால் நீசம் நீங்கி கடின உழைப்பிற்குப் பின் மிகப் பெரிய உயர்வு கிடைக்கும்.`
          });
        }
      }
    });

    if (yogas.length === 0) {
      yogas.push({
        nameTa: 'சமநிலை கர்ம யோகம்',
        en: 'Balanced Karma Chart',
        strength: 'சீரிய நிலை',
        descTa: 'கிரகங்கள் சமச்சீராகப் பரவியுள்ளதால் நிலையான முயற்சி, ஒழுக்கம் மற்றும் தசா-புத்தி காலங்களில் படிப்படியான முன்னேற்றம் கிட்டும்.'
      });
    }

    return yogas;
  }

  /**
   * Compute Today's Gochara (Transit) Effects relative to Birth Moon Rasi (Janma Rasi)
   */
  function computeGochara(birthMoonRasiId, birthMoonNakId, lat, lon, tz, ayanamsaMode, useTrueNode) {
    const now = new Date();
    const snapNow = E.computeChartSnapshot({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      hour: now.getHours(),
      minute: now.getMinutes(),
      second: now.getSeconds(),
      lat, lon, tz,
      ayanamsaMode,
      useTrueNode
    });

    const relHouse = (transitSidLon) => ((getRasi(transitSidLon).id - birthMoonRasiId + 12) % 12) + 1;

    const satH = relHouse(snapNow.grahas.saturn.sidLon);
    const jupH = relHouse(snapNow.grahas.jupiter.sidLon);
    const rahuH = relHouse(snapNow.grahas.rahu.sidLon);
    const ketuH = relHouse(snapNow.grahas.ketu.sidLon);
    const sunH = relHouse(snapNow.grahas.sun.sidLon);
    const moonH = relHouse(snapNow.grahas.moon.sidLon);
    const marsH = relHouse(snapNow.grahas.mars.sidLon);

    // Sani Peyarchi Analysis
    let saniTitleTa = `${satH}-ம் இட சனி`;
    let saniEffectTa = 'சாதாரண பலன்';
    let saniTone = 'neutral';
    if (satH === 12) { saniTitleTa = 'விரய சனி (ஏழரை சனி - முதல் சுற்று)'; saniEffectTa = 'செலவுகள், பயணங்கள் அதிகரிக்கும். திட்டமிட்டு செயல்படவும்.'; saniTone = 'caution'; }
    else if (satH === 1) { saniTitleTa = 'ஜென்ம சனி (ஏழரை சனி - நடு சுற்று)'; saniEffectTa = 'உடல்நலம் மற்றும் மன அழுத்தத்தில் கவனம் தேவை. பொறுமை அவசியம்.'; saniTone = 'caution'; }
    else if (satH === 2) { saniTitleTa = 'பாத சனி (ஏழரை சனி - இறுதி சுற்று)'; saniEffectTa = 'குடும்பம் மற்றும் பேச்சில் நிதானம் தேவை; இறுதியில் நன்மை தரும்.'; saniTone = 'caution'; }
    else if (satH === 4) { saniTitleTa = 'அர்த்தாஷ்டம சனி (4-ம் இடம்)'; saniEffectTa = 'அலைச்சல், வீடு/வாகன பராமரிப்புச் செலவு ஏற்படலாம்.'; saniTone = 'caution'; }
    else if (satH === 7) { saniTitleTa = 'கண்டக சனி (7-ம் இடம்)'; saniEffectTa = 'கூட்டுத் தொழில் மற்றும் குடும்ப விஷயங்களில் விட்டுக்கொடுத்துச் செல்லவும்.'; saniTone = 'caution'; }
    else if (satH === 8) { saniTitleTa = 'அஷ்டம சனி (8-ம் இடம்)'; saniEffectTa = 'புதிய முயற்சிகளில் நிதானம் தேவை. சனிக்கிழமை வழிபாடு மிகுந்த பாதுகாப்பு தரும்.'; saniTone = 'caution'; }
    else if ([3, 6, 11].includes(satH)) { saniTitleTa = `யோக சனி (${satH}-ம் இடம்)`; saniEffectTa = 'மிகச் சிறந்த காலகட்டம்! தொழில் முன்னேற்றம், தன லாபம், வெற்றி கிட்டும்.'; saniTone = 'good'; }

    // Guru Peyarchi Analysis (favorable in 2, 5, 7, 9, 11)
    let jupTone = [2, 5, 7, 9, 11].includes(jupH) ? 'good' : 'neutral';
    let jupEffectTa = [2, 5, 7, 9, 11].includes(jupH)
      ? `குரு பகவான் ${jupH}-ம் இடத்தில் சுப பலம் பெற்றுள்ளதால் சுப காரியங்கள், வருமான உயர்வு மற்றும் குரு அருள் கிட்டும்.`
      : `குரு பகவான் ${jupH}-ம் இடத்தில் உள்ளார். பெரிய முதலீடுகளில் ஆலோசனை பெற்றுச் செயல்படுவது நலம்.`;

    // Rahu-Ketu Analysis (favorable in 3, 6, 11)
    const rahuGood = [3, 6, 11].includes(rahuH);
    const rahuEffectTa = rahuGood
      ? `ராகு ${rahuH}-ம் இடத்தில் சுப பலன் தருகிறார்; திடீர் வளர்ச்சி மற்றும் வெளிநாட்டு/தொழில் வாய்ப்புகள் உண்டு.`
      : `ராகு ${rahuH}-ம் இடத்திலும் கேது ${ketuH}-ம் இடத்திலும் உள்ளனர். ஆன்மீக ஈடுபாடும் நிதானமும் நன்மை தரும்.`;

    // Today's Chandrabalam & Tara Balam
    const todayMoonNak = getNakshatra(snapNow.grahas.moon.sidLon);
    const chandraGood = ![6, 8, 12].includes(moonH);
    const taraIdx = ((todayMoonNak.id - birthMoonNakId + 27) % 9) + 1;
    const taraNames = {
      1: { ta: 'ஜென்ம தாரை (சமம்)', good: true },
      2: { ta: 'சம்பத் தாரை (மிக நன்று)', good: true },
      3: { ta: 'விபத் தாரை (கவனம்)', good: false },
      4: { ta: 'க்ஷேம தாரை (நன்று)', good: true },
      5: { ta: 'பிரத்யக் தாரை (கவனம்)', good: false },
      6: { ta: 'சாதக தாரை (மிக நன்று)', good: true },
      7: { ta: 'வத தாரை (தவிர்க்க)', good: false },
      8: { ta: 'மித்ர தாரை (நன்று)', good: true },
      9: { ta: 'அதிமித்ர தாரை (மிக நன்று)', good: true }
    };

    return {
      dateStr: `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`,
      saturn: { rasi: getRasi(snapNow.grahas.saturn.sidLon).meta, house: satH, titleTa: saniTitleTa, effectTa: saniEffectTa, tone: saniTone, isRetro: snapNow.grahas.saturn.isRetro },
      jupiter: { rasi: getRasi(snapNow.grahas.jupiter.sidLon).meta, house: jupH, effectTa: jupEffectTa, tone: jupTone, isRetro: snapNow.grahas.jupiter.isRetro },
      rahu: { rasi: getRasi(snapNow.grahas.rahu.sidLon).meta, house: rahuH, effectTa: rahuEffectTa, tone: rahuGood ? 'good' : 'neutral' },
      ketu: { rasi: getRasi(snapNow.grahas.ketu.sidLon).meta, house: ketuH },
      sun: { rasi: getRasi(snapNow.grahas.sun.sidLon).meta, house: sunH },
      mars: { rasi: getRasi(snapNow.grahas.mars.sidLon).meta, house: marsH },
      todayMoonRasi: getRasi(snapNow.grahas.moon.sidLon).meta,
      todayMoonNak,
      moonHouse: moonH,
      chandraBalamTa: chandraGood ? `சந்திர பலம் உண்டு (${moonH}-ம் இடம்)` : `சந்திராஷ்டமம் / சற்று கவனம் (${moonH}-ம் இடம்)`,
      chandraGood,
      taraBalam: taraNames[taraIdx]
    };
  }

  /**
   * Numerology Calculation (Birth Number, Destiny Number, Chaldean Name Number)
   */
  function computeNumerology(name, day, month, year) {
    const reduce = (n) => {
      let s = n;
      while (s > 9) {
        s = String(s).split('').reduce((a, b) => a + Number(b), 0);
      }
      return s;
    };
    const sumDigits = (str) => String(str).replace(/\D/g, '').split('').reduce((a, b) => a + Number(b), 0);

    const birthNum = reduce(day);
    const destinyNum = reduce(sumDigits(`${day}${month}${year}`));

    // Chaldean map
    const chaldean = {
      A: 1, I: 1, J: 1, Q: 1, Y: 1,
      B: 2, K: 2, R: 2,
      C: 3, G: 3, L: 3, S: 3,
      D: 4, M: 4, T: 4,
      E: 5, H: 5, N: 5, X: 5,
      U: 6, V: 6, W: 6,
      O: 7, Z: 7,
      F: 8, P: 8
    };
    let nameTotal = 0;
    const clean = (name || '').toUpperCase();
    for (let i = 0; i < clean.length; i++) {
      if (chaldean[clean[i]]) nameTotal += chaldean[clean[i]];
    }
    const nameNum = nameTotal > 0 ? reduce(nameTotal) : null;

    const numTraits = {
      1: { lordTa: 'சூரியன்', colorTa: 'மஞ்சள், தங்கம், ஆரஞ்சு', luckyNums: '1, 10, 19, 28', descTa: 'தலைமைப் பண்பு, சுயமரியாதை, தனித்துவமான சிந்தனை கொண்டவர்கள்.' },
      2: { lordTa: 'சந்திரன்', colorTa: 'வெள்ளை, இளம்பச்சை', luckyNums: '2, 11, 20, 29', descTa: 'மென்மையான குணம், கற்பனைத் திறன், கலை ஆர்வம் மிக்கவர்கள்.' },
      3: { lordTa: 'குரு', colorTa: 'மஞ்சள், ஊதா', luckyNums: '3, 12, 21, 30', descTa: 'அறிவாற்றல், ஆலோசனைத் திறன், கௌரவமான வாழ்க்கை அமையும்.' },
      4: { lordTa: 'ராகு', colorTa: 'நீலம், சாம்பல்', luckyNums: '4, 13, 22, 31', descTa: 'புதுமையான சிந்தனை, தொழில்நுட்பத் திறன், திடீர் முன்னேற்றம் உண்டு.' },
      5: { lordTa: 'புதன்', colorTa: 'பச்சை, வெள்ளை', luckyNums: '5, 14, 23', descTa: 'வியாபாரத் திறமை, சாதுரியமான பேச்சு, பயண விருப்பம் கொண்டவர்கள்.' },
      6: { lordTa: 'சுக்கிரன்', colorTa: 'இளஞ்சிவப்பு, நீலம், வெள்ளை', luckyNums: '6, 15, 24', descTa: 'ஆடம்பர வாழ்க்கை, கலை ரசனை, குடும்பப் பாசம் மிக்கவர்கள்.' },
      7: { lordTa: 'கேது', colorTa: 'மஞ்சள், இளம்பச்சை', luckyNums: '7, 16, 25', descTa: 'ஆன்மீக நாட்டம், ஆராய்ச்சி மனப்பான்மை, ஆழ்ந்த அறிவு கொண்டவர்கள்.' },
      8: { lordTa: 'சனி', colorTa: 'கருநீலம், கருப்பு', luckyNums: '8, 17, 26', descTa: 'கடின உழைப்பு, நீதி நேர்மை, நீடித்த நிலைத்த வெற்றி பெறுவார்கள்.' },
      9: { lordTa: 'செவ்வாய்', colorTa: 'சிவப்பு, பவள நிறம்', luckyNums: '9, 18, 27', descTa: 'வீரம், துணிச்சல், நிர்வாகத் திறன் மற்றும் சமூக சேவை ஆர்வம் உண்டு.' }
    };

    return {
      birthNum,
      destinyNum,
      nameTotal,
      nameNum,
      birthMeta: numTraits[birthNum],
      destinyMeta: numTraits[destinyNum]
    };
  }

  /**
   * Generate Deep, Chart-Specific Tamil Predictions & 12-Bhava Analysis
   */
  function generatePredictions(lagnaRasi, moonRasi, moonNak, grahaTable, houseLords, dasa, doshas, yogas, gochara) {
    const lagnaLordId = lagnaRasi.meta.lord;
    const lagnaLord = grahaTable[lagnaLordId];
    const l2 = grahaTable[houseLords[2]];
    const l4 = grahaTable[houseLords[4]];
    const l5 = grahaTable[houseLords[5]];
    const l7 = grahaTable[houseLords[7]];
    const l9 = grahaTable[houseLords[9]];
    const l10 = grahaTable[houseLords[10]];
    const l11 = grahaTable[houseLords[11]];

    const lordPosNote = (g, label) =>
      `${label} அதிபதி ${g.meta.ta} (${g.dignity.ta}) ${g.house}-ம் வீடான ${g.rasi.meta.ta} ராசியில் அமர்ந்துள்ளார்.`;

    // Personality & Lagna
    const lagnaDesc = `${lagnaRasi.meta.ta} (${lagnaRasi.meta.elementTa} தத்துவம், ${lagnaRasi.meta.qualityTa} ராசி) லக்னத்தில் பிறந்துள்ளீர்கள். ${lordPosNote(lagnaLord, 'லக்ன')} ஜென்ம நட்சத்திரம் ${moonNak.meta.ta} (${moonNak.pada}-ம் பாதம்), ${moonNak.meta.ganaTa}, ${moonNak.meta.yoniTa}. இயல்பாகவே தன்னம்பிக்கை, பொறுப்புணர்வு மற்றும் சூழ்நிலைக்கு ஏற்ப செயல்படும் திறன் கொண்டவர்.`;

    // Career & Profession
    const tenthPlanets = D.GRAHA_ORDER.filter((id) => grahaTable[id].house === 10).map((id) => D.GRAHAS[id].ta);
    const strongPlanets = D.GRAHA_ORDER.filter((id) => grahaTable[id].dignity.score >= 75).map((id) => D.GRAHAS[id].ta);
    const careerFieldHints = {
      sun: 'அரசுப் பணி, நிர்வாகம், மருத்துவம், மேலாண்மை',
      moon: 'கலை, விருந்தோம்பல், மனோதத்துவம், உணவு/நீர் சார்ந்த துறைகள்',
      mars: 'பொறியியல், பாதுகாப்பு, ரியல் எஸ்டேட், விளையாட்டு, அறுவை சிகிச்சை',
      mercury: 'தகவல் தொழில்நுட்பம் (IT), நிதி, கணக்கு, வணிகம், ஊடகம், கல்வி',
      jupiter: 'கல்வி, சட்டம், ஆலோசனை, வங்கி, ஆன்மீகம், தலைமைப் பதவி',
      venus: 'கலை, வடிவமைப்பு, ஆடை/நகை வியாபாரம், சினிமா, ஆடம்பரத் துறை',
      saturn: 'தொழிற்சாலை, கட்டுமானம், நீதித்துறை, போக்குவரத்து, தொழில்நுட்பச் சேவை',
      rahu: 'பன்னாட்டு நிறுவனங்கள், வெளிநாட்டுத் தொழில், ஆராய்ச்சி, டிஜிட்டல் தொழில்நுட்பம்',
      ketu: 'மருத்துவம், ஆன்மீகம், ஜோதிடம், மென்பொருள் ஆராய்ச்சி'
    };
    const careerPrimary = careerFieldHints[houseLords[10]];
    const careerDesc = `${lordPosNote(l10, 'தொழில் ஸ்தானமான 10-ம்')} ${tenthPlanets.length ? `10-ம் வீட்டில் ${tenthPlanets.join(', ')} உள்ளனர். ` : ''}உங்களுக்கு ${careerPrimary} ஆகிய துறைகள் மிகுந்த வெற்றியைத் தரும்.${strongPlanets.length ? ` ஜாதகத்தில் ${strongPlanets.join(', ')} வலிமையாக உள்ளதால் உழைப்பிற்கேற்ற உயர்பதவி கிட்டும்.` : ''}`;

    // Wealth & Finance
    const wealthDesc = `${lordPosNote(l2, 'தன ஸ்தானமான 2-ம்')} ${lordPosNote(l11, 'லாப ஸ்தானமான 11-ம்')} ${[1, 2, 4, 5, 9, 10, 11].includes(l2.house) && [1, 2, 4, 5, 9, 10, 11].includes(l11.house)
      ? 'தன-லாப அதிபதிகள் சுப ஸ்தானங்களில் உள்ளதால் நிலையான வருமானம், சேமிப்பு மற்றும் சொத்து சேர்க்கை நன்றாக இருக்கும்.'
      : 'வருமானம் படிப்படியாக உயரும். கடன் மற்றும் அவசர முதலீடுகளில் மட்டும் திட்டமிடல் அவசியம்.'}`;

    // Education & Assets (4th & 5th)
    const eduDesc = `${lordPosNote(l4, 'சுக/கல்வி ஸ்தானமான 4-ம்')} ${lordPosNote(l5, 'பூர்வ புண்ணிய 5-ம்')} கல்வி, அறிவாற்றல் மற்றும் அசையா சொத்துக்கள் (வீடு, வாகனம்) சேரும் அமைப்பு உள்ளது. குழந்தைகள் மூலம் மகிழ்ச்சியும் பெருமையும் கிட்டும்.`;

    // Marriage & Family (7th)
    const seventhPlanets = D.GRAHA_ORDER.filter((id) => grahaTable[id].house === 7).map((id) => D.GRAHAS[id].ta);
    const marriageDesc = `${lordPosNote(l7, 'களத்திர ஸ்தானமான 7-ம்')} ${seventhPlanets.length ? `7-ம் வீட்டில் ${seventhPlanets.join(', ')} அமர்ந்துள்ளனர். ` : ''}${doshas.sevvai.status === 'present' ? 'செவ்வாய் தோஷ அமைப்பு உள்ளதால் தகுந்த ஜாதகப் பொருத்தம் பார்த்து திருமணம் செய்வது சாலச் சிறந்தது. ' : 'குடும்ப வாழ்க்கையில் அன்பும் புரிதலும் நல்லிணக்கமும் நிலவும். '}`;

    // Fortune & Health (9th & 6th/8th)
    const fortuneDesc = `${lordPosNote(l9, 'பாக்கிய ஸ்தானமான 9-ம்')} தந்தையின் ஆசியும், தெய்வ அனுக்கிரகமும், வெளியூர்/வெளிநாட்டுப் பயண வாய்ப்புகளும் உண்டு. ${yogas.length > 0 ? `முக்கியமாக ${yogas[0].nameTa} அமைந்திருப்பது கூடுதல் பலமாகும்.` : ''}`;

    // Current Dasa-Bhukti Prediction
    const curM = dasa.current.maha;
    const curB = dasa.current.bhukti;
    const curA = dasa.current.antar;
    const curMGraha = grahaTable[curM.lord];
    const curBGraha = curB ? grahaTable[curB.lord] : null;
    const dasaDesc = `தற்போது ${curM.ta} மகா தசை (${curM.startStr} முதல் ${curM.endStr} வரை)${curB ? ` — ${curB.ta} புத்தி (${curB.startStr} – ${curB.endStr})` : ''}${curA ? ` — ${curA.ta} அந்தரம்` : ''} நடைபெறுகிறது. ${curMGraha.meta.ta} உங்கள் ஜாதகத்தில் ${curMGraha.house}-ம் வீட்டில் (${curMGraha.dignity.ta}) உள்ளார்${curBGraha ? `; புத்தி நாதன் ${curBGraha.meta.ta} ${curBGraha.house}-ம் வீட்டில் (${curBGraha.dignity.ta}) உள்ளார்` : ''}. ${curMGraha.dignity.score >= 65 ? 'இந்த தசா காலம் வளர்ச்சி, புதிய வாய்ப்புகள் மற்றும் முன்னேற்றத்தைத் தரும்.' : 'இந்த காலகட்டத்தில் பொறுமை, திட்டமிடல் மற்றும் இஷ்ட தெய்வ வழிபாடு மூலம் சிறந்த பலன் பெறலாம்.'}`;

    // 12 Bhava concise details
    const bhavaAnalysis = D.BHAVAS.map((b) => {
      const rId = (lagnaRasi.id + b.num - 1) % 12;
      const rMeta = D.RASIS[rId];
      const lordId = rMeta.lord;
      const lordG = grahaTable[lordId];
      const occupants = D.GRAHA_ORDER.filter((id) => grahaTable[id].house === b.num).map((id) => D.GRAHAS[id].ta);
      let statusTa = 'நல்ல நிலை';
      if (lordG.dignity.score >= 75) statusTa = 'மிக வலிமை';
      else if ([6, 8, 12].includes(lordG.house) && ![6, 8, 12].includes(b.num)) statusTa = 'கவனம் / நடுத்தரம்';
      else if (lordG.dignity.code === 'debilitated') statusTa = 'வலுவிழந்த நிலை';

      return {
        num: b.num,
        ta: b.ta,
        domainTa: b.domainTa,
        rasiTa: rMeta.ta,
        lordTa: D.GRAHAS[lordId].ta,
        lordHouse: lordG.house,
        lordDignity: lordG.dignity.ta,
        occupantsTa: occupants.length ? occupants.join(', ') : 'கிரகங்கள் இல்லை',
        statusTa
      };
    });

    // Remedies & Lucky Attributes
    const lagnaLordMeta = D.GRAHAS[lagnaLordId];
    const nakLordMeta = D.GRAHAS[moonNak.meta.lord];
    const remedies = [
      `ஜென்ம நட்சத்திர நாளான ${moonNak.meta.ta} அன்று ${moonNak.meta.deityTa} வழிபாடு செய்வது நன்மை தரும்.`,
      `லக்னாதிபதி ${lagnaLordMeta.ta} அதிதேவதையான ${lagnaLordMeta.deityTa}-ஐ ${lagnaLordMeta.dayTa} கிழமைகளில் வழிபடுவது சிறப்பு.`,
      `நட்சத்திர விருட்சமான ${moonNak.meta.treeTa} கன்று நடுவது அல்லது பராமரிப்பது தோஷ நிவர்த்தி தரும்.`,
      gochara.saturn.tone === 'caution' ? 'கோசார சனிப் பெயர்ச்சிக்கு ஏற்ப சனிக்கிழமைகளில் எள் தீபம் ஏற்றி விநாயகர்/ஆஞ்சநேயர் வழிபாடு செய்யவும்.' : 'மாதாந்திர சிவராத்திரி அல்லது பௌர்ணமி நாளில் அன்னதானம் செய்வது புண்ணியம் சேர்க்கும்.'
    ];

    return {
      sections: [
        { key: 'personality', titleTa: 'லக்ன குணாதிசயம் & ஆளுமை', icon: '✦', textTa: lagnaDesc },
        { key: 'career', titleTa: 'தொழில் & உத்தியோக பலன்கள்', icon: '❖', textTa: careerDesc },
        { key: 'wealth', titleTa: 'பொருளாதாரம் & தன யோகம்', icon: '◈', textTa: wealthDesc },
        { key: 'education', titleTa: 'கல்வி, சொத்து & புத்திர பாக்கியம்', icon: '✧', textTa: eduDesc },
        { key: 'marriage', titleTa: 'திருமணம் & குடும்ப வாழ்க்கை', icon: '❦', textTa: marriageDesc },
        { key: 'fortune', titleTa: 'பாக்கியம், ஆன்மீகம் & அதிர்ஷ்டம்', icon: '❂', textTa: fortuneDesc },
        { key: 'dasa', titleTa: 'நடப்பு தசா - புத்தி பலன்', icon: '⏳', textTa: dasaDesc }
      ],
      bhavaAnalysis,
      remedies,
      lucky: {
        dayTa: `${lagnaLordMeta.dayTa}, ${nakLordMeta.dayTa}`,
        gemTa: lagnaLordMeta.gemTa,
        deityTa: `${lagnaLordMeta.deityTa} / ${moonNak.meta.deityTa}`,
        directionTa: moonRasi.meta.dirTa,
        colorTa: lagnaRasi.meta.element === 'Fire' ? 'சிவப்பு, மஞ்சள், ஆரஞ்சு' : lagnaRasi.meta.element === 'Earth' ? 'பச்சை, வெள்ளை, மஞ்சள்' : lagnaRasi.meta.element === 'Air' ? 'நீலம், வெள்ளை, பச்சை' : 'வெள்ளை, மஞ்சள், சிவப்பு'
      }
    };
  }

  /**
   * 10-Porutham Marriage Matching Calculator (Tamil Thirumana Porutham)
   */
  function computePorutham(girlNakIdx, girlRasiIdx, boyNakIdx, boyRasiIdx) {
    // Count from Girl's Nakshatra to Boy's Nakshatra (inclusive)
    const countNak = ((boyNakIdx - girlNakIdx + 27) % 27) + 1;
    const countRasi = ((boyRasiIdx - girlRasiIdx + 12) % 12) + 1;
    const gNak = D.NAKSHATRAS[girlNakIdx];
    const bNak = D.NAKSHATRAS[boyNakIdx];
    const gRasi = D.RASIS[girlRasiIdx];
    const bRasi = D.RASIS[boyRasiIdx];

    // 1. Dinam (தாரா) - count % 9 in [2,4,6,8,9] (or 0 -> 9) + special 27 rule
    const rem9 = ((countNak - 1) % 9) + 1;
    const dinam = [2, 4, 6, 8, 9].includes(rem9) || countNak === 27;

    // 2. Ganam
    let ganam = false;
    if (gNak.gana === bNak.gana) ganam = true;
    else if ((gNak.gana === 'Deva' && bNak.gana === 'Manushya') || (gNak.gana === 'Manushya' && bNak.gana === 'Deva')) ganam = true;

    // 3. Mahendram (4, 7, 10, 13, 16, 19, 22, 25)
    const mahendram = [4, 7, 10, 13, 16, 19, 22, 25].includes(countNak);

    // 4. Stree Deergham (count >= 13, or >= 7 acceptable; standard >= 13)
    const streeDeergham = countNak >= 13;

    // 5. Yoni (simplified authentic check: avoid direct enemy pairs)
    const yoniAnimal = (y) => y.split(' ')[0];
    const enemyYoni = [
      ['Horse', 'Buffalo'], ['Elephant', 'Lion'], ['Sheep', 'Monkey'],
      ['Serpent', 'Mongoose'], ['Dog', 'Deer'], ['Cat', 'Rat'], ['Cow', 'Tiger']
    ];
    const gA = yoniAnimal(gNak.yoni), bA = yoniAnimal(bNak.yoni);
    const isEnemyYoni = enemyYoni.some(([a, b]) => (gA === a && bA === b) || (gA === b && bA === a));
    const yoni = !isEnemyYoni;

    // 6. Rasi Porutham (not 2,3,4,5,6; 1,7,8,9,10,11,12 good; note 6/8 Shashtashtaka avoided except same lord)
    const rasiGood = (girlRasiIdx === boyRasiIdx) || ![2, 3, 4, 5, 6].includes(countRasi) || (countRasi >= 7 && countRasi !== 8);

    // 7. Rasi Adhipathi
    const gLord = D.GRAHAS[gRasi.lord];
    const bLord = gRasi.lord === bRasi.lord || gLord.friends.includes(bRasi.lord) || gLord.neutrals.includes(bRasi.lord);

    // 8. Vashyam
    const vashyaMap = {
      0: [4, 7], 1: [3, 6], 2: [5], 3: [7, 8], 4: [6], 5: [2, 11],
      6: [9, 5], 7: [3], 8: [11], 9: [0, 10], 10: [0], 11: [9]
    };
    const vashyam = (girlRasiIdx === boyRasiIdx) || (vashyaMap[girlRasiIdx] || []).includes(boyRasiIdx) || (vashyaMap[boyRasiIdx] || []).includes(girlRasiIdx);

    // 9. Rajju (CRITICAL: Must NOT be same Rajju!)
    const rajju = gNak.rajju !== bNak.rajju;

    // 10. Vedhai (Avoid mutually opposing Vedhai pairs)
    const vedhaiPairs = [
      [0, 17], [1, 16], [2, 15], [3, 14], [5, 21], [6, 20],
      [7, 19], [8, 18], [9, 26], [10, 25], [11, 24], [12, 23], [4, 13], [13, 22], [4, 22]
    ];
    const hasVedhai = vedhaiPairs.some(([a, b]) => (girlNakIdx === a && boyNakIdx === b) || (girlNakIdx === b && boyNakIdx === a));
    const vedhai = !hasVedhai;

    const items = [
      { ta: 'தினம் (ஆயுள் & ஆரோக்கியம்)', ok: dinam, critical: true },
      { ta: 'கணம் (மனம் & குணம்)', ok: ganam, critical: true },
      { ta: 'மகேந்திரம் (புத்திர & செல்வம்)', ok: mahendram, critical: false },
      { ta: 'ஸ்திரீ தீர்க்கம் (தீர்க்க சுமங்கலி)', ok: streeDeergham, critical: false },
      { ta: 'யோனி (தாம்பத்திய ஒற்றுமை)', ok: yoni, critical: false },
      { ta: 'ராசி (குடும்ப வளர்ச்சி)', ok: rasiGood, critical: true },
      { ta: 'ராசி அதிபதி (மன ஒற்றுமை)', ok: bLord, critical: true },
      { ta: 'வசியம் (அந்நியோன்யம்)', ok: vashyam, critical: false },
      { ta: 'ரஜ்ஜு (மாங்கல்ய பலம்)', ok: rajju, critical: true },
      { ta: 'வேதை (தடை நீக்கம்)', ok: vedhai, critical: false }
    ];

    const score = items.filter((x) => x.ok).length;
    const verdictTa = !rajju
      ? 'ரஜ்ஜு பொருத்தம் இல்லை (சிறப்பு ஜோதிட ஆலோசனை தேவை)'
      : score >= 7
        ? `மிக உத்தமமான பொருத்தம் (${score}/10)`
        : score >= 5
          ? `நடுத்தர / ஏற்புடைய பொருத்தம் (${score}/10)`
          : `குறைந்த பொருத்தம் (${score}/10)`;

    return { items, score, rajjuOk: rajju, verdictTa, gNak, bNak, gRasi, bRasi };
  }

  /**
   * Master Horoscope Computation
   */
  function generateHoroscope(input) {
    const snapshot = E.computeChartSnapshot(input);
    const lagnaSid = snapshot.ascendant.siderealAsc;
    const lagnaRasi = getRasi(lagnaSid);
    const lagnaNavamsa = getNavamsa(lagnaSid);
    const lagnaNak = getNakshatra(lagnaSid);

    const allGrahaRasis = {};
    D.GRAHA_ORDER.forEach((id) => {
      allGrahaRasis[id] = getRasi(snapshot.grahas[id].sidLon).id;
    });

    const grahaTable = {};
    D.GRAHA_ORDER.forEach((id) => {
      const gSnap = snapshot.grahas[id];
      const rasi = getRasi(gSnap.sidLon);
      const nav = getNavamsa(gSnap.sidLon);
      const nak = getNakshatra(gSnap.sidLon);
      const house = ((rasi.id - lagnaRasi.id + 12) % 12) + 1;
      const dignity = evaluateDignity(id, rasi.id, rasi.degInRasi, allGrahaRasis);

      grahaTable[id] = {
        id,
        meta: D.GRAHAS[id],
        sidLon: gSnap.sidLon,
        tropLon: gSnap.tropLon,
        dms: E.formatDMS(rasi.degInRasi),
        fullDms: E.formatDMS(gSnap.sidLon),
        rasi,
        navamsa: nav,
        nakshatra: nak,
        house,
        dignity,
        isRetro: gSnap.isRetro,
        isCombust: gSnap.isCombust,
        speedPerDay: gSnap.speedPerDay
      };
    });

    // Rasi & Navamsa Chart Boxes (0..11)
    const rasiBoxes = Array.from({ length: 12 }, (_, rId) => ({
      rasi: D.RASIS[rId],
      isLagna: rId === lagnaRasi.id,
      houseNum: ((rId - lagnaRasi.id + 12) % 12) + 1,
      grahas: D.GRAHA_ORDER.filter((id) => grahaTable[id].rasi.id === rId).map((id) => grahaTable[id])
    }));

    const navamsaBoxes = Array.from({ length: 12 }, (_, rId) => ({
      rasi: D.RASIS[rId],
      isLagna: rId === lagnaNavamsa.id,
      grahas: D.GRAHA_ORDER.filter((id) => grahaTable[id].navamsa.id === rId).map((id) => grahaTable[id])
    }));

    const panchangam = computePanchangam(snapshot, input);
    const now = new Date();
    const nowJdUT = E.toJulianDay(now.getFullYear(), now.getMonth() + 1, now.getDate(), now.getHours(), now.getMinutes(), now.getSeconds(), input.tz);
    const moonNak = grahaTable.moon.nakshatra;
    const moonRasi = grahaTable.moon.rasi;

    const dasa = computeVimshottariDasa(snapshot.jdUT, moonNak, input.tz, nowJdUT);
    const doshas = analyzeDoshas(grahaTable, lagnaRasi.id, moonRasi.id, grahaTable.venus.rasi.id);
    const yogas = analyzeYogas(grahaTable, lagnaRasi.id, moonRasi.id);
    const gochara = computeGochara(moonRasi.id, moonNak.id, input.lat, input.lon, input.tz, input.ayanamsaMode, input.useTrueNode);

    const houseLords = {};
    for (let h = 1; h <= 12; h++) {
      houseLords[h] = D.RASIS[(lagnaRasi.id + h - 1) % 12].lord;
    }

    const predictions = generatePredictions(lagnaRasi, moonRasi, moonNak, grahaTable, houseLords, dasa, doshas, yogas, gochara);
    const numerology = computeNumerology(input.name, input.day, input.month, input.year);

    const baseChart = {
      input,
      snapshot,
      lagna: {
        sidLon: lagnaSid,
        dms: E.formatDMS(lagnaRasi.degInRasi),
        rasi: lagnaRasi,
        navamsa: lagnaNavamsa,
        nakshatra: lagnaNak
      },
      moonRasi,
      moonNak,
      grahaTable,
      rasiBoxes,
      navamsaBoxes,
      panchangam,
      dasa,
      doshas,
      yogas,
      gochara,
      predictions,
      numerology
    };

    baseChart.babyNames = matchBabyNames(baseChart, { mode: 'both', gender: input.gender === 'female' ? 'girl' : 'all' });
    return baseChart;
  }

  /**
   * Evaluate Chaldean Numerology harmony for any English Name against Birth & Destiny Numbers
   */
  function evaluateNameNumerology(nameEn, birthNum, destinyNum) {
    const chaldean = {
      A: 1, I: 1, J: 1, Q: 1, Y: 1,
      B: 2, K: 2, R: 2,
      C: 3, G: 3, L: 3, S: 3,
      D: 4, M: 4, T: 4,
      E: 5, H: 5, N: 5, X: 5,
      U: 6, V: 6, W: 6,
      O: 7, Z: 7,
      F: 8, P: 8
    };
    const reduce = (n) => {
      let s = n;
      while (s > 9) s = String(s).split('').reduce((a, b) => a + Number(b), 0);
      return s;
    };

    let total = 0;
    const clean = String(nameEn || '').toUpperCase().replace(/[^A-Z]/g, '');
    for (let i = 0; i < clean.length; i++) {
      if (chaldean[clean[i]]) total += chaldean[clean[i]];
    }
    const reduced = total > 0 ? reduce(total) : 0;

    const friendsMap = (global.AstroBabyNames && global.AstroBabyNames.NUMBER_FRIENDS) || {};
    const birthFriends = friendsMap[birthNum] || [birthNum];
    const destinyFriends = friendsMap[destinyNum] || [destinyNum];

    const birthOk = birthFriends.includes(reduced);
    const destinyOk = destinyFriends.includes(reduced);

    let level = 'neutral';
    let labelTa = 'சாதாரண நிலை';
    let labelEn = 'Neutral';
    if (birthOk && destinyOk) {
      level = 'best';
      labelTa = 'உத்தம எண் பொருத்தம்';
      labelEn = 'Best Harmony';
    } else if (birthOk || destinyOk) {
      level = 'good';
      labelTa = 'நல்ல எண் பொருத்தம்';
      labelEn = 'Good Match';
    }

    return {
      total,
      reduced,
      birthOk,
      destinyOk,
      isNumMatch: birthOk || destinyOk,
      level,
      labelTa,
      labelEn,
      friendlyTargets: Array.from(new Set([...birthFriends.filter((n) => destinyFriends.includes(n)), ...birthFriends])).slice(0, 5)
    };
  }

  /**
   * Check whether a name starts with any of the Nakshatra Pada syllables (Tamil or English phonetic)
   */
  function checkStarSyllableMatch(nameEn, nameTa, moonNak) {
    const BN = global.AstroBabyNames;
    if (!BN) return { isExactPada: false, isStarMatch: false };

    const nakPadasTa = moonNak.meta.padas || [];
    const bornSylTa = moonNak.syllable;
    const nakPadasEn = (BN.NAKSHATRA_EN_PADAS[moonNak.id] || []);

    const enLower = String(nameEn || '').trim().toLowerCase();
    const taTrim = String(nameTa || '').trim();

    const enMatchPadaIdx = nakPadasEn.findIndex((group) =>
      group.split(',').some((pref) => enLower.startsWith(pref.trim().toLowerCase()))
    );

    const taEquiv = {
      'அ': ['அ', 'ஆ'], 'இ': ['இ', 'ஈ'], 'உ': ['உ', 'ஊ'], 'எ': ['எ', 'ஏ'], 'ஓ': ['ஓ', 'ஒ'],
      'சு': ['சு', 'சூ'], 'சே': ['சே', 'செ'], 'சோ': ['சோ', 'சொ'], 'சா': ['சா', 'ச'], 'சி': ['சி', 'சீ'],
      'கா': ['கா', 'க'], 'கி': ['கி', 'கீ'], 'கு': ['கு', 'கூ'], 'கே': ['கே', 'கெ'], 'கோ': ['கோ', 'கொ'],
      'தா': ['தா', 'த'], 'தி': ['தி', 'தீ'], 'து': ['து', 'தூ'], 'தே': ['தே', 'தெ'], 'தோ': ['தோ', 'தொ'],
      'பா': ['பா', 'ப'], 'பி': ['பி', 'பீ'], 'பூ': ['பூ', 'பு'], 'பே': ['பே', 'பெ'], 'போ': ['போ', 'பொ'],
      'மா': ['மா', 'ம'], 'மி': ['மி', 'மீ'], 'மு': ['மு', 'மூ'], 'மே': ['மே', 'மெ'], 'மோ': ['மோ', 'மொ'],
      'நா': ['நா', 'ந'], 'நி': ['நி', 'நீ'], 'நு': ['நு', 'நூ'], 'நே': ['நே', 'நெ'], 'நோ': ['நோ', 'நொ'],
      'ரா': ['ரா', 'ர'], 'ரி': ['ரி', 'ரீ'], 'ரு': ['ரு', 'ரூ'], 'ரே': ['ரே', 'ரெ'], 'ரோ': ['ரோ', 'ரொ'],
      'யா': ['யா', 'ய'], 'யி': ['யி', 'யீ'], 'யு': ['யு', 'யூ'], 'யே': ['யே', 'யெ'], 'யோ': ['யோ', 'யொ'],
      'வா': ['வா', 'வ'], 'வி': ['வி', 'வீ'], 'வு': ['வு', 'வூ'], 'வே': ['வே', 'வெ'], 'வோ': ['வோ', 'வொ'],
      'ஹா': ['ஹா', 'ஹ'], 'ஹி': ['ஹி', 'ஹீ'], 'ஹு': ['ஹு', 'ஹூ'], 'ஹே': ['ஹே', 'ஹெ'], 'ஹோ': ['ஹோ', 'ஹொ'],
      'ஜா': ['ஜா', 'ஜ'], 'ஜி': ['ஜி', 'ஜீ'], 'ஜு': ['ஜு', 'ஜூ'], 'ஜே': ['ஜே', 'ஜெ'], 'ஜோ': ['ஜோ', 'ஜொ'],
      'ல': ['ல', 'லா'], 'லி': ['லி', 'லீ'], 'லு': ['லு', 'லூ'], 'லே': ['லே', 'லெ'], 'லோ': ['லோ', 'லொ']
    };

    const matchesTaSyl = (syl) => {
      if (!taTrim) return false;
      const alts = taEquiv[syl] || [syl];
      return alts.some((a) => taTrim.startsWith(a));
    };

    const isExactTa = matchesTaSyl(bornSylTa);
    const isAnyTa = nakPadasTa.some((s) => matchesTaSyl(s));
    const isExactEn = enMatchPadaIdx === (moonNak.pada - 1);
    const isAnyEn = enMatchPadaIdx !== -1;

    return {
      isExactPada: isExactTa || isExactEn,
      isStarMatch: isAnyTa || isAnyEn,
      matchedPadaNum: isExactTa || isExactEn ? moonNak.pada : (enMatchPadaIdx !== -1 ? enMatchPadaIdx + 1 : null)
    };
  }

  /**
   * Match Baby Names (Tamil & English with Meaning) by Numerology, Birth Star, or Both
   */
  function matchBabyNames(chart, options = {}) {
    const BN = global.AstroBabyNames;
    if (!BN) return { list: [], luckyNumbers: [], starSyllablesTa: [], starSyllablesEn: [] };

    const mode = options.mode || 'both'; // 'both' | 'numerology' | 'star' | 'all'
    const gender = options.gender || 'all'; // 'all' | 'boy' | 'girl'
    const birthNum = chart.numerology.birthNum;
    const destinyNum = chart.numerology.destinyNum;

    const friendsMap = BN.NUMBER_FRIENDS || {};
    const bf = friendsMap[birthNum] || [birthNum];
    const df = friendsMap[destinyNum] || [destinyNum];
    const luckyNumbers = Array.from(new Set([...bf.filter((n) => df.includes(n)), ...bf]));

    const starSyllablesTa = chart.moonNak.meta.padas || [];
    const starSyllablesEn = BN.NAKSHATRA_EN_PADAS[chart.moonNak.id] || [];

    const scored = BN.BABY_NAMES
      .filter((item) => gender === 'all' || item.g === gender)
      .map((item) => {
        const numEval = evaluateNameNumerology(item.en, birthNum, destinyNum);
        const starEval = checkStarSyllableMatch(item.en, item.ta, chart.moonNak);

        let rank = 0;
        if (starEval.isExactPada) rank += 40;
        else if (starEval.isStarMatch) rank += 22;
        if (numEval.level === 'best') rank += 35;
        else if (numEval.level === 'good') rank += 18;

        return {
          ...item,
          numEval,
          ...starEval,
          rank
        };
      })
      .filter((item) => {
        if (mode === 'star') return item.isStarMatch;
        if (mode === 'numerology') return item.numEval.isNumMatch;
        if (mode === 'both') return item.isStarMatch || item.numEval.level === 'best';
        return true;
      })
      .sort((a, b) => b.rank - a.rank || a.en.localeCompare(b.en));

    return {
      list: scored,
      luckyNumbers,
      starSyllablesTa,
      starSyllablesEn,
      bornPadaTa: chart.moonNak.syllable,
      bornPadaEn: starSyllablesEn[chart.moonNak.pada - 1] || ''
    };
  }

  /**
   * Evaluate any user-typed Custom Baby Name against the generated chart
   */
  function checkCustomBabyName(nameStr, chart) {
    const numEval = evaluateNameNumerology(nameStr, chart.numerology.birthNum, chart.numerology.destinyNum);
    const starEval = checkStarSyllableMatch(nameStr, nameStr, chart.moonNak);
    return { name: nameStr, numEval, ...starEval };
  }

  global.AstroVedic = {
    getRasi,
    getNavamsa,
    getNakshatra,
    computePanchangam,
    computeVimshottariDasa,
    computeGochara,
    computeNumerology,
    computePorutham,
    evaluateNameNumerology,
    matchBabyNames,
    checkCustomBabyName,
    generateHoroscope
  };
})(window);
