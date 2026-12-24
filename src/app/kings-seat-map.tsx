import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { Seat } from "./tickets";

const sections = [
  { id: "121", points: "414,466 485,466 485,645 414,645", x: 450, y: 557 },
  { id: "2", points: "413,300 500,300 500,324 456,324 456,311 413,311", x: 478, y: 312 },
  { id: "1", points: "387,311 406,311 406,381 387,381", x: 396, y: 347 },
];

export function KingsSeatMap({ seats }: { seats: Seat[] }) {
  const groups = sections.flatMap(section => {
    const tickets = seats.filter(seat => seat.Section === section.id);
    return [...new Set(tickets.map(seat => seat.Row))].map(row => ({
      ...section, key: section.id + ":" + row, tickets: tickets.filter(seat => seat.Row === row),
    }));
  });
  const [selected, select] = useState("");
  const active = groups.find(group => group.key === selected) ?? groups[0];
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <strong>Golden 1 Center · Sacramento, CA</strong>
      <svg viewBox="0 0 1024 768" role="img" style={{ width: "100%", background: "#fff", borderRadius: 12 }}
        aria-label={active ? "Golden 1 Center, section " + active.id + " highlighted" : "Golden 1 Center"}>
        <image href={(process.env.NEXT_PUBLIC_BASE_PATH || "") + "/photos/kings-map.png"} width="1024" height="768" />
        {active && <g>
          <polygon points={active.points} fill="#ffda55" stroke="#26104f" strokeWidth="5" />
          <text x={active.x} y={active.y} fill="#201136" fontWeight="bold" fontSize={active.id === "121" ? 30 : 21}
            textAnchor="middle" dominantBaseline="central">{active.id}</text>
        </g>}
      </svg>
      <span style={{ fontSize: 13, color: "#ccc", lineHeight: 1.4 }}>
        {groups.reduce((n, group) => n + group.tickets.length, 0) === seats.length
          ? "Select a group to highlight its section. Exact rows and seats aren’t shown on the map."
          : "Highlights are available for sections 1, 2 and 121 only."}
      </span>
      {groups.map(group => {
        const chosen = active === group;
        return (
          <button key={group.key} type="button" aria-pressed={chosen} onClick={() => select(group.key)}
            style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "12px 14px", borderRadius: 10, color: "white", textAlign: "left",
              background: chosen ? "#392c49" : "#272727", border: "1px solid " + (chosen ? "#ffda55" : "#444") }}>
            <span style={{ display: "grid", gap: 4 }}>
              <strong>Section {group.id} · Row {group.tickets[0].Row}</strong>
              <span style={{ fontSize: 14, color: "#ddd" }}>
                {group.tickets.length === 1 ? "Seat" : "Seats"} {group.tickets.map(ticket => ticket.Seat).join(", ")}
              </span>
            </span>
            {chosen && <CheckCircle2 size={21} color="#ffda55" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}
