
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  CalendarDays,
  Ticket,
  X,
  Users
} from "lucide-react";

import Navbar from "../components/Navbar";

import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addSeats
} from "../api";


const emptyForm = {
  event_code: "",
  name: "",
  venue: "",
  category: "",
  event_datetime: "",
  ticket_price: "",
  available_seats: ""
};


function localDateTime(value) {
  const date = new Date(value);

  return new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 16);
}


function errorMessage(error) {

  const detail = error.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail.map(item => item.msg).join(", ");
  }

  return "Something went wrong. Please try again.";
}


export default function Admin() {

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const [form, setForm] = useState(emptyForm);

  const [seatEvent, setSeatEvent] = useState(null);
  const [seatCount, setSeatCount] = useState(1);

  const [busy, setBusy] = useState(false);


  async function loadEvents() {

    setLoading(true);

    try {

      const response = await getEvents();
      setEvents(response.data);

    } catch (err) {

      setError(errorMessage(err));

    } finally {

      setLoading(false);

    }

  }


  useEffect(() => {
    loadEvents();
  }, []);


  function openCreateForm() {

    setEditingEvent(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);

  }


  function openEditForm(event) {

    setEditingEvent(event);

    setForm({
      event_code: event.event_code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      event_datetime: localDateTime(event.event_datetime),
      ticket_price: event.ticket_price,
      available_seats: event.available_seats
    });

    setError("");
    setSuccess("");
    setShowForm(true);

  }


  function changeForm(e) {

    setForm(previous => ({
      ...previous,
      [e.target.name]: e.target.value
    }));

  }


  async function handleSubmit(e) {

    e.preventDefault();

    setBusy(true);
    setError("");
    setSuccess("");

    try {

      const data = {
        ...form,
        event_datetime: new Date(
          form.event_datetime
        ).toISOString(),
        ticket_price: Number(form.ticket_price),
        available_seats: Number(form.available_seats)
      };

      if (editingEvent) {

        await updateEvent(editingEvent.id, data);
        setSuccess("Event updated successfully.");

      } else {

        await createEvent(data);
        setSuccess("Event created successfully.");

      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingEvent(null);

      await loadEvents();

    } catch (err) {

      setError(errorMessage(err));

    } finally {

      setBusy(false);

    }

  }


  async function handleDelete(event) {

    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.name}"?`
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {

      await deleteEvent(event.id);

      setSuccess("Event deleted successfully.");

      await loadEvents();

    } catch (err) {

      setError(errorMessage(err));

    } finally {

      setBusy(false);

    }

  }


  function openSeatsForm(event) {

    setSeatEvent(event);
    setSeatCount(1);
    setError("");
    setSuccess("");

  }


  async function handleAddSeats(e) {

    e.preventDefault();

    if (!Number.isInteger(seatCount) || seatCount < 1) {

      setError("Enter a positive whole number.");
      return;

    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {

      await addSeats(seatEvent.id, seatCount);

      setSuccess("Seats added successfully.");

      setSeatEvent(null);

      await loadEvents();

    } catch (err) {

      setError(errorMessage(err));

    } finally {

      setBusy(false);

    }

  }


  const totalSeats = events.reduce(
    (total, event) => total + event.available_seats,
    0
  );

  const soldOutEvents = events.filter(
    event => event.available_seats === 0
  ).length;


  const inputClass =
    "w-full bg-[#0b1020] border border-slate-700 rounded-xl px-4 py-3 mt-2 outline-none focus:border-violet-500 disabled:opacity-50";


  return (

    <div className="min-h-screen bg-[#0b1020] text-white">

      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">

        <div className="flex flex-wrap items-center justify-between gap-5 mb-10">

          <div>

            <div className="flex items-center gap-3">

              <ShieldCheck
                size={36}
                className="text-violet-400"
              />

              <h1 className="text-3xl md:text-4xl font-bold">
                Admin Dashboard
              </h1>

            </div>

            <p className="text-slate-400 mt-3">
              Manage events and ticket availability.
            </p>

          </div>

          <button
            onClick={openCreateForm}
            disabled={busy}
            className="bg-violet-600 hover:bg-violet-700 px-6 py-3 rounded-xl flex items-center gap-2 font-semibold"
          >
            <Plus size={20} />
            Create Event
          </button>

        </div>


        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">

          <div className="bg-[#171d30] border border-slate-800 p-6 rounded-2xl">

            <CalendarDays
              className="text-violet-400 mb-4"
              size={30}
            />

            <p className="text-slate-400">
              Upcoming Events
            </p>

            <h2 className="text-4xl font-bold mt-2">
              {events.length}
            </h2>

          </div>


          <div className="bg-[#171d30] border border-slate-800 p-6 rounded-2xl">

            <Users
              className="text-emerald-400 mb-4"
              size={30}
            />

            <p className="text-slate-400">
              Available Seats
            </p>

            <h2 className="text-4xl font-bold mt-2">
              {totalSeats}
            </h2>

          </div>


          <div className="bg-[#171d30] border border-slate-800 p-6 rounded-2xl">

            <Ticket
              className="text-orange-400 mb-4"
              size={30}
            />

            <p className="text-slate-400">
              Sold Out Events
            </p>

            <h2 className="text-4xl font-bold mt-2">
              {soldOutEvents}
            </h2>

          </div>

        </div>


        {error && !showForm && !seatEvent && (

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


        <section className="bg-[#171d30] border border-slate-800 rounded-2xl overflow-hidden">

          <div className="p-6 border-b border-slate-800">

            <h2 className="text-2xl font-bold">
              Manage Events
            </h2>

          </div>


          {loading ? (

            <p className="p-10 text-center text-slate-400">
              Loading events...
            </p>

          ) : events.length === 0 ? (

            <div className="p-12 text-center">

              <CalendarDays
                size={48}
                className="mx-auto text-violet-400 mb-4"
              />

              <h3 className="text-xl font-semibold">
                No upcoming events
              </h3>

              <p className="text-slate-400 mt-2">
                Create your first event to get started.
              </p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead className="bg-[#111728] text-slate-400 text-sm">

                  <tr>
                    <th className="p-4">Event</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Venue</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Seats</th>
                    <th className="p-4">Actions</th>
                  </tr>

                </thead>


                <tbody>

                  {events.map(event => (

                    <tr
                      key={event.id}
                      className="border-t border-slate-800 hover:bg-slate-800/30"
                    >

                      <td className="p-4">

                        <p className="font-semibold">
                          {event.name}
                        </p>

                        <p className="text-xs text-violet-400">
                          {event.event_code}
                        </p>

                      </td>

                      <td className="p-4 text-sm">
                        {event.category}
                      </td>

                      <td className="p-4 text-sm">
                        {event.venue}
                      </td>

                      <td className="p-4 text-sm">
                        {new Date(
                          event.event_datetime
                        ).toLocaleString("en-IN")}
                      </td>

                      <td className="p-4 text-violet-400">
                        ₹{Number(event.ticket_price).toLocaleString("en-IN")}
                      </td>

                      <td className="p-4 text-emerald-400">
                        {event.available_seats}
                      </td>

                      <td className="p-4">

                        <div className="flex items-center gap-2">

                          <button
                            title="Edit event"
                            aria-label={`Edit ${event.name}`}
                            disabled={busy}
                            onClick={() => openEditForm(event)}
                            className="bg-violet-500/10 text-violet-400 p-2 rounded-lg hover:bg-violet-500/20"
                          >
                            <Pencil size={18} />
                          </button>


                          <button
                            title="Add seats"
                            aria-label={`Add seats to ${event.name}`}
                            disabled={busy}
                            onClick={() => openSeatsForm(event)}
                            className="bg-emerald-500/10 text-emerald-400 p-2 rounded-lg hover:bg-emerald-500/20"
                          >
                            <Plus size={18} />
                          </button>


                          <button
                            title="Delete event"
                            aria-label={`Delete ${event.name}`}
                            disabled={busy}
                            onClick={() => handleDelete(event)}
                            className="bg-red-500/10 text-red-400 p-2 rounded-lg hover:bg-red-500/20"
                          >
                            <Trash2 size={18} />
                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </main>


      {showForm && (

        <div className="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center p-5">

          <form
            onSubmit={handleSubmit}
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-form-title"
            className="bg-[#171d30] border border-slate-700 rounded-2xl p-7 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >

            <div className="flex items-center justify-between mb-6">

              <h2
                id="event-form-title"
                className="text-2xl font-bold"
              >
                {editingEvent ? "Edit Event" : "Create Event"}
              </h2>

              <button
                type="button"
                aria-label="Close event form"
                disabled={busy}
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>

            </div>


            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <label className="text-sm">

                Event Code

                <input
                  name="event_code"
                  value={form.event_code}
                  onChange={changeForm}
                  placeholder="EVT001"
                  maxLength={50}
                  required
                  className={inputClass}
                />

              </label>


              <label className="text-sm">

                Event Name

                <input
                  name="name"
                  value={form.name}
                  onChange={changeForm}
                  placeholder="Music Festival"
                  maxLength={150}
                  required
                  className={inputClass}
                />

              </label>


              <label className="text-sm">

                Venue

                <input
                  name="venue"
                  value={form.venue}
                  onChange={changeForm}
                  placeholder="New Delhi"
                  maxLength={200}
                  required
                  className={inputClass}
                />

              </label>


              <label className="text-sm">

                Category

                <input
                  name="category"
                  value={form.category}
                  onChange={changeForm}
                  placeholder="Music"
                  maxLength={100}
                  required
                  className={inputClass}
                />

              </label>


              <label className="text-sm">

                Event Date and Time

                <input
                  type="datetime-local"
                  name="event_datetime"
                  value={form.event_datetime}
                  onChange={changeForm}
                  required
                  className={inputClass}
                />

              </label>


              <label className="text-sm">

                Ticket Price (₹)

                <input
                  type="number"
                  name="ticket_price"
                  value={form.ticket_price}
                  onChange={changeForm}
                  min="0"
                  max="99999999.99"
                  step="0.01"
                  required
                  className={inputClass}
                />

              </label>


              <label className="text-sm md:col-span-2">

                Available Seats

                <input
                  type="number"
                  name="available_seats"
                  value={form.available_seats}
                  onChange={changeForm}
                  min="0"
                  step="1"
                  disabled={Boolean(editingEvent)}
                  required
                  className={inputClass}
                />

                {editingEvent && (

                  <p className="text-slate-400 text-xs mt-2">
                    Use the Add Seats action to increase availability.
                  </p>

                )}

              </label>

            </div>


            {error && (

              <p role="alert" className="text-red-400 text-sm mt-5">
                {error}
              </p>

            )}


            <button
              type="submit"
              disabled={busy}
              className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-50 py-3 rounded-xl font-semibold mt-6"
            >

              {busy
                ? "Saving..."
                : editingEvent
                  ? "Update Event"
                  : "Create Event"}

            </button>

          </form>

        </div>

      )}


      {seatEvent && (

        <div className="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center p-5">

          <form
            onSubmit={handleAddSeats}
            role="dialog"
            aria-modal="true"
            aria-labelledby="seats-title"
            className="bg-[#171d30] border border-slate-700 rounded-2xl p-7 w-full max-w-md space-y-5"
          >

            <div className="flex items-center justify-between">

              <h2 id="seats-title" className="text-2xl font-bold">
                Add Seats
              </h2>

              <button
                type="button"
                aria-label="Close seats form"
                disabled={busy}
                onClick={() => setSeatEvent(null)}
              >
                <X />
              </button>

            </div>


            <p className="text-violet-400">
              {seatEvent.name}
            </p>

            <p className="text-slate-400">
              Current availability: {seatEvent.available_seats}
            </p>


            <label className="block text-sm">

              Additional Seats

              <input
                type="number"
                min="1"
                step="1"
                value={seatCount}
                onChange={e => setSeatCount(Number(e.target.value))}
                required
                className={inputClass}
              />

            </label>


            <div className="bg-[#0b1020] p-4 rounded-xl flex justify-between">

              <span>New availability</span>

              <strong className="text-emerald-400">
                {seatEvent.available_seats + seatCount}
              </strong>

            </div>


            {error && (

              <p role="alert" className="text-red-400 text-sm">
                {error}
              </p>

            )}


            <button
              type="submit"
              disabled={busy}
              className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-50 py-3 rounded-xl font-semibold"
            >
              {busy ? "Adding..." : "Add Seats"}
            </button>

          </form>

        </div>

      )}

    </div>

  );

}
