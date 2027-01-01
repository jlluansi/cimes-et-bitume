// Import Strava : lecture seule, par le connecteur de la personne. Les activités sont rangées par mois.
import { iso, addDays } from './regles.js';
export const TYPES = { Run: 'run', TrailRun: 'run', VirtualRun: 'run', Hike: 'hike', Walk: 'hike', Snowshoe: 'hike', RockClimbing: 'climb', HighIntensityIntervalTraining: 'street', WeightTraining: 'street', Workout: 'street', Crossfit: 'street', Calisthenics: 'street' };
const NOM = 'Strava';
export async function connecteur() { try { return await window.claude?.use?.('mcp') || null; } catch { return null; } }
const lire = r => { const p = r?.payload ?? r; if (typeof p !== 'string') return p; try { return JSON.parse(p); } catch { return null; } };
export const message = e => ({ needs_reauth: 'Strava demande de te reconnecter, dans les réglages des connecteurs de Claude.', server_not_connected: 'Strava n’est pas connecté à ton compte Claude.', not_in_manifest: 'L’accès à Strava n’a pas été autorisé pour ce jeu.', approval_required: 'L’accès à Strava attend ton accord.', blocked_by_policy: 'Strava n’est pas disponible depuis cette page.', rate_limited: 'Strava a reçu trop de demandes. Réessaie dans quelques minutes.' })[e?.code] || 'Strava n’a pas répondu. Réessaie dans un moment.';
const appel = async (m, outil, entree) => { try { return lire(await m.callTool(NOM, outil, entree)); } catch (e) { if (e?.retryable) { await new Promise(r => setTimeout(r, Math.min(8000, e.retryAfterMs || 1500))); return lire(await m.callTool(NOM, outil, entree)); } throw e; } };
export function ranger(a) {
  const q = a.summary || {}, t = TYPES[a.sport_type] || 'autre', r = (v, p = 0) => v == null ? undefined : Math.round(v * 10 ** p) / 10 ** p, o = { t, y: a.sport_type, d: String(a.start_local).slice(0, 10), hh: +String(a.start_local).slice(11, 13) || 0, n: a.name || '', dur: r((q.moving_time || q.elapsed_time || 0) / 60, 1), km: q.distance ? r(q.distance / 1000, 2) : undefined, dp: q.elevation_gain ? r(q.elevation_gain) : undefined, cal: q.total_calories ? r(q.total_calories) : undefined, eff: q.relative_effort || undefined };
  // Une course dont le temps en mouvement est aberrant (saisie à la main) garde son temps total
  if (t === 'run' && o.km > 1 && o.dur / o.km < 2.4) o.dur = Math.round((q.elapsed_time || 0) / 60) / o.km >= 2.4 ? Math.round(q.elapsed_time / 60) : undefined;
  for (const k in o) if (o[k] === undefined) delete o[k]; return o;
}
// mois : { '2026-12': { a: { id: activité } } } ; meta : { dernier, zones, records, kg }
export async function synchroniser(m, mois, meta, suivi = () => {}) {
  const auj = iso(), premier = !meta.dernier, debut = premier ? addDays(auj, -400) : addDays(meta.dernier, -21), M = structuredClone(mois), touche = new Set(); let apres, n = 0, neuf = 0;
  for (let page = 0; page < 8; page++) { const r = await appel(m, 'list_activities', { first: 100, range_start: debut + 'T00:00:00', ...(apres ? { after: apres } : {}) }); if (!r?.activities) throw { code: 'upstream_error' };
    for (const a of r.activities) { const o = ranger(a); if (!/^\d{4}-\d\d-\d\d$/.test(o.d)) continue; const k = o.d.slice(0, 7), A = (M[k] ||= { a: {} }).a, old = A[a.id]; if (!old) neuf++; const v = { ...o, ...(old?.hr ? { hr: old.hr, hm: old.hm, cad: old.cad } : {}), ...(old?.u ? { u: old.u } : {}), ...(old?.vu ? { vu: 1 } : {}) }; if (JSON.stringify(v) !== JSON.stringify(old)) { A[a.id] = v; touche.add(k); } n++; }
    suivi(`${n} activités lues`); if (!r.has_next_page) break; apres = r.end_cursor; }
  const X = { ...meta, dernier: auj, quand: Date.now() };
  // Cardio : un appel par activité, les plus récentes d'abord, trente au plus par passage
  const aVoir = Object.entries(M).flatMap(([k, v]) => Object.entries(v.a).map(([id, o]) => [k, id, o])).filter(([, , o]) => o.eff && !o.hr && !o.vu).sort((a, b) => a[2].d < b[2].d ? 1 : -1); let i = 0; X.reste = Math.max(0, aVoir.length - 30);
  for (const [k, id, o] of aVoir.slice(0, 30)) { suivi(`Cardio ${++i} sur ${Math.min(30, aVoir.length)}`); try { const r = await appel(m, 'get_activity_performance', { activity_id: id }); o.vu = 1; if (r?.average_heartrate) { o.hr = Math.round(r.average_heartrate); o.hm = Math.round(r.max_heartrate || 0) || undefined; if (!o.hm) delete o.hm; } if (r?.average_cadence) o.cad = Math.round(r.average_cadence); touche.add(k); } catch (e) { if (['rate_limited', 'needs_reauth', 'server_not_connected'].includes(e?.code)) { X.reste += aVoir.length - i; break; } o.vu = 1; } }
  if (!meta.sem || addDays(meta.sem, 7) <= auj) { suivi('Zones et records'); for (const [outil, entree, f] of [['get_athlete_zones', {}, r => { if (r?.heart_rate_zones) { X.zones = r.heart_rate_zones.map(z => z.min || 0); X.zEst = r.heart_rate_zone_source !== 'Custom'; } }], ['get_athlete_profile', {}, r => { if (r?.weight) X.kg = r.weight; }], ['get_athlete_best_efforts', { sports: ['Run'] }, r => { if (r?.efforts) X.records = r.efforts.map(e => ({ k: e.best_effort_type, v: e.value, d: e.date })); }]]) try { f(await appel(m, outil, entree)); } catch { /* facultatif */ } X.sem = auj; }
  return { mois: M, touche: [...touche], meta: X, neuf };
}
