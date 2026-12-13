
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Ticket,
  CalendarDays,
  CheckCircle,
  XCircle,
  IndianRupee,
  MapPin,
  ArrowRight
} from "lucide-react";

import Navbar from "../components/Navbar";

import {
  getMyBookings,
  cancelBooking,
  getEvents
} from "../api";


export default function MyBookings() {

  const [bookings, setBookings] = useState([]);
  const [events, setEvents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState(null);


  async function loadBookings() {

    setLoading(true);
    setError("");

    try {

      const bookingResponse = await getMyBookings();

      setBookings(bookingResponse.data);

      try {

        const eventResponse = await getEvents();

        setEvents(eventResponse.data);

      } catch {

        setEvents([]);

      }

    } catch {

      setError("Unable to load your bookings.");

    } finally {

      setLoading(false);

    }

  }


  useEffect(() => {
    loadBookings();
  }, []);


  async function handleCancel(booking) {

    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    setBusy(booking.id);
    setError("");
    setSuccess("");

    try {

      await cancelBooking(booking.id);

      await loadBookings();

      setSuccess(
        "Booking cancelled successfully. Seats have been restored."
      );

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to cancel booking."
      );

    } finally {

      setBusy(null);

    }

  }


  const confirmedBookings = bookings.filter(
    booking => booking.status === "confirmed"
  );


  const cancelledBookings = bookings.filter(
    booking => booking.status === "cancelled"
  );


  const totalTickets = confirmedBookings.reduce(
    (total, booking) => total + booking.tickets,
    0
  );


  const totalAmount = confirmedBookings.reduce(
    (total, booking) => total + Number(booking.total_price),
    0
  );


  const filteredBookings = bookings.filter(
    booking => filter === "all" || booking.status === filter
  );


  return (

    <div className="min-h-screen bg-[#0b1020] text-white">

      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">

        <div className="mb-10">

          <div className="flex items-center gap-3">

            <Ticket
              size={36}
              className="text-violet-400"
            />

            <h1 className="text-3xl md:text-4xl font-bold">
              My Bookings
            </h1>

          </div>

          <p className="text-slate-400 mt-3">
            View and manage all your event reservations.
          </p>

        </div>


        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">

          <div className="bg-[#171d30] border border-slate-800 p-6 rounded-2xl">

            <CheckCircle
              className="text-emerald-400 mb-4"
              size={28}
            />

            <p className="text-slate-400">
              Confirmed Bookings
            </p>

            <h2 className="text-3xl font-bold mt-2">
              {confirmedBookings.length}
            </h2>

          </div>


          <div className="bg-[#171d30] border border-slate-800 p-6 rounded-2xl">

            <Ticket
              className="text-violet-400 mb-4"
              size={28}
            />

            <p className="text-slate-400">
              Confirmed Tickets
            </p>

            <h2 className="text-3xl font-bold mt-2">
              {totalTickets}
            </h2>

          </div>


          <div className="bg-[#171d30] border border-slate-800 p-6 rounded-2xl">

            <XCircle
              className="text-red-400 mb-4"
              size={28}
            />

            <p className="text-slate-400">
              Cancelled Bookings
            </p>

            <h2 className="text-3xl font-bold mt-2">
              {cancelledBookings.length}
            </h2>

          </div>


          <div className="bg-[#171d30] border border-slate-800 p-6 rounded-2xl">

            <IndianRupee
              className="text-orange-400 mb-4"
              size={28}
            />

            <p className="text-slate-400">
              Confirmed Booking Value
            </p>

            <h2 className="text-3xl font-bold mt-2">
              ₹{totalAmount.toLocaleString("en-IN")}
            </h2>

          </div>

        </div>


        <div className="flex flex-wrap gap-3 mb-8">

          {["all", "confirmed", "cancelled"].map(item => (

            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`px-5 py-3 rounded-xl capitalize font-medium ${
                filter === item
                  ? "bg-violet-600 text-white"
                  : "bg-[#171d30] text-slate-400 hover:text-white"
              }`}
            >
              {item === "all" ? "All Bookings" : item}
            </button>

          ))}

        </div>


        {error && (

          <div
            role="alert"
            className="bg-red-500/10 text-red-400 p-4 rounded-xl mb-6"
          >
            {error}
          </div>

        )}


        {success && (

          <div
            role="status"
            className="bg-emerald-500/10 text-emerald-400 p-4 rounded-xl mb-6"
          >
            {success}
          </div>

        )}


        {loading ? (

          <p className="text-center text-slate-400 py-16">
            Loading your bookings...
          </p>

        ) : filteredBookings.length === 0 ? (

          <div className="bg-[#171d30] border border-slate-800 rounded-2xl p-12 text-center">

            <Ticket
              size={55}
              className="mx-auto text-violet-400 mb-5"
            />

            <h2 className="text-xl font-bold">
              No bookings found
            </h2>

            <p className="text-slate-400 mt-3">
              Explore upcoming events and book your tickets.
            </p>

            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-violet-600 px-6 py-3 rounded-xl mt-6"
            >
              Explore Events
              <ArrowRight size={18} />
            </Link>

          </div>

        ) : (

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {filteredBookings.map(booking => {

              const event = events.find(
                item => item.id === booking.event_id
              );

              const isConfirmed =
                booking.status === "confirmed";

              const eventStarted = event
                ? new Date(event.event_datetime) <= new Date()
                : false;


              return (

                <article
                  key={booking.id}
                  className="bg-[#171d30] border border-slate-800 rounded-2xl overflow-hidden"
                >

                  <div className="bg-gradient-to-r from-violet-900 to-indigo-900 p-6">

                    <div className="flex items-center justify-between gap-3">

                      <Ticket size={32} />

                      <span
                        className={`px-3 py-1 rounded-full text-sm capitalize ${
                          isConfirmed
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-red-500/20 text-red-300"
                        }`}
                      >
                        {booking.status}
                      </span>

                    </div>

                    <h2 className="text-2xl font-bold mt-4">

                      {event?.name ||
                        `Event #${booking.event_id}`}

                    </h2>

                    <p className="text-violet-200 text-sm mt-2">
                      Booking #{booking.id}
                    </p>

                  </div>


                  <div className="p-6 space-y-4">

                    {event && (

                      <>

                        <div className="flex items-center gap-2 text-slate-400 text-sm">
                          <MapPin size={18} />
                          {event.venue}
                        </div>

                        <div className="flex items-center gap-2 text-slate-400 text-sm">

                          <CalendarDays size={18} />

                          {new Date(
                            event.event_datetime
                          ).toLocaleString("en-IN")}

                        </div>

                      </>

                    )}


                    <div className="grid grid-cols-2 gap-4">

                      <div className="bg-[#0b1020] p-4 rounded-xl">

                        <p className="text-slate-400 text-sm">
                          Tickets
                        </p>

                        <h3 className="text-2xl font-bold mt-1">
                          {booking.tickets}
                        </h3>

                      </div>


                      <div className="bg-[#0b1020] p-4 rounded-xl">

                        <p className="text-slate-400 text-sm">
                          Total Price
                        </p>

                        <h3 className="text-2xl font-bold text-violet-400 mt-1">
                          ₹{Number(
                            booking.total_price
                          ).toLocaleString("en-IN")}
                        </h3>

                      </div>

                    </div>


                    <div className="border-t border-slate-700 pt-4">

                      <p className="text-sm text-slate-400">

                        Booked on:{" "}

                        {new Date(
                          booking.booking_datetime
                        ).toLocaleString("en-IN")}

                      </p>

                    </div>


                    {isConfirmed && !eventStarted ? (

                      <button
                        disabled={busy !== null}
                        onClick={() => handleCancel(booking)}
                        className="w-full border border-red-500/40 text-red-400 hover:bg-red-500/10 disabled:opacity-50 py-3 rounded-xl flex items-center justify-center gap-2"
                      >

                        <XCircle size={18} />

                        {busy === booking.id
                          ? "Cancelling..."
                          : "Cancel Booking"}

                      </button>

                    ) : (

                      <p className="text-center text-sm text-slate-400 py-3">

                        {isConfirmed
                          ? "Event has already started"
                          : "This booking has been cancelled"}

                      </p>

                    )}

                  </div>

                </article>

              );

            })}

          </div>

        )}

      </main>

    </div>

  );

}
