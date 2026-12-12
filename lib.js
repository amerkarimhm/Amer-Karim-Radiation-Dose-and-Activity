(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Dose = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LN2 = Math.log(2);
  var EV = 1.602176634e-19;

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function positive(v, name) {
    num(v, name);
    if (v <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return v;
  }

  // A = lambda N with lambda = ln2 / half-life
  function activity(nuclei, halfLifeSeconds) {
    positive(nuclei, 'عدد الأنوية');
    positive(halfLifeSeconds, 'عمر النصف');
    var lambda = LN2 / halfLifeSeconds;
    var a = lambda * nuclei;
    return {
      activityBq: a,
      lambda: lambda,
      kBq: a / 1e3,
      MBq: a / 1e6,
      nuclei: nuclei,
      halfLife: halfLifeSeconds
    };
  }

  // the activity left after a time, and how many nuclei decayed in it
  function afterTime(activity0, halfLifeSeconds, seconds) {
    positive(activity0, 'النشاط الابتدائي');
    positive(halfLifeSeconds, 'عمر النصف');
    num(seconds, 'الزمن');
    if (seconds < 0) throw new Error('الزمن لازم يكون موجب أو صفر');
    var lambda = LN2 / halfLifeSeconds;
    var left = activity0 * Math.exp(-lambda * seconds);
    var halfLives = seconds / halfLifeSeconds;
    return {
      activityBq: left,
      fractionLeft: left / activity0,
      halfLives: halfLives,
      decayedPerSecond: activity0 - left
    };
  }

  // the absorbed dose in gray, and the equivalent dose in sievert with a quality factor
  function dose(energyJoules, massKg, qualityFactor) {
    positive(energyJoules, 'الطاقة الممتصة');
    positive(massKg, 'الكتلة');
    var q = qualityFactor === undefined ? 1 : num(qualityFactor, 'معامل الجودة');
    if (q < 1) throw new Error('معامل الجودة لازم يكون واحد على الأقل');
    var gray = energyJoules / massKg;
    return {
      gray: gray,
      sievert: gray * q,
      milligray: gray * 1000,
      millisievert: gray * q * 1000,
      qualityFactor: q,
      energyJoules: energyJoules,
      massKg: massKg
    };
  }

  // the energy a number of decays of a given energy carries
  function energyFromDecays(decays, energyPerDecayMeV) {
    positive(decays, 'عدد التحللات');
    positive(energyPerDecayMeV, 'طاقة التحلل');
    var joules = decays * energyPerDecayMeV * 1e6 * EV;
    return { joules: joules, MeV: decays * energyPerDecayMeV, decays: decays };
  }

  return {
    activity: activity,
    afterTime: afterTime,
    dose: dose,
    energyFromDecays: energyFromDecays
  };
}));
