import { ArrowLeft, Info, CopyPlus } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { showLayer } from "./dialog-history";
import { kingsShow } from "./kings";
import type { Seat } from "./tickets";
import "./lounge-perks.css";

export function hasLounge(showId: string, seat: Seat) {
  return showId === kingsShow.id && (seat.Section === "1" || seat.Section === "2");
}

function LoungeIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 20h22M4 20v-3m8 3v-3M4 9V5h8v4M2 9h3v5h6V9h3v8H2zM16 12h7m-4 0v8m-2-13h4l-1 3h-2zM19 10v2" />
    </svg>
  );
}

function LoungeDetails({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => showLayer(dialog.current!), []);
  return createPortal(
    <dialog ref={dialog} aria-label="Red Hawk Lounge" className="loungeDetails" onClose={event => { if (!event.currentTarget.open) close(); }}
      onKeyDown={event => event.stopPropagation()}>
      <header>
        <button aria-label="Back to tickets" onClick={() => dialog.current?.close()}><ArrowLeft size={20} /></button>
        Red Hawk Lounge
      </header>
      <div>
        <h2>Ticket Perks? Tell Me More.</h2>
        <p>Your selected tickets offer exclusive access or other benefits to make your event even more unforgettable. Check out the special perks included below.</p>
        <section>
          <h3><LoungeIcon size={24} /> Red Hawk Lounge</h3>
          <p>Access to Red Hawk Lounge. Includes F&amp;B.</p>
        </section>
      </div>
    </dialog>, document.body,
  );
}

export function LoungePerks() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="loungePerks" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <strong><CopyPlus size={20} aria-hidden="true" /> Perks Included <Info size={18} aria-hidden="true" /></strong>
        <span><LoungeIcon size={12} /> RED HAWK LOUNGE</span>
      </button>
      {open && <LoungeDetails close={() => setOpen(false)} />}
    </>
  );
}
