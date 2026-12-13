
import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});


// Automatically attach JWT token

api.interceptors.request.use((config) => {

  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;

});


// Authentication APIs

export const registerUser = (data) =>
  api.post("/auth/register", data);

export const loginUser = (data) =>
  api.post("/auth/login", data);

export const getProfile = () =>
  api.get("/auth/me");


// Event APIs

export const getEvents = () =>
  api.get("/events");

export const searchEvents = (filters) =>
  api.get("/events/search", {
    params: filters,
  });

export const createEvent = (data) =>
  api.post("/events", data);

export const updateEvent = (id, data) =>
  api.put(`/events/${id}`, data);

export const deleteEvent = (id) =>
  api.delete(`/events/${id}`);

export const addSeats = (id, seats) =>
  api.post(`/events/${id}/add-seats`, {
    seats,
  });


// Booking APIs

export const bookTickets = (id, tickets) =>
  api.post(`/events/${id}/book`, {
    tickets,
  });

export const getMyBookings = () =>
  api.get("/bookings/me");

export const cancelBooking = (id) =>
  api.post(`/bookings/${id}/cancel`);


// Export Axios instance

export default api;
