// The site's pages: the landing page (one per language), a page per station, a page per country.
import { LANGS, T, langOf } from './i18n.mjs';
import {
  GUIDE_PATHS,
  XMAS_PATHS,
  macAppStoreBadge,
  storeBadge,
  countryPath,
  esc,
  genrePath,
  html,
  landingPath,
  nav,
  page,
  stationPath,
  waveSvg,
} from './html.mjs';
import { COUNTRY_TZ } from './snapshot.mjs';
import { GEAR, amazonLink, amazonStore } from './gear.mjs';
import { COUNTRIES } from './data.mjs';
import { linkKey } from './links.mjs';
import { SITE, siteConfig } from './site.mjs';

/** Two tones per genre, as in the app's genre tiles. */
const PALETTES = {
  rap: ['#D8433A', '#5E1630'],
  hiphop: ['#D98B2B', '#7A2E12'],
  rnb: ['#B6449E', '#45206E'],
  pop: ['#E85A8C', '#8E2147'],
  rock: ['#56626F', '#1C2027'],
  country: ['#B9B24A', '#2F5A2E'],
  electro: ['#1BA7B5', '#1A3A9E'],
  jazz: ['#C08A2E', '#4A2F0E'],
  classical: ['#9C8463', '#3A3127'],
  reggae: ['#3A944A', '#14492A'],
  afro: ['#E06A25', '#7A2410'],
  latin: ['#E5702F', '#A52457'],
  oldies: ['#4F9AA5', '#1F4452'],
  news: ['#3F6FE0', '#18245E'],
  talk: ['#7A68E0', '#2F2574'],
  sports: ['#2FAE6B', '#0F4A3A'],
  christmas: ['#D63A3A', '#1E5B33'],
  variety: ['#7D8692', '#2E333A'],
};
const palette = (genre) => PALETTES[genre] ?? PALETTES.variety;
/** A screenshot of the hero, at an address that changes with it (SITE.version): no stale copy in caches. */
const img = (name) => SITE.asset(`/img/shots/${name}.webp`);

/** A phone of the hero: the app's screen (880 × 1912, 2/3 of the 6.9" capture) under the drawn iPhone. */
function phone(src, alt, { cls = '', speed, eager = false } = {}) {
  return html`<div class="phone ${cls}"${speed ? ` data-speed="${speed}"` : ''}>
    <img class="phone-screen" src="${src}" alt="${esc(alt)}" width="880" height="1912"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>
    <img class="phone-frame" src="${SITE.asset('/img/iphone.svg')}" alt="" width="1436" height="2960">
  </div>`;
}

/** A station's logo, or its initials on its genre's colours when it has none. */
/**
 * One song of a station's page, as station.js draws it: its time (in the station's own time zone;
 * the script redraws it in the visitor's), then "Artist — Title".
 */
function songItem({ title, at }, lang, country) {
  const date = new Date(at * 1000);
  const time = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', timeZone: COUNTRY_TZ[country] ?? 'UTC' }).format(date);
  const cut = title.indexOf(' - ');
  const song = cut > 0 ? `${esc(title.slice(0, cut))} <span>— ${esc(title.slice(cut + 3))}</span>` : esc(title);
  return `<li><time datetime="${date.toISOString()}">${time}</time><span class="song">${song}</span></li>`;
}

/** "Android · join the beta": opens the two steps (the testers' group, then Play's test). */
function androidBeta(t) {
  const b = t.beta;
  return `<details class="beta"><summary class="soon">${esc(t.soon)}</summary><div class="beta-card">
      <p class="beta-title"><img src="${SITE.url('/img/icon-64.png')}" alt="" width="26" height="26">${esc(b.title)}</p>
      <p>${esc(b.text)}</p>
      <ol><li>${esc(b.steps[0])}</li><li>${esc(b.steps[1])}</li></ol>
      <p class="beta-links"><a class="beta-go" href="${SITE.betaGroup}" rel="noopener">1 · ${esc(b.join)} →</a><a class="beta-go beta-go-2" href="${SITE.betaTest}" rel="noopener">2 · ${esc(b.install)} →</a></p>
      <small>${esc(b.privacy)}</small>
    </div></details>`;
}

