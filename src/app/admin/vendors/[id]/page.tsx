"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Store,
  Calendar,
  DollarSign,
  Ticket,
  CheckCircle,
  XCircle,
  Ban,
  Mail,
  Phone,
  MapPin,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";

interface VendorDetail {
  vendor: any;
  organizer: any;
  stats: {
    totalEvents: number;
    activeEvents: number;
    totalTicketsSold: number;
    totalRevenue: number;
  };
  events: any[];
}

export default function VendorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [data, setData] = useState<VendorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchVendor = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/admin/management/vendors/${params.id}`);
      if (response.data.success) {
        setData(response.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch vendor:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendor();
  }, [params.id]);

  const handleAction = async (action: string, reason?: string) => {
    try {
      setActionLoading(true);
      await api.put(`/admin/management/vendors/${params.id}/${action}`, {
        reason,
      });
      fetchVendor();
    } catch (err) {
      console.error(`Failed to ${action}:`, err);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-48" />
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-3xl" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-16">
        <h3 className="text-lg font-semibold">Vendor not found</h3>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/admin/vendors")}
        >
          Back to Vendors
        </Button>
      </div>
    );
  }

  const { vendor, organizer, stats, events } = data;

  const statusColors: Record<string, string> = {
    pending:
      "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
    approved:
      "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
    suspended:
      "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back Button */}
      <Button
        variant="ghost"
        className="gap-2 rounded-xl"
        onClick={() => router.push("/admin/vendors")}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Vendors
      </Button>

      {/* Vendor Profile Card */}
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {vendor.avatar ? (
              <img
                src={vendor.avatar}
                alt={vendor.name}
                className="h-20 w-20 rounded-2xl object-cover ring-2 ring-white/20"
              />
            ) : (
              <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white text-2xl font-bold">
                {vendor.name?.charAt(0) || "V"}
              </div>
            )}
            <div>
              <h2 className="text-2xl font-bold">{vendor.name}</h2>
              {vendor.businessName && (
                <p className="text-muted-foreground">{vendor.businessName}</p>
              )}
              <span
                className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${statusColors[vendor.verificationStatus] || statusColors.pending}`}
              >
                {vendor.verificationStatus?.charAt(0).toUpperCase() +
                  vendor.verificationStatus?.slice(1)}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            {vendor.verificationStatus === "pending" && (
              <>
                <Button
                  className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl gap-2"
                  disabled={actionLoading}
                  onClick={() => handleAction("approve")}
                >
                  <CheckCircle className="h-4 w-4" />
                  Approve
                </Button>
                <Button
                  variant="outline"
                  className="rounded-xl gap-2 text-red-600 border-red-200 hover:bg-red-50"
                  disabled={actionLoading}
                  onClick={() =>
                    handleAction(
                      "reject",
                      "Application did not meet requirements",
                    )
                  }
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </Button>
              </>
            )}
            {vendor.verificationStatus === "approved" && (
              <Button
                variant="outline"
                className="rounded-xl gap-2"
                disabled={actionLoading}
                onClick={() => handleAction("suspend", "Policy violation")}
              >
                <Ban className="h-4 w-4" />
                Suspend
              </Button>
            )}
            {(vendor.verificationStatus === "rejected" ||
              vendor.verificationStatus === "suspended") && (
              <Button
                className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl gap-2"
                disabled={actionLoading}
                onClick={() => handleAction("approve")}
              >
                <CheckCircle className="h-4 w-4" />
                Re-approve
              </Button>
            )}
          </div>
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10">
          <div className="flex items-center gap-2 text-sm">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <span>{vendor.email}</span>
          </div>
          {vendor.phoneNumber && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span>{vendor.phoneNumber}</span>
            </div>
          )}
          {vendor.address && (
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>{vendor.address}</span>
            </div>
          )}
          {vendor.country && (
            <div className="flex items-center gap-2 text-sm">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <span>{vendor.country}</span>
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-4">
        {[
          {
            title: "Total Events",
            value: stats.totalEvents,
            icon: Calendar,
            color: "from-purple-500 to-pink-500",
          },
          {
            title: "Active Events",
            value: stats.activeEvents,
            icon: Calendar,
            color: "from-blue-500 to-cyan-500",
          },
          {
            title: "Tickets Sold",
            value: stats.totalTicketsSold,
            icon: Ticket,
            color: "from-orange-500 to-red-500",
          },
          {
            title: "Revenue",
            value: `$${stats.totalRevenue.toLocaleString()}`,
            icon: DollarSign,
            color: "from-green-500 to-emerald-500",
          },
        ].map((stat) => (
          <div
            key={stat.title}
            className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-2xl p-5 shadow-lg"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-muted-foreground">{stat.title}</p>
              <div
                className={`h-8 w-8 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}
              >
                <stat.icon className="h-4 w-4 text-white" />
              </div>
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Events List */}
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <h3 className="text-lg font-semibold">Events ({events.length})</h3>
        </div>
        {events.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No events created yet</p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {events.map((event: any) => (
              <div
                key={event._id}
                className="flex items-center justify-between p-5 hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-4">
                  {event.imageUrl && (
                    <img
                      src={event.imageUrl}
                      alt={event.name}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                  )}
                  <div>
                    <p className="font-medium">{event.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(event.startingTime).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {event.quantity} tickets
                  </p>
                  {event.isCanceled && (
                    <span className="text-xs text-red-500">Canceled</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
