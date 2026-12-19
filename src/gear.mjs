// Speakers and earbuds to listen to the radio around the house, on Amazon, with Skywave's
// Associates tag: on a station's page, when its country has an Amazon store that has a tag
// (SITE.amazon). Each one links to its product page on that store (`asin`, one per store: the same
// product has another number on each Amazon), or to a search for it where it has none. No price: Amazon
// allows it only through its own tools. The photos are the brands' own (static/img/gear), not Amazon's,
// which may be shown only through its API.
import { SITE } from './site.mjs';

/**
 * The products, in the order shown. `asin`: its product page on each store (checked in stock on
 * 19 December 2026); `search`: what a store without one is searched for. The photo is
 * static/img/gear/<key>.webp, 640×400 on white; no alt text, the card's heading names it.
 */
export const GEAR = [
  {
    key: 'echo',
    name: 'Echo Dot',
    asin: { fr: 'B09B8X9RGM' },
    search: 'echo dot',
  },
  {
    key: 'sonos',
    name: 'Sonos Era 100',
    asin: { fr: 'B0BXLJN2QC' },
    search: 'sonos era 100',
  },
  {
    key: 'jbl',
    name: 'JBL Authentics 200',
    asin: { fr: 'B0CCK25S7Z' },
    search: 'jbl authentics 200',
  },
  {
    key: 'airpods',
    name: 'AirPods 4',
    asin: { fr: 'B0DGHWD7CT' },
    search: 'airpods 4',
  },
];

/** The Amazon store of a station's country, when it has an Associates tag; otherwise null. */
export function amazonStore(country) {
  const id = SITE.amazon.countries[country];
  const store = SITE.amazon.stores[id];
  return store?.tag ? { id, ...store } : null;
}

/** A search on the store, with the tag that credits the purchases it leads to. */
export const amazonSearch = (store, words) =>
  `https://${store.host}/s?k=${encodeURIComponent(words).replace(/%20/g, '+')}&tag=${encodeURIComponent(store.tag)}`;

/** A product's page on the store, with the tag; a search for it where the store has no `asin`. */
export const amazonLink = (store, item) =>
  item.asin?.[store.id]
    ? `https://${store.host}/dp/${item.asin[store.id]}?tag=${encodeURIComponent(store.tag)}`
    : amazonSearch(store, item.search);