export function logo(station, size, { eager = false } = {}) {
  if (station.logo) {
    return `<img class="logo" src="${esc(station.logo)}" alt="" width="${size}" height="${size}"${eager ? '' : ' loading="lazy"'} decoding="async">`;
  }
  const [from, to] = palette(station.genres[0]);
  const initials = station.name
    .replace(/[^\p{L}\p{N} ]/gu, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  return `<span class="logo logo-text" style="--from:${from};--to:${to};width:${size}px;height:${size}px;font-size:${Math.round(size * 0.36)}px">${esc(initials || '♪')}</span>`;
}

const flag = (code) => COUNTRIES.find((c) => c.code === code)?.flag ?? '';

// ─── Landing ──────────────────────────────────────────────────────────────────────────────────────

/**
 * A feature's looping clip (airwaves/marketing/motion, square, without its headline: the page has
 * the text), in the page's language. site.js plays it while it's on screen; until then, and with
 * reduced motion, its poster shows the moment that tells the feature.
 */
const clip = (feature, lang, label) =>
  html`<figure class="clip reveal"><video class="clip-video" muted loop playsinline preload="none" width="864" height="864" poster="${SITE.url(`/video/${feature}-${lang}.jpg`)}" data-src="${SITE.url(`/video/${feature}-${lang}.mp4`)}" aria-label="${esc(label)}"></video></figure>`;

/** A feature: kicker, title (its second part in the wave's gradient), text, points, its clip. */
function featureSection(key, lang, { reverse = false, extra = '' } = {}) {
  const f = T[lang].features[key];
  return html`<section class="feature clip-feature${reverse ? ' reverse' : ''}" id="${key}">
    <div class="feature-copy">
      <p class="kicker reveal">${f.kicker}</p>
      <h2 class="reveal">${f.title[0]} <span class="grad">${f.title[1]}</span></h2>
      <p class="lead reveal">${f.text}</p>
      ${f.points ? html`<ul class="points reveal">${f.points.map((p) => `<li>${p}</li>`)}</ul>` : ''}
      ${extra}
    </div>
    ${clip(key, lang, `${f.title[0]} ${f.title[1]}`)}
  </section>`;
}

/** The small features' icons, drawn in the wave's gradient. */
const stroke = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="url(#mg)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="mg" x1="0" x2="1"><stop offset="0" stop-color="#45E3FF"/><stop offset="1" stop-color="#FF6FB1"/></linearGradient></defs>${d}</svg>`;
const MORE_ICONS = {
  siri: stroke('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  cast: stroke('<path d="M3 8V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/><path d="M3 12a8 8 0 0 1 8 8M3 16a4 4 0 0 1 4 4"/><circle cx="3.5" cy="20" r=".5"/>'),
  moon: stroke('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  cloud: stroke('<path d="M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.1 9.5 4.25 4.25 0 0 0 7 18z"/>'),
};

export function landingPage(lang, { marquee, byCountry, total }) {
  const t = T[lang];
  const alternates = Object.fromEntries(LANGS.map((l) => [l, landingPath(l)]));
  alternates['x-default'] = '/';
  // From the catalog: stations (rounded down), countries and genres with stations, and no ads.
  const withStations = [...byCountry.values()].flat();
  const values = [
    Math.floor(total / 100) * 100,
    COUNTRIES.filter((c) => byCountry.get(c.code)?.length).length,
    new Set(withStations.flatMap((s) => s.genres ?? [])).size,
    0,
  ];
  const stats = t.stats.map(([, label], i) => [values[i], label]);
  const fmt = new Intl.NumberFormat(t.htmlLang);
  const half = Math.ceil(marquee.length / 2);
  const belt = (list, reverse) => html`<div class="belt${reverse ? ' belt-rev' : ''}"><div class="belt-track">
    ${[...list, ...list].map(
      (s, i) => `<a class="chip" href="${SITE.url(stationPath(s.slug))}"${i >= list.length ? ' tabindex="-1" aria-hidden="true"' : ''}>${logo(s, 36)}<span>${esc(s.name)}</span></a>`,
    )}
  </div></div>`;

  const body = html`
${nav(lang, { landing: true })}
<main>
  <section class="hero" id="top">
    <div class="sky" aria-hidden="true">
      <div class="stars stars-1" data-speed="0.15"></div>
      <div class="stars stars-2" data-speed="0.3"></div>
      <div class="stars stars-3" data-speed="0.5"></div>
      <div class="glow glow-a" data-speed="0.2"></div>
      <div class="glow glow-b" data-speed="0.35"></div>
    </div>
    <div class="hero-wave" data-speed="0.25">${waveSvg('hero')}</div>
    <div class="hero-copy">
    ${SITE.season
    ? html`<a class="xmas-banner" href="${SITE.url(XMAS_PATHS[lang])}"><span class="xmas-tree" aria-hidden="true">🎄</span><span><b>${t.xmasBanner.title}</b> ${t.xmasBanner.text}</span><span class="xmas-go">${t.xmasBanner.cta} →</span></a>`
    : ''}
      <p class="kicker reveal">${t.hero.kicker}</p>
      <h1 class="reveal"><span>${t.hero.title[0]}</span> <span class="grad">${t.hero.title[1]}</span></h1>
      <p class="lead reveal">${t.hero.text}</p>
      <div class="hero-cta reveal">${storeBadge(lang, { height: 56 })}</div>
      <div class="hero-note reveal"><span class="free">${t.hero.free}</span>${androidBeta(t)}</div>
    </div>
    <div class="hero-phones">
      ${phone(img(`${lang}-search`), '', { cls: 'phone-side phone-left', speed: '-0.08' })}
      ${phone(img(`${lang}-all`), `${t.features.world.title[0]} ${t.features.world.title[1]}`, { cls: 'phone-main', speed: '-0.08', eager: true })}
      ${phone(img(`${lang}-player`), '', { cls: 'phone-side phone-right', speed: '-0.04' })}
    </div>
  </section>

  <section class="stats" aria-label="Skywave">
    ${stats.map(
      ([n, label]) => html`<div class="stat reveal"><b data-count="${n}">${fmt.format(n)}</b><span>${label}</span></div>`,
    )}
  </section>

  <section class="marquee" aria-label="${esc(t.nav.stations)}">
    ${belt(marquee.slice(0, half), false)}
    ${belt(marquee.slice(half), true)}
  </section>

  <div id="features">
    ${featureSection('carplay', lang, { extra: `<p class="reveal"><a class="more-link" href="${SITE.url(GUIDE_PATHS.carplay[lang])}">${esc(t.guideLinks.carplay)} →</a></p>` })}
    ${featureSection('widget', lang, { reverse: true })}
    ${featureSection('songs', lang)}
    ${featureSection('world', lang, { reverse: true })}
    ${featureSection('mac', lang, { extra: html`<div class="reveal">${macAppStoreBadge(lang, { height: 48 })}</div><p class="reveal"><a class="more-link" href="${SITE.url(GUIDE_PATHS.mac[lang])}">${esc(t.guideLinks.mac)} →</a></p>` })}
  </div>

  <section class="more">
    <h2 class="reveal">${t.more.title}</h2>
    <div class="more-grid">
      ${t.more.items.map(
        ([icon, title, text]) => html`<div class="more-card reveal"><span class="more-icon" aria-hidden="true">${MORE_ICONS[icon]}</span><h3>${title}</h3><p>${text}</p></div>`,
      )}
    </div>
  </section>

  <section class="privacy">
    <div class="lock reveal" aria-hidden="true">
      <svg viewBox="0 0 48 48"><rect x="9" y="21" width="30" height="22" rx="6" fill="none" stroke="url(#lg)" stroke-width="3"/><path d="M16 21v-6a8 8 0 0 1 16 0v6" fill="none" stroke="url(#lg)" stroke-width="3"/><defs><linearGradient id="lg" x1="0" x2="1"><stop offset="0" stop-color="#45E3FF"/><stop offset="1" stop-color="#FF6FB1"/></linearGradient></defs></svg>
    </div>
    <h2 class="reveal">${t.privacy.title}</h2>
    <p class="lead reveal">${t.privacy.text}</p>
  </section>

  <section class="countries" id="stations">
    <h2 class="reveal">${t.countrySection.title}</h2>
    <p class="lead reveal">${t.countrySection.text} <a class="more-link" href="${SITE.url(GUIDE_PATHS.abroad[lang])}">${esc(t.guideLinks.abroad)} →</a></p>
    <div class="country-grid">
      ${COUNTRIES
        .filter((c) => byCountry.get(c.code)?.length)
        .map(
          (c) => html`<a class="country reveal" href="${SITE.url(countryPath(c.code))}"><span class="flag">${c.flag}</span><span class="cname">${esc(t.countries[c.code] ?? c.name)}</span><span class="count">${fmt.format(byCountry.get(c.code).length)}</span></a>`,
        )}
    </div>
  </section>

  <section class="cta">
    <div class="cta-wave">${waveSvg('cta')}</div>
    <img class="cta-icon reveal" src="${SITE.url('/img/icon-256.png')}" alt="" width="128" height="128" loading="lazy">
    <h2 class="reveal">${t.cta.title}</h2>
    <p class="lead reveal">${t.cta.text}</p>
    <div class="hero-cta reveal">${storeBadge(lang, { height: 60 })}</div>
    <div class="hero-note reveal">${androidBeta(t)}</div>
  </section>
</main>`;

  return page({
    lang,
    path: landingPath(lang),
    title: t.meta.title,
    description: t.meta.description,
    body,
    alternates,
    bodyClass: 'landing',
    scripts: ['/js/site.js'],
    jsonLd: [
      // The site's name in search results: "Skywave Radio", as "Skywave" alone is other products' too.
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Skywave Radio',
        alternateName: 'Skywave',
        url: SITE.abs('/'),
        inLanguage: t.htmlLang,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'MobileApplication',
        name: 'Skywave',
        alternateName: 'Skywave Radio',
        // One App Store record for iPhone (with CarPlay) and Mac; Windows is on the Microsoft Store.
        operatingSystem: 'iOS, macOS, Windows',
        applicationCategory: 'MusicApplication',
        description: t.meta.description,
        downloadUrl: [SITE.appStore, SITE.microsoftStore],
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
    ],
  });
}

// ─── Station ──────────────────────────────────────────────────────────────────────────────────────

/** Search engines' trail of a page (BreadcrumbList): Skywave, then each level down to it. */
function breadcrumbs(lang, levels) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Skywave Radio', landingPath(lang)], ...levels].map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: SITE.abs(path),
    })),
  };
}

