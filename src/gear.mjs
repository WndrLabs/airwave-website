// Speakers and earbuds to listen to the radio around the house, on Amazon, with Skywave's
// Associates tag: on a station's page, when its country has an Amazon store that has a tag
// (SITE.amazon). Each one links to its product page on that store (`asin`, one per store: the same
// product has another number on each Amazon), or to a search for it where it has none. No price and
// no product photo: Amazon allows them only through its own tools. A drawing stands in for the photo.
import { SITE } from './site.mjs';

const svg = (body) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

/**
 * The products, in the order shown. `asin`: its product page on each store (checked in stock on
 * 19 December 2026); `search`: what a store without one is searched for.
 */
export const GEAR = [
  {
    key: 'echo',
    name: 'Echo Dot',
    asin: { fr: 'B09B8X9RGM' },
    search: 'echo dot',
    icon: svg('<circle cx="32" cy="30" r="19"/><path d="M15.5 37.5C19 43.4 25 47 32 47s13-3.6 16.5-9.5" stroke="#45E3FF"/><path d="M24 55h16"/>'),
  },
  {
    key: 'sonos',
    name: 'Sonos Era 100',
    asin: { fr: 'B0BXLJN2QC' },
    search: 'sonos era 100',
    icon: svg('<path d="M20 8h24l3 48H17z"/><path d="M23 14h18" stroke="#A27BFF"/><circle cx="32" cy="37" r="7" stroke-opacity=".5"/>'),
  },
  {
    key: 'jbl',
    name: 'JBL Authentics 200',
    asin: { fr: 'B0CCK25S7Z' },
    search: 'jbl authentics 200',
    icon: svg('<rect x="7" y="14" width="50" height="34" rx="5"/><rect x="12" y="19" width="40" height="24" rx="2" stroke-opacity=".5"/><path d="M12 27h40M12 35h40M22 19v24M32 19v24M42 19v24" stroke-width="1.5" stroke-opacity=".35"/><path d="M14 48v5M50 48v5"/><path d="M40 10h10" stroke="#FF6FB1"/>'),
  },
  {
    key: 'airpods',
    name: 'AirPods 4',
    asin: { fr: 'B0DGHWD7CT' },
    search: 'airpods 4',
    icon: svg('<circle cx="20" cy="19" r="8"/><path d="M25.5 24.5V49"/><circle cx="44" cy="19" r="8"/><path d="M38.5 24.5V49"/><path d="M17 19h1M46 19h1" stroke="#45E3FF" stroke-width="3"/>'),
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
