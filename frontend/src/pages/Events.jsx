
import { useEffect, useState } from "react";
import {
  Search,
  CalendarDays,
  SlidersHorizontal,
  X,
  Ticket
} from "lucide-react";

import {
  getEvents,
  searchEvents,
  bookTickets
} from "../api";

import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import EventCard from "../components/EventCard";

const initialFilters = {
  name: "",
  venue: "",
  category: "",
  min_price: "",
  max_price: "",
  start_date: "",
  end_date: ""
};

export default function Events() {

  const { user } = useAuth();

  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showFilters, setShowFilters] = useState(false);

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingError, setBookingError] = useState("");


  async function loadEvents() {

    setLoading(true);
    setError("");

    try {

      const response = await getEvents();
      setEvents(response.data);

    } catch {

      setError("Unable to load events. Please try again.");

    } finally {

      setLoading(false);

    }

  }


  useEffect(() => {
    loadEvents();
  }, []);


  function changeFilter(e) {

    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });

  }


  async function handleSearch(e) {

    e.preventDefault();

    setLoading(true);
    setError("");

    try {

      const params = Object.fromEntries(
        Object.entries(filters).filter(
          ([, value]) => value !== ""
        )
      );

      if (params.start_date) {
        params.start_date = new Date(
          params.start_date
        ).toISOString();
      }

      if (params.end_date) {
        params.end_date = new Date(
          params.end_date
        ).toISOString();
      }

      const response = await searchEvents(params);

      setEvents(response.data);

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to search events."
      );

    } finally {

      setLoading(false);

    }

  }


  function clearFilters() {

    setFilters(initialFilters);
    loadEvents();

  }


  function openBooking(event) {

    setSelectedEvent(event);
    setTickets(1);
    setBookingError("");
    setSuccess("");

  }


  async function confirmBooking(e) {

    e.preventDefault();

    if (
      !Number.isInteger(tickets) ||
      tickets < 1 ||
      tickets > selectedEvent.available_seats
    ) {
      setBookingError("Please enter a valid ticket quantity.");
      return;
    }

    setBookingBusy(true);
    setBookingError("");

    try {

      await bookTickets(selectedEvent.id, tickets);

      setSuccess("Your tickets have been booked successfully!");

      setSelectedEvent(null);

      await loadEvents();

    } catch (err) {

      const detail = err.response?.data?.detail;

      setBookingError(
        typeof detail === "string"
          ? detail
          : "Booking failed. Please try again."
      );

    } finally {

      setBookingBusy(false);

    }

  }


  const inputClass =
    "w-full bg-[#0b1020] border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-violet-500";


  return (

    <div className="min-h-screen bg-[#0b1020] text-white">

      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">

        <section className="bg-gradient-to-br from-[#211044] to-[#111827] border border-violet-900/50 rounded-3xl p-8 md:p-12 mb-10">

          <p className="text-violet-400 font-medium mb-4">
            Welcome, {user?.name}
          </p>

          <h1 className="text-4xl md:text-6xl font-bold leading-tight">
            Discover. Book.
            <br />
            <span className="text-violet-400">
              Experience.
            </span>
          </h1>

          <p className="text-slate-400 mt-5 max-w-xl">
            Explore exciting events, discover new experiences
            and book your next unforgettable moment.
          </p>

        </section>


        <form
          onSubmit={handleSearch}
          className="bg-[#171d30] border border-slate-800 rounded-2xl p-5 mb-8"
        >

          <div className="flex flex-col md:flex-row gap-3">

            <div className="relative flex-1">

              <Search
                size={20}
                className="absolute left-4 top-4 text-slate-400"
              />

              <input
                name="name"
                aria-label="Search event name"
                value={filters.name}
                onChange={changeFilter}
                placeholder="Search events..."
                className={`${inputClass} pl-12`}
              />

            </div>

            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center gap-2 bg-slate-800 px-5 py-3 rounded-xl"
            >
              <SlidersHorizontal size={18} />
              Filters
            </button>

            <button
              type="submit"
              className="bg-violet-600 hover:bg-violet-700 px-7 py-3 rounded-xl font-medium"
            >
              Search
            </button>

          </div>


          {showFilters && (

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">

              <label>
                <span className="text-sm text-slate-400">Venue</span>
                <input
                  name="venue"
                  value={filters.venue}
                  onChange={changeFilter}
                  placeholder="Enter venue"
                  className={inputClass}
                />
              </label>

              <label>
                <span className="text-sm text-slate-400">Category</span>
                <input
                  name="category"
                  value={filters.category}
                  onChange={changeFilter}
                  placeholder="Music, comedy, tech..."
                  className={inputClass}
                />
              </label>

              <label>
                <span className="text-sm text-slate-400">Minimum price</span>
                <input
                  type="number"
                  name="min_price"
                  min="0"
                  step="0.01"
                  value={filters.min_price}
                  onChange={changeFilter}
                  className={inputClass}
                />
              </label>

              <label>
                <span className="text-sm text-slate-400">Maximum price</span>
                <input
                  type="number"
                  name="max_price"
                  min="0"
                  step="0.01"
                  value={filters.max_price}
                  onChange={changeFilter}
                  className={inputClass}
                />
              </label>

              <label>
                <span className="text-sm text-slate-400">From date</span>
                <input
                  type="datetime-local"
                  name="start_date"
                  value={filters.start_date}
                  onChange={changeFilter}
                  className={inputClass}
                />
              </label>

              <label>
                <span className="text-sm text-slate-400">To date</span>
                <input
                  type="datetime-local"
                  name="end_date"
                  value={filters.end_date}
                  onChange={changeFilter}
                  className={inputClass}
                />
              </label>

            </div>

          )}

          <button
            type="button"
            onClick={clearFilters}
            className="text-violet-400 text-sm mt-4 hover:underline"
          >
            Clear all filters
          </button>

        </form>


        {error && (
          <div role="alert" className="bg-red-500/10 text-red-400 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {success && (
          <div role="status" className="bg-emerald-500/10 text-emerald-400 p-4 rounded-xl mb-6">
            {success}
          </div>
        )}


        <div className="flex items-center justify-between mb-6">

          <h2 className="text-2xl font-bold">
            Upcoming Events
          </h2>

          <span className="text-slate-400">
            {events.length} events found
          </span>

        </div>


        {loading ? (

          <p className="text-center text-slate-400 py-16">
            Loading events...
          </p>

        ) : events.length === 0 ? (

          <div className="bg-[#171d30] border border-slate-800 rounded-2xl p-12 text-center">

            <CalendarDays
              size={48}
              className="mx-auto text-violet-400 mb-4"
            />

            <h3 className="text-xl font-semibold">
              No events found
            </h3>

            <p className="text-slate-400 mt-2">
              Try changing your filters or check back later.
            </p>

          </div>

        ) : (

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {events.map((event) => (

              <EventCard
                key={event.id}
                event={event}
                onBook={openBooking}
              />

            ))}

          </div>

        )}

      </main>


      {selectedEvent && (

        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-5 z-[100]">

          <form
            onSubmit={confirmBooking}
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-title"
            className="bg-[#171d30] border border-slate-700 rounded-2xl p-7 w-full max-w-md space-y-5"
          >

            <div className="flex items-center justify-between">

              <h2 id="booking-title" className="text-2xl font-bold">
                Book Tickets
              </h2>

              <button
                type="button"
                aria-label="Close booking"
                disabled={bookingBusy}
                onClick={() => setSelectedEvent(null)}
              >
                <X />
              </button>

            </div>

            <div>
              <h3 className="text-lg text-violet-400">
                {selectedEvent.name}
              </h3>

              <p className="text-slate-400 text-sm">
                {selectedEvent.available_seats} seats available
              </p>
            </div>


            <label className="block">

              <span className="text-sm text-slate-400">
                Number of tickets
              </span>

              <input
                type="number"
                min="1"
                max={selectedEvent.available_seats}
                step="1"
                value={tickets}
                onChange={(e) => setTickets(Number(e.target.value))}
                required
                className={`${inputClass} mt-2`}
              />

            </label>


            <div className="bg-[#0b1020] p-4 rounded-xl flex justify-between">

              <span>Total price</span>

              <strong className="text-violet-400">
                ₹{(
                  Number(selectedEvent.ticket_price) * tickets
                ).toLocaleString("en-IN")}
              </strong>

            </div>


            {bookingError && (
              <p role="alert" className="text-red-400 text-sm">
                {bookingError}
              </p>
            )}


            <button
              type="submit"
              disabled={bookingBusy}
              className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-50 py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
            >

              <Ticket size={20} />

              {bookingBusy
                ? "Booking..."
                : "Confirm Booking"}

            </button>

          </form>

        </div>

      )}

    </div>
  );
}
