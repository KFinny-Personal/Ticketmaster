import { useEffect, useState } from "react";
import { catalog, cities, featuredEvent, ticketShows } from "./events";

const key = "masterticket.preferences.v1";
const initial = {
  ticketShowOverride: undefined as string | undefined,
  profile: "Kyle Finberg",
  city: cities[0],
  inbox: 2,
  options: [0, 1],
  saved: [] as number[],
  recent: [featuredEvent?.index ?? 0],
  likes: [] as number[],
};
type Preferences = typeof initial;
const byId = new Map(catalog.map((show) => [show.id, show.index]));
const byArtist = new Map<string, number>();
for (const show of catalog) {
  if (!byArtist.has(show.name)) byArtist.set(show.name, show.index);
}

export function artistIndex(i: number) {
  return byArtist.get(catalog[i].name) ?? i;
}

function read() {
  const raw = localStorage.getItem(key);
  if (!raw) return initial;
  const data = JSON.parse(raw);
  if (!data || typeof data !== "object") return initial;
  function indices(values: unknown, lookup: Map<string, number>, fallback: number[]) {
    if (!Array.isArray(values)) return fallback;
    return Array.from(new Set(values.flatMap((v) => {
      const index = lookup.get(v);
      return index === undefined ? [] : [index];
    })));
  }
  return {
    // Earlier builds wrote Friday on every visit, even when no date was chosen.
    ticketShowOverride: ticketShows.find(show => show.id === data.ticketShowOverride)?.id,
    profile: typeof data.profile === "string" && data.profile.trim() && data.profile.length <= 48
      ? data.profile.trim() : initial.profile,
    city: cities.includes(data.city) ? data.city : initial.city,
    inbox: data.inbox === 0 ? 0 : initial.inbox,
    options: Array.isArray(data.options) ? initial.options.filter((n) => data.options.includes(n)) : initial.options,
    saved: indices(data.saved, byId, []),
    recent: indices(data.recent, byId, initial.recent).slice(0, 8),
    likes: indices(data.likes, byArtist, []),
  } as Preferences;
}

export function usePreferences() {
  // The exported HTML has defaults. Restore this device only after hydration.
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    function restore() {
      try { setPrefs(read()); }
      catch { setPrefs(initial); }
    }
    restore();
  }, []);
  useEffect(() => {
    if (!prefs) return;
    try {
      localStorage.setItem(key, JSON.stringify({
        ...prefs,
        recent: prefs.recent.map((i) => catalog[i].id),
        saved: prefs.saved.map((i) => catalog[i].id),
        likes: prefs.likes.map((i) => catalog[i].name),
      }));
    } catch {
      queueMicrotask(() => setUnavailable(true));
    }
  }, [prefs]);
  function change(patch: Partial<Preferences>) {
    setPrefs((old) => ({ ...(old ?? initial), ...patch }));
  }
  return { ...(prefs ?? initial), change, unavailable };
}
