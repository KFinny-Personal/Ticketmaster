import selection from "./featured-event.json";
import snapshot from "./discovery.json";

const pin = snapshot.events.find((event) => event.id === snapshot.pinned) ?? {
  id: "summit",
  name: "John Summit",
  title: "JOHN SUMMIT - CTRL ESCAPE TOUR",
  localDate: "2026-12-11",
  date: "Fri 11 Dec",
  year: "2026",
  weekday: "Friday",
  time: "8:00 PM",
  venue: "Los Angeles Memorial Coliseum",
  city: "Los Angeles",
  state: "CA",
  genre: "Dance/Electronic",
  image: (process.env.NEXT_PUBLIC_BASE_PATH || "") + "/photos/summit.webp",
  url: "",
  status: "",
  timezone: "",
  venueAddress: "",
  venuePostalCode: "",
  venueUrl: "",
  seatMapUrl: "",
  ticketLimit: "",
  eventNotice: "",
  localTime: "",
  saleStart: "",
  saleEnd: "",
  eventImage: "",
  safeTix: null,
  allInclusivePricing: null,
  priceRanges: [] as {
    min: number;
    max: number;
    currency: string;
    type: string;
  }[],
  lineup: [] as string[],
};
// Keep the original catalog order and IDs for saved preferences.
const selected = selection.event as (typeof snapshot.events)[number] | null;
const events = snapshot.events.filter(event => event.id !== pin.id);
if (selected && selected.id !== pin.id) {
  const index = events.findIndex(event => event.id === selected.id);
  if (index === -1) events.push(selected);
  else events[index] = selected;
}
export const catalog = [
  selected?.id === pin.id ? selected : pin,
  ...events,
].map((show, index) => ({ ...show, index }));
export type Show = (typeof catalog)[number];
export const featuredEvent = catalog.find(show => show.id === selected?.id);
export const ticketShows = catalog.filter(show =>
  show.name === pin.name && show.venue === pin.venue &&
  ["2026-12-11", "2026-12-12"].includes(show.localDate)
).sort((a, b) => a.localDate.localeCompare(b.localDate));

export const defaultTicketShow = ticketShows.find(show => show.localDate === "2026-12-12") ?? catalog[0];

export function ticketDay(show: Show) {
  return new Date(show.localDate + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });
}

const position = new Map(catalog.map((e) => [e.id, e.index]));
function indices(ids: string[]) {
  return ids
    .map((id) => position.get(id))
    .filter((i): i is number => i !== undefined);
}
export const cities = snapshot.markets.map((m) => m.name);
export const trending = indices(snapshot.national);
export function updatedAt(show?: Show) {
  return show && show === featuredEvent ? selection.updated : snapshot.updated;
}
export function updateDate(show?: Show) {
  return new Date(updatedAt(show)).toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric", timeZone: "America/Los_Angeles",
  });
}
export const refreshed = updateDate();
// Discovery stores local calendar dates. Avoid UTC midnight changing a venue's day.
export function venueDay(timezone: string) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: timezone || "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
}
export function lineup(city: string, today?: string) {
  const m =
    snapshot.markets.find((m) => m.name === city) ?? snapshot.markets[0];
  const popular = indices(m.popular);
  // A selected link leads every rail. The default LA rail pins the Friday snapshot.
  const ranked = featuredEvent
    ? [featuredEvent.index, ...popular.filter(i => i !== featuredEvent.index)]
    : popular;
  const featured = ranked.slice(0, 6);
  if (!featuredEvent && m.name === "Los Angeles, California, US") {
    const summit = featured.findIndex((i) => catalog[i].name === pin.name);
    if (summit > 0) featured[summit] = featured[0];
    if (summit < 0) featured.unshift(0);
    else featured[0] = 0;
    featured.length = Math.min(featured.length, 6);
  }
  const soon = indices(m.upcoming).filter(i => !today || catalog[i].localDate >= today);
  const lastMinute = soon.filter(
    (i, n) => soon.findIndex((j) => catalog[j].name === catalog[i].name) === n,
  );
  return {
    featured,
    lastMinute,
    more: ranked.slice(6),
    local: new Set([...popular, ...soon]),
  };
}
