"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import {
    DollarSign,
    TrendingUp,
    CreditCard,
    ArrowUpRight,
    ArrowDownLeft,
    Clock,
    AlertCircle,
    Wallet,
    Download
} from "lucide-react";
import api from "@/lib/api";
import axios from "axios";
import { cn } from "@/lib/utils";

interface Transaction {
    type: string;
    amount: number;
    date: string;
}

interface WalletData {
    balance: number;
    currency: string;
    organizerEarnings: number;
    transactions: Transaction[];
}

export default function EarningsPage() {
    const { user, loading: authLoading } = useAuth();
    const [walletData, setWalletData] = useState<WalletData | null>(null);
    const [withdrawableAmount, setWithdrawableAmount] = useState<number>(0);
    const [loading, setLoading] = useState(true);
    const [requestingPayout, setRequestingPayout] = useState(false);
    const [payoutAmount, setPayoutAmount] = useState<string>("");
    const [payoutPhone, setPayoutPhone] = useState<string>("");
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const fetchEarningsData = useCallback(async () => {
        if (!user?._id) return;

        try {
            setLoading(true);
            setError(null);

            // Fetch wallet data
            try {
                const walletRes = await api.get(`/wallet/${user._id}`);
                setWalletData(walletRes.data);
            } catch (err) {
                // If wallet not found, set empty data
                if (axios.isAxiosError(err) && err.response?.status === 404) {
                    setWalletData({
                        balance: 0,
                        currency: "USD",
                        organizerEarnings: 0,
                        transactions: []
                    });
                } else {
                    throw err;
                }
            }

            // Fetch withdrawable amount
            try {
                const withdrawableRes = await api.get(`/payouts/withdrawable-amount/${user._id}`);
                setWithdrawableAmount(withdrawableRes.data.amount || 0);
            } catch (err) {
                if (axios.isAxiosError(err) && err.response?.status === 404) {
                    setWithdrawableAmount(0);
                }
            }

        } catch (err) {
            console.error("Failed to fetch earnings data:", err);
            setError("Failed to load earnings data. Please try again.");
        } finally {
            setLoading(false);
        }
    }, [user?._id]);

    useEffect(() => {
        if (authLoading) return;

        if (user?._id) {
            fetchEarningsData();
        } else {
            setLoading(false);
        }
    }, [user, authLoading, fetchEarningsData]);

    const handlePayoutRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!payoutAmount || !payoutPhone) return;

        const amount = parseFloat(payoutAmount);
        if (isNaN(amount) || amount <= 0) {
            setError("Please enter a valid amount");
            return;
        }

        if (amount > withdrawableAmount) {
            setError("Amount exceeds withdrawable balance");
            return;
        }

        try {
            setRequestingPayout(true);
            setError(null);
            setSuccess(null);

            await api.post("/payouts/disburse", {
                amount,
                phone: payoutPhone,
                organizerId: user?._id
            });

            setSuccess("Payout request submitted successfully!");
            setPayoutAmount("");
            setPayoutPhone("");
            fetchEarningsData(); // Refresh data
        } catch (err) {
            console.error("Payout request failed:", err);
            if (axios.isAxiosError(err) && err.response) {
                setError(err.response.data?.message || "Failed to process payout request");
            } else {
                setError("Failed to process payout request");
            }
        } finally {
            setRequestingPayout(false);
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
                        Earnings & Payouts
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Manage your revenue, track earnings, and request payouts.
                    </p>
                </div>
                <Button
                    variant="outline"
                    className="gap-2 backdrop-blur-sm bg-white/30 dark:bg-black/30 border-white/20 hover:bg-white/50"
                >
                    <Download className="h-4 w-4" />
                    Export Report
                </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-6 md:grid-cols-3">
                {/* Total Earnings */}
                <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-6 shadow-xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <DollarSign className="h-24 w-24 text-purple-500 transform rotate-12" />
                    </div>
                    <div className="relative z-10">
                        <p className="text-sm font-medium text-muted-foreground mb-1">Total Earnings</p>
                        <h3 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 bg-clip-text text-transparent">
                            ${walletData?.organizerEarnings?.toLocaleString() || "0.00"}
                        </h3>
                        <div className="flex items-center gap-1 mt-2 text-xs text-green-500 bg-green-500/10 px-2 py-1 rounded-full w-fit">
                            <TrendingUp className="h-3 w-3" />
                            <span>Lifetime revenue</span>
                        </div>
                    </div>
                </div>

                {/* Withdrawable Balance */}
                <div className="backdrop-blur-xl bg-gradient-to-br from-purple-600/10 to-blue-600/10 border border-purple-500/20 rounded-3xl p-6 shadow-xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Wallet className="h-24 w-24 text-blue-500 transform -rotate-12" />
                    </div>
                    <div className="relative z-10">
                        <p className="text-sm font-medium text-purple-600 dark:text-purple-400 mb-1">Available for Payout</p>
                        <h3 className="text-3xl font-bold text-purple-700 dark:text-purple-300">
                            ${withdrawableAmount.toLocaleString() || "0.00"}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-2">
                            Funds from completed events
                        </p>
                    </div>
                </div>

                {/* Pending/Escrow */}
                <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-6 shadow-xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Clock className="h-24 w-24 text-orange-500 transform rotate-12" />
                    </div>
                    <div className="relative z-10">
                        <p className="text-sm font-medium text-muted-foreground mb-1">Pending Balance</p>
                        <h3 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 bg-clip-text text-transparent">
                            ${((walletData?.organizerEarnings || 0) - withdrawableAmount).toLocaleString() || "0.00"}
                        </h3>
                        <div className="flex items-center gap-1 mt-2 text-xs text-orange-500 bg-orange-500/10 px-2 py-1 rounded-full w-fit">
                            <Clock className="h-3 w-3" />
                            <span>Held until event completion</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* Transaction History */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-6 shadow-xl">
                        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                            <CreditCard className="h-5 w-5 text-purple-500" />
                            Recent Transactions
                        </h2>

                        <div className="space-y-4">
                            {walletData?.transactions && walletData.transactions.length > 0 ? (
                                walletData.transactions.slice().reverse().map((tx, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center justify-between p-4 rounded-2xl bg-white/40 dark:bg-black/40 border border-white/10 hover:bg-white/60 transition-colors group"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={cn(
                                                "h-10 w-10 rounded-full flex items-center justify-center",
                                                tx.amount >= 0
                                                    ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                                                    : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                                            )}>
                                                {tx.amount >= 0 ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900 dark:text-gray-100">
                                                    {tx.type === "ticket_purchase" ? "Ticket Sale" :
                                                        tx.type === "Withdrawal" ? "Payout Withdrawal" :
                                                            tx.type.replace(/_/g, " ")}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {new Date(tx.date).toLocaleDateString()} • {new Date(tx.date).toLocaleTimeString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className={cn(
                                                "font-bold",
                                                tx.amount >= 0 ? "text-green-600 dark:text-green-400" : "text-gray-900 dark:text-gray-100"
                                            )}>
                                                {tx.amount >= 0 ? "+" : ""}${Math.abs(tx.amount).toLocaleString()}
                                            </p>
                                            <p className="text-xs text-muted-foreground capitalize">
                                                {tx.amount < 0 ? "Completed" : "Received"}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-12 text-muted-foreground">
                                    <Clock className="h-12 w-12 mx-auto mb-3 opacity-20" />
                                    <p>No transactions yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Request Payout */}
                <div className="space-y-6">
                    <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-6 shadow-xl sticky top-6">
                        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                            <Wallet className="h-5 w-5 text-blue-500" />
                            Request Payout
                        </h2>

                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl p-4 mb-6">
                            <div className="flex gap-3">
                                <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0" />
                                <div className="text-sm text-blue-800 dark:text-blue-300">
                                    <p className="font-medium mb-1">Payout Policy</p>
                                    <p>Funds become available for withdrawal 24 hours after your event ends successfully.</p>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handlePayoutRequest} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Amount to Withdraw</label>
                                <div className="relative">
                                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        value={payoutAmount}
                                        onChange={(e) => setPayoutAmount(e.target.value)}
                                        className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-black/50 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                                        min="1"
                                        max={withdrawableAmount}
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground text-right">
                                    Max: ${withdrawableAmount.toLocaleString()}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Mobile Money Number</label>
                                <input
                                    type="tel"
                                    placeholder="e.g. 231880000000"
                                    value={payoutPhone}
                                    onChange={(e) => setPayoutPhone(e.target.value)}
                                    className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-black/50 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                                />
                            </div>

                            {error && (
                                <div className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-100 dark:border-red-800">
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div className="text-sm text-green-500 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg border border-green-100 dark:border-green-800">
                                    {success}
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-lg shadow-purple-500/30 rounded-xl h-12 text-base"
                                disabled={requestingPayout || withdrawableAmount <= 0}
                            >
                                {requestingPayout ? (
                                    <span className="flex items-center gap-2">
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                        Processing...
                                    </span>
                                ) : (
                                    "Request Payout"
                                )}
                            </Button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
