"use client";

import { useEffect, useState, useCallback } from "react";
import { Banknote, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";

interface PayoutItem {
  _id: string;
  amount: number;
  currency: string;
  status: string;
  phone: string;
  referenceId: string;
  createdAt: string;
  userId?: {
    name: string;
    email: string;
  };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

const statusColors: Record<string, string> = {
  PENDING:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  COMPLETED:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  FAILED: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
};

export default function PayoutManagementPage() {
  const [payouts, setPayouts] = useState<PayoutItem[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchPayouts = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        params.set("page", page.toString());
        params.set("limit", "10");
        if (statusFilter && statusFilter !== "ALL") {
          params.set("status", statusFilter);
        }

        const response = await api.get(`/admin/management/payouts?${params}`);
        if (response.data.success) {
          setPayouts(response.data.data);
          setPagination(response.data.pagination);
        }
      } catch (err) {
        console.error("Failed to fetch payouts:", err);
      } finally {
        setLoading(false);
      }
    },
    [statusFilter],
  );

  useEffect(() => {
    fetchPayouts();
  }, [fetchPayouts, statusFilter]);

  const handleApprove = async (id: string) => {
    if (
      !confirm(
        "Are you sure you want to approve this payout? Have you transferred the funds?",
      )
    )
      return;

    try {
      setProcessingId(id);
      const res = await api.put(`/admin/management/payouts/${id}/approve`, {
        notes: "Approved via dashboard",
      });
      if (res.data.success) {
        setPayouts((prev) =>
          prev.map((p) => (p._id === id ? { ...p, status: "COMPLETED" } : p)),
        );
      }
    } catch (err) {
      console.error("Failed to approve payout:", err);
      alert("Error approving payout");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: string) => {
    const reason = prompt(
      "Enter a reason for rejection (this will refund their wallet):",
    );
    if (!reason) return;

    try {
      setProcessingId(id);
      const res = await api.put(`/admin/management/payouts/${id}/reject`, {
        reason,
      });
      if (res.data.success) {
        setPayouts((prev) =>
          prev.map((p) => (p._id === id ? { ...p, status: "FAILED" } : p)),
        );
      }
    } catch (err) {
      console.error("Failed to reject payout:", err);
      alert("Error rejecting payout");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
            <Banknote className="h-5 w-5 text-white" />
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 bg-clip-text text-transparent">
            Payout Management
          </h2>
        </div>
        <p className="text-muted-foreground">
          Review and process organizer withdrawal requests
        </p>
      </div>

      {/* Filter */}
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-2xl p-4 shadow-lg">
        <div className="flex gap-2 border-b border-white/10 pb-2 mb-2">
          {["PENDING", "COMPLETED", "FAILED", "ALL"].map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? "default" : "outline"}
              size="sm"
              className={`rounded-xl text-xs ${
                statusFilter === status
                  ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0"
                  : ""
              }`}
              onClick={() => setStatusFilter(status)}
            >
              {status.charAt(0) + status.slice(1).toLowerCase()}
            </Button>
          ))}
        </div>
      </div>

      {/* Payouts Table */}
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl shadow-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 animate-pulse">
                <div className="h-10 w-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-48" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-32" />
                </div>
              </div>
            ))}
          </div>
        ) : payouts.length === 0 ? (
          <div className="p-12 text-center">
            <Banknote className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-1">No payout requests</h3>
            <p className="text-sm text-muted-foreground">
              There are currently no {statusFilter.toLowerCase()} requests.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {payouts.map((p) => (
              <div
                key={p._id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 hover:bg-white/5 transition-colors gap-4"
              >
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-lg">
                      ${p.amount.toFixed(2)} {p.currency}
                    </p>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[p.status] || "bg-gray-100 text-gray-800"}`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <p className="text-sm font-medium mt-1">
                    {p.userId?.name || "Unknown Organizer"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {p.userId?.email} • {p.phone}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 text-gray-400">
                    Ref: {p.referenceId}
                  </p>
                  <p className="text-xs text-muted-foreground text-gray-400">
                    Date: {new Date(p.createdAt).toLocaleString()}
                  </p>
                </div>

                {p.status === "PENDING" && (
                  <div className="flex items-center gap-2 mt-2 sm:mt-0 w-full sm:w-auto">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-green-500/50 text-green-600 hover:bg-green-500/10 hover:text-green-700 w-full sm:w-auto"
                      disabled={processingId === p._id}
                      onClick={() => handleApprove(p._id)}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-500/50 text-red-600 hover:bg-red-500/10 hover:text-red-700 w-full sm:w-auto"
                      disabled={processingId === p._id}
                      onClick={() => handleReject(p._id)}
                    >
                      <XCircle className="w-4 h-4 mr-1" /> Reject
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {pagination && pagination.pages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-white/10">
            <p className="text-sm text-muted-foreground">
              Showing {payouts.length} of {pagination.total} requests
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl"
                disabled={pagination.page <= 1}
                onClick={() => fetchPayouts(pagination.page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl"
                disabled={pagination.page >= pagination.pages}
                onClick={() => fetchPayouts(pagination.page + 1)}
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
