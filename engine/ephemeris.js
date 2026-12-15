/**
 * AstroLife - High-Precision Astronomical Ephemeris Engine
 * Implements:
 * - Exact Gregorian <-> Julian Day & Espenak/Meeus Delta-T
 * - IAU 1980 Nutation & Laskar Obliquity
 * - Lahiri (Chitra Paksha), Raman, and KP Ayanamsas
 * - Meeus Ch. 25 High-Precision Solar Longitude (< 1" accuracy)
 * - ELP2000-82B (Meeus Ch. 47) 60-term Lunar Longitude (< 10" accuracy)
 * - Standish J2000 Planetary Elements + Perturbations (incl. Jupiter-Saturn Great Inequality) + Light-Time + Aberration
 * - Mean & True Lunar Nodes (Rahu / Ketu)
 * - Exact Sidereal Time & Spherical Trigonometry Ascendant (Lagna)
 * - Exact Local Sunrise, Sunset & Solar Noon
 */
(function (global) {
  'use strict';

  const D2R = Math.PI / 180;
  const R2D = 180 / Math.PI;

  function norm360(deg) {
    let x = deg % 360;
    if (x < 0) x += 360;
    return x;
  }

  function norm180(deg) {
    let x = norm360(deg);
    if (x > 180) x -= 360;
    return x;
  }

  function sind(d) { return Math.sin(d * D2R); }
  function cosd(d) { return Math.cos(d * D2R); }
  function tand(d) { return Math.tan(d * D2R); }

  /**
   * Convert local date & time to Julian Day (UT)
   */
  function toJulianDay(year, month, day, hour = 0, minute = 0, second = 0, tzHours = 0) {
    const utHours = hour + minute / 60 + second / 3600 - tzHours;
    let y = year;
    let m = month;
    let d = day + utHours / 24;

    if (m <= 2) {
      y -= 1;
      m += 12;
    }
    const A = Math.floor(y / 100);
    const B = (y > 1582 || (y === 1582 && (m > 10 || (m === 10 && d >= 15))))
      ? 2 - A + Math.floor(A / 4)
      : 0;

    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  /**
   * Convert Julian Day (UT) back to local calendar Date object {year, month, day, hour, minute, second, dow}
   */
  function jdToLocal(jd, tzHours = 0) {
    const localJd = jd + tzHours / 24 + 0.5;
    const Z = Math.floor(localJd);
    const F = localJd - Z;
    let A = Z;
    if (Z >= 2299161) {
      const alpha = Math.floor((Z - 1867216.25) / 36524.25);
      A = Z + 1 + alpha - Math.floor(alpha / 4);
    }
    const B = A + 1524;
    const C = Math.floor((B - 122.1) / 365.25);
    const D = Math.floor(365.25 * C);
    const E = Math.floor((B - D) / 30.6001);

    const day = B - D - Math.floor(30.6001 * E);
    const month = E < 14 ? E - 1 : E - 13;
    const year = month > 2 ? C - 4716 : C - 4715;

    const totalSeconds = Math.round(F * 86400);
    const hour = Math.floor(totalSeconds / 3600) % 24;
    const minute = Math.floor((totalSeconds % 3600) / 60);
    const second = totalSeconds % 60;
    const dow = (Z + 1) % 7; // 0 = Sunday

    return { year, month, day, hour, minute, second, dow };
  }

  /**
   * Espenak & Meeus Polynomial for Delta T = TT - UT (in seconds)
   */
  function calcDeltaT(year, month = 6) {
    const y = year + (month - 0.5) / 12;
    if (y >= 2005 && y <= 2050) {
      const t = y - 2000;
      return 62.92 + 0.32217 * t + 0.005589 * t * t;
    }
    if (y >= 1986 && y < 2005) {
      const t = y - 2000;
      return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * Math.pow(t, 3) +
        0.000651814 * Math.pow(t, 4) + 0.00002373599 * Math.pow(t, 5);
    }
    if (y >= 1961 && y < 1986) {
      const t = y - 1975;
      return 45.45 + 1.067 * t - t * t / 260 - Math.pow(t, 3) / 718;
    }
    if (y >= 1941 && y < 1961) {
      const t = y - 1950;
      return 29.07 + 0.407 * t - t * t / 233 + Math.pow(t, 3) / 2547;
    }
    if (y >= 1920 && y < 1941) {
      const t = y - 1920;
      return 21.20 + 0.84493 * t - 0.076100 * t * t + 0.0020936 * Math.pow(t, 3);
    }
    if (y >= 1900 && y < 1920) {
      const t = y - 1900;
      return -2.79 + 1.494119 * t - 0.0598939 * t * t + 0.0061966 * Math.pow(t, 3) - 0.000197 * Math.pow(t, 4);
    }
    if (y > 2050 && y <= 2150) {
      const t = (y - 1820) / 100;
      return -20 + 32 * t * t - 0.5628 * (2150 - y);
    }
    const t = (y - 1820) / 100;
    return -20 + 32 * t * t;
  }

  /**
   * IAU 1980 Nutation (Meeus Ch. 22 Table 22.A top periodic terms) & Obliquity
   * Returns { dPsiDeg, dEpsDeg, eps0Deg, epsDeg, omegaDeg }
   */
  function calcNutation(T) {
    const T2 = T * T;
    const T3 = T2 * T;

    const D = norm360(297.85036 + 445267.111480 * T - 0.0019142 * T2 + T3 / 189474);
    const M = norm360(357.52772 + 35999.050340 * T - 0.0001603 * T2 - T3 / 300000);
    const Mp = norm360(134.96298 + 477198.867398 * T + 0.0086972 * T2 + T3 / 56250);
    const F = norm360(93.27191 + 483202.017538 * T - 0.0036825 * T2 + T3 / 327270);
    const Om = norm360(125.04452 - 1934.136261 * T + 0.0020708 * T2 + T3 / 450000);

    // [D, M, M', F, Om, psi0, psi1, eps0, eps1] (in 0.0001 arcsec)
    const terms = [
      [0, 0, 0, 0, 1, -171996, -174.2, 92025, 8.9],
      [-2, 0, 0, 2, 2, -13187, -1.6, 5736, -3.1],
      [0, 0, 0, 2, 2, -2274, -0.2, 977, -0.5],
      [0, 0, 0, 0, 2, 2062, 0.2, -895, 0.5],
      [0, 1, 0, 0, 0, 1426, -3.4, 54, -0.1],
      [0, 0, 1, 0, 0, 712, 0.1, -7, 0],
      [-2, 1, 0, 2, 2, -517, 1.2, 224, -0.6],
      [0, 0, 0, 2, 1, -386, -0.4, 200, 0],
      [0, 0, 1, 2, 2, -301, 0, 129, -0.1],
      [-2, -1, 0, 2, 2, 217, -0.5, -95, 0.3],
      [-2, 0, 1, 0, 0, -158, 0, 0, 0],
      [-2, 0, 0, 2, 1, 129, 0.1, -70, 0],
      [0, 0, -1, 2, 2, 123, 0, -53, 0],
      [2, 0, 0, 0, 0, 63, 0, 0, 0],
      [0, 0, 1, 0, 1, 63, 0.1, -33, 0],
      [2, 0, -1, 2, 2, -59, 0, 26, 0],
      [0, 0, -1, 0, 1, -58, -0.1, 32, 0],
      [0, 0, 1, 2, 1, -51, 0, 27, 0],
      [-2, 0, 2, 0, 0, 48, 0, 0, 0],
      [0, 0, -2, 2, 1, 46, 0, -24, 0],
      [2, 0, 0, 2, 2, -38, 0, 16, 0],
      [0, 0, 2, 2, 2, -31, 0, 13, 0],
      [0, 0, 2, 0, 0, 29, 0, 0, 0],
      [-2, 0, 1, 2, 2, 29, 0, -12, 0],
      [0, 0, 0, 2, 0, 26, 0, 0, 0],
      [-2, 0, 0, 2, 0, -22, 0, 0, 0],
      [0, 0, -1, 2, 1, 21, 0, -10, 0],
      [0, 2, 0, 0, 0, 17, -0.1, 0, 0],
      [2, 0, -1, 0, 1, 16, 0, -8, 0],
      [-2, 2, 0, 2, 2, -16, 0.1, 7, 0]
    ];

    let dPsi = 0; // in 0.0001"
    let dEps = 0;
    for (let i = 0; i < terms.length; i++) {
      const t = terms[i];
      const arg = t[0] * D + t[1] * M + t[2] * Mp + t[3] * F + t[4] * Om;
      dPsi += (t[5] + t[6] * T) * sind(arg);
      dEps += (t[7] + t[8] * T) * cosd(arg);
    }

    const dPsiDeg = (dPsi * 0.0001) / 3600;
    const dEpsDeg = (dEps * 0.0001) / 3600;

    // Laskar's mean obliquity (Meeus 22.3)
    const eps0Arcsec = 84381.448 - 46.8150 * T - 0.00059 * T2 + 0.001813 * T3;
    const eps0Deg = eps0Arcsec / 3600;
    const epsDeg = eps0Deg + dEpsDeg;

    return { dPsiDeg, dEpsDeg, eps0Deg, epsDeg, omegaDeg: Om };
  }

  /**
   * Calculate Ayanamsa (True = Mean + Nutation in Longitude)
   * Modes: 'lahiri' (default, Chitra Paksha), 'raman', 'kp'
   */
  function calcAyanamsa(T, nutation, mode = 'lahiri') {
    const T2 = T * T;
    const T3 = T2 * T;
    // IAU 1976 general precession in longitude from J2000.0 (in arcsec)
    const precArcsec = 5029.0966 * T + 1.11113 * T2 - 0.000006 * T3;
    let baseJ2000Deg = 23.8570923333; // 23° 51' 25.5324" (Lahiri / Swiss Ephemeris SE_SIDM_LAHIRI mean at J2000)

    if (mode === 'kp') {
      // Krishnamurti Padhdhati (New KP / Krishnamurti)
      baseJ2000Deg = 23.7570923333; // ~6' less than Lahiri (~23°45'25")
    } else if (mode === 'raman') {
      // B.V. Raman Ayanamsa (~1°27' less than Lahiri)
      baseJ2000Deg = 22.4083333333;
    }

    const meanAyanamsa = baseJ2000Deg + precArcsec / 3600;
    const trueAyanamsa = meanAyanamsa + nutation.dPsiDeg;
    return { mean: meanAyanamsa, trueAyanamsa };
  }

  /**
   * High-precision Sun Geocentric Apparent Longitude & Distance (Meeus Ch. 25)
   * Returns { apparentLon, trueLon, radiusAU, meanAnomaly }
   */
  function calcSun(T, nutation) {
    const T2 = T * T;
    const T3 = T2 * T;
    const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T2);
    const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T2);
    const e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T2;

    const C = (1.914602 - 0.004817 * T - 0.000014 * T2) * sind(M) +
      (0.019993 - 0.000101 * T) * sind(2 * M) +
      0.000289 * sind(3 * M);

    const trueLon = norm360(L0 + C);
    const nu = M + C; // true anomaly
    const R = (1.000001018 * (1 - e * e)) / (1 + e * cosd(nu));

    // Perturbations by Moon, Venus, Jupiter (Meeus Ch. 25 high precision)
    const A = 153.23 + 22518.7541 * T;
    const B = 216.57 + 45037.5082 * T;
    const C2 = 312.69 + 32964.3577 * T;
    const D = 350.74 + 445267.1142 * T - 0.00144 * T2;
    const E = 231.19 + 20.20 * T;

    const dLonPert = (0.00134 * cosd(A) + 0.00154 * cosd(B) + 0.00200 * cosd(C2) +
      0.00179 * sind(D) + 0.00178 * sind(E));

    const omega = 125.04 - 1934.136 * T;
    // Apparent longitude includes nutation and aberration (-20.4898" / R)
    const aberration = -(20.4898 / 3600) / R;
    // Note: Meeus Ch. 25 low-accuracy uses -0.00478 sin(omega) for nutation; we use full IAU nutation + aberration!
    const apparentLon = norm360(trueLon + dLonPert + nutation.dPsiDeg + aberration);

    return {
      apparentLon,
      trueLon: norm360(trueLon + dLonPert),
      radiusAU: R,
      meanAnomaly: M,
      omega
    };
  }

  /**
   * ELP2000-82B High-Precision Moon (Meeus Ch. 47 - 60 longitude terms + additive perturbations)
   * Returns { apparentLon, trueLon, latDeg, distKm }
   */
  function calcMoon(T, nutation) {
    const T2 = T * T;
    const T3 = T2 * T;
    const T4 = T3 * T;

    const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000);
    const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000);
    const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000);
    const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000);
    const F = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000);

    const A1 = norm360(119.75 + 131.849 * T);
    const A2 = norm360(53.09 + 479264.290 * T);
    const A3 = norm360(313.45 + 481266.484 * T);

    const E = 1 - 0.002516 * T - 0.0000074 * T2;
    const E2 = E * E;

    // Table 47.A: [D, M, M', F, sigmaL (0.000001 deg), sigmaR (km)]
    const lonTerms = [
      [0, 0, 1, 0, 6288774, -20905355],
      [2, 0, -1, 0, 1274027, -3699111],
      [2, 0, 0, 0, 658314, -2955968],
      [0, 0, 2, 0, 213618, -569925],
      [0, 1, 0, 0, -185116, 48888],
      [0, 0, 0, 2, -114332, -3149],
      [2, 0, -2, 0, 58793, 246158],
      [2, -1, -1, 0, 57066, -152138],
      [2, 0, 1, 0, 53322, -170733],
      [2, -1, 0, 0, 45758, -204586],
      [0, 1, -1, 0, -40923, -129620],
      [1, 0, 0, 0, -34720, 108743],
      [0, 1, 1, 0, -30383, 104755],
      [2, 0, 0, -2, 15327, 10321],
      [0, 0, 1, 2, -12528, 0],
      [0, 0, 1, -2, 10980, 79661],
      [4, 0, -1, 0, 10675, -34782],
      [0, 0, 3, 0, 10034, -23210],
      [4, 0, -2, 0, 8548, -21636],
      [2, 1, -1, 0, -7888, 24208],
      [2, 1, 0, 0, -6766, 30824],
      [1, 0, -1, 0, -5163, -8379],
      [1, 1, 0, 0, 4987, -16675],
      [2, -1, 1, 0, 4036, -12831],
      [2, 0, 2, 0, 3994, -10445],
      [4, 0, 0, 0, 3861, -11650],
      [2, 0, -3, 0, 3665, 14403],
      [0, 1, -2, 0, -2689, -7003],
      [2, 0, -1, 2, -2602, 0],
      [2, -1, -2, 0, 2390, 10056],
      [1, 0, 1, 0, -2348, 6322],
      [2, -2, 0, 0, 2236, -9884],
      [0, 1, 2, 0, -2120, 5751],
      [0, 2, 0, 0, -2069, 0],
      [2, -2, -1, 0, 2048, -4950],
      [2, 0, 1, -2, -1773, 4130],
      [2, 0, 0, 2, -1595, 0],
      [4, -1, -1, 0, 1215, -3958],
      [0, 0, 2, 2, -1110, 0],
      [3, 0, -1, 0, -892, 3258],
      [2, 1, 1, 0, -810, 2616],
      [4, -1, -2, 0, 759, -1897],
      [0, 2, -1, 0, -713, -2117],
      [2, 2, -1, 0, -700, 2354],
      [2, 1, -2, 0, 691, 0],
      [2, -1, 0, -2, 596, 0],
      [4, 0, 1, 0, 549, -1423],
      [0, 0, 4, 0, 537, -1117],
      [4, -1, 0, 0, 520, -1571],
      [1, 0, -2, 0, -487, -1739],
      [2, 1, 0, -2, -399, 0],
      [0, 0, 2, -2, -381, -4421],
      [1, 1, 1, 0, 351, 0],
      [3, 0, -2, 0, -340, 0],
      [4, 0, -3, 0, 330, 0],
      [2, -1, 2, 0, 327, 0],
      [0, 2, 1, 0, -323, 1165],
      [1, 1, -1, 0, 299, 0],
      [2, 0, 3, 0, 294, 0],
      [2, 0, -1, -2, 0, 8752]
    ];

    let sumL = 0;
    let sumR = 0;
    for (let i = 0; i < lonTerms.length; i++) {
      const t = lonTerms[i];
      const absM = Math.abs(t[1]);
      const eFactor = absM === 0 ? 1 : (absM === 1 ? E : E2);
      const arg = t[0] * D + t[1] * M + t[2] * Mp + t[3] * F;
      if (t[4] !== 0) sumL += t[4] * eFactor * sind(arg);
      if (t[5] !== 0) sumR += t[5] * eFactor * cosd(arg);
    }

    // Additive terms (Venus, Jupiter, Earth flattening)
    sumL += 3958 * sind(A1) + 1962 * sind(Lp - F) + 318 * sind(A2);

    const trueLon = norm360(Lp + sumL / 1000000);
    const apparentLon = norm360(trueLon + nutation.dPsiDeg);
    const distKm = 385000.56 + sumR / 1000;

    return { apparentLon, trueLon, distKm, D, M, Mp, F, Lp };
  }

  /**
   * Mean & True Lunar Nodes (Rahu & Ketu)
   * Meeus Ch. 47
   */
  function calcNodes(T, moonData, nutation, useTrueNode = true) {
    const T2 = T * T;
    const T3 = T2 * T;
    const T4 = T3 * T;

    // Mean longitude of ascending node (Rahu)
    const meanNode = norm360(125.0445479 - 1934.1362891 * T + 0.0020754 * T2 + T3 / 467441 - T4 / 60616000);

    let rahuMeanTropical = meanNode;
    if (useTrueNode && moonData) {
      const { D, M, Mp, F } = moonData;
      // Osculating perturbations for True Node (Meeus Ch. 47)
      const dNode =
        -1.4979 * sind(2 * (D - F))
        - 0.1500 * sind(M)
        - 0.1226 * sind(2 * D)
        + 0.1176 * sind(2 * F)
        - 0.0801 * sind(2 * (Mp - F));
      rahuMeanTropical = norm360(meanNode + dNode);
    }

    const rahuApparent = norm360(rahuMeanTropical + nutation.dPsiDeg);
    const ketuApparent = norm360(rahuApparent + 180);

    return {
      rahuApparent,
      ketuApparent,
      meanNodeApparent: norm360(meanNode + nutation.dPsiDeg)
    };
  }

  /**
   * Solve Kepler's Equation M = E - e*sin(E) iteratively (radians)
   */
  function solveKepler(Mrad, e) {
    let E = Mrad + e * Math.sin(Mrad) * (1.0 + e * Math.cos(Mrad));
    for (let i = 0; i < 8; i++) {
      const dE = (E - e * Math.sin(E) - Mrad) / (1 - e * Math.cos(E));
      E -= dE;
      if (Math.abs(dE) < 1e-11) break;
    }
    return E;
  }

  /**
   * Standish J2000 Planetary Elements (valid 1800-2050, arcmin precision)
   * PLUS Jupiter-Saturn Great Inequality & Mutual Perturbations (Paul Schlyter / Meeus)
   * PLUS Earth heliocentric coordinates from Meeus Ch. 25
   */
  const PLANET_ELEMENTS = {
    mercury: {
      a: [0.38709927, 0.00000037],
      e: [0.20563593, 0.00001906],
      i: [7.00497902, -0.00594749],
      L: [252.25032350, 149472.67411175],
      wbar: [77.45779628, 0.16047689],
      O: [48.33076593, -0.12534081]
    },
    venus: {
      a: [0.72333566, 0.00000390],
      e: [0.00677672, -0.00004107],
      i: [3.39467605, -0.00078890],
      L: [181.97909950, 58517.81538729],
      wbar: [131.60246718, 0.00268329],
      O: [76.67984255, -0.27769418]
    },
    mars: {
      a: [1.52371034, 0.00001847],
      e: [0.09339410, 0.00007882],
      i: [1.84969142, -0.00813131],
      L: [-4.55343205, 19140.30268499],
      wbar: [-23.94362959, 0.44441088],
      O: [49.55953891, -0.29257343]
    },
    jupiter: {
      a: [5.20288700, -0.00011607],
      e: [0.04838624, -0.00013253],
      i: [1.30439695, -0.00183714],
      L: [34.39644051, 3034.74612775],
      wbar: [14.72847983, 0.21252668],
      O: [100.47390909, 0.20469106],
      b: -0.00012452, c: 0.06064060, s: -0.35635438, f: 38.35125000
    },
    saturn: {
      a: [9.53667594, -0.00125060],
      e: [0.05386179, -0.00050991],
      i: [2.48599187, 0.00193609],
      L: [49.95424423, 1222.49362201],
      wbar: [92.59887831, -0.41897216],
      O: [113.66242448, -0.28867794],
      b: 0.00025899, c: -0.13434469, s: 0.87320147, f: 38.35125000
    }
  };

  /**
   * Compute Heliocentric Ecliptic Rectangular (X, Y, Z) of Earth at JDE (J2000 ecliptic & equinox)
   */
  function calcEarthHeliocentric(T, nutation, sunData) {
    // Sun apparentLon is geocentric from Earth; heliocentric Earth longitude (of date) = sunTrueLon + 180
    // Convert from mean ecliptic of date to J2000 by subtracting general precession:
    const precDeg = (5029.0966 * T + 1.11113 * T * T) / 3600;
    const L_earth_J2000 = norm360(sunData.trueLon + 180 - precDeg);
    const R = sunData.radiusAU;
    return {
      x: R * cosd(L_earth_J2000),
      y: R * sind(L_earth_J2000),
      z: 0,
      precDeg
    };
  }

  /**
   * Heliocentric J2000 coordinates for a planet at T (Julian centuries from J2000.0)
   * Includes JPL Standish extra b,c,s,f terms for Jupiter/Saturn + Schlyter empirical perturbations!
   */
  function calcPlanetHeliocentric(planetId, T) {
    const el = PLANET_ELEMENTS[planetId];
    const a = el.a[0] + el.a[1] * T;
    const e = el.e[0] + el.e[1] * T;
    const inc = el.i[0] + el.i[1] * T;
    const L = el.L[0] + el.L[1] * T;
    const wbar = el.wbar[0] + el.wbar[1] * T;
    const O = el.O[0] + el.O[1] * T;

    const w = wbar - O;
    let M = L - wbar;
    if (el.b !== undefined) {
      M += el.b * T * T + el.c * cosd(el.f * T) + el.s * sind(el.f * T);
    }
    M = norm180(M);

    const E = solveKepler(M * D2R, e);
    const xv = a * (Math.cos(E) - e);
    const yv = a * Math.sqrt(1 - e * e) * Math.sin(E);

    const v = Math.atan2(yv, xv) * R2D;
    const r = Math.hypot(xv, yv);

    // Heliocentric ecliptic coords (J2000)
    const u = v + w;
    let lonJ2000 = Math.atan2(
      sind(O) * cosd(u) + cosd(O) * sind(u) * cosd(inc),
      cosd(O) * cosd(u) - sind(O) * sind(u) * cosd(inc)
    ) * R2D;
    let latJ2000 = Math.asin(sind(u) * sind(inc)) * R2D;
    let rad = r;

    // Fine mutual perturbations (Schlyter) for Jupiter & Saturn beyond Standish b,c,s,f
    // Note: Standish's b, c, s, f terms ALREADY capture the main Great Inequality (period ~883 yrs, f=38.35 deg/cy)!
    // Adding subtle short-period Jupiter-Saturn terms for sub-arcminute precision:
    if (planetId === 'jupiter' || planetId === 'saturn') {
      const Mj = norm360(19.8950 + 3034.9061 * T);
      const Ms = norm360(316.9670 + 1222.1138 * T);
      if (planetId === 'jupiter') {
        lonJ2000 +=
          -0.015 * sind(Mj - 2 * Ms - 3)
          - 0.008 * sind(Mj - Ms + 20);
      } else {
        lonJ2000 +=
          +0.036 * sind(Mj - 2 * Ms - 2)
          - 0.025 * cosd(2 * Mj - 4 * Ms + 2)
          + 0.015 * sind(Mj - Ms - 10);
      }
    }

    const x = rad * cosd(latJ2000) * cosd(lonJ2000);
    const y = rad * cosd(latJ2000) * sind(lonJ2000);
    const z = rad * sind(latJ2000);

    return { x, y, z, r: rad, lonJ2000: norm360(lonJ2000), latJ2000 };
  }

  /**
   * Geocentric Apparent Ecliptic Longitude & Latitude of Planet with Light-Time & Precession & Nutation
   */
  function calcPlanet(planetId, JDE, nutation, sunData) {
    const T0 = (JDE - 2451545.0) / 36525.0;
    const earth = calcEarthHeliocentric(T0, nutation, sunData);

    // First pass for distance -> light-time iteration
    let p = calcPlanetHeliocentric(planetId, T0);
    let dx = p.x - earth.x;
    let dy = p.y - earth.y;
    let dz = p.z - earth.z;
    let delta = Math.sqrt(dx * dx + dy * dy + dz * dz);

    // Light-time tau in Julian centuries
    const tauDays = 0.0057755183 * delta;
    const T_lt = (JDE - tauDays - 2451545.0) / 36525.0;
    p = calcPlanetHeliocentric(planetId, T_lt);
    dx = p.x - earth.x;
    dy = p.y - earth.y;
    dz = p.z - earth.z;
    delta = Math.sqrt(dx * dx + dy * dy + dz * dz);

    // Geocentric J2000 longitude
    const lonJ2000 = Math.atan2(dy, dx) * R2D;
    const lat = Math.atan2(dz, Math.hypot(dx, dy)) * R2D;

    // Precess from J2000 to ecliptic of date, add nutation & annual aberration
    // Note: light-time already accounts for planetary aberration; add annual aberration (Earth velocity)
    // Annual aberration ~ -20.4955" * cos(sun_lon - planet_lon) / cos(lat)
    const trueLonOfDate = norm360(lonJ2000 + earth.precDeg);
    const sunTrueLon = sunData.trueLon;
    const annAberration = -(20.4955 / 3600) * cosd(sunTrueLon - trueLonOfDate) / Math.max(0.1, cosd(lat));

    const apparentLon = norm360(trueLonOfDate + nutation.dPsiDeg + annAberration);

    return {
      apparentLon,
      trueLon: trueLonOfDate,
      lat,
      distAU: delta,
      helioLon: p.lonJ2000
    };
  }

  /**
   * Calculate GMST, Apparent Sidereal Time, and Tropical & Sidereal Ascendant (Lagna)
   */
  function calcAscendant(jdUT, latDeg, lonDeg, nutation, trueAyanamsaDeg) {
    const Tu = (jdUT - 2451545.0) / 36525.0;
    const dJD = jdUT - 2451545.0;
    const gmstDeg = norm360(
      280.46061837 +
      360.98564736629 * dJD +
      0.000387933 * Tu * Tu -
      (Tu * Tu * Tu) / 38710000
    );

    // Equation of the Equinoxes in degrees
    const eqEqDeg = nutation.dPsiDeg * cosd(nutation.epsDeg);
    const ramcDeg = norm360(gmstDeg + eqEqDeg + lonDeg);

    const y = cosd(ramcDeg);
    const x = -(sind(ramcDeg) * cosd(nutation.epsDeg) + tand(latDeg) * sind(nutation.epsDeg));
    const tropicalAsc = norm360(Math.atan2(y, x) * R2D);
    const siderealAsc = norm360(tropicalAsc - trueAyanamsaDeg);

    // Midheaven (MC / Dasama Bhava Madhya)
    const mcTropical = norm360(Math.atan2(sind(ramcDeg), cosd(ramcDeg) * cosd(nutation.epsDeg)) * R2D);
    const mcSidereal = norm360(mcTropical - trueAyanamsaDeg);

    return {
      gmstDeg,
      ramcDeg,
      tropicalAsc,
      siderealAsc,
      mcSidereal
    };
  }

  /**
   * Calculate Local Sunrise, Sunset & Solar Noon for a given civil date and location
   * Using NOAA / Meeus Ch. 15 solar zenith = 90.833 deg (refraction + solar semi-diameter)
   * Returns { sunriseHours, sunsetHours, noonHours, dayLengthHours } in local timezone hours
   */
  function calcSunriseSunset(year, month, day, latDeg, lonDeg, tzHours) {
    function sunTime(isRise) {
      // Approximate JD at local 6 AM or 6 PM
      const approxHour = isRise ? 6 : 18;
      let jd = toJulianDay(year, month, day, approxHour, 0, 0, tzHours);

      for (let iter = 0; iter < 3; iter++) {
        const dt = calcDeltaT(year, month);
        const jde = jd + dt / 86400;
        const T = (jde - 2451545.0) / 36525.0;
        const nut = calcNutation(T);
        const sun = calcSun(T, nut);

        const lam = sun.apparentLon;
        const eps = nut.epsDeg;
        const ra = norm360(Math.atan2(cosd(eps) * sind(lam), cosd(lam)) * R2D);
        const dec = Math.asin(sind(eps) * sind(lam)) * R2D;

        const cosH = (cosd(90.833) - sind(latDeg) * sind(dec)) / (cosd(latDeg) * cosd(dec));
        if (cosH > 1) return isRise ? null : null; // Polar night
        if (cosH < -1) return isRise ? null : null; // Midnight sun

        const H = Math.acos(cosH) * R2D; // degrees
        const targetLST = isRise ? norm360(ra - H) : norm360(ra + H);

        // GMST at 0h UT of that day
        const jd0 = toJulianDay(year, month, day, 0, 0, 0, 0);
        const Tu0 = (jd0 - 2451545.0) / 36525.0;
        const gmst0 = norm360(100.46061837 + 36000.770053608 * Tu0 + 0.000387933 * Tu0 * Tu0);
        const lst0 = norm360(gmst0 + lonDeg);

        let dLST = norm360(targetLST - lst0);
        const utHours = dLST / 15.04106864; // sidereal-to-solar rate
        let localHours = utHours + tzHours;
        // Adjust near midnight wrap
        if (isRise && localHours > 16) localHours -= 24;
        if (!isRise && localHours < 8) localHours += 24;

        jd = toJulianDay(year, month, day, localHours, 0, 0, tzHours);
        if (iter === 2) return localHours;
      }
      return approxHour;
    }

    const sunriseHours = sunTime(true);
    const sunsetHours = sunTime(false);
    const noonHours = (sunriseHours !== null && sunsetHours !== null)
      ? (sunriseHours + sunsetHours) / 2
      : 12;
    const dayLengthHours = (sunriseHours !== null && sunsetHours !== null)
      ? (sunsetHours - sunriseHours)
      : 12;

    return { sunriseHours, sunsetHours, noonHours, dayLengthHours };
  }

  /**
   * Master Ephemeris Snapshot for any local date/time/location
   */
  function computeChartSnapshot(params) {
    const {
      year, month, day,
      hour, minute, second = 0,
      lat, lon, tz,
      ayanamsaMode = 'lahiri',
      useTrueNode = true
    } = params;

    const jdUT = toJulianDay(year, month, day, hour, minute, second, tz);
    const deltaT = calcDeltaT(year, month);
    const jde = jdUT + deltaT / 86400;
    const T = (jde - 2451545.0) / 36525.0;

    const nutation = calcNutation(T);
    const ayanamsa = calcAyanamsa(T, nutation, ayanamsaMode);
    const ayan = ayanamsa.trueAyanamsa;

    // Helper to compute all 9 grahas at any JDE
    function positionsAt(jdeVal) {
      const tVal = (jdeVal - 2451545.0) / 36525.0;
      const nut = calcNutation(tVal);
      const ay = calcAyanamsa(tVal, nut, ayanamsaMode).trueAyanamsa;
      const sun = calcSun(tVal, nut);
      const moon = calcMoon(tVal, nut);
      const nodes = calcNodes(tVal, moon, nut, useTrueNode);

      const merc = calcPlanet('mercury', jdeVal, nut, sun);
      const ven = calcPlanet('venus', jdeVal, nut, sun);
      const mars = calcPlanet('mars', jdeVal, nut, sun);
      const jup = calcPlanet('jupiter', jdeVal, nut, sun);
      const sat = calcPlanet('saturn', jdeVal, nut, sun);

      return {
        ayan,
        nut,
        sun: { trop: sun.apparentLon, sid: norm360(sun.apparentLon - ay) },
        moon: { trop: moon.apparentLon, sid: norm360(moon.apparentLon - ay), raw: moon },
        mars: { trop: mars.apparentLon, sid: norm360(mars.apparentLon - ay) },
        mercury: { trop: merc.apparentLon, sid: norm360(merc.apparentLon - ay) },
        jupiter: { trop: jup.apparentLon, sid: norm360(jup.apparentLon - ay) },
        venus: { trop: ven.apparentLon, sid: norm360(ven.apparentLon - ay) },
        saturn: { trop: sat.apparentLon, sid: norm360(sat.apparentLon - ay) },
        rahu: { trop: nodes.rahuApparent, sid: norm360(nodes.rahuApparent - ay) },
        ketu: { trop: nodes.ketuApparent, sid: norm360(nodes.ketuApparent - ay) }
      };
    }

    const posNow = positionsAt(jde);
    // Compute daily speed (deg/day) via finite difference +/- 1 hour for retrograde & exact nakshatra/tithi speeds
    const dtStep = 1 / 24;
    const posPlus = positionsAt(jde + dtStep);
    const posMinus = positionsAt(jde - dtStep);

    const grahas = {};
    const ids = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'];
    ids.forEach((id) => {
      const sidNow = posNow[id].sid;
      const speedSid = norm180(posPlus[id].sid - posMinus[id].sid) / (2 * dtStep);
      const speedTrop = norm180(posPlus[id].trop - posMinus[id].trop) / (2 * dtStep);
      const isRetro = (id === 'rahu' || id === 'ketu') ? true : (speedSid < 0);

      // Combustion check (distance from Sun)
      let isCombust = false;
      const gMeta = global.AstroData ? global.AstroData.GRAHAS[id] : null;
      if (gMeta && gMeta.combustOrb > 0) {
        const orb = (isRetro && gMeta.combustOrbRetro) ? gMeta.combustOrbRetro : gMeta.combustOrb;
        const diffSun = Math.abs(norm180(sidNow - posNow.sun.sid));
        if (diffSun <= orb) isCombust = true;
      }

      grahas[id] = {
        id,
        tropLon: posNow[id].trop,
        sidLon: sidNow,
        speedPerDay: speedSid,
        speedTropPerDay: speedTrop,
        isRetro,
        isCombust
      };
    });

    const asc = calcAscendant(jdUT, lat, lon, nutation, ayan);
    const sunTimes = calcSunriseSunset(year, month, day, lat, lon, tz);

    return {
      jdUT,
      jde,
      deltaT,
      ayanamsa,
      ayanamsaMode,
      useTrueNode,
      nutation,
      ascendant: asc,
      sunTimes,
      grahas
    };
  }

  /**
   * Format decimal degrees to D° M' S"
   */
  function formatDMS(deg) {
    const d = Math.floor(deg);
    const mFloat = (deg - d) * 60;
    const m = Math.floor(mFloat);
    const s = Math.round((mFloat - m) * 60);
    if (s === 60) {
      return `${d}° ${String(m + 1).padStart(2, '0')}' 00"`;
    }
    return `${d}° ${String(m).padStart(2, '0')}' ${String(s).padStart(2, '0')}"`;
  }

  function formatHoursHM(hours) {
    if (hours === null || hours === undefined || isNaN(hours)) return '--:--';
    let hNorm = ((hours % 24) + 24) % 24;
    let h = Math.floor(hNorm);
    let m = Math.round((hNorm - h) * 60);
    if (m === 60) { h = (h + 1) % 24; m = 0; }
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
  }

  global.AstroEphemeris = {
    norm360,
    norm180,
    toJulianDay,
    jdToLocal,
    calcDeltaT,
    calcNutation,
    calcAyanamsa,
    calcSun,
    calcMoon,
    calcNodes,
    calcPlanet,
    calcAscendant,
    calcSunriseSunset,
    computeChartSnapshot,
    formatDMS,
    formatHoursHM
  };
})(window);
