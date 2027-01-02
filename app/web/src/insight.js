// What Garmin knows beyond the workouts and the nightly numbers: training status, race predictions, thresholds, zones, and the details of one activity.
// Asked of Garmin when Claude needs it and kept for a while (table garmin_cache). Nothing here changes the plan or its limits.
import { all, kvGet, localNow, nowIso, Refused } from "./docs.js";
import { displayName, garmin, loadTokens } from "./garmin.js";
import { isDate, monday, plus, round } from "./pmc.js";

const HOUR = 36e5, num = v => typeof v === "number" && Number.isFinite(v) ? v : null, r1 = v => num(v) === null ? null : round(v, 1), hours = s => num(s) === null ? null : round(s / 3600, 1);
/** without the empty fields, so an answer is no longer than it has to be */
export const lean = o => Array.isArray(o) ? o.map(lean) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, lean(v)]).filter(([, v]) => v !== null && v !== undefined && v !== "" && !(typeof v === "object" && !Object.keys(v).length))) : o;
const clock = s => { if (!(num(s) > 0)) return null; const t = Math.round(s), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, x = String(t % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`; };
const pace = v => num(v) > 0 ? clock(1000 / v) : null, listOf = x => Array.isArray(x) ? x.filter(y => y && typeof y === "object") : x && typeof x === "object" ? [x] : [];

/** several questions to Garmin: {name: [path, params]} -> {name: answer or null} and the names that failed. A part this watch does not have is null, not a failure */
async function askAll(env, questions, first = null) {
  const ctx = { t: await loadTokens(env), calls: 0 }, out = {}, failed = []; let stop = null;
  const one = async ([k, [path, params]]) => { try { out[k] = await garmin(env, ctx, path, params); } catch (e) { out[k] = null; if (/429|refresh/.test(e.message)) stop = e; else if (!/: (400|403|404)$/.test(e.message)) failed.push(k); } };
  const list = Object.entries(typeof questions === "function" ? questions(await displayName(env, ctx)) : questions);
  await one(list[0]); for (let i = 1; i < list.length && !stop; i += 4) await Promise.all(list.slice(i, i + 4).map(one));   // the first one alone: it renews the sign-in when that is needed
  if (stop) throw stop; return { out, failed };
}
/** from the database when it is fresh enough, else from Garmin; when Garmin does not answer, the last known answer with its age */
async function kept(env, key, maxAge, make) {
  const row = await env.DB.prepare("SELECT body, updated_at FROM garmin_cache WHERE k=?").bind(key).first(), old = row && { ...JSON.parse(row.body), asked_garmin_at: row.updated_at };
  if (old && Date.now() - Date.parse(row.updated_at) < maxAge) return old;
  try {
    if (Number((await kvGet(env, "backoff_until")) || 0) > Date.now()) throw new Error("Garmin asked for a pause. Try again in half an hour.");
    const { body, failed } = await make(); if (failed.length && old) throw new Error(`no answer for ${failed.join(", ")}`); if (failed.length) return { ...body, asked_garmin_at: nowIso(), garmin_did_not_answer: failed };   // not kept, so the next question tries again
    await env.DB.prepare("INSERT INTO garmin_cache(k,body,updated_at) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET body=excluded.body, updated_at=excluded.updated_at").bind(key, JSON.stringify(body), nowIso()).run();
    return { ...body, asked_garmin_at: nowIso() };
  } catch (e) { if (old) return { ...old, old_because: e.message }; throw new Refused(`Garmin gave no answer: ${e.message}`); }
}

// ---------------------------------------------------------------- the state of the athlete according to Garmin
/** training status and load focus come for each device: the main training device first */
const device = map => { const l = Object.values(map || {}).filter(x => x && typeof x === "object"); return l.find(x => x.primaryTrainingDevice) || l[0] || {}; };
const factor = (r, k) => lean({ percent: num(r[k + "FactorPercent"]), says: r[k + "FactorFeedback"] });
export const readinessOf = r => r ? lean({ at: r.timestampLocal || r.timestamp, score: num(r.score), level: r.level, says: r.feedbackShort, recovery_hours_left: num(r.recoveryTime) === null ? null : r1(r.recoveryTime / 60), acute_load: num(r.acuteLoad), sleep: factor(r, "sleepScore"), recovery: factor(r, "recoveryTime"), load: factor(r, "acwr"), hrv: factor(r, "hrv"), sleep_history: factor(r, "sleepHistory"), stress_history: factor(r, "stressHistory") }) : null;
const PR = { 1: "1 km", 2: "1 mile", 3: "5 km", 4: "10 km", 5: "half marathon", 6: "marathon", 7: "longest run", 8: "longest ride", 9: "most climbing in a ride", 10: "100 km ride", 11: "40 km ride", 17: "longest pool swim", 18: "100 m swim", 19: "400 m swim", 20: "500 m swim", 21: "800 m swim", 22: "1500 m swim", 23: "1 mile swim" };
const band = (d, k) => { const load = num(d[k]), lo = num(d[k + "TargetMin"]), hi = num(d[k + "TargetMax"]); return load === null ? null : { load: Math.round(load), target: lo === null || hi === null ? null : [lo, hi], is: lo === null || hi === null ? null : load < lo ? "below" : load > hi ? "above" : "within" }; };
/** the last one of each week, oldest first */
const weekly = (rows, day) => Object.values(Object.fromEntries(rows.filter(x => isDate(day(x))).sort((a, b) => day(a) < day(b) ? -1 : 1).map(x => [monday(day(x)), x])));
const races = p => ({ "5 km": clock(p?.time5K), "10 km": clock(p?.time10K), "half marathon": clock(p?.timeHalfMarathon), marathon: clock(p?.timeMarathon) });

export async function fitness(env, tz) {
  const today = localNow(tz).slice(0, 10), from = plus(today, -84), M = "/metrics-service/metrics", B = "/biometric-service", range = { startDate: from, endDate: today };
  const r = await kept(env, "fitness:" + today, HOUR, async () => {
    const { out: g, failed } = await askAll(env, who => ({
      readiness: [`${M}/trainingreadiness/${today}`], status: [`${M}/trainingstatus/aggregated/${today}`], race: [`${M}/racepredictions/latest/${who}`], race_trend: [`${M}/racepredictions/daily/${who}`, { fromCalendarDate: from, toCalendarDate: today }],
      threshold: [`${B}/biometric/latestLactateThreshold`], run_power: [`${B}/biometric/powerToWeight/latest/${today}`, { sport: "Running" }], ftp: [`${B}/biometric/latestFunctionalThresholdPower/CYCLING`], zones: [`${B}/heartRateZones`],
      endurance: [`${M}/endurancescore/stats`, { ...range, aggregation: "weekly" }], hill: [`${M}/hillscore/stats`, { ...range, aggregation: "daily" }], tolerance: [`${M}/runningtolerance/stats`, { ...range, aggregation: "weekly" }], heat: [`${M}/maxmet/latest/${today}`], records: [`/personalrecord-service/personalrecord/prs/${who}`],
    }));
    return { failed, body: shape(g) };
  });
  const vo2 = await all(env.DB.prepare("SELECT date, vo2_run, vo2_bike FROM health WHERE date>=? AND (vo2_run IS NOT NULL OR vo2_bike IS NOT NULL) ORDER BY date").bind(from));
  return { note: "Garmin's own estimates. Use them as a second opinion: the plan and its limits use status.thresholds and status.load. Garmin's load has another scale than the load in the model. A part that is missing is not measured by this watch, or not yet.", ...r, vo2max_by_week: weekly(vo2, x => x.date).map(x => lean({ date: x.date, run: r1(x.vo2_run), bike: r1(x.vo2_bike) })) };
}
export function shape(g) {
  const S = g.status || {}, st = device(S.mostRecentTrainingStatus?.latestTrainingStatusData), lb = device(S.mostRecentTrainingLoadBalance?.metricsTrainingLoadBalanceDTOMap), A = st.acuteTrainingLoadDTO || {}, vo = S.mostRecentVO2Max || {};
  const snaps = listOf(g.readiness).filter(x => x.score != null).sort((a, b) => String(a.timestampLocal || a.timestamp) < String(b.timestampLocal || b.timestamp) ? -1 : 1), lt = listOf(g.threshold), speed = lt.find(x => num(x.speed) > 0), hr = lt.find(x => x.heartRate || x.hearRate), rp = listOf(g.run_power)[0] || {}, ftp = listOf(g.ftp)[0] || {};
  const E = g.endurance || {}, e = E.enduranceScoreDTO || {}, heat = (listOf(g.heat)[0] || {}).heatAltitudeAcclimation || vo.heatAltitudeAcclimation || {}, hill = weekly(listOf(g.hill?.hillScoreDTOList), x => x.calendarDate), race = listOf(g.race)[0], v = m => r1(m?.vo2MaxPreciseValue ?? m?.vo2MaxValue);
  return lean({
    readiness_now: readinessOf(snaps.at(-1)),
    training_status: { date: st.calendarDate, says: st.trainingStatusFeedbackPhrase, acute_load: num(A.dailyTrainingLoadAcute), chronic_load: num(A.dailyTrainingLoadChronic), ratio: num(A.dailyAcuteChronicWorkloadRatio), ratio_is: A.acwrStatus, good_chronic_load: num(A.minTrainingLoadChronic) === null ? null : [Math.round(A.minTrainingLoadChronic), Math.round(A.maxTrainingLoadChronic)] },
    load_focus_4_weeks: { says: lb.trainingBalanceFeedbackPhrase, low_aerobic: band(lb, "monthlyLoadAerobicLow"), high_aerobic: band(lb, "monthlyLoadAerobicHigh"), anaerobic: band(lb, "monthlyLoadAnaerobic") },
    vo2max: { run: v(vo.generic), bike: v(vo.cycling) },
    race_predictions: race ? { date: race.calendarDate, ...races(race) } : null, race_predictions_by_week: weekly(listOf(g.race_trend), x => x.calendarDate).map(x => ({ date: x.calendarDate, ...races(x) })),
    lactate_threshold: { date: String(speed?.calendarDate || hr?.calendarDate || "").slice(0, 10), hr: hr ? hr.heartRate || hr.hearRate : null, pace_per_km: pace(speed ? speed.speed * 10 : null), run_power_w: num(rp.functionalThresholdPower), run_power_date: String(rp.calendarDate || "").slice(0, 10) },   // Garmin gives this speed in cm per ms
    bike_ftp: num(ftp.functionalThresholdPower) ? { w: ftp.functionalThresholdPower, date: String(ftp.calendarDate || "").slice(0, 10), old: ftp.isStale === true ? true : null } : null,
    heart_rate_zones_on_watch: listOf(g.zones).map(z => ({ sport: String(z.sport || "").toLowerCase(), max_hr: num(z.maxHeartRateUsed), resting_hr: num(z.restingHeartRateUsed), lthr: num(z.lactateThresholdHeartRateUsed), based_on: z.trainingMethod, zones_start_at: [1, 2, 3, 4, 5].map(i => num(z[`zone${i}Floor`])) })),
    endurance_score: { date: e.calendarDate, score: num(e.overallScore), level: ["recreational", "intermediate", "trained", "well trained", "expert", "superior", "elite"][e.classification - 1], by_week: Object.entries(E.groupMap || {}).filter(([, x]) => num(x?.groupAverage) > 0).sort().map(([date, x]) => ({ date, score: num(x?.groupAverage) })) },
    hill_score_by_week: hill.map(x => ({ date: x.calendarDate, score: num(x.overallScore), strength: num(x.strengthScore), endurance: num(x.enduranceScore) })),
    running_tolerance_by_week: listOf(g.tolerance).map(x => ({ date: x.calendarDate || x.startDate, can_take_km: num(x.acuteTolerance) === null ? null : r1(x.acuteTolerance / 1000), load_km: num(x.acuteImpactLoad) === null ? null : r1(x.acuteImpactLoad / 1000), ran_km: num(x.acuteDistance) === null ? null : r1(x.acuteDistance / 1000), says: x.runningToleranceFeedBackPhrase })).sort((a, b) => a.date < b.date ? -1 : 1),
    heat_and_altitude: { heat_percent: num(heat.heatAcclimationPercentage), heat_trend: heat.heatTrend, altitude_m: num(heat.altitudeAcclimation), altitude_trend: heat.altitudeTrend },
    personal_records: listOf(g.records).filter(x => PR[x.typeId] && num(x.value) > 0).map(x => ({ what: PR[x.typeId], ...([7, 8, 17].includes(x.typeId) ? { km: round(x.value / 1000, 2) } : x.typeId === 9 ? { m: Math.round(x.value) } : { time: clock(x.value) }), date: String(x.prStartTimeLocalFormatted || (num(x.prStartTimeGmt) ? new Date(x.prStartTimeGmt).toISOString() : "")).slice(0, 10), activity_id: x.activityId || null })),
  });
}

// ---------------------------------------------------------------- one activity
const zonesOf = l => listOf(l).sort((a, b) => a.zoneNumber - b.zoneNumber).map(z => ({ zone: z.zoneNumber, from: num(z.zoneLowBoundary), min: num(z.secsInZone) === null ? null : r1(z.secsInZone / 60) }));
const celsius = f => num(f) === null ? null : r1((f - 32) * 5 / 9);   // Garmin gives the weather of an activity in Fahrenheit, whatever the account says
/** time in zones, running form, training effect, how it felt, weather, and the sets of a strength session. Old activities are asked once */
export async function details(env, a, today) {
  return kept(env, "act:" + a.id, a.date < plus(today, -3) ? 60 * 24 * HOUR : HOUR, async () => {
    const P = `/activity-service/activity/${a.id}`, { out: g, failed } = await askAll(env, { it: [P], hr: [P + "/hrTimeInZones"], ...(a.avg_power || a.norm_power ? { power: [P + "/powerTimeInZones"] } : {}), weather: [P + "/weather"], ...(a.sport === "strength" ? { sets: [P + "/exerciseSets"] } : {}) });
    return { failed, body: shapeActivity(g) };
  });
}
export function shapeActivity(g) {
  const s = g.it?.summaryDTO || {}, w = g.weather || {}, n = k => r1(s[k]);
  return lean({
    hr_zones: zonesOf(g.hr), power_zones: zonesOf(g.power), description: g.it?.description, event: g.it?.eventTypeDTO?.typeKey,
    training_effect: { aerobic: n("trainingEffect"), anaerobic: n("anaerobicTrainingEffect"), kind: s.trainingEffectLabel, says: s.aerobicTrainingEffectMessage }, felt: { effort_1_to_10: num(s.directWorkoutRpe) === null ? null : s.directWorkoutRpe / 10, feeling_0_to_100: num(s.directWorkoutFeel) }, workout_done_as_planned_percent: num(s.directWorkoutComplianceScore),
    form: { cadence: n("averageRunCadence"), stride_cm: n("strideLength"), ground_contact_ms: n("groundContactTime"), vertical_oscillation_cm: n("verticalOscillation"), vertical_ratio_percent: n("verticalRatio") }, hill_adjusted_pace_per_km: pace(s.avgGradeAdjustedSpeed), min_hr: n("minHR"), hr_drop_after: n("recoveryHeartRate"), body_battery_change: num(s.differenceBodyBattery), sweat_loss_ml: n("waterEstimated"),
    stamina_percent: { start: num(s.beginPotentialStamina), end: num(s.endPotentialStamina), lowest: num(s.minAvailableStamina) }, minutes: { moderate: num(s.moderateIntensityMinutes), vigorous: num(s.vigorousIntensityMinutes) }, sensor_temperature_c: { average: n("averageTemperature"), max: n("maxTemperature") },
    weather: num(w.temp) === null ? null : { c: celsius(w.temp), feels_like_c: celsius(w.apparentTemp), dew_point_c: celsius(w.dewPoint), humidity_percent: num(w.relativeHumidity), wind_in_account_unit: num(w.windSpeed), gusts: num(w.windGust), kind: w.weatherTypeDTO?.desc },
    strength_sets: listOf(g.sets?.exerciseSets).filter(x => x.setType !== "REST").map(x => ({ exercise: x.exercises?.[0]?.name || x.exercises?.[0]?.category, reps: num(x.repetitionCount), kg: num(x.weight) > 0 ? r1(x.weight / 1000) : null, s: num(x.duration) === null ? null : Math.round(x.duration) })),
  });
}
const COLS = { s: ["sumDuration", "sumElapsedDuration"], m: ["sumDistance"], hr: ["directHeartRate"], pace: ["directSpeed"], hill_adjusted_pace: ["directGradeAdjustedSpeed"], w: ["directPower"], elevation: ["directElevation"], cadence: ["directDoubleCadence", "directRunCadence", "directBikeCadence"], stamina: ["directAvailableStamina"], condition: ["directPerformanceCondition"] };
/** the course of an activity in at most 120 points. Never where it was */
export const course = (env, a, today) => kept(env, "course:" + a.id, a.date < plus(today, -3) ? 60 * 24 * HOUR : HOUR, async () => {
  const { out: g, failed } = await askAll(env, { it: [`/activity-service/activity/${a.id}/details`, { maxChartSize: "120", maxPolylineSize: "0" }] }); return { failed, body: shapeCourse(g.it, a.sport) };
});
export function shapeCourse(d, sport) {
  const at = Object.fromEntries((d?.metricDescriptors || []).map(x => [x.key, x.metricsIndex])), rows = (d?.activityDetailMetrics || []).map(x => x.metrics || []), step = Math.max(1, Math.ceil(rows.length / 120));
  const cols = Object.entries(COLS).map(([k, keys]) => [k, keys.map(x => at[x]).find(x => x !== undefined)]).filter(([k, i]) => i !== undefined && !(sport !== "run" && /pace/.test(k)) && rows.some(r => num(r[i]) !== null)), show = (k, v) => /pace/.test(k) ? num(v) > 0.5 ? pace(v) : null : num(v) === null ? null : Math.round(v);
  return { columns: cols.map(([k]) => k), rows: rows.filter((_, i) => i % step === 0).map(r => cols.map(([k, i]) => show(k, r[i]))) };
}

// ---------------------------------------------------------------- days
/** what the sync keeps of a day beside the columns of the table health */
export function dayMore({ sum, sleep, readiness }) {
  const s = sum || {}, t = sleep?.dailySleepDTO || {}, hm = ms => num(ms) === null ? null : new Date(ms).toISOString().slice(11, 16);   // Garmin's "local" times are written as if they were UTC
  return lean({
    rhr_7d: num(s.lastSevenDaysAvgRestingHeartRate), stress_max: num(s.maxStressLevel) > 0 ? s.maxStressLevel : null, stress_high_h: hours(s.highStressDuration), battery_wake: num(s.bodyBatteryAtWakeTime), battery_charged: num(s.bodyBatteryChargedValue), battery_drained: num(s.bodyBatteryDrainedValue), active_kcal: num(s.activeKilocalories), moderate_min: num(s.moderateIntensityMinutes), vigorous_min: num(s.vigorousIntensityMinutes), breaths_awake: r1(s.avgWakingRespirationValue),
    asleep_at: hm(t.sleepStartTimestampLocal), awake_at: hm(t.sleepEndTimestampLocal), sleep_light_h: hours(t.lightSleepSeconds), sleep_awake_h: hours(t.awakeSleepSeconds), nap_h: t.napTimeSeconds > 0 ? hours(t.napTimeSeconds) : null, sleep_need_h: num(t.sleepNeed?.actual) === null ? null : r1(t.sleepNeed.actual / 60), sleep_stress: r1(t.avgSleepStress), sleep_breaths: r1(t.averageRespirationValue), sleep_spo2: r1(t.averageSpO2Value), skin_temp_change_c: r1(sleep?.avgSkinTempDeviationC),
    readiness_level: readiness?.level, readiness_says: readiness?.feedbackShort, recovery_h_morning: num(readiness?.recoveryTime) === null ? null : r1(readiness.recoveryTime / 60),
  });
}
const pick = (o, ...keys) => { for (const k of keys) if (o && o[k] !== undefined && o[k] !== null) return o[k]; return null; };
/** one day from Garmin into the database. g(path, params) asks Garmin and gives null for what is not there */
export async function syncDay(env, g, who, d) {
  const sum = await g(`/usersummary-service/usersummary/daily/${who}`, { calendarDate: d });
  const hrv = await g(`/hrv-service/hrv/${d}`);
  const sl = await g(`/wellness-service/wellness/dailySleepData/${who}`, { date: d, nonSleepBufferMinutes: "60" });
  const rd = await g(`/metrics-service/metrics/trainingreadiness/${d}`);
  const h = hrv?.hrvSummary || {}, dto = sl?.dailySleepDTO || {};
  const rds = Array.isArray(rd) ? rd.filter(x => x && x.score != null) : [];
  const morning = rds.find(x => x.inputContext === "AFTER_WAKEUP_RESET") || (rds.length ? rds.reduce((a, b) => String(a.timestamp || a.timestampLocal || "") < String(b.timestamp || b.timestampLocal || "") ? a : b) : null);
  await env.DB.prepare(`INSERT INTO health (date,rhr,stress,bb_hi,bb_lo,steps,sleep_s,sleep_deep,sleep_rem,sleep_score,hrv,hrv_weekly,hrv_lo,hrv_hi,hrv_status,readiness,updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(date) DO UPDATE SET rhr=excluded.rhr,stress=excluded.stress,bb_hi=excluded.bb_hi,bb_lo=excluded.bb_lo,steps=excluded.steps,sleep_s=excluded.sleep_s,sleep_deep=excluded.sleep_deep,sleep_rem=excluded.sleep_rem,sleep_score=excluded.sleep_score,hrv=excluded.hrv,hrv_weekly=excluded.hrv_weekly,hrv_lo=excluded.hrv_lo,hrv_hi=excluded.hrv_hi,hrv_status=excluded.hrv_status,readiness=excluded.readiness,updated_at=excluded.updated_at`)
    .bind(d, pick(sum, "restingHeartRate"), pick(sum, "averageStressLevel") > 0 ? sum.averageStressLevel : null, pick(sum, "bodyBatteryHighestValue"), pick(sum, "bodyBatteryLowestValue"), pick(sum, "totalSteps"),
      pick(dto, "sleepTimeSeconds"), pick(dto, "deepSleepSeconds"), pick(dto, "remSleepSeconds"), dto.sleepScores?.overall?.value ?? null,
      pick(h, "lastNightAvg"), pick(h, "weeklyAvg"), h.baseline?.balancedLow ?? null, h.baseline?.balancedUpper ?? null, pick(h, "status"), morning ? morning.score : null, nowIso()).run();
  await env.DB.prepare("INSERT INTO health_more(date,body,updated_at) VALUES(?,?,?) ON CONFLICT(date) DO UPDATE SET body=excluded.body, updated_at=excluded.updated_at").bind(d, JSON.stringify(dayMore({ sum, sleep: sl, readiness: morning })), nowIso()).run();
}
/** the night before today, fresh from Garmin, beside what is normal for the athlete. in = false: the watch has not sent it yet, so nobody may judge today on it */
export async function lastNight(env, today) {
  const get = () => env.DB.prepare("SELECT h.*, m.body more FROM health h LEFT JOIN health_more m ON m.date=h.date WHERE h.date=?").bind(today).first(); let h = await get(), trouble = null;
  if (!h?.sleep_s || Date.now() - Date.parse(h.updated_at) > 15 * 6e4) try {
    if (Number((await kvGet(env, "backoff_until")) || 0) > Date.now()) throw new Error("Garmin asked for a pause");
    const ctx = { t: await loadTokens(env), calls: 0 }, who = await displayName(env, ctx); await syncDay(env, (p, q) => garmin(env, ctx, p, q).catch(e => { if (/: (400|403|404)$/.test(e.message)) return null; throw e; }), who, today); h = await get();
  } catch (e) { trouble = e.message; }
  if (!h?.sleep_s) return { in: false, date: today, ...(trouble ? { trouble } : {}), note: "Last night is not in yet: the watch has not sent it, or the athlete is still asleep. Do not judge today on older nights as if they were last night." };
  const old = await all(env.DB.prepare("SELECT rhr, sleep_s FROM health WHERE date>=? AND date<? ORDER BY date").bind(plus(today, -28), today)), mid = k => { const l = old.map(x => x[k]).filter(Boolean).sort((a, b) => a - b); return l.length >= 7 ? l[l.length >> 1] : null; };
  const more = h.more ? JSON.parse(h.more) : {}, rhr = mid("rhr"), slept = h.sleep_s / 3600, signs = [];
  if (slept < 5.5 || (h.sleep_score && h.sleep_score < 50)) signs.push("a short or bad night"); if (h.hrv && h.hrv_lo && h.hrv < h.hrv_lo) signs.push("HRV of last night below the normal range"); if (h.rhr && rhr && h.rhr >= rhr + 5) signs.push("resting HR 5 or more above normal"); if (h.readiness !== null && h.readiness < 40) signs.push("low readiness");
  return { in: true, date: today, signs, ...lean({ sleep_h: hours(h.sleep_s), sleep_score: h.sleep_score, usual_sleep_h: hours(mid("sleep_s")), awake_at: more.awake_at, hrv: h.hrv, hrv_normal: h.hrv_lo && h.hrv_hi ? [h.hrv_lo, h.hrv_hi] : null, rhr: h.rhr, usual_rhr: rhr, readiness: h.readiness, readiness_says: more.readiness_says, recovery_hours_left: more.recovery_h_morning, battery_wake: more.battery_wake }), ...(trouble ? { trouble } : {}) };
}
/** every day of a period, as a table */
export async function health(env, from, to) {
  if (!isDate(from) || !isDate(to) || from > to) throw new Refused("from and to are dates: YYYY-MM-DD, from before to"); if (plus(from, 120) < to) throw new Refused("At most 120 days at a time.");
  const rows = (await all(env.DB.prepare("SELECT h.*, m.body more FROM health h LEFT JOIN health_more m ON m.date=h.date WHERE h.date BETWEEN ? AND ? ORDER BY h.date").bind(from, to))).map(({ more, updated_at, sleep_s, sleep_deep, sleep_rem, bb_hi, bb_lo, ...h }) => lean({ ...h, sleep_h: hours(sleep_s), sleep_deep_h: hours(sleep_deep), sleep_rem_h: hours(sleep_rem), battery_high: bb_hi, battery_low: bb_lo, ...(more ? JSON.parse(more) : {}) }));
  const columns = [...new Set(rows.flatMap(r => Object.keys(r)))]; return { columns, days: rows.map(r => columns.map(c => typeof r[c] === "number" ? round(r[c], 2) : r[c] ?? null)), note: "One row for each day, null = not measured. A night belongs to the day of waking up. hrv_lo and hrv_hi are the athlete's normal range. battery = Body Battery." };
}
