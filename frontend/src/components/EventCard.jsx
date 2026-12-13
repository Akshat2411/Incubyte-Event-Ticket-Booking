
import {
  CalendarDays,
  MapPin,
  Ticket,
  Music,
  Mic,
  Laptop,
  Palette
} from "lucide-react";

export default function EventCard({ event, onBook }) {

  const category = event.category.toLowerCase();

  let EventIcon = CalendarDays;
  let gradient = "from-violet-900 to-indigo-700";

  if (category.includes("music")) {
    EventIcon = Music;
    gradient = "from-purple-900 to-fuchsia-700";
  } else if (category.includes("comedy")) {
    EventIcon = Mic;
    gradient = "from-orange-900 to-rose-700";
  } else if (category.includes("tech")) {
    EventIcon = Laptop;
    gradient = "from-blue-900 to-cyan-700";
  } else if (category.includes("art")) {
    EventIcon = Palette;
    gradient = "from-pink-900 to-purple-700";
  }

  const soldOut = event.available_seats === 0;

  return (

    <article className="bg-[#171d30] border border-slate-800 rounded-2xl overflow-hidden hover:border-violet-500/50 transition">

      <div className={`h-44 bg-gradient-to-br ${gradient} flex items-center justify-center relative`}>

        <EventIcon size={65} className="text-white/80" />

        <span className="absolute top-4 left-4 bg-black/30 px-3 py-1 rounded-full text-sm text-white">
          {event.category}
        </span>

      </div>

      <div className="p-6 space-y-4">

        <p className="text-xs text-violet-400">
          {event.event_code}
        </p>

        <h2 className="text-xl font-bold text-white">
          {event.name}
        </h2>

        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <MapPin size={17} />
          {event.venue}
        </div>

        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <CalendarDays size={17} />

          {new Date(event.event_datetime).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
          })}
        </div>

        <div className={`flex items-center gap-2 text-sm ${
          soldOut ? "text-red-400" : "text-emerald-400"
        }`}>
          <Ticket size={17} />

          {soldOut
            ? "Sold out"
            : `${event.available_seats} seats available`}
        </div>

        <div className="border-t border-slate-700 pt-4 flex items-center justify-between">

          <div>
            <p className="text-xs text-slate-400">
              Per ticket
            </p>

            <p className="text-2xl font-bold text-violet-400">
              ₹{Number(event.ticket_price).toLocaleString("en-IN")}
            </p>
          </div>

          <button
            disabled={soldOut}
            onClick={() => onBook(event)}
            className="bg-violet-600 hover:bg-violet-700 disabled:bg-slate-700 disabled:cursor-not-allowed px-5 py-3 rounded-xl font-medium text-white"
          >
            {soldOut ? "Sold Out" : "Book Now"}
          </button>

        </div>

      </div>

    </article>
  );
}
