import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

const mockLogin = jest.fn();
const mockRegister = jest.fn();
const mockLoginAsGuest = jest.fn();
jest.mock("@/components/auth-context", () => ({
  useAuth: () => ({
    login: mockLogin,
    register: mockRegister,
    loginAsGuest: mockLoginAsGuest,
    user: null,
    loading: false,
  }),
}));

import LoginPage from "@/app/login/page";

describe("LoginPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the login form", () => {
    render(<LoginPage />);
    expect(screen.getByText("Welcome Back")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your password")).toBeInTheDocument();
  });

  it("has Sign In and Create Account tabs", () => {
    render(<LoginPage />);
    expect(screen.getByRole("tab", { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /create account/i })).toBeInTheDocument();
  });

  it("shows name field when Create Account tab is active", async () => {
    render(<LoginPage />);
    const createTab = screen.getByRole("tab", { name: /create account/i });
    await userEvent.click(createTab);
    expect(screen.getByPlaceholderText("Enter your full name")).toBeInTheDocument();
  });

  it("calls login on form submit", async () => {
    mockLogin.mockResolvedValue({ onboarding_completed: true });
    render(<LoginPage />);

    await userEvent.type(screen.getByPlaceholderText("Enter your email"), "test@test.com");
    await userEvent.type(screen.getByPlaceholderText("Enter your password"), "password123");
    fireEvent.submit(screen.getByRole("form"));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith("test@test.com", "password123");
    });
  });

  it("redirects to dashboard after login when onboarding completed", async () => {
    mockLogin.mockResolvedValue({ onboarding_completed: true });
    render(<LoginPage />);

    await userEvent.type(screen.getByPlaceholderText("Enter your email"), "test@test.com");
    await userEvent.type(screen.getByPlaceholderText("Enter your password"), "password123");
    fireEvent.submit(screen.getByRole("form"));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("redirects to onboarding after login when not completed", async () => {
    mockLogin.mockResolvedValue({ onboarding_completed: false });
    render(<LoginPage />);

    await userEvent.type(screen.getByPlaceholderText("Enter your email"), "test@test.com");
    await userEvent.type(screen.getByPlaceholderText("Enter your password"), "password123");
    fireEvent.submit(screen.getByRole("form"));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/onboarding");
    });
  });

  it("calls register on create account submit", async () => {
    mockRegister.mockResolvedValue({ onboarding_completed: false });
    render(<LoginPage />);

    const createTab = screen.getByRole("tab", { name: /create account/i });
    await userEvent.click(createTab);

    await userEvent.type(screen.getByPlaceholderText("Enter your full name"), "Test User");
    await userEvent.type(screen.getByPlaceholderText("Enter your email"), "new@test.com");
    await userEvent.type(screen.getByPlaceholderText("Enter your password"), "password123");
    fireEvent.submit(screen.getByRole("form"));

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith("Test User", "new@test.com", "password123");
    });
  });

  it("displays error message on failed login", async () => {
    mockLogin.mockRejectedValue(new Error("Invalid email or password"));
    render(<LoginPage />);

    await userEvent.type(screen.getByPlaceholderText("Enter your email"), "test@test.com");
    await userEvent.type(screen.getByPlaceholderText("Enter your password"), "wrong");
    fireEvent.submit(screen.getByRole("form"));

    await waitFor(() => {
      expect(screen.getByText("Invalid email or password")).toBeInTheDocument();
    });
  });

  it("calls loginAsGuest when Continue as Guest is clicked", async () => {
    mockLoginAsGuest.mockResolvedValue({ onboarding_completed: false });
    render(<LoginPage />);

    const guestBtn = screen.getByRole("button", { name: /continue as guest/i });
    await userEvent.click(guestBtn);

    await waitFor(() => {
      expect(mockLoginAsGuest).toHaveBeenCalled();
    });
  });

  it("has password visibility toggle", async () => {
    render(<LoginPage />);
    const passwordInput = screen.getByPlaceholderText("Enter your password");
    expect(passwordInput).toHaveAttribute("type", "password");

    const toggleBtn = screen.getByLabelText("Toggle password visibility");
    await userEvent.click(toggleBtn);
    expect(passwordInput).toHaveAttribute("type", "text");
  });

  it("has proper accessibility attributes", () => {
    render(<LoginPage />);
    expect(screen.getByRole("form")).toBeInTheDocument();
    expect(screen.getByRole("tablist")).toBeInTheDocument();
  });
});
