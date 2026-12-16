import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";
import snapshot from "../src/app/discovery.json" with { type: "json" };
import { normalize } from "./public-event.mjs";

const destination = new URL("../src/app/featured-event.json", import.meta.url);
const keyFile = new URL("../.env.local", import.meta.url);

class ImportError extends Error {}

function eventLink(value) {
  const url = URL.parse(value);
  if (!url || url.protocol !== "https:" || url.username || url.password || url.port ||
      !["www.ticketmaster.com", "ticketmaster.com"].includes(url.hostname)) return;
  const parts = url.pathname.match(/^\/(?:([^/]+)\/)?event\/([a-zA-Z0-9_-]{6,64})\/?$/);
  if (!parts) return;
  const [, slug = "", raw] = parts;
  return { slug, id: /^[0-9a-f]{16}$/i.test(raw) ? raw.toUpperCase() : raw };
}

function discoveryKey() {
  if (process.env.TICKETMASTER_API_KEY) return process.env.TICKETMASTER_API_KEY;
  if (!existsSync(keyFile)) return;
  if (statSync(keyFile).mode & 0o077) throw new ImportError("Make .env.local readable only by its owner.");
  return parseEnv(readFileSync(keyFile, "utf8")).TICKETMASTER_API_KEY;
}

async function lookup(link, key, cached) {
  // The public event token usually differs from the Discovery ID. Search hints
  // narrow the candidates. Only a matching canonical link can select a show.
  const date = link.slug.match(/-(\d{2})-(\d{2})-(\d{4})$/);
  const words = link.slug.split("-").filter(Boolean);
  const searches = [];
  if (cached) searches.push({ id: cached.id });
  if (date) {
    const day = date[3] + "-" + date[1] + "-" + date[2];
    const localStartDateTime = day + "T00:00:00," + day + "T23:59:59";
    searches.push({ keyword: words.slice(0, 2).join(" "), localStartDateTime });
    searches.push({ keyword: words[0], localStartDateTime });
  }
  if (words.length) searches.push({ keyword: words.slice(0, 2).join(" ") });
  searches.push({ id: link.id });
  for (const params of searches) {
    const url = new URL("https://app.ticketmaster.com/discovery/v2/events.json");
    url.search = new URLSearchParams({ locale: "en-us", size: "200", ...params, apikey: key });
    const res = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new ImportError("Discovery returned HTTP " + res.status + ".");
    const data = await res.json();
    for (const raw of data._embedded?.events ?? []) {
      if (eventLink(raw.url)?.id !== link.id) continue;
      const event = normalize(raw, { requireImage: false });
      if (event) return event;
    }
  }
}

async function select(input) {
  if (input === "--reset") return { updated: "", event: null };
  const link = eventLink(input);
  if (!link) throw new ImportError("Use a full https://www.ticketmaster.com/.../event/ID link or --reset.");
  const cached = snapshot.events.find(event => eventLink(event.url)?.id === link.id);
  const key = discoveryKey();
  if (!key && cached) return { updated: snapshot.updated, event: cached };
  if (!key) throw new ImportError("This event is outside the catalog. Run npm run events:key first.");
  const event = await lookup(link, key, cached);
  if (!event) throw new ImportError("No exact Discovery match. Use the full event URL including the title and date.");
  if (JSON.stringify(event).includes(key)) throw new ImportError("Public data check failed.");
  return { updated: new Date().toISOString(), event };
}

const temp = new URL(destination.href + "." + randomUUID());
try {
  if (process.argv.length !== 3) throw new ImportError("Pass one quoted event URL or --reset.");
  const result = await select(process.argv[2]);
  const payload = JSON.stringify(result, null, 2) + "\n";
  if (/apikey=|TICKETMASTER_API_KEY|consumer_secret/i.test(payload)) throw new ImportError("Public data check failed.");
  writeFileSync(temp, payload, { flag: "wx" });
  renameSync(temp, destination);
  const show = result.event;
  if (show) console.log("Event data as of", result.updated);
  console.log(show ? [show.title, show.localDate, show.time, show.venue, show.city].join(" · ") : "Restored the John Summit demo.");
} catch (error) {
  // Fetch and filesystem exceptions can include private URLs or paths.
  console.error(error instanceof ImportError ? error.message : "Could not load or save the event.");
  console.error("Previous selection kept.");
  process.exitCode = 1;
} finally {
  rmSync(temp, { force: true });
}