/** Google's "cast" icon (Material Symbols, Apache 2.0): idle, and with a Chromecast connected. */
const CAST_ICON = '<svg class="i-cast" viewBox="0 0 24 24" aria-hidden="true"><path d="M1 18v3h3c0-1.66-1.34-3-3-3zm0-4v2c2.76 0 5 2.24 5 5h2c0-3.87-3.13-7-7-7zm0-4v2c4.97 0 9 4.03 9 9h2c0-6.08-4.93-11-11-11zm20-7H3c-1.1 0-2 .9-2 2v3h2V5h18v14h-7v2h7c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/></svg>'
  + '<svg class="i-cast-on" viewBox="0 0 24 24" aria-hidden="true"><path d="M1 18v3h3c0-1.66-1.34-3-3-3zm0-4v2c2.76 0 5 2.24 5 5h2c0-3.87-3.13-7-7-7zm18-7H5v1.63c3.96 1.28 7.09 4.41 8.37 8.37H19V7zM1 10v2c4.97 0 9 4.03 9 9h2c0-6.08-4.93-11-11-11zm20-7H3c-1.1 0-2 .9-2 2v3h2V5h18v14h-7v2h7c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/></svg>';

/**
 * Speakers and earbuds on the station's Amazon store (src/gear.mjs): a row of cards, one row that
 * scrolls sideways on a phone. The links say they're paid for (rel="sponsored").
 */
