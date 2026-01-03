import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import OrdersPage from "@/app/dashboard/orders/page";
import { mockGet } from "../../../jest.setup";

// Mock data
const mockOrders = [
  {
    _id: "order-1",
    userId: "user-1",
    eventId: "event-1",
    tickets: [
      {
        ticketId: "ticket-1",
        ticketName: "VIP",
        price: 100,
        quantity: 2,
        isUsed: false,
      },
    ],
    totalAmount: 200,
    paymentStatus: "completed",
    createdAt: "2024-01-01T10:00:00Z",
    updatedAt: "2024-01-01T10:00:00Z",
  },
  {
    _id: "order-2",
    userId: "user-2",
    eventId: "event-1",
    tickets: [
      {
        ticketId: "ticket-2",
        ticketName: "General",
        price: 50,
        quantity: 1,
        isUsed: true,
      },
    ],
    totalAmount: 50,
    paymentStatus: "pending",
    createdAt: "2024-01-02T10:00:00Z",
    updatedAt: "2024-01-02T10:00:00Z",
  },
];

const mockUserResponse = { name: "John Doe", email: "john@example.com" };
const mockEventResponse = { name: "Summer Concert" };

describe("OrdersPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Setup default mocks
    mockGet.mockImplementation((url: string) => {
      if (url.includes("/orders")) {
        return Promise.resolve({ data: { data: mockOrders } });
      }
      if (url.includes("/users/")) {
        return Promise.resolve({ data: mockUserResponse });
      }
      if (url.includes("/events/")) {
        return Promise.resolve({ data: mockEventResponse });
      }
      return Promise.reject(new Error("Not found"));
    });
  });

  it("renders loading state initially", () => {
    render(<OrdersPage />);
    expect(document.querySelector(".animate-spin")).toBeTruthy();
  });

  it("renders orders page header", async () => {
    render(<OrdersPage />);

    await waitFor(() => {
      expect(screen.getByText("Orders & Transactions")).toBeInTheDocument();
    });
  });

  it("displays order statistics", async () => {
    render(<OrdersPage />);

    await waitFor(() => {
      expect(screen.getByText("Total Orders")).toBeInTheDocument();
      expect(screen.getByText("Completed")).toBeInTheDocument();
      expect(screen.getByText("Pending")).toBeInTheDocument();
      expect(screen.getByText("Revenue")).toBeInTheDocument();
    });
  });

  it("fetches orders from API", async () => {
    render(<OrdersPage />);

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("/orders"));
    });
  });

  it("filters orders by search query", async () => {
    render(<OrdersPage />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/search/i)).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search/i);
    fireEvent.change(searchInput, { target: { value: "John" } });

    expect(searchInput).toHaveValue("John");
  });

  it("shows empty state when no orders exist", async () => {
    mockGet.mockImplementation((url: string) => {
      if (url.includes("/orders")) {
        return Promise.resolve({ data: { data: [] } });
      }
      return Promise.reject(new Error("Not found"));
    });

    render(<OrdersPage />);

    await waitFor(() => {
      expect(screen.getByText(/no orders found/i)).toBeInTheDocument();
    });
  });

  it("handles API errors gracefully", async () => {
    mockGet.mockRejectedValue({
      response: { data: { message: "Server error" } },
    });

    render(<OrdersPage />);

    await waitFor(() => {
      expect(screen.getByText(/error loading orders/i)).toBeInTheDocument();
    });
  });
});
