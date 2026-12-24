import type { Show } from "./events";
import type { Seat } from "./tickets";

const photos = (process.env.NEXT_PUBLIC_BASE_PATH || "") + "/photos/";
export const kingsShow: Show = {
  id: "1C0064DABE077B15", index: -1, name: "Sacramento Kings", genre: "Basketball",
  title: "Sacramento Kings vs. Dallas Mavericks",
  localDate: "2026-12-23", date: "Wed 23 Dec", year: "2026", weekday: "Wednesday",
  time: "7:00 PM", localTime: "19:00:00", timezone: "America/Los_Angeles",
  venue: "Golden 1 Center", venueAddress: "500 David J Stern Walk", venuePostalCode: "95814",
  city: "Sacramento", state: "CA", venueUrl: "https://www.golden1center.com/",
  url: "https://www.ticketmaster.com/sacramento-kings-vs-dallas-mavericks-sacramento-california-12-23-2026/event/1C0064DABE077B15",
  image: photos + "kings.jpg", eventImage: photos + "kings.jpg", seatMapUrl: photos + "kings-map.png",
  status: "", ticketLimit: "", eventNotice: "", saleStart: "", saleEnd: "",
  safeTix: null, allInclusivePricing: null, priceRanges: [], lineup: [],
};

export const kingsGroups: Record<"main" | "backup", Seat[]> = {
  main: [
    ...["1", "2"].map(Seat => ({ Section: "1", Row: "2", Seat })),
    ...["5", "6"].map(Seat => ({ Section: "2", Row: "3", Seat })),
  ],
  backup: ["1", "2", "3", "4"].map(Seat => ({ Section: "121", Row: "B", Seat })),
};

// Supplied per-seat preview amounts, independent of Discovery event ranges.
export function kingsPrice(show: Show, seat: Seat) {
  if (show.id !== kingsShow.id || seat.admission) return "";
  if (seat.Section === "1" && seat.Row === "2" && ["1", "2"].includes(seat.Seat)) return "$4,485.96";
  if (seat.Section === "2" && seat.Row === "3" && ["5", "6"].includes(seat.Seat)) return "$1,210.00";
  return "";
}
