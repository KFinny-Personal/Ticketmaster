import { normalize } from "./public-event.mjs";
import {
  readFileSync,
  writeFileSync,
  renameSync,
  statSync,
  rmSync,
} from "node:fs";
import { parseEnv } from "node:util";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const root = fileURLToPath(new URL("../", import.meta.url));
const dest = root + "src/app/discovery.json";
const temp = dest + "." + randomUUID();
const markets = [
  ["Los Angeles, California, US", 34.0522, -118.2437, 18],
  ["Hollywood, California, US", 34.0928, -118.3287, 6],
  ["Anaheim, California, US", 33.8366, -117.9143, 15],
  ["Las Vegas, Nevada, US", 36.1147, -115.1728, 15],
];
const pinned = "vvG1IZ_oAM_0ZM";
const keyPath = root + ".env.local";
const events = new Map();
const start = new Date().toISOString().slice(0, 19) + "Z";
const end =
  new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 19) + "Z";
let message =
  "Check that .env.local is owner-only and contains a valid Discovery consumer key.";
function geohash(lat, lon) {
  const range = [
    [-180, 180],
    [-90, 90],
  ];
  let result = "",
    part = 0;
  for (let i = 0; i < 35; i++) {
    const axis = i % 2,
      pair = range[axis],
      mid = (pair[0] + pair[1]) / 2;
    const bit = Number((axis ? lat : lon) >= mid);
    pair[1 - bit] = mid;
    part = part * 2 + bit;
    if (i % 5 === 4) {
      result += "0123456789bcdefghjkmnpqrstuvwxyz"[part];
      part = 0;
    }
  }
  return result;
}
async function run() {
  if ((statSync(keyPath).mode & 0o077) !== 0) throw Error();
  const key = parseEnv(readFileSync(keyPath, "utf8")).TICKETMASTER_API_KEY;
  if (!/^[a-zA-Z0-9_-]{12,128}$/.test(key || "")) throw Error();
  async function query(options) {
    message = "Discovery request failed. Previous catalog kept.";
    const url = new URL(
      "https://app.ticketmaster.com/discovery/v2/events.json",
    );
    url.search = new URLSearchParams({
      countryCode: "US",
      locale: "en-us",
      size: "80",
      sort: "relevance,desc",
      includeTest: "no",
      startDateTime: start,
      endDateTime: end,
      ...options,
      apikey: key,
    });
    const res = await fetch(url, {
      redirect: "error",
      signal: AbortSignal.timeout(18000),
    });
    if (!res.ok) {
      message =
        "Discovery returned HTTP " + res.status + ". Previous catalog kept.";
      throw Error();
    }
    const body = await res.json();
    return (body._embedded?.events || []).map(event => normalize(event)).filter(Boolean);
  }
  function keep(list, count, unique = true) {
    const ids = [],
      names = new Set();
    for (const event of list) {
      if (ids.includes(event.id) || (unique && names.has(event.name))) continue;
      names.add(event.name);
      ids.push(event.id);
      events.set(event.id, event);
      if (ids.length === count) break;
    }
    return ids;
  }
  const local = [];
  for (const [name, lat, lon, radius] of markets) {
    const options = {
      geoPoint: geohash(lat, lon),
      radius: String(radius),
      unit: "miles",
    };
    const top = await query({ ...options, classificationName: "Music" });
    const soon = await query({ ...options, sort: "date,asc" });
    const popular = keep(top, 22);
    const upcoming = keep(soon, 18, false);
    if (!popular.length || !upcoming.length) {
      message =
        "Insufficient public events for " + name + ". Previous catalog kept.";
      throw Error();
    }
    local.push({ name, popular, upcoming });
  }
  const national = keep(await query({ classificationName: "Music" }), 6);
  if (!national.length) throw Error();
  const summit = await query({ keyword: "John Summit", city: "Los Angeles" });
  keep(summit, 12, false);
  const payload =
    JSON.stringify(
      {
        updated: start,
        pinned,
        markets: local,
        national,
        events: Array.from(events.values()),
      },
      null,
      2,
    ) + "\n";
  message = "Import failed the public-data check.";
  if (
    payload.includes(key) ||
    /apikey[=]|TICKETMASTER_API_KEY|consumer_secret/i.test(payload)
  )
    throw Error();
  writeFileSync(temp, payload, { flag: "wx" });
  renameSync(temp, dest);
  console.log(
    events.size +
      " public events in " +
      local.length +
      " areas. Updated " +
      start,
  );
}
try {
  await run();
} catch {
  console.error(message);
  process.exitCode = 1;
} finally {
  rmSync(temp, { force: true });
}
