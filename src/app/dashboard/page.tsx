
// Dashboard Page
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { DollarSign, Ticket, Calendar, TrendingUp, Plus, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

interface DashboardStats {
  totalRevenue: number;
  ticketsSold: number;
  activeEvents: number;
  upcomingEvents: number;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDashboardData() {
      if (!user?._id) return;

      try {
        setLoading(true);
        setError(null);

        // Fetch organizer's events
        const eventsResponse = await api.get(`/events?owner=${user._id}`);
        const events = eventsResponse.data.data || [];

        // Calculate stats
        const now = new Date();
        const activeEvents = events.filter(
          (event: any) =>
            !event.isCanceled &&
            new Date(event.endingTime) > now
        ).length;

        const upcomingEvents = events.filter(
          (event: any) =>
            !event.isCanceled &&
            new Date(event.startingTime) > now
        ).length;

        // Fetch wallet data for revenue
        let totalRevenue = 0;
        let ticketsSold = 0;

        try {
          const walletResponse = await api.get(`/wallet/earnings/${user._id}`);
          totalRevenue = walletResponse.data.balance || 0;
        } catch (err) {
          console.error("Failed to fetch wallet data:", err);
        }

        // Fetch orders to calculate tickets sold
        try {
          const ordersResponse = await api.get(`/orders?organizerId=${user._id}`);
          const orders = ordersResponse.data.data || [];
          ticketsSold = orders.reduce((sum: number, order: any) => {
            return sum + (order.tickets?.length || 0);
          }, 0);
        } catch (err) {
          console.error("Failed to fetch orders:", err);
        }

        setStats({
          totalRevenue,
          ticketsSold,
          activeEvents,
          upcomingEvents,
        });
      } catch (err: any) {
        console.error("Failed to fetch dashboard data:", err);
        setError(err.response?.data?.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, [user]);

  // Stat Card Component
  const StatCard = ({ title, value, icon: Icon, description, loading }: any) => {
    if (loading) {
      return (
        <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-6 shadow-2xl animate-pulse">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-4"></div>
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-2"></div>
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-40"></div>
        </div>
      );
    }

    return (
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-6 shadow-2xl hover:shadow-purple-500/20 transition-all duration-300 hover:scale-105 animate-fade-in-up group">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <Icon className="h-5 w-5 text-purple-500 group-hover:scale-110 transition-transform" />
        </div>
        <div>
          <h3 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 bg-clip-text text-transparent">
            {value}
          </h3>
          {description && (
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-purple-500 to-blue-600 bg-clip-text text-transparent mb-2">
              Dashboard Overview
            </h2>
            <p className="text-muted-foreground">
              Welcome back, {user?.name || user?.businessName}! Here&apos;s your performance at a glance.
            </p>
          </div>
          <Button
            onClick={() => router.push("/dashboard/events/create")}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-lg shadow-purple-500/30 gap-2 group"
          >
            <Plus className="h-4 w-4 group-hover:rotate-90 transition-transform" />
            Create Event
          </Button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="backdrop-blur-xl bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-red-700 dark:text-red-400 animate-fade-in">
          <p className="font-medium">Error loading dashboard</p>
          <p className="text-sm">{error}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
            className="mt-2"
          >
            Retry
          </Button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={`$${stats?.totalRevenue.toLocaleString() || "0.00"} `}
          icon={DollarSign}
          description="All-time earnings"
          loading={loading}
        />
        <StatCard
          title="Tickets Sold"
          value={stats?.ticketsSold.toLocaleString() || "0"}
          icon={Ticket}
          description="Lifetime sales"
          loading={loading}
        />
        <StatCard
          title="Active Events"
          value={stats?.activeEvents || "0"}
          icon={Calendar}
          description="Currently running"
          loading={loading}
        />
        <StatCard
          title="Upcoming Events"
          value={stats?.upcomingEvents || "0"}
          icon={TrendingUp}
          description="Not started yet"
          loading={loading}
        />
      </div>

      {/* Empty State */}
      {!loading && stats && stats.activeEvents === 0 && stats.upcomingEvents === 0 && (
        <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border-2 border-dashed border-white/20 rounded-3xl p-12 text-center shadow-2xl animate-fade-in-up">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 mb-6">
            <Calendar className="h-10 w-10 text-white" />
          </div>
          <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 bg-clip-text text-transparent mb-2">
            No events yet
          </h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Get started by creating your first event and start selling tickets to your audience
          </p>
          <Button
            onClick={() => router.push("/dashboard/events/create")}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-lg shadow-purple-500/30"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Your First Event
          </Button>
        </div>
      )}

      {/* Quick Actions */}
      {!loading && stats && (stats.activeEvents > 0 || stats.upcomingEvents > 0) && (
        <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
          <h3 className="text-lg font-semibold mb-6 bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 bg-clip-text text-transparent">
            Quick Actions
          </h3>
          <div className="grid gap-4 md:grid-cols-3">
            <button
              onClick={() => router.push("/dashboard/events")}
              className="backdrop-blur-sm bg-white/30 dark:bg-black/30 border border-white/20 rounded-2xl p-6 text-left hover:bg-white/50 dark:hover:bg-black/50 transition-all duration-200 hover:scale-105 group"
            >
              <Calendar className="h-8 w-8 mb-3 text-purple-500 group-hover:scale-110 transition-transform" />
              <div className="font-medium mb-1">Manage Events</div>
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                View all {stats.activeEvents + stats.upcomingEvents} events
                <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
            <button
              onClick={() => router.push("/dashboard/orders")}
              className="backdrop-blur-sm bg-white/30 dark:bg-black/30 border border-white/20 rounded-2xl p-6 text-left hover:bg-white/50 dark:hover:bg-black/50 transition-all duration-200 hover:scale-105 group"
            >
              <Ticket className="h-8 w-8 mb-3 text-blue-500 group-hover:scale-110 transition-transform" />
              <div className="font-medium mb-1">View Orders</div>
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                {stats.ticketsSold} tickets sold
                <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
            <button
              onClick={() => router.push("/dashboard/earnings")}
              className="backdrop-blur-sm bg-white/30 dark:bg-black/30 border border-white/20 rounded-2xl p-6 text-left hover:bg-white/50 dark:hover:bg-black/50 transition-all duration-200 hover:scale-105 group"
            >
              <DollarSign className="h-8 w-8 mb-3 text-green-500 group-hover:scale-110 transition-transform" />
              <div className="font-medium mb-1">Earnings</div>
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                ${stats.totalRevenue.toLocaleString()}
                <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

