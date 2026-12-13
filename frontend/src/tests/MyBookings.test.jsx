
import {
  describe,
  it,
  expect,
  vi,
  beforeEach
} from "vitest";

import {
  render,
  screen,
  waitFor
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { MemoryRouter } from "react-router-dom";

import MyBookings from "../pages/MyBookings";

import {
  getMyBookings,
  getEvents,
  cancelBooking
} from "../api";


// Mock backend API functions

vi.mock("../api", () => ({
  getMyBookings: vi.fn(),
  getEvents: vi.fn(),
  cancelBooking: vi.fn()
}));


// Mock Navbar

vi.mock("../components/Navbar", () => ({
  default: () => <nav>EventHub</nav>
}));


// Sample event

const sampleEvent = {
  id: 1,
  event_code: "EVT001",
  name: "Delhi Music Festival",
  venue: "New Delhi",
  category: "Music",
  event_datetime: "2099-12-25T12:30:00Z",
  ticket_price: "500.00",
  available_seats: 98
};


// Sample booking

const sampleBooking = {
  id: 1,
  user_id: 1,
  event_id: 1,
  tickets: 2,
  total_price: "1000.00",
  booking_datetime: "2026-12-12T10:00:00Z",
  status: "confirmed"
};


function renderPage() {

  return render(
    <MemoryRouter>
      <MyBookings />
    </MemoryRouter>
  );

}


beforeEach(() => {

  vi.resetAllMocks();

  getEvents.mockResolvedValue({
    data: [sampleEvent]
  });

  getMyBookings.mockResolvedValue({
    data: [sampleBooking]
  });

});


describe("My Bookings Page", () => {


  it("displays the page heading", async () => {

    renderPage();

    expect(
      screen.getByRole("heading", {
        name: "My Bookings",
        exact: true
      })
    ).toBeInTheDocument();

    await screen.findByText("Delhi Music Festival");

  });


  it("displays the empty booking message", async () => {

    getMyBookings.mockResolvedValue({
      data: []
    });

    renderPage();

    expect(
      await screen.findByText("No bookings found")
    ).toBeInTheDocument();

  });


  it("displays the booked event name", async () => {

    renderPage();

    expect(
      await screen.findByText("Delhi Music Festival")
    ).toBeInTheDocument();

  });


  it("displays the confirmed booking status", async () => {

    renderPage();

    await screen.findByText("Delhi Music Festival");

    expect(
      screen.getByText("confirmed", {
        exact: true,
        selector: "span"
      })
    ).toBeInTheDocument();

  });


  it("allows cancellation of a confirmed booking", async () => {

    renderPage();

    expect(
      await screen.findByRole("button", {
        name: "Cancel Booking"
      })
    ).toBeEnabled();

  });


  it("does not allow cancellation of an already cancelled booking", async () => {

    getMyBookings.mockResolvedValue({
      data: [
        {
          ...sampleBooking,
          status: "cancelled"
        }
      ]
    });

    renderPage();

    expect(
      await screen.findByText(
        "This booking has been cancelled"
      )
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Cancel Booking"
      })
    ).not.toBeInTheDocument();

  });


  it("cancels a booking successfully", async () => {

    const user = userEvent.setup();

    const confirmSpy = vi
      .spyOn(window, "confirm")
      .mockReturnValue(true);

    try {

      cancelBooking.mockResolvedValue({
        data: {
          ...sampleBooking,
          status: "cancelled"
        }
      });

      getMyBookings
        .mockResolvedValueOnce({
          data: [sampleBooking]
        })
        .mockResolvedValueOnce({
          data: [
            {
              ...sampleBooking,
              status: "cancelled"
            }
          ]
        });

      renderPage();

      const cancelButton =
        await screen.findByRole("button", {
          name: "Cancel Booking"
        });

      await user.click(cancelButton);

      await waitFor(() => {

        expect(cancelBooking)
          .toHaveBeenCalledWith(1);

      });

      expect(
        await screen.findByText(
          "Booking cancelled successfully. Seats have been restored."
        )
      ).toBeInTheDocument();

      expect(
        await screen.findByText(
          "This booking has been cancelled"
        )
      ).toBeInTheDocument();

    } finally {

      confirmSpy.mockRestore();

    }

  });


  it("displays an error when bookings cannot be loaded", async () => {

    getMyBookings.mockRejectedValue(
      new Error("Network error")
    );

    renderPage();

    expect(
      await screen.findByText(
        "Unable to load your bookings."
      )
    ).toBeInTheDocument();

  });


});
