import { CalendarPlus } from "lucide-react";
import { useTicketShow } from "./ticket-show";
import { featuredEvent, ticketDay, type Show } from "./events";
import { Artwork } from "./artwork";
import { ticketArt } from "./ticket-card";
import "./upcoming-event-card.css";


function calendarText(value: string) {
  return value.replaceAll("\\", "\\\\").replace(/\r?\n/g, "\\n")
    .replaceAll(",", "\\,").replaceAll(";", "\\;");
}

function downloadCalendarEvent(show: Show, location: string) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const day = show.localDate.replaceAll("-", "");
  const start = show.localTime
    ? `DTSTART${show.timezone ? ";TZID=" + show.timezone : ""}:${day}T${show.localTime.replaceAll(":", "")}`
    : `DTSTART;VALUE=DATE:${day}`;
  const calendar = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MasterTicket//Event Calendar//EN",
    "BEGIN:VEVENT", `UID:${show.id}@masterticket.local`, `DTSTAMP:${stamp}`,
    start,
    `SUMMARY:${calendarText(show.title)}`, `LOCATION:${calendarText(location)}`,
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([calendar], { type: "text/calendar;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = (show.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "event") + ".ics";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function UpcomingEventCard({ openDetails }: {
  openDetails: (button: HTMLButtonElement) => void;
}) {
  const show = useTicketShow();
  const location = show.venue + " - " + [show.city, show.state].filter(Boolean).join(", ");
  const art = featuredEvent
    ? { backgroundImage: show.image ? `url("${show.image}")` : "none" }
    : ticketArt;
  return (
    <section className="upcomingEvents scroll" aria-labelledby="upcomingEventHeading">
      <div className="upcomingEventBackdrop">
        <div className="upcomingEventBlur" style={art} aria-hidden="true" />
        <header className="upcomingEventHeading">
          <h2 id="upcomingEventHeading">{featuredEvent ? "Event preview" : "Enjoy Your Event"}</h2>
          <button type="button" onClick={() => downloadCalendarEvent(show, location)} aria-label="Add event to calendar">
            <CalendarPlus size={23} aria-hidden="true" />
          </button>
        </header>
        <article className="upcomingEventPoster">
          <div className="upcomingEventArt" style={featuredEvent ? undefined : ticketArt} aria-hidden="true">
            {featuredEvent && <Artwork show={show} />}
          </div>
          <div className="upcomingEventBody">
            <p className="upcomingEventDate">{show.weekday.slice(0, 3)} • {ticketDay(show)} • {show.time}</p>
            <h3>{show.title}</h3>
            <p className="upcomingEventLocation">{location}</p>
          </div>
          <button className="upcomingEventOpen" type="button"
            onClick={event => openDetails(event.currentTarget)}>
            {featuredEvent ? "View event details" : "View Tickets"}
          </button>
        </article>
      </div>
    </section>
  );
}
