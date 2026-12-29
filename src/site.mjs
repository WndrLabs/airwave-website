// Where the site lives, set by configureSite(): by build.mjs from its environment, and in the
// browser (pages made there) from the config the page carries. SITE_URL is the public address,
// without a trailing slash: a custom domain (https://skywave.example) or the GitHub Pages one
// (https://wndrlabs.github.io/airwave-website). The app shares links on the same address
// (SITE_URL in its app.config.ts): keep both in step.

export const SITE = {
  siteUrl: '',
  origin: '',
  base: '',
  /** Changes whenever a stylesheet, a script or a hero image changes, so browsers fetch the new one. */
  version: '',
  /** Christmas season (set by the build from its date): the Christmas pages are put forward. */
  season: false,
  /** Apple Team ID, for the universal links file (not a secret: it's in every signed app). */
  teamId: '9Y74K9572E',
  /** Path on this site (with the GitHub Pages project folder, when there is one). */
  url: (path) => `${SITE.base}${path}`,
  /** Full address, for links shared outside (canonical, social cards, sitemap). */
  abs: (path) => `${SITE.siteUrl}${path}`,
  asset: (path) => `${SITE.base}${path}?v=${SITE.version}`,
  appId: '6822921195',
  appStore: 'https://apps.apple.com/app/id6822921195',
  /** The Windows app. */
  microsoftStore: 'https://apps.microsoft.com/detail/9mx5022thfwv',
  /** Opens the app on a station (the app's URL scheme, see app.config.ts). */
  appLink: (slug) => `skywave://radio/${slug}`,
  bundleId: 'com.wndrlabs.airwaves',
  stationsUrl: 'https://cdn.jsdelivr.net/gh/WndrLabs/airwaves-stations@main/stations.json',
  /** Skywave's API: the station pages read the song on air and the last songs from it. */
  apiUrl: 'https://api.skywave-radio.app',
  /** The Android beta: its testers' Google Group, then Play's closed test. */
  betaGroup: 'https://groups.google.com/g/skywave-beta',
  betaTest: 'https://play.google.com/apps/testing/com.wndrlabs.airwaves',
  /**
   * Anonymous statistics (Scruter, French, hosted in France, no cookie), with the app's events and
   * properties (src/analytics in the app repo). Only counted on the site's own domain, and not
   * when the browser asks not to be tracked.
   */
  scruter: { script: 'https://cdn.scruter.net/s.js', site: 'SKRADI01', domain: 'skywave-radio.app' },
  /**
   * Amazon Associates ("Partenaires Amazon" on amazon.fr): a station's page suggests a few
   * speakers and earbuds (src/gear.mjs) when its country has an Amazon store here with the store ID
   * ("tag") Amazon gave WndrLabs for it. Without a tag, the store shows nothing: no products, no
   * Associates mention. A tag is public (it's in every link).
   */
  amazon: {
    stores: { fr: { host: 'www.amazon.fr', tag: 'skywave0f-21' } },
    /** A station's country → its Amazon store. */
    countries: { FR: 'fr', BE: 'fr' },
  },
};

export function configureSite({ siteUrl, version, teamId, season = false }) {
  SITE.siteUrl = siteUrl.replace(/\/+$/, '');
  SITE.origin = new URL(SITE.siteUrl).origin;
  SITE.base = new URL(SITE.siteUrl).pathname.replace(/\/+$/, '');
  SITE.version = version;
  if (teamId) SITE.teamId = teamId;
  SITE.season = season;
}

/** What the browser needs to make a page like build.mjs does. */
export const siteConfig = () => ({
  siteUrl: SITE.siteUrl,
  version: SITE.version,
  teamId: SITE.teamId,
  season: SITE.season,
});
