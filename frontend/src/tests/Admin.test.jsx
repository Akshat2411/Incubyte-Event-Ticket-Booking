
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

import Admin from "../pages/Admin";

import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addSeats
} from "../api";


vi.mock("../api", () => ({
  getEvents: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
  addSeats: vi.fn()
}));


vi.mock("../components/Navbar", () => ({
  default: () => <nav>EventHub</nav>
}));


vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    user: {
      id: 1,
      name: "Admin User",
      role: "admin"
    },
    isAdmin: true
  })
}));


const sampleEvent = {
  id: 1,
  event_code: "EVT001",
  name: "Delhi Music Festival",
  venue: "New Delhi",
  category: "Music",
  event_datetime: "2099-12-25T12:30:00Z",
  ticket_price: "500.00",
  available_seats: 100
};


function renderAdmin() {

  return render(
    <MemoryRouter>
      <Admin />
    </MemoryRouter>
  );

}


beforeEach(() => {

  vi.resetAllMocks();

  getEvents.mockResolvedValue({
    data: [sampleEvent]
  });

});


describe("Admin Dashboard", () => {


  it("loads events from the API", async () => {

    renderAdmin();

    await waitFor(() => {
      expect(getEvents).toHaveBeenCalled();
    });

    expect(
      await screen.findByText("Delhi Music Festival")
    ).toBeInTheDocument();

  });


  it("displays the existing event code", async () => {

    renderAdmin();

    expect(
      await screen.findByText("EVT001")
    ).toBeInTheDocument();

  });


  it("displays the event venue", async () => {

    renderAdmin();

    expect(
      await screen.findByText("New Delhi")
    ).toBeInTheDocument();

  });


  it("opens the event creation form", async () => {

    const user = userEvent.setup();

    const { container } = renderAdmin();

    await screen.findByText("Delhi Music Festival");

    await user.click(
      screen.getByRole("button", {
        name: /create event|add event|new event/i
      })
    );

    expect(
      container.querySelector(
        'input[type="datetime-local"]'
      )
    ).toBeInTheDocument();

    expect(createEvent).not.toHaveBeenCalled();

  });


  it("does not display an event when the API returns an empty list", async () => {

    getEvents.mockResolvedValue({
      data: []
    });

    renderAdmin();

    await waitFor(() => {
      expect(getEvents).toHaveBeenCalled();
    });

    expect(
      screen.queryByText("Delhi Music Festival")
    ).not.toBeInTheDocument();

  });


  it("displays multiple events", async () => {

    getEvents.mockResolvedValue({
      data: [
        sampleEvent,
        {
          ...sampleEvent,
          id: 2,
          event_code: "EVT002",
          name: "Technology Conference"
        }
      ]
    });

    renderAdmin();

    expect(
      await screen.findByText("Delhi Music Festival")
    ).toBeInTheDocument();

    expect(
      await screen.findByText("Technology Conference")
    ).toBeInTheDocument();

  });


});
