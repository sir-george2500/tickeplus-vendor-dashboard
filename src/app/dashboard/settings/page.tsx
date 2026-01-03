"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Bell,
    CreditCard,
    Shield,
    Trash2,
    Loader2,
    Check,
    Eye,
    EyeOff,
} from "lucide-react";

export default function SettingsPage() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [notifications, setNotifications] = useState({
        email: true,
        push: false,
        sms: false,
    });
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordSuccess, setPasswordSuccess] = useState(false);
    const [passwordError, setPasswordError] = useState("");

    const handlePasswordChange = async () => {
        if (newPassword !== confirmPassword) {
            setPasswordError("Passwords do not match");
            return;
        }

        if (newPassword.length < 8) {
            setPasswordError("Password must be at least 8 characters");
            return;
        }

        setIsLoading(true);
        setPasswordError("");
        setPasswordSuccess(false);

        // Simulate API call
        setTimeout(() => {
            setPasswordSuccess(true);
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setIsLoading(false);
            setTimeout(() => setPasswordSuccess(false), 3000);
        }, 1000);
    };

    const handleDeleteAccount = async () => {
        if (!confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
            return;
        }

        const confirmText = prompt('Type "DELETE" to confirm account deletion:');
        if (confirmText !== "DELETE") {
            alert("Account deletion cancelled");
            return;
        }

        setIsLoading(true);
        // Simulate delete - implement actual API call
        setTimeout(() => {
            logout();
            router.push("/");
        }, 2000);
    };

    return (
        <div className="min-h-screen bg-white dark:bg-background relative overflow-hidden pb-20">
            {/* Floating gradient shapes */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div
                    className="absolute rounded-full opacity-30"
                    style={{
                        width: "400px",
                        height: "400px",
                        background: "linear-gradient(45deg, oklch(0.65 0.25 280), oklch(0.70 0.20 320))",
                        filter: "blur(60px)",
                        top: "-100px",
                        right: "-100px",
                        animation: "floatShape 20s infinite ease-in-out",
                        animationDelay: "-7s",
                    }}
                />
                <div
                    className="absolute rounded-full opacity-35"
                    style={{
                        width: "350px",
                        height: "350px",
                        background: "linear-gradient(45deg, oklch(0.60 0.20 250), oklch(0.70 0.15 200))",
                        filter: "blur(60px)",
                        top: "50%",
                        left: "-100px",
                        animation: "floatShape 20s infinite ease-in-out",
                        animationDelay: "-12s",
                    }}
                />
            </div>

            <div className="relative z-10 max-w-4xl mx-auto p-6 space-y-6">
                {/* Header */}
                <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-primary via-purple-500 to-secondary bg-clip-text text-transparent">
                        Settings
                    </h2>
                    <p className="text-muted-foreground mt-2">
                        Manage your account settings and preferences
                    </p>
                </div>

                {/* Notifications */}
                <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
                    <div className="flex items-center gap-3 mb-6">
                        <Bell className="w-5 h-5 text-purple-500" />
                        <h3 className="text-lg font-semibold">Notifications</h3>
                    </div>
                    <div className="space-y-4">
                        {Object.entries(notifications).map(([key, value]) => (
                            <div key={key} className="flex items-center justify-between p-4 backdrop-blur-sm bg-white/30 dark:bg-black/30 rounded-2xl border border-white/20">
                                <div>
                                    <p className="font-medium capitalize">{key} Notifications</p>
                                    <p className="text-sm text-muted-foreground">
                                        Receive {key} notifications for important updates
                                    </p>
                                </div>
                                <button
                                    onClick={() => setNotifications({ ...notifications, [key]: !value })}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${value ? "bg-gradient-to-r from-purple-600 to-blue-600" : "bg-gray-300"
                                        }`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${value ? "translate-x-6" : "translate-x-1"
                                            }`}
                                    />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Password Change */}
                <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
                    <div className="flex items-center gap-3 mb-6">
                        <Shield className="w-5 h-5 text-purple-500" />
                        <h3 className="text-lg font-semibold">Change Password</h3>
                    </div>

                    {passwordSuccess && (
                        <div className="mb-6 backdrop-blur-xl bg-green-500/10 border border-green-500/20 rounded-2xl p-4 text-green-700 dark:text-green-400 flex items-center gap-2">
                            <Check className="w-5 h-5" />
                            Password changed successfully!
                        </div>
                    )}

                    {passwordError && (
                        <div className="mb-6 backdrop-blur-xl bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-red-700 dark:text-red-400">
                            {passwordError}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <Label>Current Password</Label>
                            <div className="relative mt-2">
                                <Input
                                    type={showCurrentPassword ? "text" : "password"}
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    className="backdrop-blur-sm bg-white/50 dark:bg-black/50 border-white/30 pr-10"
                                    placeholder="Enter current password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <Label>New Password</Label>
                            <div className="relative mt-2">
                                <Input
                                    type={showNewPassword ? "text" : "password"}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="backdrop-blur-sm bg-white/50 dark:bg-black/50 border-white/30 pr-10"
                                    placeholder="Enter new password (min 8 characters)"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <Label>Confirm New Password</Label>
                            <Input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="backdrop-blur-sm bg-white/50 dark:bg-black/50 border-white/30 mt-2"
                                placeholder="Confirm new password"
                            />
                        </div>

                        <Button
                            onClick={handlePasswordChange}
                            disabled={isLoading || !currentPassword || !newPassword || !confirmPassword}
                            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                        >
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Update Password
                        </Button>
                    </div>
                </div>

                {/* Payment Methods */}
                <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
                    <div className="flex items-center gap-3 mb-6">
                        <CreditCard className="w-5 h-5 text-purple-500" />
                        <h3 className="text-lg font-semibold">Payment Methods</h3>
                    </div>
                    <div className="space-y-4">
                        <div className="p-4 backdrop-blur-sm bg-white/30 dark:bg-black/30 rounded-2xl border border-white/20">
                            <p className="text-sm text-muted-foreground">
                                Configure your payment processor accounts to receive earnings
                            </p>
                            <Button
                                variant="outline"
                                className="mt-4 backdrop-blur-sm bg-white/50 dark:bg-black/50 border-white/30"
                            >
                                Connect Stripe Account
                            </Button>
                        </div>
                        <div className="p-4 backdrop-blur-sm bg-white/30 dark:bg-black/30 rounded-2xl border border-white/20">
                            <p className="text-sm text-muted-foreground">
                                Alternative payment method for Liberian vendors
                            </p>
                            <Button
                                variant="outline"
                                className="mt-4 backdrop-blur-sm bg-white/50 dark:bg-black/50 border-white/30"
                            >
                                Connect Flutterwave Account
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Danger Zone */}
                <div className="backdrop-blur-xl bg-red-500/5 border border-red-500/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
                    <div className="flex items-center gap-3 mb-6">
                        <Trash2 className="w-5 h-5 text-red-500" />
                        <h3 className="text-lg font-semibold text-red-700 dark:text-red-400">Danger Zone</h3>
                    </div>
                    <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                            Once you delete your account, there is no going back. Please be certain.
                        </p>
                        <Button
                            onClick={handleDeleteAccount}
                            disabled={isLoading}
                            variant="destructive"
                            className="bg-red-600 hover:bg-red-700"
                        >
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Delete Account
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
