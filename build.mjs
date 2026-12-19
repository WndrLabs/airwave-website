#!/usr/bin/env node
// Builds the site into dist/: the landing page in each language, the privacy policy and support
// page, a page for every station (a station added since the last build is made in the browser,
// see src/dynamic.mjs), a page per country, the sitemap, and the universal links file. Stations come from the weekly list the app uses.
//
//   node build.mjs                      fetches stations.json from the CDN
//   STATIONS_FILE=… node build.mjs      or reads a local copy
//   SITE_URL=https://… APPLE_TEAM_ID=… node build.mjs
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { prepare, relatedOf, staticStations } from './src/catalog.mjs';
import { christmasPage, isChristmasSeason } from './src/christmas.mjs';
import { docPages } from './src/docs.mjs';
import { guidePages } from './src/guides.mjs';
import { LANGS, T } from './src/i18n.mjs';
import { XMAS_PATHS, countryPath, esc, genrePath, landingPath, legacyCountryPath, stationPath } from './src/html.mjs';
import { countryPage, genrePage, landingPage, notFoundPage, stationPage } from './src/pages.mjs';
import { fetchTitleSnapshots } from './src/snapshot.mjs';
import { SITE, configureSite } from './src/site.mjs';

const OUT = 'dist';

// Changes with any stylesheet or script (the browser's copy of src/ included), and with the hero's
// phone and screenshots and the products' photos, whose addresses carry it too.
const version = createHash('sha1')
  .update(
    ['static/css', 'static/js', 'src', 'static/img/shots', 'static/img/gear']
      .flatMap((dir) => readdirSync(dir).map((f) => readFileSync(join(dir, f))))
      .concat(readFileSync('static/img/iphone.svg'))
      .join(''),
  )
  .digest('hex')
  .slice(0, 10);
configureSite({
  siteUrl: process.env.SITE_URL || 'https://skywave-radio.app',
  version,
  teamId: process.env.APPLE_TEAM_ID,
  // SEASON=1 or 0 forces it (to preview the site out of season).
  season: process.env.SEASON ? process.env.SEASON === '1' : isChristmasSeason(),
});

async function loadStations() {
  if (process.env.STATIONS_FILE) return JSON.parse(readFileSync(process.env.STATIONS_FILE, 'utf8'));
  const res = await fetch(SITE.stationsUrl);
  if (!res.ok) throw new Error(`stations.json: HTTP ${res.status}`);
  return res.json();
}

