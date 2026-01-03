"use client";

import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ShoppingCart,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Calendar,
  User,
  Ticket,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
} from "lucide-react";
import api from "@/lib/api";
import { cn } from "@/lib/utils";

interface TicketInfo {
  ticketId: string;
  ticketName: string;
  price: number;
  quantity: number;
  isUsed?: boolean;
}

interface Order {
  _id: string;
  userId: string;
  eventId: string;
  tickets: TicketInfo[];
  totalAmount: number;
  paymentStatus: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    name: string;
    email: string;
  };
  event?: {
    name: string;
  };
}

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async () => {
    if (!user?._id) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch orders for this organizer
      const response = await api.get(`/orders?organizerId=${user._id}`);
      const ordersData = response.data.data || response.data || [];

      // Enrich orders with user and event names
      const enrichedOrders = await Promise.all(
        ordersData.map(async (order: Order) => {
          try {
            // Fetch user info
            const userRes = await api.get(`/users/${order.userId}`);
            order.user = {
              name: userRes.data.name || userRes.data.businessName || "Unknown",
              email: userRes.data.email || "",
            };
          } catch {
            order.user = { name: "Unknown", email: "" };
          }

          try {
            // Fetch event info
            const eventRes = await api.get(`/events/${order.eventId}`);
            order.event = { name: eventRes.data.name || "Unknown Event" };
          } catch {
            order.event = { name: "Unknown Event" };
          }

          return order;
        })
      );

      setOrders(enrichedOrders);
    } catch (err: any) {
      console.error("Failed to fetch orders:", err);
      setError(err.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  // Filter and search orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        searchQuery === "" ||
        order._id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.user?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.user?.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.event?.name.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || order.paymentStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  // Calculate summary stats
  const stats = useMemo(() => {
    const total = orders.length;
    const completed = orders.filter(
      (o) => o.paymentStatus === "completed"
    ).length;
    const pending = orders.filter((o) => o.paymentStatus === "pending").length;
    const totalRevenue = orders
      .filter((o) => o.paymentStatus === "completed")
      .reduce((sum, o) => sum + o.totalAmount, 0);
    return { total, completed, pending, totalRevenue };
  }, [orders]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      case "pending":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "failed":
      case "cancelled":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4" />;
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "failed":
      case "cancelled":
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-purple-500 to-blue-600 bg-clip-text text-transparent">
            Orders & Transactions
          </h1>
          <p className="text-muted-foreground mt-1">
            View and manage all ticket purchases for your events.
          </p>
        </div>
        <Button
          variant="outline"
          className="gap-2 backdrop-blur-sm bg-white/30 dark:bg-black/30 border-white/20 hover:bg-white/50"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-4">
        <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-2xl p-4 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <ShoppingCart className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Orders</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
          </div>
        </div>
        <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-2xl p-4 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-2xl font-bold">{stats.completed}</p>
            </div>
          </div>
        </div>
        <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-2xl p-4 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
              <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold">{stats.pending}</p>
            </div>
          </div>
        </div>
        <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-2xl p-4 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Revenue</p>
              <p className="text-2xl font-bold">
                ${stats.totalRevenue.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="backdrop-blur-xl bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-red-700 dark:text-red-400">
          <p className="font-medium">Error loading orders</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Filters */}
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-2xl p-4 shadow-lg">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by order ID, customer name, or event..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-white/50 dark:bg-black/50 border-white/20"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 rounded-lg border border-white/20 bg-white/50 dark:bg-black/50 text-sm"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl shadow-xl overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <ShoppingCart className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">No orders found</p>
            <p className="text-sm">
              {orders.length === 0
                ? "You haven't received any orders yet."
                : "No orders match your search criteria."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {/* Table Header */}
            <div className="hidden md:grid md:grid-cols-6 gap-4 p-4 bg-white/5 dark:bg-black/5 text-sm font-medium text-muted-foreground">
              <div>Order ID</div>
              <div>Customer</div>
              <div>Event</div>
              <div>Date</div>
              <div>Amount</div>
              <div>Status</div>
            </div>

            {/* Table Body */}
            {filteredOrders.map((order) => (
              <div key={order._id}>
                <div
                  className="grid md:grid-cols-6 gap-4 p-4 hover:bg-white/5 dark:hover:bg-black/5 cursor-pointer transition-colors"
                  onClick={() =>
                    setExpandedOrder(
                      expandedOrder === order._id ? null : order._id
                    )
                  }
                >
                  <div className="flex items-center gap-2">
                    <div className="md:hidden text-xs text-muted-foreground">
                      Order ID:
                    </div>
                    <span className="font-mono text-sm">
                      #{order._id.slice(-8)}
                    </span>
                    {expandedOrder === order._id ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground hidden md:block" />
                    <div>
                      <p className="font-medium text-sm">{order.user?.name}</p>
                      <p className="text-xs text-muted-foreground hidden md:block">
                        {order.user?.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground hidden md:block" />
                    <span className="text-sm truncate">
                      {order.event?.name}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </div>
                  <div className="font-semibold">
                    ${order.totalAmount.toLocaleString()}
                  </div>
                  <div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium capitalize",
                        getStatusColor(order.paymentStatus)
                      )}
                    >
                      {getStatusIcon(order.paymentStatus)}
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>

                {/* Expanded Details */}
                {expandedOrder === order._id && (
                  <div className="p-4 bg-white/5 dark:bg-black/5 border-t border-white/10 animate-fade-in">
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Ticket className="h-4 w-4 text-purple-500" />
                      Tickets ({order.tickets.length})
                    </h4>
                    <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                      {order.tickets.map((ticket, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-3 rounded-lg bg-white/30 dark:bg-black/30 border border-white/10"
                        >
                          <div>
                            <p className="font-medium text-sm">
                              {ticket.ticketName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Qty: {ticket.quantity} × ${ticket.price}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "text-xs px-2 py-1 rounded-full",
                              ticket.isUsed
                                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                : "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400"
                            )}
                          >
                            {ticket.isUsed ? "Used" : "Unused"}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 text-xs text-muted-foreground">
                      Order placed: {new Date(order.createdAt).toLocaleString()}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