function gearSection(station, s, store) {
  const g = s.gear;
  const items = g.items(station.name);
  return html`<section class="gear" aria-labelledby="gear-h">
    <h2 id="gear-h">${esc(g.title(station.name))}</h2>
    <div class="gear-grid">
      ${GEAR.map((item) => html`<article class="gear-card">
        <img class="gear-pic" src="${SITE.asset(`/img/gear/${item.key}.webp`)}" alt="" width="640" height="400" loading="lazy">
        <div class="gear-text">
          <p class="gear-kind">${esc(items[item.key][0])}</p>
          <h3>${esc(item.name)}</h3>
          <p>${esc(items[item.key][1])}</p>
          <a href="${esc(amazonLink(store, item))}" target="_blank" rel="sponsored nofollow noopener">${esc(g.see)} <span aria-hidden="true">↗</span></a>
        </div>
      </article>`)}
    </div>
  </section>`;
}

/**
 * `summary`: a few sentences about the station itself, from its own site (content/station-about.json,
 * for the biggest stations; build.mjs passes it). None on the pages made in the browser.
 */
export function stationPage(station, { related, byCountry, genrePages, indexed = true, songs = [], summary = null }) {
  const lang = langOf(station.country);
  const t = T[lang];
  const s = t.station;
  const country = t.countries[station.country] ?? station.country;
  const genres = station.genres.map((g) => t.genres[g] ?? g);
  const path = stationPath(station.slug);
  const [from, to] = palette(station.genres[0]);
  const mainGenre = genres[0];
  const xmas = station.genres.includes('christmas');
  const relatedTitle = xmas
    ? t.nav.xmasFooter
    : mainGenre
      ? s.more(mainGenre, country)
      : s.moreCountry(country);
  const countryCount = byCountry.get(station.country)?.length ?? 0;
  // Its genre's page in its country (the first of its genres that has one), not for Christmas.
  const pageGenre = xmas ? null : station.genres.find((g) => genrePages?.get(station.country)?.has(g));
  // Its place in its country's list and in its genre's (most listened first), and its stream.
  const countryRank = (byCountry.get(station.country)?.findIndex((r) => r.id === station.id) ?? -1) + 1;
  const genreList = pageGenre ? genrePages.get(station.country).get(pageGenre) : null;
  const genreRank = genreList ? genreList.findIndex((r) => r.id === station.id) + 1 : 0;
  const genreCount = genreList?.length ?? 0;
  const quality = [station.codec, station.bitrate > 0 ? `${station.bitrate} ${t.kbps}` : ''].filter(Boolean).join(', ');
  // Stations whose stream sends titles: the song on air and the last ones, read by the page from
  // Skywave's API (public, read-only); nothing shows until it answers with a song.
  const titles = station.trackInfo === 'stream' ? `${SITE.apiUrl}/v1/web/stations/${encodeURIComponent(station.id)}/titles` : null;
  // Amazon's products, when the station's country has a store with Skywave's Associates tag.
  const store = amazonStore(station.country);
  const genreLink = pageGenre
    ? `<a class="more-link" href="${SITE.url(genrePath(station.country, pageGenre))}">${esc(t.genrePage.seeAll(t.genrePage.phrase[pageGenre] ?? pageGenre, genrePages.get(station.country).get(pageGenre).length))} →</a> `
    : '';

  const body = html`
${nav(lang)}
<main class="station-main">
  <section class="player" id="player" style="--from:${from};--to:${to}"
    data-stream="${esc(station.url)}" data-hls="${station.hls ? 1 : 0}" data-name="${esc(station.name)}"
    data-key="${esc(linkKey(station.id))}" data-country="${esc(station.country)}" data-genre="${esc(station.genres[0] ?? 'none')}" data-codec="${esc(station.codec ?? '')}"
    data-logo="${esc(station.logo ?? '')}" data-app="${esc(SITE.appLink(station.slug))}" data-store="${SITE.appStore}" data-store-windows="${SITE.microsoftStore}"
    data-t-play="${esc(s.play)}" data-t-pause="${esc(s.pause)}" data-t-loading="${esc(s.loading)}" data-t-live="${esc(s.live)}" data-t-on="${esc(s.castingTo('{device}'))}"${titles ? ` data-titles="${esc(titles)}" data-lang="${lang}"` : ''}>
    <div class="player-bg" aria-hidden="true">${station.logo ? `<img src="${esc(station.logo)}" alt="">` : ''}</div>
    <div class="player-card">
      <div class="player-logo">${logo(station, 168, { eager: true })}</div>
      <div class="player-info">
        <h1>${esc(station.name)}</h1>
        <p class="player-meta"><span>${flag(station.country)} ${esc(country)}</span>${genres.length ? `<span>${esc(genres.join(' · '))}</span>` : ''}</p>
        <div class="player-controls">
          <button class="play" type="button" aria-label="${esc(s.play)}">
            <svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>
            <svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.5" height="14" rx="1.2"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.2"/></svg>
            <span class="spinner" aria-hidden="true"></span>
          </button>
          <div class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
          <p class="status" role="status" aria-live="polite"><span class="dot"></span><span class="status-text">${esc(s.live)}</span></p>
        </div>
        <div class="listen-on" hidden>
          <span>${esc(s.listenOn)}</span>
          <button class="cast" type="button" aria-label="${esc(s.castLabel)}">${CAST_ICON}<span class="cast-name">Chromecast</span></button>
        </div>
        <p class="cast-failed" hidden>${esc(s.castFailed)}</p>
        ${titles ? `<p class="np-now" hidden><span class="np-label"><i></i>${esc(s.onAir)}</span><span class="np-song"></span></p>` : ''}
        <p class="unavailable" hidden>${esc(s.unavailable)}</p>
      </div>
    </div>
    <div class="player-actions">
      <a class="open-app" href="${esc(SITE.appLink(station.slug))}">
        <img src="${SITE.url('/img/icon-64.png')}" alt="" width="28" height="28">${esc(s.openApp)}
      </a>
      ${storeBadge(lang, { height: 48 })}
    </div>
  </section>

  ${titles
    ? html`<section class="tracks" id="tracks" aria-labelledby="tracks-h"${songs.length ? '' : ' hidden'}>
    <h2 id="tracks-h">${esc(s.recent)}</h2>
    <ol>${songs.map((song) => songItem(song, lang, station.country)).join('')}</ol>
    <p class="note">${esc(s.recentNote)}</p>
  </section>`
    : ''}

  <section class="about">
    ${summary ? `<p class="summary">${esc(summary)}</p>` : ''}
    <p>${esc(s.about(station.name, country))}</p>
    <p>${esc(s.rank(station.country, countryRank, countryCount, pageGenre ? t.genrePage.phrase[pageGenre] ?? pageGenre : null, genreRank, genreCount, pageGenre ? t.genres[pageGenre] ?? pageGenre : null))}${quality ? ` ${esc(s.quality(quality))}` : ''}</p>
    ${station.homepage ? `<p><a class="ext" href="${esc(station.homepage)}" rel="nofollow noopener">${esc(s.website)} ↗</a></p>` : ''}
  </section>

  ${store ? gearSection(station, s, store) : ''}

  ${related.length
    ? html`<section class="related">
    <h2>${esc(relatedTitle)}</h2>
    <div class="station-grid">
      ${related.map(
        (r) => `<a class="station-card" href="${SITE.url(stationPath(r.slug))}">${logo(r, 56)}<span>${esc(r.name)}</span></a>`,
      )}
    </div>
    <p class="more-links">${xmas ? `<a class="more-link" href="${SITE.url(XMAS_PATHS[lang])}">🎄 ${esc(t.nav.xmasFooter)} →</a>` : `${genreLink}<a class="more-link" href="${SITE.url(countryPath(station.country))}">${esc(s.allIn(country))} · ${esc(t.country.count(countryCount))} →</a>`}</p>
  </section>`
    : ''}

  <section class="pitch">
    <a href="${SITE.url(landingPath(lang))}">${waveSvg('mini')}<span>${esc(s.pitch)}</span></a>
  </section>
</main>`;

  return page({
    lang,
    path,
    title: xmas ? s.titleXmas(station.name) : s.title(station.name, country),
    description: s.description(station.name, country, genres.join(', ')),
    image: station.logo ?? '/img/og.png',
    imageAlt: station.name,
    appArgument: SITE.abs(path),
    body,
    bodyClass: 'station',
    scripts: ['/js/site.js', '/js/station.js'],
    noindex: !indexed,
    footnote: store ? s.gear.disclosure : '',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'RadioStation',
        name: station.name,
        url: SITE.abs(path),
        ...(summary && { description: summary }),
        ...(station.logo && { logo: station.logo, image: station.logo }),
        ...(station.homepage && { sameAs: [station.homepage] }),
        address: { '@type': 'PostalAddress', addressCountry: station.country },
      },
      breadcrumbs(lang, [
        [T[lang].countries[station.country] ?? station.country, countryPath(station.country)],
        [station.name, path],
      ]),
    ],
  });
}

