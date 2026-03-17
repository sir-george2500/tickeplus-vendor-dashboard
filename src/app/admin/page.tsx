"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Users,
  Store,
  Calendar,
  DollarSign,
  TrendingUp,
  Clock,
  AlertCircle,
} from "lucide-react";
import api from "@/lib/api";

interface PlatformStats {
  totalUsers: number;
  totalVendors: number;
  pendingVendors: number;
  approvedVendors: number;
  totalEvents: number;
  totalOrders: number;
  totalRevenue: number;
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        const response = await api.get("/admin/management/stats");
        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load stats");
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const StatCard = ({
    title,
    value,
    icon: Icon,
    description,
    color,
    loading,
  }: any) => {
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
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-6 shadow-2xl hover:shadow-red-500/10 transition-all duration-300 hover:scale-105 animate-fade-in-up group">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div
            className={`h-10 w-10 rounded-xl flex items-center justify-center ${color}`}
          >
            <Icon className="h-5 w-5 text-white" />
          </div>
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
        <h2 className="text-4xl font-bold bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 bg-clip-text text-transparent mb-2">
          Admin Dashboard
        </h2>
        <p className="text-muted-foreground">
          Welcome back, {user?.name}! Here&apos;s a platform overview.
        </p>
      </div>

      {/* Error State */}
      {error && (
        <div className="backdrop-blur-xl bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-red-700 dark:text-red-400 animate-fade-in flex items-center gap-3">
          <AlertCircle className="h-5 w-5" />
          <div>
            <p className="font-medium">Error loading dashboard</p>
            <p className="text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Vendors"
          value={stats?.totalVendors?.toLocaleString() || "0"}
          icon={Store}
          description={`${stats?.pendingVendors || 0} pending approval`}
          color="bg-gradient-to-br from-orange-500 to-red-500"
          loading={loading}
        />
        <StatCard
          title="Total Users"
          value={stats?.totalUsers?.toLocaleString() || "0"}
          icon={Users}
          description="Registered platform users"
          color="bg-gradient-to-br from-blue-500 to-cyan-500"
          loading={loading}
        />
        <StatCard
          title="Total Events"
          value={stats?.totalEvents?.toLocaleString() || "0"}
          icon={Calendar}
          description="Across all vendors"
          color="bg-gradient-to-br from-purple-500 to-pink-500"
          loading={loading}
        />
        <StatCard
          title="Total Revenue"
          value={`$${stats?.totalRevenue?.toLocaleString() || "0"}`}
          icon={DollarSign}
          description={`${stats?.totalOrders || 0} successful orders`}
          color="bg-gradient-to-br from-green-500 to-emerald-500"
          loading={loading}
        />
      </div>

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Pending Approvals Alert */}
        {stats && stats.pendingVendors > 0 && (
          <div className="backdrop-blur-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-3xl p-6 shadow-2xl animate-fade-in-up">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                <Clock className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-amber-800 dark:text-amber-200">
                  Pending Approvals
                </h3>
                <p className="text-sm text-amber-600 dark:text-amber-400">
                  {stats.pendingVendors} vendor
                  {stats.pendingVendors !== 1 ? "s" : ""} awaiting review
                </p>
              </div>
            </div>
            <a
              href="/admin/vendors?status=pending"
              className="inline-flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-300 hover:underline"
            >
              Review now →
            </a>
          </div>
        )}

        {/* Platform Growth */}
        <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-6 shadow-2xl animate-fade-in-up">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold">Platform Summary</h3>
              <p className="text-sm text-muted-foreground">Quick overview</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Approved Vendors</span>
              <span className="font-semibold">
                {stats?.approvedVendors || 0}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Successful Orders</span>
              <span className="font-semibold">{stats?.totalOrders || 0}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Active Events</span>
              <span className="font-semibold">{stats?.totalEvents || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
