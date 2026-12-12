# Amer Karim · Radiation Dose and Activity

The activity from a number of nuclei and a half-life, the activity left after a time, and the absorbed and equivalent dose. In Arabic.

**Live:** https://amerkarimhm.github.io/Amer-Karim-Radiation-Dose-and-Activity/

## What it does

1. **The activity.** `A = λN` with `λ = ln2/t½`: a million million carbon-14 nuclei with a half-life of 5730 years come out at 3832.956 Bq, 3.833 kBq.
2. **The activity after a time.** `A(t) = A₀e^(-λt)`, with the fraction left and the number of half-lives passed: 1000 Bq through one half-life is 500 Bq.
3. **The dose.** `D = E/m` in gray and `H = D × Q` in sievert, with the quality factor as an input: 2 mJ in 0.5 kg is 4 mGy, and 80 mSv at a factor of 20 for alpha particles.

Refused in Arabic: a zero or negative number of nuclei, half-life, activity, energy or mass, a negative time, a quality factor below one, and a non-numeric input.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Dose.activity(1e15, 5730 * 3.156e7).kBq        // 3.833 kBq
Dose.afterTime(1000, 5730, 5730).activityBq    // 500 Bq
Dose.dose(0.002, 0.5, 20).millisievert         // 80 mSv
Dose.energyFromDecays(1e10, 1.33).joules       // 2.13 mJ
```

## Tests

```bash
npm test
```

The 11 tests cover the activity and its constant, a shorter half-life meaning a more active sample, half left after one half-life, a quarter after two and nothing lost at zero time, the absorbed and equivalent doses, a quality factor of one making gray and sievert equal, the same energy in a smaller mass giving a bigger dose, the energy carried by a number of decays, every refusal with its Arabic message, the library in a bare `vm` context, no duplicate id, and the page loading that same library without using the logarithm of two itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
