// The sums of the race simulator: node tests/test_race.cjs
const L = require('../app/web_next/public/lab.js'); let bad = 0;
const ok = (n, c, more = '') => { bad += !c; console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : `  -> ${more}`)); }, near = (a, b, d) => Math.abs(a - b) <= d;
const flat = { run_km: 42.195, climb: 0 }, even = L.runRace({ run: 300, split: 0 }, flat);
ok('a marathon at 5:00/km is 3:30:58', near(even.total, 12658.5, 1), even.total);
ok('even: both halves take as long', near(even.half * 2, even.total, .01));
const slow = L.runRace({ run: 300, split: 20 }, flat); ok('a slower second half: same finish, faster first half', near(slow.total, even.total, .01) && near(slow.total - 2 * slow.half, 20 * 21.0975, .1), slow.half);
ok('the clock only goes forward, from 0 to the finish', slow.at(0) === 0 && [.1, .3, .5, .7, .9, 1].every((f, i, a) => slow.at(f) > slow.at(i ? a[i - 1] : 0)));
ok('climbing costs time: 100 m up and down is 200 m more', near(L.runRace({ run: 300 }, { run_km: 10, climb: 100 }).total, 3060, .01));
ok('threshold pace is what you hold for an hour', near(L.predict(300, 12) * 12, 3600, .01));
ok('longer is slower, shorter is faster', L.predict(300, 42.195) > L.predict(300, 21.1) && L.predict(300, 5) < 300, L.predict(300, 42.195));
ok('5:00/km threshold points to a marathon of about 3:47', near(L.predict(300, 42.195) * 42.195, 13650, 60), L.predict(300, 42.195) * 42.195);
ok('food: none for a 5 km, 60 g an hour for a marathon', L.runRace({ run: 300 }, { run_km: 5 }).carbs === 0 && even.eat === 60 && near(even.carbs, 210, 5), even.carbs);
const tri = { kg: 72, climb: 1600, t1: 420, t2: 300, swim_m: 3800, bike_km: 180, run_km: 42.195 }, r = L.race({ swim: 130, watts: 150, run: 375 }, tri); ok('a triathlon still adds up', r.legs.length === 5 && near(r.total, r.legs.reduce((s, l) => s + l.s, 0), .01) && r.total > 36000 && r.total < 54000, r.total);
console.log(bad ? `${bad} wrong` : 'race: all fine'); process.exit(bad ? 1 : 0);
