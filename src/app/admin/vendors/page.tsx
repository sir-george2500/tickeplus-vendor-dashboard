"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Store,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Ban,
  Eye,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/lib/api";

interface Vendor {
  _id: string;
  name: string;
  email: string;
  businessName?: string;
  verificationStatus: string;
  country?: string;
  createdAt: string;
  avatar?: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

const statusConfig: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  pending: {
    label: "Pending",
    color: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-100 dark:bg-amber-900/30",
  },
  approved: {
    label: "Approved",
    color: "text-green-700 dark:text-green-300",
    bg: "bg-green-100 dark:bg-green-900/30",
  },
  rejected: {
    label: "Rejected",
    color: "text-red-700 dark:text-red-300",
    bg: "bg-red-100 dark:bg-red-900/30",
  },
  suspended: {
    label: "Suspended",
    color: "text-gray-700 dark:text-gray-300",
    bg: "bg-gray-100 dark:bg-gray-900/30",
  },
};

export default function VendorManagementPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get("status") || "",
  );
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchVendors = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set("page", page.toString());
      params.set("limit", "10");
      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);

      const response = await api.get(`/admin/management/vendors?${params}`);
      if (response.data.success) {
        setVendors(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (err) {
      console.error("Failed to fetch vendors:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, [statusFilter]);

  const handleAction = async (
    vendorId: string,
    action: string,
    reason?: string,
  ) => {
    try {
      setActionLoading(vendorId);
      await api.put(`/admin/management/vendors/${vendorId}/${action}`, {
        reason,
      });
      fetchVendors(pagination?.page || 1);
    } catch (err: any) {
      console.error(`Failed to ${action} vendor:`, err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchVendors(1);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
            <Store className="h-5 w-5 text-white" />
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 bg-clip-text text-transparent">
            Vendor Management
          </h2>
        </div>
        <p className="text-muted-foreground">
          Review, approve, and manage vendor accounts
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-2xl p-4 shadow-lg">
        <div className="flex flex-col sm:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or business..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-white/50 dark:bg-black/20 border-white/20 rounded-xl"
              />
            </div>
            <Button type="submit" variant="outline" className="rounded-xl">
              Search
            </Button>
          </form>
          <div className="flex gap-2">
            {["", "pending", "approved", "rejected", "suspended"].map(
              (status) => (
                <Button
                  key={status || "all"}
                  variant={statusFilter === status ? "default" : "outline"}
                  size="sm"
                  className={`rounded-xl text-xs ${
                    statusFilter === status
                      ? "bg-gradient-to-r from-red-500 to-orange-500 text-white border-0"
                      : ""
                  }`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status
                    ? status.charAt(0).toUpperCase() + status.slice(1)
                    : "All"}
                </Button>
              ),
            )}
          </div>
        </div>
      </div>

      {/* Vendors Table */}
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl shadow-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 animate-pulse">
                <div className="h-10 w-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-48" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-32" />
                </div>
              </div>
            ))}
          </div>
        ) : vendors.length === 0 ? (
          <div className="p-12 text-center">
            <Store className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-1">No vendors found</h3>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search or filters
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {vendors.map((vendor) => {
              const status =
                statusConfig[vendor.verificationStatus] || statusConfig.pending;
              return (
                <div
                  key={vendor._id}
                  className="flex items-center justify-between p-5 hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    {vendor.avatar ? (
                      <img
                        src={vendor.avatar}
                        alt={vendor.name}
                        className="h-10 w-10 rounded-full object-cover ring-2 ring-white/20"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white font-semibold text-sm">
                        {vendor.name?.charAt(0) || "V"}
                      </div>
                    )}
                    <div>
                      <p className="font-medium">{vendor.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {vendor.email}
                      </p>
                      {vendor.businessName && (
                        <p className="text-xs text-muted-foreground">
                          {vendor.businessName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${status.color} ${status.bg}`}
                    >
                      {status.label}
                    </span>

                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-lg h-8 w-8 p-0"
                        onClick={() =>
                          router.push(`/admin/vendors/${vendor._id}`)
                        }
                      >
                        <Eye className="h-4 w-4" />
                      </Button>

                      {vendor.verificationStatus === "pending" && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="rounded-lg h-8 w-8 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
                            disabled={actionLoading === vendor._id}
                            onClick={() => handleAction(vendor._id, "approve")}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="rounded-lg h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                            disabled={actionLoading === vendor._id}
                            onClick={() =>
                              handleAction(
                                vendor._id,
                                "reject",
                                "Application did not meet requirements",
                              )
                            }
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </>
                      )}

                      {vendor.verificationStatus === "approved" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-lg h-8 w-8 p-0 text-gray-600 hover:text-gray-700 hover:bg-gray-50"
                          disabled={actionLoading === vendor._id}
                          onClick={() =>
                            handleAction(
                              vendor._id,
                              "suspend",
                              "Policy violation",
                            )
                          }
                        >
                          <Ban className="h-4 w-4" />
                        </Button>
                      )}

                      {(vendor.verificationStatus === "rejected" ||
                        vendor.verificationStatus === "suspended") && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-lg h-8 w-8 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
                          disabled={actionLoading === vendor._id}
                          onClick={() => handleAction(vendor._id, "approve")}
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-white/10">
            <p className="text-sm text-muted-foreground">
              Showing {vendors.length} of {pagination.total} vendors
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl"
                disabled={pagination.page <= 1}
                onClick={() => fetchVendors(pagination.page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl"
                disabled={pagination.page >= pagination.pages}
                onClick={() => fetchVendors(pagination.page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