// ─── Country ──────────────────────────────────────────────────────────────────────────────────────

export function countryPage(code, stations, { genreOrder, genres = new Map() }) {
  const lang = langOf(code);
  const t = T[lang];
  const name = t.countries[code] ?? code;
  const groups = new Map();
  for (const s of stations) {
    const g = s.genres[0] ?? 'variety';
    groups.set(g, [...(groups.get(g) ?? []), s]);
  }
  const order = [...groups.keys()].sort((a, b) => genreOrder.indexOf(a) - genreOrder.indexOf(b));

  const body = html`
${nav(lang)}
<main class="country-main">
  <header class="country-head">
    <span class="big-flag">${flag(code)}</span>
    <h1>${esc(t.country.heading(name))}</h1>
    <p class="lead">${esc(t.country.intro(name, stations.length, stations.slice(0, 3).map((s) => s.name).join(', ')))}</p>
    <nav class="genre-jump">
      ${order.map((g) => `<a href="${genres.has(g) ? SITE.url(genrePath(code, g)) : `#${g}`}" style="--from:${palette(g)[0]};--to:${palette(g)[1]}">${esc(t.genres[g] ?? g)}</a>`)}
    </nav>
  </header>
  ${order.map(
    (g) => html`<section class="related" id="${g}">
    <h2>${esc(t.genres[g] ?? g)} <small>${groups.get(g).length}</small></h2>
    <div class="station-grid">
      ${groups.get(g).map(
        (s) => `<a class="station-card" href="${SITE.url(stationPath(s.slug))}">${logo(s, 56)}<span>${esc(s.name)}</span></a>`,
      )}
    </div>
    ${genres.has(g) ? `<p><a class="more-link" href="${SITE.url(genrePath(code, g))}">${esc(t.genrePage.seeAll(t.genrePage.phrase[g] ?? g, genres.get(g).length))} →</a></p>` : ''}
  </section>`,
  )}
  <section class="pitch">
    <a href="${SITE.url(landingPath(lang))}">${waveSvg('mini')}<span>${esc(t.station.pitch)}</span></a>
  </section>
</main>`;

  return page({
    lang,
    path: countryPath(code),
    title: t.country.title(name),
    description: t.country.description(name, stations.length),
    body,
    bodyClass: 'country-page',
    scripts: ['/js/site.js'],
    jsonLd: breadcrumbs(lang, [[name, countryPath(code)]]),
  });
}

