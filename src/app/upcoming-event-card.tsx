import { kingsPrice } from "./kings";
import type { Seat } from "./tickets";
import { CalendarPlus } from "lucide-react";
import { useTicketShow } from "./ticket-show";
import { ticketDay, type Show } from "./events";
import { ticketArtFor } from "./ticket-card";
import "./upcoming-event-card.css";


function calendarText(value: string) {
  return value.replaceAll("\\", "\\\\").replace(/\r?\n/g, "\\n")
    .replaceAll(",", "\\,").replaceAll(";", "\\;");
}

function downloadCalendarEvent(show: Show, location: string) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const localStart = show.localDate.replaceAll("-", "") + "T" +
    (show.localTime || "20:00:00").replaceAll(":", "");
  const calendar = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MasterTicket//Event Calendar//EN",
    "BEGIN:VEVENT", `UID:${show.id}@masterticket.local`, `DTSTAMP:${stamp}`,
    `DTSTART;TZID=${show.timezone || "America/Los_Angeles"}:${localStart}`,
    `SUMMARY:${calendarText(show.title)}`, `LOCATION:${calendarText(location)}`,
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([calendar], { type: "text/calendar;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = show.id === "1C0064DABE077B15" ? "kings-vs-mavericks.ics" : "john-summit.ics";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function UpcomingEventCard({ openDetails, seats }: {
  seats: Seat[];
  openDetails: (button: HTMLButtonElement) => void;
}) {
  const show = useTicketShow();
  const rows = new Map<string, { section: string; row: string; price: string; numbers: string[] }>();
  for (const seat of seats) {
    const price = kingsPrice(show, seat);
    const key = [seat.Section, seat.Row, price].join(":");
    const row = rows.get(key) ?? { section: seat.Section, row: seat.Row, price, numbers: [] };
    row.numbers.push(seat.Seat);
    rows.set(key, row);
  }
  const location = `${show.venue} - ${show.city}, ${show.state}`;
  return (
    <section className="upcomingEvents scroll" aria-labelledby="upcomingEventHeading">
      <div className="upcomingEventBackdrop">
        <div className="upcomingEventBlur" style={ticketArtFor(show)} aria-hidden="true" />
        <header className="upcomingEventHeading">
          <h2 id="upcomingEventHeading">Enjoy Your Event</h2>
          <button type="button" onClick={() => downloadCalendarEvent(show, location)} aria-label="Add event to calendar">
            <CalendarPlus size={23} aria-hidden="true" />
          </button>
        </header>
        <article className="upcomingEventPoster">
          <div className="upcomingEventArt" style={ticketArtFor(show)} aria-hidden="true" />
          <div className="upcomingEventBody">
            <p className="upcomingEventDate">{show.weekday.slice(0, 3)} • {ticketDay(show)} • {show.time}</p>
            <h3>{show.title}</h3>
            <p className="upcomingEventLocation">{location}</p>
            <ul className="seatSummary" aria-label="Seats and prices">
              {Array.from(rows, ([key, row]) => (
                <li key={key}>
                  <span>Sec {row.section} · Row {row.row} · {row.numbers.length === 1 ? "Seat" : "Seats"} {row.numbers.join(", ")}</span>
                  {row.price && <strong>{row.price} each</strong>}
                </li>
              ))}
            </ul>
          </div>
          <button className="upcomingEventOpen" type="button"
            onClick={event => openDetails(event.currentTarget)}>
            View Tickets
          </button>
        </article>
      </div>
    </section>
  );
}
