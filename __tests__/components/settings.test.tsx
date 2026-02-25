import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

const mockLogout = jest.fn().mockResolvedValue(undefined);
jest.mock("@/components/auth-context", () => ({
  useAuth: () => ({
    user: { id: 1, name: "Test User", email: "test@test.com" },
    logout: mockLogout,
  }),
}));

const mockSetTheme = jest.fn();
jest.mock("next-themes", () => ({
  useTheme: () => ({ theme: "light", setTheme: mockSetTheme }),
}));

import SettingsPage from "@/app/(protected)/settings/page";

describe("SettingsPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Storage.prototype.getItem = jest.fn(() => null);
    Storage.prototype.setItem = jest.fn();
  });

  it("renders settings page with title", () => {
    render(<SettingsPage />);
    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(screen.getByText("Manage your account and preferences")).toBeInTheDocument();
  });

  it("displays user profile information", () => {
    render(<SettingsPage />);
    expect(screen.getByText("Test User")).toBeInTheDocument();
    expect(screen.getByText("test@test.com")).toBeInTheDocument();
  });

  it("displays user initials avatar", () => {
    render(<SettingsPage />);
    expect(screen.getByText("TU")).toBeInTheDocument();
  });

  it("has theme toggle buttons", () => {
    render(<SettingsPage />);
    expect(screen.getByRole("button", { name: /light theme/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /dark theme/i })).toBeInTheDocument();
  });

  it("calls setTheme when dark button clicked", async () => {
    render(<SettingsPage />);
    const darkBtn = screen.getByRole("button", { name: /dark theme/i });
    await userEvent.click(darkBtn);
    expect(mockSetTheme).toHaveBeenCalledWith("dark");
  });

  it("calls setTheme when light button clicked", async () => {
    render(<SettingsPage />);
    const lightBtn = screen.getByRole("button", { name: /light theme/i });
    await userEvent.click(lightBtn);
    expect(mockSetTheme).toHaveBeenCalledWith("light");
  });

  it("has default view selector", () => {
    render(<SettingsPage />);
    const select = screen.getByLabelText("Default landing page");
    expect(select).toBeInTheDocument();
  });

  it("updates default view preference", async () => {
    render(<SettingsPage />);
    const select = screen.getByLabelText("Default landing page");
    await userEvent.selectOptions(select, "/tasks");
    expect(Storage.prototype.setItem).toHaveBeenCalledWith("taskflow-default-view", "/tasks");
  });

  it("handles logout", async () => {
    render(<SettingsPage />);
    const logoutBtn = screen.getByRole("button", { name: /sign out/i });
    await userEvent.click(logoutBtn);

    await waitFor(() => {
      expect(mockLogout).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith("/login");
    });
  });

  it("has proper accessibility attributes", () => {
    render(<SettingsPage />);
    expect(screen.getByRole("main")).toHaveAttribute("aria-label", "Settings page");
  });

  it("has all four section headings", () => {
    render(<SettingsPage />);
    expect(screen.getByText("Profile Information")).toBeInTheDocument();
    expect(screen.getByText("Appearance")).toBeInTheDocument();
    expect(screen.getByText("Preferences")).toBeInTheDocument();
    expect(screen.getByText("Account Actions")).toBeInTheDocument();
  });
});
