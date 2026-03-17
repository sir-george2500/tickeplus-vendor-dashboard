"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  Calendar,
  DollarSign,
  ShoppingCart,
  Activity,
  Trophy,
  AlertCircle,
} from "lucide-react";
import api from "@/lib/api";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface AnalyticsData {
  revenueOverTime: {
    label: string;
    value: number;
    revenue: number;
    count: number;
  }[];
  userGrowth: { label: string; value: number }[];
  eventTrends: { label: string; value: number }[];
  dailyOrders: { label: string; orders: number; revenue: number }[];
  revenueByCategory: { category: string; revenue: number; count: number }[];
  topEvents: {
    id: string;
    name: string;
    revenue: number;
    ticketsSold: number;
  }[];
  recentActions: {
    id: string;
    action: string;
    admin: string;
    details: string;
    createdAt: string;
  }[];
  trends: {
    revenueChange: number;
    ordersChange: number;
    currentMonthRevenue: number;
    currentMonthOrders: number;
  };
}

// Glassmorphism card wrapper
const GlassCard = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={`backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-6 shadow-2xl ${className}`}
  >
    {children}
  </div>
);

// Custom tooltip for charts
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="backdrop-blur-xl bg-black/80 dark:bg-white/10 border border-white/20 rounded-xl p-3 shadow-2xl">
        <p className="text-xs text-gray-300 mb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p
            key={index}
            className="text-sm font-semibold"
            style={{ color: entry.color }}
          >
            {entry.name}:{" "}
            {typeof entry.value === "number" &&
            entry.name?.toLowerCase().includes("revenue")
              ? `$${entry.value.toLocaleString()}`
              : entry.value?.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// Trend indicator component
const TrendBadge = ({ value }: { value: number }) => {
  const isPositive = value >= 0;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
        isPositive
          ? "bg-emerald-500/20 text-emerald-400"
          : "bg-red-500/20 text-red-400"
      }`}
    >
      {isPositive ? (
        <TrendingUp className="h-3 w-3" />
      ) : (
        <TrendingDown className="h-3 w-3" />
      )}
      {Math.abs(value)}%
    </span>
  );
};

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        const response = await api.get("/admin/management/analytics/dashboard");
        if (response.data.success) {
          setData(response.data.data);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load analytics");
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <GlassCard className="p-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 bg-clip-text text-transparent">
              Analytics
            </h2>
          </div>
          <p className="text-muted-foreground">Loading analytics data...</p>
        </GlassCard>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <GlassCard key={i}>
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24" />
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-32" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20" />
              </div>
            </GlassCard>
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {[...Array(2)].map((_, i) => (
            <GlassCard key={i}>
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-40 mb-4" />
                <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded" />
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <GlassCard className="p-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 bg-clip-text text-transparent">
              Analytics
            </h2>
          </div>
        </GlassCard>
        <div className="backdrop-blur-xl bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-red-700 dark:text-red-400 flex items-center gap-3">
          <AlertCircle className="h-5 w-5" />
          <div>
            <p className="font-medium">Error loading analytics</p>
            <p className="text-sm">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  // Calculate totals from the time-series data
  const totalRevenue = data.revenueOverTime.reduce(
    (sum, m) => sum + m.value,
    0,
  );
  const totalUsers = data.userGrowth.reduce((sum, m) => sum + m.value, 0);
  const totalEvents = data.eventTrends.reduce((sum, m) => sum + m.value, 0);
  const totalOrders = data.dailyOrders.reduce((sum, d) => sum + d.orders, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <GlassCard className="p-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
            <BarChart3 className="h-5 w-5 text-white" />
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 bg-clip-text text-transparent">
            Analytics
          </h2>
        </div>
        <p className="text-muted-foreground">
          Platform analytics and performance insights
        </p>
      </GlassCard>

      {/* ─── Trend Cards ─── */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <GlassCard className="hover:shadow-red-500/10 transition-all duration-300 hover:scale-105 animate-fade-in-up">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium text-muted-foreground">
              Monthly Revenue
            </p>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-white" />
            </div>
          </div>
          <h3 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 bg-clip-text text-transparent">
            ${data.trends.currentMonthRevenue.toLocaleString()}
          </h3>
          <div className="mt-1">
            <TrendBadge value={data.trends.revenueChange} />
            <span className="text-xs text-muted-foreground ml-2">
              vs last month
            </span>
          </div>
        </GlassCard>

        <GlassCard className="hover:shadow-blue-500/10 transition-all duration-300 hover:scale-105 animate-fade-in-up">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium text-muted-foreground">
              New Users (12mo)
            </p>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <Users className="h-5 w-5 text-white" />
            </div>
          </div>
          <h3 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 bg-clip-text text-transparent">
            {totalUsers.toLocaleString()}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Signups in the last 12 months
          </p>
        </GlassCard>

        <GlassCard className="hover:shadow-purple-500/10 transition-all duration-300 hover:scale-105 animate-fade-in-up">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium text-muted-foreground">
              Events Created (12mo)
            </p>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Calendar className="h-5 w-5 text-white" />
            </div>
          </div>
          <h3 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 bg-clip-text text-transparent">
            {totalEvents.toLocaleString()}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Events in the last 12 months
          </p>
        </GlassCard>

        <GlassCard className="hover:shadow-orange-500/10 transition-all duration-300 hover:scale-105 animate-fade-in-up">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium text-muted-foreground">
              Monthly Orders
            </p>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
              <ShoppingCart className="h-5 w-5 text-white" />
            </div>
          </div>
          <h3 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 bg-clip-text text-transparent">
            {data.trends.currentMonthOrders.toLocaleString()}
          </h3>
          <div className="mt-1">
            <TrendBadge value={data.trends.ordersChange} />
            <span className="text-xs text-muted-foreground ml-2">
              vs last month
            </span>
          </div>
        </GlassCard>
      </div>

      {/* ─── Revenue Over Time (Area Chart) ─── */}
      <GlassCard className="animate-fade-in-up">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
            <DollarSign className="h-4 w-4 text-white" />
          </div>
          <div>
            <h3 className="font-semibold">Revenue Over Time</h3>
            <p className="text-xs text-muted-foreground">Last 12 months</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={data.revenueOverTime}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.1)"
            />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "#9ca3af" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#9ca3af" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v.toLocaleString()}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="value"
              name="Revenue"
              stroke="#10b981"
              fill="url(#revenueGradient)"
              strokeWidth={2.5}
              dot={false}
              activeDot={{
                r: 5,
                stroke: "#10b981",
                strokeWidth: 2,
                fill: "#fff",
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </GlassCard>

      {/* ─── User & Event Growth (Line Chart) + Daily Orders (Bar Chart) ─── */}
      <div className="grid gap-6 md:grid-cols-2">
        <GlassCard className="animate-fade-in-up">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <Users className="h-4 w-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold">Growth Trends</h3>
              <p className="text-xs text-muted-foreground">
                Users & Events (12mo)
              </p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart
              data={data.userGrowth.map((u, i) => ({
                label: u.label,
                users: u.value,
                events: data.eventTrends[i]?.value || 0,
              }))}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.1)"
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                type="monotone"
                dataKey="users"
                name="New Users"
                stroke="#3b82f6"
                strokeWidth={2.5}
                dot={false}
                activeDot={{
                  r: 5,
                  stroke: "#3b82f6",
                  strokeWidth: 2,
                  fill: "#fff",
                }}
              />
              <Line
                type="monotone"
                dataKey="events"
                name="Events Created"
                stroke="#a855f7"
                strokeWidth={2.5}
                dot={false}
                activeDot={{
                  r: 5,
                  stroke: "#a855f7",
                  strokeWidth: 2,
                  fill: "#fff",
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="animate-fade-in-up">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
              <ShoppingCart className="h-4 w-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold">Daily Order Volume</h3>
              <p className="text-xs text-muted-foreground">Last 30 days</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.dailyOrders}>
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0.6} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.1)"
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 9, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
                interval={4}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="orders"
                name="Orders"
                fill="url(#barGradient)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* ─── Revenue By Category + Top Events ─── */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Revenue by Category */}
        <GlassCard className="animate-fade-in-up">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center">
              <BarChart3 className="h-4 w-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold">Revenue by Category</h3>
              <p className="text-xs text-muted-foreground">
                All-time breakdown
              </p>
            </div>
          </div>
          {data.revenueByCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.revenueByCategory} layout="vertical">
                <defs>
                  <linearGradient
                    id="categoryGradient"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.1)"
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v.toLocaleString()}`}
                />
                <YAxis
                  dataKey="category"
                  type="category"
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                  width={100}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill="url(#categoryGradient)"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
              No category data available yet
            </div>
          )}
        </GlassCard>

        {/* Top Events */}
        <GlassCard className="animate-fade-in-up">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center">
              <Trophy className="h-4 w-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold">Top Events by Revenue</h3>
              <p className="text-xs text-muted-foreground">
                All-time top performers
              </p>
            </div>
          </div>
          {data.topEvents.length > 0 ? (
            <div className="space-y-3">
              {data.topEvents.map((event, index) => (
                <div
                  key={event.id}
                  className="flex items-center gap-4 p-3 rounded-xl bg-white/5 dark:bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <div
                    className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-sm text-white ${
                      index === 0
                        ? "bg-gradient-to-br from-amber-400 to-yellow-500"
                        : index === 1
                          ? "bg-gradient-to-br from-gray-300 to-gray-400"
                          : index === 2
                            ? "bg-gradient-to-br from-amber-600 to-amber-700"
                            : "bg-gradient-to-br from-gray-500 to-gray-600"
                    }`}
                  >
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{event.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {event.ticketsSold} tickets sold
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-400">
                      ${event.revenue.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
              No event data available yet
            </div>
          )}
        </GlassCard>
      </div>

      {/* ─── Recent Admin Actions ─── */}
      <GlassCard className="animate-fade-in-up">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
            <Activity className="h-4 w-4 text-white" />
          </div>
          <div>
            <h3 className="font-semibold">Recent Admin Activity</h3>
            <p className="text-xs text-muted-foreground">
              Latest 10 administrative actions
            </p>
          </div>
        </div>
        {data.recentActions.length > 0 ? (
          <div className="space-y-2">
            {data.recentActions.map((action) => (
              <div
                key={action.id}
                className="flex items-center gap-4 p-3 rounded-xl bg-white/5 dark:bg-white/5 hover:bg-white/10 transition-colors"
              >
                <div className="h-2 w-2 rounded-full bg-violet-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-semibold text-violet-300">
                      {action.admin}
                    </span>
                    {" performed "}
                    <span className="font-mono text-xs bg-white/10 px-1.5 py-0.5 rounded">
                      {action.action}
                    </span>
                  </p>
                  {action.details && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {typeof action.details === "object"
                        ? JSON.stringify(action.details)
                        : action.details}
                    </p>
                  )}
                </div>
                <p className="text-xs text-muted-foreground whitespace-nowrap">
                  {new Date(action.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
            No admin actions recorded yet
          </div>
        )}
      </GlassCard>
    </div>
  );
}
