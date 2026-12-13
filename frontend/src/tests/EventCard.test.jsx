
import { describe, it, expect, vi } from "vitest";

import {
  render,
  screen
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import EventCard from "../components/EventCard";


const sampleEvent = {
  id: 1,
  event_code: "EVT001",
  name: "Delhi Music Festival",
  venue: "New Delhi",
  category: "Music",
  event_datetime: "2027-12-25T12:30:00Z",
  ticket_price: "500.00",
  available_seats: 100
};


describe("EventCard Component", () => {

  it("displays the event name", () => {

    render(
      <EventCard
        event={sampleEvent}
        onBook={vi.fn()}
      />
    );

    expect(
      screen.getByText("Delhi Music Festival")
    ).toBeInTheDocument();

  });


  it("displays the event venue", () => {

    render(
      <EventCard
        event={sampleEvent}
        onBook={vi.fn()}
      />
    );

    expect(
      screen.getByText("New Delhi")
    ).toBeInTheDocument();

  });


  it("displays the event category", () => {

    render(
      <EventCard
        event={sampleEvent}
        onBook={vi.fn()}
      />
    );

    expect(
      screen.getByText("Music", { exact: true })
    ).toBeInTheDocument();

  });


  it("enables booking when seats are available", () => {

    render(
      <EventCard
        event={sampleEvent}
        onBook={vi.fn()}
      />
    );

    expect(
      screen.getByRole("button")
    ).toBeEnabled();

  });


  it("disables booking when the event is sold out", () => {

    const soldOutEvent = {
      ...sampleEvent,
      available_seats: 0
    };

    render(
      <EventCard
        event={soldOutEvent}
        onBook={vi.fn()}
      />
    );

    expect(
      screen.getByRole("button")
    ).toBeDisabled();

  });


  it("calls the booking function when clicked", async () => {

    const user = userEvent.setup();

    const mockBooking = vi.fn();

    render(
      <EventCard
        event={sampleEvent}
        onBook={mockBooking}
      />
    );

    await user.click(
      screen.getByRole("button")
    );

    expect(mockBooking).toHaveBeenCalledTimes(1);

    expect(mockBooking).toHaveBeenCalledWith(
      sampleEvent
    );

  });

});
