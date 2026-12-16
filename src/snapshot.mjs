// The songs a station played lately, written into its page at build time, so search engines see
// them without running the page's script (which then shows the live ones). Read from Skywave's API
// (GET /v1/web/titles, one request) for the stations given; if it fails, the pages are built
// without songs. SNAPSHOT=0 skips it (offline builds).
import { SITE } from './site.mjs';

const MAX_SONGS = 5;

/** Each country's main time zone: the snapshot's times read as the station's own. */
export const COUNTRY_TZ = {
  FR: 'Europe/Paris', US: 'America/New_York', GB: 'Europe/London', DE: 'Europe/Berlin',
  BE: 'Europe/Brussels', CH: 'Europe/Zurich', AT: 'Europe/Vienna', CA: 'America/Toronto',
  ES: 'Europe/Madrid', IT: 'Europe/Rome', NL: 'Europe/Amsterdam', PT: 'Europe/Lisbon',
  PL: 'Europe/Warsaw', SE: 'Europe/Stockholm', NO: 'Europe/Oslo', DK: 'Europe/Copenhagen',
  FI: 'Europe/Helsinki', IS: 'Atlantic/Reykjavik', BR: 'America/Sao_Paulo', MX: 'America/Mexico_City',
  AR: 'America/Argentina/Buenos_Aires', CL: 'America/Santiago', CO: 'America/Bogota', PE: 'America/Lima',
  VE: 'America/Caracas', EC: 'America/Guayaquil', UY: 'America/Montevideo', PY: 'America/Asuncion',
  BO: 'America/La_Paz', JP: 'Asia/Tokyo', KR: 'Asia/Seoul', SG: 'Asia/Singapore',
  AU: 'Australia/Sydney', SN: 'Africa/Dakar', CI: 'Africa/Abidjan', MA: 'Africa/Casablanca',
  NG: 'Africa/Lagos', ZA: 'Africa/Johannesburg',
};

/** The API's answer as a list of { title, at }, newest first: the song on air, then the ones before. */
export function songsOf(answer) {
  if (!answer || typeof answer !== 'object') return [];
  const list = [];
  if (typeof answer.now?.title === 'string') list.push({ title: answer.now.title, at: answer.now.since });
  for (const r of Array.isArray(answer.recent) ? answer.recent : []) {
    if (typeof r?.title === 'string' && Number.isFinite(r.at)) list.push({ title: r.title, at: r.at });
  }
  const seen = new Set();
  return list.filter((s) => !seen.has(s.title) && seen.add(s.title)).slice(0, MAX_SONGS);
}

/**
 * Map of station id → songs, for the given stations that have at least one. One request for every
 * station (GET /v1/web/titles): hundreds of quick requests from a build server look like a bot to
 * Cloudflare, which challenged most of them.
 */
export async function fetchTitleSnapshots(stations) {
  const out = new Map();
  if (process.env.SNAPSHOT === '0' || !stations.length) return out;
  try {
    const res = await fetch(`${SITE.apiUrl}/v1/web/titles`, {
      headers: { 'User-Agent': 'Skywave website build', Accept: 'application/json' },
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const all = await res.json();
    for (const s of stations) {
      const songs = songsOf(all?.[s.id]);
      if (songs.length) out.set(s.id, songs);
    }
    console.log(`snapshots: ${out.size} of ${stations.length} stations with songs`);
  } catch (error) {
    // The pages are built without songs; the script still shows the live ones.
    console.warn(`snapshots: none (${error.message})`);
  }
  return out;
}
