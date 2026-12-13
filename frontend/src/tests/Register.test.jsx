
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import Register from "../pages/Register";

const mocks = vi.hoisted(() => ({
  register: vi.fn()
}));

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    register: mocks.register,
    user: null
  })
}));

function renderRegister() {
  return render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>
  );
}

async function fillForm(user, container, confirmation) {

  await user.type(
    container.querySelector('input[type="text"]'),
    "Test User"
  );

  await user.type(
    container.querySelector('input[type="email"]'),
    "test@example.com"
  );

  const passwords = container.querySelectorAll(
    'input[type="password"]'
  );

  await user.type(passwords[0], "Test@12345");
  await user.type(passwords[1], confirmation);

}

beforeEach(() => {
  vi.resetAllMocks();
});

describe("Registration Page", () => {

  it("renders all registration fields", () => {

    const { container } = renderRegister();

    expect(
      container.querySelector('input[type="text"]')
    ).toBeInTheDocument();

    expect(
      container.querySelector('input[type="email"]')
    ).toBeInTheDocument();

    expect(
      container.querySelectorAll('input[type="password"]')
    ).toHaveLength(2);

  });

  it("does not submit an empty registration form", async () => {

    const user = userEvent.setup();
    const { container } = renderRegister();

    await user.click(
      container.querySelector('button[type="submit"]')
    );

    expect(mocks.register).not.toHaveBeenCalled();

  });

  it("rejects mismatched passwords", async () => {

    const user = userEvent.setup();
    const { container } = renderRegister();

    await fillForm(
      user,
      container,
      "DifferentPassword"
    );

    await user.click(
      container.querySelector('button[type="submit"]')
    );

    expect(mocks.register).not.toHaveBeenCalled();

  });

  it("submits valid registration details", async () => {

    const user = userEvent.setup();

    mocks.register.mockResolvedValue({});

    const { container } = renderRegister();

    await fillForm(
      user,
      container,
      "Test@12345"
    );

    await user.click(
      container.querySelector('button[type="submit"]')
    );

    await waitFor(() => {

      expect(mocks.register).toHaveBeenCalledWith(
        "Test User",
        "test@example.com",
        "Test@12345"
      );

    });

  });

});
