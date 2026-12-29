// Small helpers shared by the page templates.
import { NAMES } from './data.mjs';
import { LANGS, T } from './i18n.mjs';
import { slugify } from './links.mjs';
import { SITE } from './site.mjs';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);

/** Joins a template's parts, dropping the empty ones. */
export const html = (strings, ...values) =>
  strings.reduce((out, s, i) => {
    const v = values[i - 1];
    return out + (Array.isArray(v) ? v.join('') : (v ?? (v === 0 ? '0' : ''))) + s;
  });

export const landingPath = (lang) => (lang === 'en' ? '/' : `/${lang}/`);
/** A country's page, by its English name: /radios/japan/, /radios/cote-d-ivoire/. */
export const countryPath = (code) => `/radios/${slugify(NAMES.en.countries[code] ?? code)}/`;
/** A country's genre (/radios/france/jazz/, /radios/germany/hip-hop/): its stations of that genre. */
const GENRE_SLUGS = { hiphop: 'hip-hop', rnb: 'rnb-soul' };
export const genrePath = (code, genre) => `${countryPath(code)}${GENRE_SLUGS[genre] ?? genre}/`;
/** Where country pages were first (/country/jp/): they now redirect. */
export const legacyCountryPath = (code) => `/country/${code.toLowerCase()}/`;
/** The Christmas radio page, in each language. */
export const XMAS_PATHS = { en: '/christmas-radio/', fr: '/fr/radio-noel/', de: '/de/weihnachtsradio/', es: '/es/radio-navidad/' };
export const stationPath = (slug) => `/radio/${slug}/`;
/** The privacy policy and the support page (src/docs.mjs), in each language. App Store Connect links to them. */
export const PRIVACY_PATHS = { en: '/privacy/', fr: '/fr/confidentialite/', de: '/de/datenschutz/', es: '/es/privacidad/' };
export const SUPPORT_PATHS = { en: '/support/', fr: '/fr/assistance/', de: '/de/hilfe/', es: '/es/soporte/' };
/** The guides (src/guides.mjs): their index and each guide, in each language. */
export const GUIDES_INDEX = { en: '/guides/', fr: '/fr/guides/', de: '/de/ratgeber/', es: '/es/guias/' };
export const GUIDE_PATHS = {
  carplay: { en: '/guides/carplay-radio/', fr: '/fr/guides/radio-carplay/', de: '/de/ratgeber/radio-carplay/', es: '/es/guias/radio-carplay/' },
  mac: {
    en: '/guides/mac-menu-bar-radio/',
    fr: '/fr/guides/radio-mac-barre-des-menus/',
    de: '/de/ratgeber/radio-mac-menueleiste/',
    es: '/es/guias/radio-mac-barra-de-menus/',
  },
  abroad: {
    en: '/guides/radio-from-home-abroad/',
    fr: '/fr/guides/radio-francaise-etranger/',
    de: '/de/ratgeber/deutsches-radio-im-ausland/',
    es: '/es/guias/radio-desde-el-extranjero/',
  },
};

/** Apple's own App Store badge, in the page's language; a drawn one if Apple's can't load. */
const APPLE_GLYPH = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>';
// Spanish: Mexico's ("Descárgalo en el App Store"), as natural in Spain.
const BADGE_REGION = { en: 'en-us', fr: 'fr-fr', de: 'de-de', es: 'es-mx' };

/** Apple's "Download on the App Store" badge (its own artwork; text if it can't load). */
export function appStoreBadge(lang, { height = 54, cls = '' } = {}) {
  const [small, big] = { en: ['Download on the', 'App Store'], fr: ['Télécharger dans', 'l’App Store'], de: ['Laden im', 'App Store'], es: ['Descárgalo en el', 'App Store'] }[lang];
  return badge(SITE.appStore, appleArtwork('download-on-the-app-store', lang), T[lang].appStore, height, small, big, cls);
}

/** The same for the Mac App Store: the same listing (one purchase for iPhone and Mac), on its Mac page. */
export function macAppStoreBadge(lang, { height = 54, cls = '' } = {}) {
  const [small, big] = { en: ['Download on the', 'Mac App Store'], fr: ['Télécharger dans le', 'Mac App Store'], de: ['Laden im', 'Mac App Store'], es: ['Descárgalo en el', 'Mac App Store'] }[lang];
  return badge(`${SITE.appStore}?platform=mac`, appleArtwork('download-on-the-mac-app-store', lang), T[lang].macAppStore, height, small, big, cls);
}