// ─── A country's genre ────────────────────────────────────────────────────────────────────────────

/**
 * A country's stations of one genre (/radios/france/jazz/), most popular first: what people search
 * for ("radio jazz en direct", "Klassik-Radio aus Deutschland"), with the country's other genres and
 * the same genre elsewhere around it. Only for genres with GENRE_PAGE_MIN stations or more.
 */
export function genrePage(code, genre, stations, { genres, elsewhere = [], genreOrder }) {
  const lang = langOf(code);
  const t = T[lang];
  const gp = t.genrePage;
  const g = gp.phrase[genre] ?? (t.genres[genre] ?? genre).toLowerCase();
  const name = t.countries[code] ?? code;
  const path = genrePath(code, genre);
  const top = stations.slice(0, 3).map((s) => s.name).join(', ');
  const chip = (href, label, key) =>
    `<a href="${href}" style="--from:${palette(key)[0]};--to:${palette(key)[1]}">${label}</a>`;
  const others = [...genres.keys()]
    .filter((k) => k !== genre)
    .sort((a, b) => genreOrder.indexOf(a) - genreOrder.indexOf(b));

  const body = html`
${nav(lang)}
<main class="country-main">
  <header class="country-head">
    <span class="big-flag">${flag(code)}</span>
    <h1>${esc(gp.heading(g, code))}</h1>
    <p class="lead">${esc(gp.intro(g, code, stations.length, top))}</p>
  </header>
  <section class="related">
    <div class="station-grid">
      ${stations.map(
        (s) => `<a class="station-card" href="${SITE.url(stationPath(s.slug))}">${logo(s, 56)}<span>${esc(s.name)}</span></a>`,
      )}
    </div>
  </section>
  <section class="related">
    <h2>${esc(gp.otherGenres(code))}</h2>
    <nav class="genre-jump">
      ${others.map((k) => chip(SITE.url(genrePath(code, k)), esc(t.genres[k] ?? k), k))}
    </nav>
    <p><a class="more-link" href="${SITE.url(countryPath(code))}">${esc(t.station.allIn(name))} →</a></p>
  </section>
  ${elsewhere.length
    ? html`<section class="related">
    <h2>${esc(gp.elsewhere(g))}</h2>
    <nav class="genre-jump">
      ${elsewhere.map((c) => chip(SITE.url(genrePath(c, genre)), `${flag(c)} ${esc(t.countries[c] ?? c)}`, genre))}
    </nav>
  </section>`
    : ''}
  <section class="pitch">
    <a href="${SITE.url(landingPath(lang))}">${waveSvg('mini')}<span>${esc(t.station.pitch)}</span></a>
  </section>
</main>`;

  return page({
    lang,
    path,
    title: gp.title(g, code),
    description: gp.description(g, code, stations.length),
    body,
    bodyClass: 'country-page',
    scripts: ['/js/site.js'],
    jsonLd: [
      breadcrumbs(lang, [
        [name, countryPath(code)],
        [t.genres[genre] ?? genre, path],
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: gp.heading(g, code),
        numberOfItems: stations.length,
        itemListElement: stations.slice(0, 50).map((s, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: s.name,
          url: SITE.abs(stationPath(s.slug)),
        })),
      },
    ],
  });
}

