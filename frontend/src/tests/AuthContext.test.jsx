
import {
  describe,
  it,
  expect,
  vi,
  beforeEach
} from "vitest";

import {
  renderHook,
  act,
  waitFor
} from "@testing-library/react";

import {
  AuthProvider,
  useAuth
} from "../context/AuthContext";

import {
  loginUser,
  registerUser,
  getProfile
} from "../api";


vi.mock("../api", () => ({
  loginUser: vi.fn(),
  registerUser: vi.fn(),
  getProfile: vi.fn()
}));


const sampleUser = {
  id: 1,
  name: "Test User",
  email: "test@example.com",
  role: "user"
};


const adminUser = {
  ...sampleUser,
  role: "admin"
};


function wrapper({ children }) {

  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );

}


async function renderAuth() {

  const hook = renderHook(
    () => useAuth(),
    { wrapper }
  );

  await waitFor(() => {
    expect(hook.result.current.loading).toBe(false);
  });

  return hook;

}


beforeEach(() => {

  vi.resetAllMocks();
  localStorage.clear();

});


describe("Authentication Context", () => {


  it("starts with no authenticated user", async () => {

    const { result } = await renderAuth();

    expect(result.current.user).toBeNull();

    expect(result.current.isAdmin).toBe(false);

  });


  it("logs in a user successfully", async () => {

    loginUser.mockResolvedValue({
      data: {
        access_token: "sample-token",
        token_type: "bearer"
      }
    });

    getProfile.mockResolvedValue({
      data: sampleUser
    });

    const { result } = await renderAuth();

    await act(async () => {

      await result.current.login(
        "test@example.com",
        "Test@12345"
      );

    });

    expect(result.current.user).toEqual(sampleUser);

    expect(
      localStorage.getItem("token")
    ).toBe("sample-token");

  });


  it("recognizes an administrator", async () => {

    localStorage.setItem(
      "token",
      "admin-token"
    );

    getProfile.mockResolvedValue({
      data: adminUser
    });

    const { result } = await renderAuth();

    expect(result.current.isAdmin).toBe(true);

    expect(result.current.user).toEqual(adminUser);

  });


  it("restores an existing login session", async () => {

    localStorage.setItem(
      "token",
      "existing-token"
    );

    getProfile.mockResolvedValue({
      data: sampleUser
    });

    const { result } = await renderAuth();

    expect(getProfile).toHaveBeenCalled();

    expect(result.current.user).toEqual(sampleUser);

  });


  it("removes an invalid session token", async () => {

    localStorage.setItem(
      "token",
      "invalid-token"
    );

    getProfile.mockRejectedValue(
      new Error("Invalid token")
    );

    const { result } = await renderAuth();

    expect(result.current.user).toBeNull();

    expect(
      localStorage.getItem("token")
    ).toBeNull();

  });


  it("logs out the authenticated user", async () => {

    localStorage.setItem(
      "token",
      "sample-token"
    );

    getProfile.mockResolvedValue({
      data: sampleUser
    });

    const { result } = await renderAuth();

    act(() => {

      result.current.logout();

    });

    expect(result.current.user).toBeNull();

    expect(
      localStorage.getItem("token")
    ).toBeNull();

  });


  it("registers a new user", async () => {

    registerUser.mockResolvedValue({
      data: sampleUser
    });

    const { result } = await renderAuth();

    await act(async () => {

      await result.current.register(
        "Test User",
        "test@example.com",
        "Test@12345"
      );

    });

    expect(registerUser).toHaveBeenCalledWith({
      name: "Test User",
      email: "test@example.com",
      password: "Test@12345"
    });

  });


  it("handles failed login attempts", async () => {

    loginUser.mockRejectedValue(
      new Error("Invalid credentials")
    );

    const { result } = await renderAuth();

    await act(async () => {

      await expect(
        result.current.login(
          "test@example.com",
          "WrongPassword"
        )
      ).rejects.toThrow("Invalid credentials");

    });

    expect(result.current.user).toBeNull();

    expect(
      localStorage.getItem("token")
    ).toBeNull();

  });


});
