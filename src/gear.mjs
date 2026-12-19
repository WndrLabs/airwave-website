// Speakers and earbuds to listen to the radio around the house, on Amazon, with Skywave's
// Associates tag: on a station's page, when its country has an Amazon store that has a tag
// (SITE.amazon). Each one links to a search on that store, not to an item, so it never goes out of
// stock. No price and no product photo: Amazon allows them only through its own tools. A drawing
// stands in for the photo.
import { SITE } from './site.mjs';

const svg = (body) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

/** The products, in the order shown. `search` is what the store is searched for. */
export const GEAR = [
  {
    key: 'echo',
    name: 'Echo Dot',
    search: 'echo dot',
    icon: svg('<circle cx="32" cy="30" r="19"/><path d="M15.5 37.5C19 43.4 25 47 32 47s13-3.6 16.5-9.5" stroke="#45E3FF"/><path d="M24 55h16"/>'),
  },
  {
    key: 'nest',
    name: 'Google Nest Audio',
    search: 'google nest audio',
    icon: svg('<rect x="19" y="6" width="26" height="50" rx="13"/><g fill="#A27BFF" stroke="none"><circle cx="26.6" cy="17" r="1.7"/><circle cx="30.2" cy="17" r="1.7"/><circle cx="33.8" cy="17" r="1.7"/><circle cx="37.4" cy="17" r="1.7"/></g>'),
  },
  {
    key: 'jbl',
    name: 'JBL Authentics 200',
    search: 'jbl authentics 200',
    icon: svg('<rect x="7" y="14" width="50" height="34" rx="5"/><rect x="12" y="19" width="40" height="24" rx="2" stroke-opacity=".5"/><path d="M12 27h40M12 35h40M22 19v24M32 19v24M42 19v24" stroke-width="1.5" stroke-opacity=".35"/><path d="M14 48v5M50 48v5"/><path d="M40 10h10" stroke="#FF6FB1"/>'),
  },
  {
    key: 'airpods',
    name: 'AirPods 4',
    search: 'airpods 4',
    icon: svg('<circle cx="20" cy="19" r="8"/><path d="M25.5 24.5V49"/><circle cx="44" cy="19" r="8"/><path d="M38.5 24.5V49"/><path d="M17 19h1M46 19h1" stroke="#45E3FF" stroke-width="3"/>'),
  },
];

/** The Amazon store of a station's country, when it has an Associates tag; otherwise null. */
export function amazonStore(country) {
  const store = SITE.amazon.stores[SITE.amazon.countries[country]];
  return store?.tag ? store : null;
}

/** A search on the store, with the tag that credits the purchases it leads to. */
export const amazonSearch = (store, words) =>
  `https://${store.host}/s?k=${encodeURIComponent(words).replace(/%20/g, '+')}&tag=${encodeURIComponent(store.tag)}`;
