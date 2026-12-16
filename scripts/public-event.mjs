function publicUrl(value, image = false) {
  try {
    const u = new URL(value);
    if (
      !["https:", "http:"].includes(u.protocol) ||
      u.port ||
      u.username ||
      u.password
    )
      return "";
    if (
      image
        ? !/^(?:s[0-9]+\.ticketm\.net|images\.ticketmaster\.com)$/.test(
            u.hostname,
          )
        : !/^(?:www\.)?(?:ticketmaster|livenation)\.com$/.test(u.hostname)
    )
      return "";
    if (!/^\/[\w/.%+~-]+$/.test(u.pathname)) return "";
    return "https://" + u.hostname + u.pathname;
  } catch {
    return "";
  }
}
function artwork(images = []) {
  return images
    .filter((i) => i.ratio === "16_9" && !i.fallback && i.width >= 480)
    .sort((a, b) => Math.abs(a.width - 1100) - Math.abs(b.width - 1100))
    .map((i) => publicUrl(i.url, true))
    .find(Boolean);
}
function publicMap(value) {
  if (!value) return "";
  try {
    const u = new URL(value);
    if (
      !["http:", "https:"].includes(u.protocol) ||
      u.username ||
      u.password ||
      u.port
    )
      return "";
    if (
      u.hostname === "content.resale.ticketmaster.com" &&
      /^\/graphics\/TMResale\/[\w/.%+~-]+\.(png|jpe?g|gif)$/i.test(u.pathname)
    )
      return "https://" + u.hostname + u.pathname;
    if (
      u.hostname !== "mapsapi.tmol.io" ||
      !/^\/maps\/geometry\/\d+\/event\/[\w-]+\/staticImage$/.test(u.pathname)
    )
      return "";
    const map = new URL("https://" + u.hostname + u.pathname);
    for (const field of ["type", "systemId"]) {
      const value = u.searchParams.get(field);
      if (value && /^[a-z0-9_-]{1,20}$/i.test(value))
        map.searchParams.set(field, value);
    }
    return map.href;
  } catch {
    return "";
  }
}
function publicText(value) {
  return typeof value === "string"
    ? value
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";
}
function priceRanges(ranges = []) {
  return ranges
    .filter(
      ({ min, max, currency }) =>
        Number.isFinite(min) &&
        Number.isFinite(max) &&
        min >= 0 &&
        max >= min &&
        /^[A-Z]{3}$/.test(currency),
    )
    .map(({ min, max, currency, type }) => ({
      min,
      max,
      currency,
      type: publicText(type),
    }));
}
export function normalize(e, { requireImage = true } = {}) {
  const a = e._embedded?.attractions?.[0],
    v = e._embedded?.venues?.[0],
    d = e.dates?.start;
  const c = e.classifications?.[0];
  if (
    !e.id ||
    !e.name ||
    !v?.name ||
    !v.city?.name ||
    !d?.localDate ||
    d.dateTBD ||
    d.dateTBA ||
    e.test ||
    ["cancelled", "canceled", "postponed"].includes(e.dates?.status?.code) ||
    /parking|fast lane|vip upgrade|club access|ticket add-on|premium upgrade|lounge access|coat check/i.test(
      e.name,
    )
  )
    return;
  const url = publicUrl(e.url),
    eventImage = artwork(e.images) || "",
    image = artwork(a?.images) || eventImage;
  if (!url || (requireImage && !image)) return;
  const date = new Date(d.localDate + "T12:00:00Z");
  if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== d.localDate) return;
  const timezone = e.dates?.timezone || v.timezone || "";
  if (timezone) {
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: timezone });
    } catch {
      return;
    }
  }
  const fmt = (opt) =>
    date.toLocaleDateString("en-US", { ...opt, timeZone: "UTC" });
  const genre =
    [c?.genre?.name, c?.segment?.name].find((g) => g && g !== "Undefined") ||
    "Live";
  const time =
    d.localTime && !d.timeTBA && !d.timeTBD
      ? new Date("2000-01-01T" + d.localTime + "Z").toLocaleTimeString(
          "en-US",
          { hour: "numeric", minute: "2-digit", timeZone: "UTC" },
        )
      : "Time TBA";
  return {
    id: e.id,
    name: a?.name || e.name,
    title: e.name,
    venue: v.name,
    city: v.city.name,
    state: v.state?.stateCode || "",
    genre,
    localDate: d.localDate,
    weekday: fmt({ weekday: "long" }),
    date: [
      fmt({ weekday: "short" }),
      d.localDate.slice(-2),
      fmt({ month: "short" }),
    ].join(" "),
    year: d.localDate.slice(0, 4),
    time,
    image,
    url,
    status: e.dates?.status?.code || "",
    localTime: d.timeTBA || d.timeTBD ? "" : d.localTime || "",
    timezone,
    venueAddress: [v.address?.line1, v.address?.line2]
      .filter(Boolean)
      .join(", "),
    venuePostalCode: v.postalCode || "",
    venueUrl: publicUrl(v.url),
    seatMapUrl: publicMap(e.seatmap?.staticUrl),
    ticketLimit: publicText(e.ticketLimit?.info),
    saleStart: e.sales?.public?.startDateTime || "",
    saleEnd: e.sales?.public?.endDateTime || "",
    eventImage: eventImage === image ? "" : eventImage,
    eventNotice: publicText(e.pleaseNote || e.info),
    safeTix: e.ticketing?.safeTix?.enabled ?? null,
    allInclusivePricing: e.ticketing?.allInclusivePricing?.enabled ?? null,
    priceRanges: priceRanges(e.priceRanges),
    lineup: [
      ...new Set(
        (e._embedded?.attractions || []).map((a) => a.name).filter(Boolean),
      ),
    ],
  };
}