const WINDOWS_GLYPH = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M2 2h9.5v9.5H2zM12.5 2H22v9.5h-9.5zM2 12.5h9.5V22H2zM12.5 12.5H22V22h-9.5z"/></svg>';

/** Microsoft's own Microsoft Store badge, in the page's language (text if it can't load). */
export function microsoftStoreBadge(lang, { height = 54, cls = '' } = {}) {
  const [small, big] = { en: ['Get it from', 'Microsoft Store'], fr: ['Télécharger dans le', 'Microsoft Store'], de: ['Laden im', 'Microsoft Store'], es: ['Descárgalo en', 'Microsoft Store'] }[lang];
  const artwork = `https://get.microsoft.com/images/${lang === 'en' ? 'en-us' : lang}%20dark.svg`;
  return badge(SITE.microsoftStore, artwork, T[lang].microsoftStore, height, small, big, cls, WINDOWS_GLYPH);
}

/**
 * One badge, the visitor's: the App Store on a phone or tablet, the Microsoft Store on Windows, the
 * Mac App Store on any other computer. All are in the page; DEVICE_SCRIPT marks the device on
 * <html> before the page shows, and the CSS hides the others. Without it, the App Store's.
 */
export function storeBadge(lang, { height = 54 } = {}) {
  return appStoreBadge(lang, { height, cls: 'badge-ios' }) + macAppStoreBadge(lang, { height, cls: 'badge-mac' }) + microsoftStoreBadge(lang, { height, cls: 'badge-windows' });
}

/** In <head>: on-mobile (iPhone, iPad, which says it's a Mac but has touch, Android) or on-desktop,
    plus on-windows on a Windows PC. */
const DEVICE_SCRIPT = `<script>document.documentElement.classList.add(/iPhone|iPad|iPod|Android|Mobi/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent))?'on-mobile':'on-desktop',/Windows NT/.test(navigator.userAgent)?'on-windows':'not-on-windows')</script>`;

const appleArtwork = (name, lang) => `https://toolbox.marketingtools.apple.com/api/v2/badges/${name}/black/${BADGE_REGION[lang]}`;

function badge(href, artwork, label, height, small, big, cls = '', glyph = APPLE_GLYPH) {
  return html`<a class="badge${cls ? ` ${cls}` : ''}" href="${href}" aria-label="${esc(label)}" style="--h:${height}px">
    <img src="${artwork}" alt="" height="${height}" onerror="this.remove()">
    <span class="badge-text" aria-hidden="true">${glyph}<span><small>${small}</small>${big}</span></span>
  </a>`;
}

/** The wave of the app icon, as a line that can be animated. */
export const waveSvg = (cls = '') => html`<svg class="wave wave-${cls}" viewBox="0 0 1000 300" aria-hidden="true" preserveAspectRatio="none">
  <defs>
    <linearGradient id="wg${cls}" x1="0" x2="1">
      <stop offset="0" stop-color="#45E3FF"/><stop offset=".5" stop-color="#A27BFF"/><stop offset="1" stop-color="#FF6FB1"/>
    </linearGradient>
  </defs>
  <path class="w w3" stroke="url(#wg${cls})"/>
  <path class="w w2" stroke="url(#wg${cls})"/>
  <path class="w w1" stroke="url(#wg${cls})"/>
</svg>`;