function write(path, content) {
  const file = join(OUT, path.endsWith('/') ? `${path}index.html` : path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

const catalog = prepare(await loadStations());
const { stations, byCountry, christmas, genrePages, clashes } = catalog;
if (clashes) console.warn(`${clashes} station(s) left out: same name and id start as another`);
const genreOrder = Object.keys(T.en.genres);

rmSync(OUT, { recursive: true, force: true });
cpSync('static', OUT, { recursive: true });
// The templates, for the pages made in the browser.
cpSync('src', join(OUT, 'js/lib'), { recursive: true });

// Landing: two belts of logos, the most popular stations taken in turn from each country.
const withLogo = [...byCountry.values()].map((list) => list.filter((s) => s.logo));
const marquee = [];
for (let i = 0; marquee.length < 40 && withLogo.some((l) => l[i]); i++) {
  for (const list of withLogo) if (list[i] && marquee.length < 40) marquee.push(list[i]);
}
for (const lang of LANGS) {
  write(landingPath(lang), landingPage(lang, { marquee, byCountry, total: stations.length }));
}

// Every station has a page of its own (a link preview, the App Store banner and a 200 need one);
// the sitemap lists the most popular ones (staticStations). The others, thousands of small
// webradios on the same template, ask search engines not to index them: thin pages weigh on how a
// young site is judged, and their names are rarely searched. Their links are still followed.
const withPage = staticStations(catalog);
const indexed = new Set(withPage.map((s) => s.slug));
// Their latest songs, in the HTML itself (refreshed by the deploy every 6 hours): see snapshot.mjs.
const snapshots = await fetchTitleSnapshots(withPage.filter((s) => s.trackInfo === 'stream'));
// A few sentences about each of the biggest stations, written from their own sites, by station id.
const about = JSON.parse(readFileSync('content/station-about.json', 'utf8'));
for (const s of stations) {
  write(
    stationPath(s.slug),
    stationPage(s, {
      related: relatedOf(s, catalog),
      byCountry,
      genrePages,
      indexed: indexed.has(s.slug),
      songs: snapshots.get(s.id),
      summary: about[s.id]?.text,
    }),
  );
}

for (const lang of LANGS) write(XMAS_PATHS[lang], christmasPage(lang, christmas));

for (const [code, list] of byCountry) {
  write(countryPath(code), countryPage(code, list, { genreOrder, genres: genrePages.get(code) }));
  // The first address of country pages (/country/jp/) leads to the new one.
  const to = SITE.abs(countryPath(code));
  write(
    legacyCountryPath(code),
    `<!doctype html><meta charset="utf-8"><title>Skywave</title><link rel="canonical" href="${esc(to)}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${esc(to)}"><script>location.replace(${JSON.stringify(to)})</script><a href="${esc(to)}">${esc(to)}</a>\n`,
  );
}

// A country's genres with enough stations: their own pages, with the same genre elsewhere.
const genreUrls = [];
for (const [code, genres] of genrePages) {
  for (const [genre, list] of genres) {
    const elsewhere = [...genrePages]
      .filter(([c, g]) => c !== code && g.has(genre))
      .sort(([, a], [, b]) => b.get(genre).length - a.get(genre).length)
      .slice(0, 12)
      .map(([c]) => c);
    write(genrePath(code, genre), genrePage(code, genre, list, { genres, elsewhere, genreOrder }));
    genreUrls.push(genrePath(code, genre));
  }
}

for (const [path, content] of docPages()) write(path, content);
const guides = guidePages(byCountry, stations.length);
for (const [path, content] of guides) write(path, content);

write('404.html', notFoundPage());

// Universal links: /radio/… opens the app when it's installed (needs the site at a domain's root).
write(
  '.well-known/apple-app-site-association',
  JSON.stringify(
    {
      applinks: {
        details: [
          {
            appIDs: [`${SITE.teamId}.${SITE.bundleId}`],
            components: [{ '/': '/radio/*', comment: 'A station: opens and plays it in Skywave' }],
          },
        ],
      },
    },
    null,
    2,
  ),
);
// Android App Links: the same /radio/… links open the Android app (its intent filter in
// airwaves/app.config.ts). The certificate is Play's app signing key (Play Console › App integrity
// › App signing), so only builds installed from Google Play are verified.
write(
  '.well-known/assetlinks.json',
  JSON.stringify(
    [
      {
        relation: ['delegate_permission/common.handle_all_urls'],
        target: {
          namespace: 'android_app',
          package_name: 'com.wndrlabs.airwaves',
          sha256_cert_fingerprints: [
            'CE:08:43:0C:36:B8:59:4A:4F:1E:CB:38:86:BD:8E:8E:0B:B3:00:62:01:BE:19:C4:C9:53:B5:06:6C:B1:3F:DA',
          ],
        },
      },
    ],
    null,
    2,
  ),
);
// GitHub Pages: serve .well-known as is, and the custom domain when there is one.
write('.nojekyll', '');
if (SITE.base === '' && !/\.github\.io$|localhost|127\.0\.0\.1/.test(new URL(SITE.origin).hostname)) write('CNAME', `${new URL(SITE.origin).host}\n`);

const urls = [
  ...LANGS.map(landingPath),
  ...LANGS.map((l) => XMAS_PATHS[l]),
  ...docPages().map(([path]) => path),
  ...guides.map(([path]) => path),
  ...[...byCountry.keys()].map(countryPath),
  ...genreUrls,
  ...withPage.map((s) => stationPath(s.slug)),
];
const today = new Date().toISOString().slice(0, 10);
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${SITE.abs(u)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`,
);
// The icons a phone uses when the site is added to its home screen (the favicons are in static/:
// favicon.ico at the root, where browsers and search engines look for it, and favicon.svg).
write(
  'site.webmanifest',
  JSON.stringify(
    {
      name: 'Skywave Radio',
      short_name: 'Skywave',
      start_url: SITE.url('/'),
      display: 'browser',
      background_color: '#0A0A1C',
      theme_color: '#0A0A1C',
      icons: [
        { src: SITE.url('/img/icon-192.png'), sizes: '192x192', type: 'image/png' },
        { src: SITE.url('/img/icon-512.png'), sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2,
  ) + '\n',
);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE.abs('/sitemap.xml')}\n`);

console.log(
  `${OUT}/: ${LANGS.length} landing pages, ${stations.length} station pages (${withPage.length} in the sitemap), ${christmas.length} Christmas stations${SITE.season ? ' (in season)' : ''}, ${byCountry.size} countries, ${genreUrls.length} genre pages · ${SITE.abs('/')}`,
);
