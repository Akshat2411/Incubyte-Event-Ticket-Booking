
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import Login from "../pages/Login";

const mocks = vi.hoisted(() => ({
  login: vi.fn()
}));

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    login: mocks.login,
    user: null
  })
}));

function renderLogin() {
  return render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe("Login Page", () => {

  it("renders the email and password fields", () => {

    const { container } = renderLogin();

    expect(
      container.querySelector('input[type="email"]')
    ).toBeInTheDocument();

    expect(
      container.querySelector('input[type="password"]')
    ).toBeInTheDocument();

  });

  it("does not submit an empty login form", async () => {

    const user = userEvent.setup();
    const { container } = renderLogin();

    await user.click(
      container.querySelector('button[type="submit"]')
    );

    expect(mocks.login).not.toHaveBeenCalled();

  });

  it("submits valid login credentials", async () => {

    const user = userEvent.setup();

    mocks.login.mockResolvedValue({
      id: 1,
      name: "Test User",
      role: "user"
    });

    const { container } = renderLogin();

    await user.type(
      container.querySelector('input[type="email"]'),
      "test@example.com"
    );

    await user.type(
      container.querySelector('input[type="password"]'),
      "Test@12345"
    );

    await user.click(
      container.querySelector('button[type="submit"]')
    );

    await waitFor(() => {
      expect(mocks.login).toHaveBeenCalledWith(
        "test@example.com",
        "Test@12345"
      );
    });

  });

  it("displays an error for invalid credentials", async () => {

    const user = userEvent.setup();

    mocks.login.mockRejectedValue({
      response: {
        data: {
          detail: "Invalid email or password"
        }
      }
    });

    const { container } = renderLogin();

    await user.type(
      container.querySelector('input[type="email"]'),
      "test@example.com"
    );

    await user.type(
      container.querySelector('input[type="password"]'),
      "WrongPassword"
    );

    await user.click(
      container.querySelector('button[type="submit"]')
    );

    expect(
      await screen.findByText("Invalid email or password")
    ).toBeInTheDocument();

  });

});
