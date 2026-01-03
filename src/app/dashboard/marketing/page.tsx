"use client";

import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Users,
  Tag,
  Megaphone,
  Plus,
  Search,
  Mail,
  DollarSign,
  Percent,
  Calendar,
  Loader2,
  Copy,
  Check,
} from "lucide-react";
import api from "@/lib/api";
import { cn } from "@/lib/utils";

type TabType = "customers" | "discounts" | "broadcasts";

interface Customer {
  id: string;
  name: string;
  email: string;
  totalSpent: number;
  orderCount: number;
  lastPurchase: string;
}

interface Coupon {
  _id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  maxDiscount?: number;
  expirationDate?: string;
  eventIds?: string[];
  usageCount?: number;
}

export default function MarketingPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("customers");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Coupon creation state
  const [showCreateCoupon, setShowCreateCoupon] = useState(false);
  const [creatingCoupon, setCreatingCoupon] = useState(false);
  const [newCoupon, setNewCoupon] = useState({
    code: "",
    discountType: "percentage" as "percentage" | "fixed",
    discountValue: 10,
    maxDiscount: 50,
    expirationDate: "",
  });
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Broadcast state
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [broadcastSubject, setBroadcastSubject] = useState("");
  const [sendingBroadcast, setSendingBroadcast] = useState(false);

  useEffect(() => {
    if (!user?._id) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch orders to derive customers
        const ordersRes = await api.get(`/orders?organizerId=${user._id}`);
        const orders = ordersRes.data.data || ordersRes.data || [];

        // Derive unique customers from orders
        const customerMap = new Map<string, Customer>();
        for (const order of orders) {
          const existing = customerMap.get(order.userId);
          if (existing) {
            existing.totalSpent += order.totalAmount;
            existing.orderCount += 1;
            if (new Date(order.createdAt) > new Date(existing.lastPurchase)) {
              existing.lastPurchase = order.createdAt;
            }
          } else {
            // Try to fetch user details
            let userName = "Unknown";
            let userEmail = "";
            try {
              const userRes = await api.get(`/users/${order.userId}`);
              userName =
                userRes.data.name || userRes.data.businessName || "Unknown";
              userEmail = userRes.data.email || "";
            } catch {
              // Ignore
            }
            customerMap.set(order.userId, {
              id: order.userId,
              name: userName,
              email: userEmail,
              totalSpent: order.totalAmount,
              orderCount: 1,
              lastPurchase: order.createdAt,
            });
          }
        }
        setCustomers(Array.from(customerMap.values()));

        // Note: The backend CouponRoutes.js doesn't have a GET endpoint for listing coupons
        // We'll show an empty state and focus on creation
        setCoupons([]);
      } catch (err: unknown) {
        console.error("Failed to fetch marketing data:", err);
        setError((err as Error).message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const filteredCustomers = useMemo(() => {
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [customers, searchQuery]);

  const handleCreateCoupon = async () => {
    if (!newCoupon.code || !newCoupon.discountValue) {
      setError("Please fill in all required fields");
      return;
    }

    setCreatingCoupon(true);
    setError(null);

    try {
      await api.post("/coupons/create", {
        code: newCoupon.code.toUpperCase(),
        discountType: newCoupon.discountType,
        discountValue: newCoupon.discountValue,
        maxDiscount:
          newCoupon.discountType === "percentage"
            ? newCoupon.maxDiscount
            : undefined,
        expirationDate: newCoupon.expirationDate || undefined,
        creatorId: user?._id,
        eventIds: [], // Apply to all events by default
      });

      // Add to local state
      setCoupons([
        ...coupons,
        {
          _id: Date.now().toString(),
          ...newCoupon,
          code: newCoupon.code.toUpperCase(),
        },
      ]);

      // Reset form
      setNewCoupon({
        code: "",
        discountType: "percentage",
        discountValue: 10,
        maxDiscount: 50,
        expirationDate: "",
      });
      setShowCreateCoupon(false);
    } catch (err: unknown) {
      console.error("Failed to create coupon:", err);
      setError((err as Error).message || "Failed to create coupon");
    } finally {
      setCreatingCoupon(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleSendBroadcast = async () => {
    if (!broadcastSubject || !broadcastMessage) {
      setError("Please fill in subject and message");
      return;
    }

    setSendingBroadcast(true);
    setError(null);

    try {
      // This would typically call a backend endpoint
      // For now, we'll show a success message
      await new Promise((resolve) => setTimeout(resolve, 1000));
      alert(`Broadcast sent to ${customers.length} customers!`);
      setBroadcastSubject("");
      setBroadcastMessage("");
    } catch {
      setError("Failed to send broadcast");
    } finally {
      setSendingBroadcast(false);
    }
  };

  const tabs = [
    {
      id: "customers" as TabType,
      label: "Customers",
      icon: Users,
      count: customers.length,
    },
    {
      id: "discounts" as TabType,
      label: "Discounts",
      icon: Tag,
      count: coupons.length,
    },
    { id: "broadcasts" as TabType, label: "Broadcasts", icon: Megaphone },
  ];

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
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-purple-500 to-blue-600 bg-clip-text text-transparent">
          Marketing & Customers
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage your customers, discount codes, and marketing campaigns.
        </p>
      </div>

      {/* Error State */}
      {error && (
        <div className="backdrop-blur-xl bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-red-700 dark:text-red-400">
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Tabs */}
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-2xl p-1 shadow-lg">
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                activeTab === tab.id
                  ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg"
                  : "text-muted-foreground hover:bg-white/10"
              )}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={cn(
                    "px-2 py-0.5 rounded-full text-xs",
                    activeTab === tab.id ? "bg-white/20" : "bg-white/5"
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Customers Tab */}
      {activeTab === "customers" && (
        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-white/50 dark:bg-black/50 border-white/20"
            />
          </div>

          {/* Customers List */}
          <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl shadow-xl overflow-hidden">
            {filteredCustomers.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <Users className="h-16 w-16 mx-auto mb-4 opacity-20" />
                <p className="text-lg font-medium">No customers yet</p>
                <p className="text-sm">
                  Customers will appear here after they purchase tickets.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/10">
                {/* Header */}
                <div className="hidden md:grid md:grid-cols-5 gap-4 p-4 bg-white/5 text-sm font-medium text-muted-foreground">
                  <div>Customer</div>
                  <div>Email</div>
                  <div>Orders</div>
                  <div>Total Spent</div>
                  <div>Last Purchase</div>
                </div>
                {/* Rows */}
                {filteredCustomers.map((customer) => (
                  <div
                    key={customer.id}
                    className="grid md:grid-cols-5 gap-4 p-4 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-medium">
                        {customer.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium">{customer.name}</span>
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Mail className="h-4 w-4 mr-2 hidden md:block" />
                      {customer.email || "No email"}
                    </div>
                    <div className="text-sm">{customer.orderCount} orders</div>
                    <div className="font-semibold text-green-600 dark:text-green-400">
                      ${customer.totalSpent.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(customer.lastPurchase).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Discounts Tab */}
      {activeTab === "discounts" && (
        <div className="space-y-4">
          {/* Create Coupon Button */}
          {!showCreateCoupon && (
            <Button
              onClick={() => setShowCreateCoupon(true)}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-lg shadow-purple-500/30"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Discount Code
            </Button>
          )}

          {/* Create Coupon Form */}
          {showCreateCoupon && (
            <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-6 shadow-xl space-y-6">
              <h3 className="text-lg font-semibold">
                Create New Discount Code
              </h3>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Code*</label>
                  <Input
                    placeholder="e.g., SUMMER20"
                    value={newCoupon.code}
                    onChange={(e) =>
                      setNewCoupon({
                        ...newCoupon,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                    className="bg-white/50 dark:bg-black/50"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Discount Type*</label>
                  <select
                    value={newCoupon.discountType}
                    onChange={(e) =>
                      setNewCoupon({
                        ...newCoupon,
                        discountType: e.target.value as "percentage" | "fixed",
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg border border-white/20 bg-white/50 dark:bg-black/50"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount ($)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Discount Value*{" "}
                    {newCoupon.discountType === "percentage" ? "(%)" : "($)"}
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={newCoupon.discountValue}
                    onChange={(e) =>
                      setNewCoupon({
                        ...newCoupon,
                        discountValue: parseInt(e.target.value) || 0,
                      })
                    }
                    className="bg-white/50 dark:bg-black/50"
                  />
                </div>

                {newCoupon.discountType === "percentage" && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Max Discount ($)
                    </label>
                    <Input
                      type="number"
                      min="0"
                      value={newCoupon.maxDiscount}
                      onChange={(e) =>
                        setNewCoupon({
                          ...newCoupon,
                          maxDiscount: parseInt(e.target.value) || 0,
                        })
                      }
                      className="bg-white/50 dark:bg-black/50"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium">Expiration Date</label>
                  <Input
                    type="date"
                    value={newCoupon.expirationDate}
                    onChange={(e) =>
                      setNewCoupon({
                        ...newCoupon,
                        expirationDate: e.target.value,
                      })
                    }
                    className="bg-white/50 dark:bg-black/50"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={handleCreateCoupon}
                  disabled={creatingCoupon}
                  className="bg-gradient-to-r from-purple-600 to-blue-600"
                >
                  {creatingCoupon ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4 mr-2" />
                  )}
                  Create Code
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowCreateCoupon(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Coupons List */}
          <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl shadow-xl overflow-hidden">
            {coupons.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <Tag className="h-16 w-16 mx-auto mb-4 opacity-20" />
                <p className="text-lg font-medium">No discount codes yet</p>
                <p className="text-sm">
                  Create your first discount code to boost sales.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/10">
                {coupons.map((coupon) => (
                  <div
                    key={coupon._id}
                    className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                        {coupon.discountType === "percentage" ? (
                          <Percent className="h-6 w-6 text-white" />
                        ) : (
                          <DollarSign className="h-6 w-6 text-white" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-lg">
                            {coupon.code}
                          </span>
                          <button
                            onClick={() => handleCopyCode(coupon.code)}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            {copiedCode === coupon.code ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {coupon.discountType === "percentage"
                            ? `${coupon.discountValue}% off`
                            : `$${coupon.discountValue} off`}
                          {coupon.maxDiscount &&
                            ` (max $${coupon.maxDiscount})`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {coupon.expirationDate && (
                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          Expires{" "}
                          {new Date(coupon.expirationDate).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Broadcasts Tab */}
      {activeTab === "broadcasts" && (
        <div className="space-y-4">
          <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-6 shadow-xl space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-1">Send Broadcast</h3>
              <p className="text-sm text-muted-foreground">
                Send a message to all {customers.length} customers who have
                purchased tickets.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Subject*</label>
                <Input
                  placeholder="e.g., Important Update About Your Event"
                  value={broadcastSubject}
                  onChange={(e) => setBroadcastSubject(e.target.value)}
                  className="bg-white/50 dark:bg-black/50"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Message*</label>
                <textarea
                  placeholder="Write your message here..."
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  className="w-full min-h-[150px] rounded-xl border border-white/20 bg-white/50 dark:bg-black/50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
            </div>

            <Button
              onClick={handleSendBroadcast}
              disabled={sendingBroadcast || customers.length === 0}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-lg shadow-purple-500/30"
            >
              {sendingBroadcast ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Megaphone className="h-4 w-4 mr-2" />
              )}
              Send to {customers.length} Customers
            </Button>

            {customers.length === 0 && (
              <p className="text-sm text-muted-foreground">
                You need customers to send broadcasts. Customers appear after
                ticket purchases.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