/** A page: head (meta, social cards, the App Store banner), body, footer. */
export function page({
  lang,
  path,
  title,
  description,
  image = '/img/og.png',
  imageAlt,
  body,
  appArgument,
  alternates,
  jsonLd,
  scripts = [],
  bodyClass = '',
  noindex = false,
  head = '',
  // Off on the 404 page: a station page made from it in the browser (src/dynamic.mjs) is counted
  // as itself, not twice.
  stats = true,
  /** A line added to the footer's small print (Amazon's Associates mention, where it applies). */
  footnote = '',
}) {
  const t = T[lang];
  const url = SITE.abs(path);
  const img = image.startsWith('http') ? image : SITE.abs(image);
  return html`<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
${DEVICE_SCRIPT}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${alternates ? Object.entries(alternates).map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${SITE.abs(p)}">`) : ''}
${noindex ? '<meta name="robots" content="noindex">' : ''}
${head}
<meta name="apple-itunes-app" content="app-id=${SITE.appId}${appArgument ? `, app-argument=${esc(appArgument)}` : ''}">
<meta name="theme-color" content="#0A0A1C">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Skywave Radio">
<meta property="og:locale" content="${t.locale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(img)}">
${imageAlt ? `<meta property="og:image:alt" content="${esc(imageAlt)}">` : ''}
<meta name="twitter:card" content="${image.startsWith('/img/') ? 'summary_large_image' : 'summary'}">
<link rel="icon" href="${SITE.url('/favicon.ico')}" sizes="48x48">
<link rel="icon" href="${SITE.url('/favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${SITE.url('/img/icon-180.png')}">
<link rel="manifest" href="${SITE.url('/site.webmanifest')}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="${SITE.asset('/css/site.css')}">
${stats ? `<script defer src="${SITE.scruter.script}" data-site="${SITE.scruter.site}" data-domains="${SITE.scruter.domain}" data-honor-dnt="true"></script>` : ''}
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body class="${bodyClass}">
${body}
${footer(lang, alternates, footnote)}
${scripts.map((s) => `<script src="${SITE.asset(s)}" defer></script>`)}
</body>
</html>
`;
}

export function nav(lang, { landing = false } = {}) {
  const t = T[lang];
  const home = SITE.url(landingPath(lang));
  const anchor = (id) => (landing ? `#${id}` : `${home}#${id}`);
  return html`<header class="nav" id="nav">
  <a class="brand" href="${home}"><img src="${SITE.url('/img/icon-64.png')}" alt="" width="32" height="32"><span>Skywave</span></a>
  <nav class="nav-links" aria-label="Skywave">
    <a href="${anchor('features')}">${t.nav.features}</a>
    <a href="${anchor('carplay')}">${t.nav.carplay}</a>
    <a href="${anchor('mac')}">${t.nav.mac}</a>
    <a href="${anchor('stations')}">${t.nav.stations}</a>
    ${SITE.season ? `<a class="nav-xmas" href="${SITE.url(XMAS_PATHS[lang])}">🎄 ${t.nav.xmas}</a>` : ''}
  </nav>
  <a class="nav-cta not-windows" href="${SITE.appStore}">${t.appStoreShort}</a>
  <a class="nav-cta only-windows" href="${SITE.microsoftStore}">Microsoft Store</a>
</header>`;
}

/**
 * The "Featured on MacBase" badge (macbase.app, a directory of Mac apps): MacBase verifies the Mac
 * listing, then checks it again every week, by finding this link in the page as served. The dark
 * version, for the dark footer; the alt text as MacBase gives it, in English. The image comes from
 * macbase.app, only once the footer comes near.
 */
const MACBASE_BADGE = '<a class="footer-badge" href="https://macbase.app/apps/skywave?ref=badge" target="_blank" rel="noopener"><img src="https://macbase.app/badge/featured-on-macbase-dark.svg" alt="Skywave is featured on MacBase" lang="en" width="138" height="44" loading="lazy" decoding="async"></a>';

function footer(lang, alternates, footnote = '') {
  const t = T[lang];
  const langs = Object.fromEntries(LANGS.map((l) => [l, alternates?.[l] ?? landingPath(l)]));
  return html`<footer class="footer">
  <div class="footer-in">
    <a class="brand" href="${SITE.url(landingPath(lang))}"><img src="${SITE.url('/img/icon-64.png')}" alt="" width="28" height="28"><span>Skywave</span></a>
    <nav class="footer-links">
      <a href="${SITE.url(PRIVACY_PATHS[lang])}">${t.footer.privacy}</a>
      <a href="${SITE.url(SUPPORT_PATHS[lang])}">${t.footer.support}</a>
      <a href="${SITE.url(GUIDES_INDEX[lang])}">${t.footer.guides}</a>
      <a href="${SITE.url(XMAS_PATHS[lang])}">${t.nav.xmasFooter}</a>
      <a href="${SITE.appStore}">${t.appStoreShort}</a>
    </nav>
    <nav class="footer-langs" aria-label="Language">
      ${Object.entries(langs).map(
        ([l, p]) => `<a href="${SITE.url(p)}" hreflang="${l}" data-lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${T[l].langName}</a>`,
      )}
    </nav>
    <div class="footer-end">
      <p class="footer-note">© 2026 WndrLabs. ${t.footer.made} Apple, the Apple logo, CarPlay, iPhone and Mac are trademarks of Apple Inc. Microsoft, Windows and the Microsoft Store are trademarks of Microsoft.${footnote ? ` ${esc(footnote)}` : ''}</p>
      ${MACBASE_BADGE}
    </div>
  </div>
</footer>`;
}
