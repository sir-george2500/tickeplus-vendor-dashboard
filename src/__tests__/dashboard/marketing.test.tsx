import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import MarketingPage from "@/app/dashboard/marketing/page";
import { mockGet, mockPost } from "../../../jest.setup";

// Mock orders data (used to derive customers)
const mockOrders = [
  {
    _id: "order-1",
    userId: "user-1",
    eventId: "event-1",
    totalAmount: 200,
    createdAt: "2024-01-01T10:00:00Z",
  },
  {
    _id: "order-2",
    userId: "user-1",
    eventId: "event-2",
    totalAmount: 100,
    createdAt: "2024-01-15T10:00:00Z",
  },
  {
    _id: "order-3",
    userId: "user-2",
    eventId: "event-1",
    totalAmount: 50,
    createdAt: "2024-01-10T10:00:00Z",
  },
];

const mockUsers: Record<string, { name: string; email: string }> = {
  "user-1": { name: "Alice Smith", email: "alice@example.com" },
  "user-2": { name: "Bob Jones", email: "bob@example.com" },
};

describe("MarketingPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockGet.mockImplementation((url: string) => {
      if (url.includes("/orders")) {
        return Promise.resolve({ data: { data: mockOrders } });
      }
      if (url.includes("/users/user-1")) {
        return Promise.resolve({ data: mockUsers["user-1"] });
      }
      if (url.includes("/users/user-2")) {
        return Promise.resolve({ data: mockUsers["user-2"] });
      }
      return Promise.reject(new Error("Not found"));
    });

    mockPost.mockResolvedValue({ data: { success: true } });
  });

  describe("Customers Tab", () => {
    it("renders loading state initially", () => {
      render(<MarketingPage />);
      expect(document.querySelector(".animate-spin")).toBeTruthy();
    });

    it("renders page header", async () => {
      render(<MarketingPage />);

      await waitFor(() => {
        expect(screen.getByText("Marketing & Customers")).toBeInTheDocument();
      });
    });

    it("filters customers by search", async () => {
      render(<MarketingPage />);

      await waitFor(() => {
        expect(
          screen.getByPlaceholderText(/search customers/i)
        ).toBeInTheDocument();
      });

      const searchInput = screen.getByPlaceholderText(/search customers/i);
      fireEvent.change(searchInput, { target: { value: "Alice" } });

      expect(searchInput).toHaveValue("Alice");
    });

    it("shows empty state when no customers", async () => {
      mockGet.mockImplementation((url: string) => {
        if (url.includes("/orders")) {
          return Promise.resolve({ data: { data: [] } });
        }
        return Promise.reject(new Error("Not found"));
      });

      render(<MarketingPage />);

      await waitFor(() => {
        expect(screen.getByText(/no customers yet/i)).toBeInTheDocument();
      });
    });
  });

  describe("Discounts Tab", () => {
    it("switches to discounts tab when clicked", async () => {
      render(<MarketingPage />);

      await waitFor(() => {
        expect(screen.getByText("Discounts")).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText("Discounts"));

      await waitFor(() => {
        expect(screen.getByText("Create Discount Code")).toBeInTheDocument();
      });
    });

    it("shows create coupon form when clicking create button", async () => {
      render(<MarketingPage />);

      await waitFor(() => {
        fireEvent.click(screen.getByText("Discounts"));
      });

      await waitFor(() => {
        fireEvent.click(screen.getByText("Create Discount Code"));
      });

      await waitFor(() => {
        expect(
          screen.getByText("Create New Discount Code")
        ).toBeInTheDocument();
      });
    });
  });

  describe("Broadcasts Tab", () => {
    it("switches to broadcasts tab when clicked", async () => {
      render(<MarketingPage />);

      await waitFor(() => {
        expect(screen.getByText("Broadcasts")).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText("Broadcasts"));

      await waitFor(() => {
        expect(screen.getByText("Send Broadcast")).toBeInTheDocument();
      });
    });

    it("shows broadcast form with subject and message fields", async () => {
      render(<MarketingPage />);

      await waitFor(() => {
        fireEvent.click(screen.getByText("Broadcasts"));
      });

      await waitFor(() => {
        expect(
          screen.getByPlaceholderText(/important update/i)
        ).toBeInTheDocument();
        expect(
          screen.getByPlaceholderText(/write your message/i)
        ).toBeInTheDocument();
      });
    });
  });

  describe("Error Handling", () => {
    it("handles API errors gracefully", async () => {
      mockGet.mockRejectedValue({
        message: "Network error",
      });

      render(<MarketingPage />);

      await waitFor(() => {
        expect(screen.getByText(/failed to load data/i)).toBeInTheDocument();
      });
    });
  });
});
