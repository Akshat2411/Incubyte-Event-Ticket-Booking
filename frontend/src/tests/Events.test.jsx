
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

import Events from "../pages/Events";

import {
  getEvents,
  searchEvents,
  bookTickets
} from "../api";


vi.mock("../api", () => ({
  getEvents: vi.fn(),
  searchEvents: vi.fn(),
  bookTickets: vi.fn()
}));


vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    user: {
      id: 1,
      name: "Test User",
      role: "user"
    },
    isAdmin: false
  })
}));


vi.mock("../components/Navbar", () => ({
  default: () => <nav>EventHub</nav>
}));


const musicEvent = {
  id: 1,
  event_code: "EVT001",
  name: "Delhi Music Festival",
  venue: "New Delhi",
  category: "Music",
  event_datetime: "2099-12-25T12:30:00Z",
  ticket_price: "500.00",
  available_seats: 100
};


const techEvent = {
  id: 2,
  event_code: "EVT002",
  name: "Technology Conference",
  venue: "Noida",
  category: "Technology",
  event_datetime: "2099-12-28T10:00:00Z",
  ticket_price: "1000.00",
  available_seats: 50
};


function renderEvents() {

  return render(
    <MemoryRouter>
      <Events />
    </MemoryRouter>
  );

}


beforeEach(() => {

  vi.resetAllMocks();

  getEvents.mockResolvedValue({
    data: [musicEvent, techEvent]
  });

  searchEvents.mockResolvedValue({
    data: [musicEvent]
  });

});


describe("Events Page", () => {


  it("fetches upcoming events", async () => {

    renderEvents();

    await waitFor(() => {
      expect(getEvents).toHaveBeenCalled();
    });

    expect(
      await screen.findByText("Delhi Music Festival")
    ).toBeInTheDocument();

  });


  it("displays multiple upcoming events", async () => {

    renderEvents();

    expect(
      await screen.findByText("Delhi Music Festival")
    ).toBeInTheDocument();

    expect(
      await screen.findByText("Technology Conference")
    ).toBeInTheDocument();

  });


  it("does not display event cards when no events exist", async () => {

    getEvents.mockResolvedValue({
      data: []
    });

    renderEvents();

    await waitFor(() => {
      expect(getEvents).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(
        screen.queryByText("Delhi Music Festival")
      ).not.toBeInTheDocument();

      expect(
        screen.queryByText("Technology Conference")
      ).not.toBeInTheDocument();
    });

  });


  it("disables booking for a sold-out event", async () => {

    getEvents.mockResolvedValue({
      data: [
        {
          ...musicEvent,
          available_seats: 0
        }
      ]
    });

    renderEvents();

    await screen.findByText("Delhi Music Festival");

    expect(
      screen.getByRole("button", {
        name: /sold out/i
      })
    ).toBeDisabled();

  });


  it("opens the booking form when book tickets is clicked", async () => {

    const user = userEvent.setup();

    const { container } = renderEvents();

    await screen.findByText("Delhi Music Festival");

    const bookingButtons = screen.getAllByRole(
      "button",
      {
        name: /book/i
      }
    );

    await user.click(bookingButtons[0]);

    expect(
      container.querySelector('input[type="number"]')
    ).toBeInTheDocument();

    expect(bookTickets).not.toHaveBeenCalled();

  });


  it("searches events by name", async () => {

    const user = userEvent.setup();

    const { container } = renderEvents();

    await screen.findByText("Technology Conference");

    const searchInput = Array.from(
      container.querySelectorAll("input")
    ).find(input =>
      /search/i.test(input.placeholder)
    );

    expect(searchInput).toBeDefined();

    await user.type(searchInput, "Music");

    await user.click(
      screen.getByRole("button", {
        name: /^search$/i
      })
    );

    await waitFor(() => {

      expect(searchEvents).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Music"
        })
      );

    });

    await waitFor(() => {

      expect(
        screen.queryByText("Technology Conference")
      ).not.toBeInTheDocument();

    });

    expect(
      screen.getByText("Delhi Music Festival")
    ).toBeInTheDocument();

  });


});
