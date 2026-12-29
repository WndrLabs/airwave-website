# Skywave website

The landing page of [Skywave](https://apps.apple.com/app/id6822921195) (English, French, German), a
page per station with a mini player, and a page per country. The 200 most popular stations have a
page of their own (`STATIC_PAGES` in `src/catalog.mjs`, in the sitemap); the others are made in the
browser: GitHub Pages answers their link with `404.html`, which reads the station list and renders
the same template (`src/dynamic.mjs`). Static HTML, built by `build.mjs` from
the weekly station list ([airwaves-stations](https://github.com/WndrLabs/airwaves-stations)) and
deployed to GitHub Pages every day.

```sh
node build.mjs                                            # into dist/, stations from the CDN
STATIONS_FILE=../airwaves/data/stations.json SITE_URL=http://localhost:4173 node build.mjs
npm run serve                                             # http://localhost:4173, 404.html as on GitHub Pages
```

## Privacy policy and support

`/privacy/` and `/support/` (and in French and German: `/fr/confidentialite/`, `/fr/assistance/`,
`/de/datenschutz/`, `/de/hilfe/`), in `src/docs.mjs`. App Store Connect links to them for the
iPhone and Mac apps (the app's `store.config.json` and `store.mac.config.json`): keep the addresses.

## Station links

Every station has one link, `/radio/<name>-<key>/`, e.g. `/radio/skyrock-01b61e49/`. The key is the
start of the station's id (`src/links.mjs`); the app builds the same links to share a station and
reads them back to play it (`src/domain/links.ts` in the app). Keep both in step.

When someone opens a station link:

- **Skywave installed** (universal links): iOS opens the app, which plays the station.
- **Not installed**: the station's page, with a mini player, Apple's Smart App Banner and
  "Listen in Skywave", which opens the app (`skywave://radio/<slug>`) or else the App Store.

On a Windows PC, the download badges, the menu bar's button and "Listen in Skywave" lead to the
[Microsoft Store](https://apps.microsoft.com/detail/9mx5022thfwv) instead (`storeBadge` in `src/html.mjs`).

## Station pages

- **Chromecast**: in Chrome on a computer or on Android, "Listen on Chromecast" shows when Google's
  Cast library finds a Chromecast on the network (`static/js/station.js`). Google's default media
  receiver plays the stream, as in the app.
- **About the station**: the biggest stations have a few sentences about them, written from their
  own sites (about us, history, programmes), with Wikipedia to check. They're in
  `content/station-about.json`, by station id, in the page's language, with the pages they come
  from. `build.mjs` puts them in the HTML; they're not sent to the browser.
- **Amazon products**: a few speakers and earbuds (`src/gear.mjs`), with Skywave's Amazon
  Associates tag, on the pages of stations whose country has an Amazon store in `SITE.amazon`
  (`src/site.mjs`), and Amazon's required mention in the footer. A store shows nothing until its
  tag is filled in.

## Setup

1. **Pages**: Settings › Pages › Source: *GitHub Actions*.
2. **Domain**: the site lives at `https://skywave-radio.app` (`SITE_URL` in `build.mjs`, and in
   the app's `app.config.ts`). DNS: `A` records to `185.199.108.153`, `.109.153`, `.110.153`,
   `.111.153` (and `AAAA` to `2606:50c0:8000::153` … `8003::153`). Settings › Pages › Custom domain:
   `skywave-radio.app`, then *Enforce HTTPS* (`.app` only works over HTTPS). Apple reads
   `/.well-known/apple-app-site-association` there for universal links.
3. **Team ID**: 9Y74K9572E (`src/site.mjs`; the repository variable `APPLE_TEAM_ID` overrides it). It's
   public (it's in every signed app), not a secret.