// ─── 404 ──────────────────────────────────────────────────────────────────────────────────────────

export function notFoundPage() {
  const lang = 'en';
  const t = T[lang];
  const body = html`
${nav(lang)}
<main class="lost">
  <div class="lost-wave">${waveSvg('lost')}</div>
  <h1>${t.notFound.title}</h1>
  <p class="lead">${t.notFound.text}</p>
  <div class="lost-cta">${storeBadge(lang, { height: 54 })}<a class="more-link" href="${SITE.url('/')}">${t.notFound.home} →</a></div>
</main>`;
  return page({
    lang,
    path: '/404.html',
    // What link previews show for a station without a page of its own (they don't run scripts).
    title: t.meta.title,
    description: t.meta.description,
    body,
    noindex: true,
    stats: false,
    scripts: ['/js/site.js'],
    // A station's link without a page of its own: the App Store banner opens the app on it (Safari
    // reads the banner while the page loads, so it's written right away), and the page is made
    // from the station list (dynamic.mjs).
    head: `<script>
(function () {
  if (!/\\/radio\\/[a-z0-9-]+\\/?$/i.test(location.pathname)) return;
  document.documentElement.classList.add('making');
  var url = location.href.split('#')[0].replace(/"/g, '%22');
  document.write('<meta name="apple-itunes-app" content="app-id=${SITE.appId}, app-argument=' + url + '">');
})();
</script>
<script type="module">
import { renderStation } from '${SITE.asset('/js/lib/dynamic.mjs')}';
renderStation(${JSON.stringify(siteConfig())});
</script>`,
  });
}
