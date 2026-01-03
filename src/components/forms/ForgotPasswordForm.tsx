"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import api from "@/lib/api";
import axios from "axios";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const emailSchema = z.object({
    email: z.string().email("Invalid email address"),
});

const resetSchema = z.object({
    securityCode: z.string().min(4, "Code is required"),
    newPassword: z.string().min(6, "Password must be at least 6 characters"),
});

export function ForgotPasswordForm() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [step, setStep] = useState<"email" | "reset">("email");
    const [email, setEmail] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    const emailForm = useForm<z.infer<typeof emailSchema>>({
        resolver: zodResolver(emailSchema),
        mode: "onChange",
        defaultValues: { email: "" },
    });

    const resetForm = useForm<z.infer<typeof resetSchema>>({
        resolver: zodResolver(resetSchema),
        mode: "onChange",
        defaultValues: { securityCode: "", newPassword: "" },
    });

    async function onEmailSubmit(values: z.infer<typeof emailSchema>) {
        setIsLoading(true);
        setError(null);
        setMessage(null);
        try {
            const response = await api.post("/user/forgot-password", values);
            if (response.data.success) {
                setEmail(values.email);
                setStep("reset");
                setMessage("Security code sent to your email.");
            } else {
                setError(response.data.message || "Failed to send code");
            }
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message || "Something went wrong");
            } else {
                setError("Something went wrong");
            }
        } finally {
            setIsLoading(false);
        }
    }

    async function onResetSubmit(values: z.infer<typeof resetSchema>) {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.post("/user/verify-otp-and-reset-password", {
                email,
                ...values,
            });
            if (response.data.success) {
                router.push("/login?reset=true");
            } else {
                setError(response.data.message || "Reset failed");
            }
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message || "Something went wrong");
            } else {
                setError("Something went wrong");
            }
        } finally {
            setIsLoading(false);
        }
    }

    if (step === "email") {
        return (
            <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
                <Form {...emailForm}>
                    <form onSubmit={emailForm.handleSubmit(onEmailSubmit)} className="space-y-6">
                        <FormField
                            control={emailForm.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem className="animate-slide-in" style={{ animationDelay: '0.3s' }}>
                                    <FormLabel className="text-sm font-medium">Email Address</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="you@example.com"
                                            {...field}
                                            className="h-12 bg-white/50 dark:bg-black/20 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl transition-all duration-300"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        {error && (
                            <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg p-3 animate-slide-in">
                                {error}
                            </div>
                        )}
                        <Button
                            type="submit"
                            className="w-full h-12 bg-gradient-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/25 hover:scale-[1.02] transition-all duration-300 text-base font-semibold rounded-xl animate-slide-in"
                            style={{ animationDelay: '0.4s' }}
                            disabled={isLoading}
                        >
                            {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                            Send Security Code
                        </Button>
                    </form>
                </Form>
                <div className="text-center text-sm mt-6 animate-slide-in" style={{ animationDelay: '0.5s' }}>
                    <Link href="/login" className="font-semibold text-primary hover:text-primary/80 transition-colors">
                        Back to Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
            {message && (
                <div className="mb-6 text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                    {message}
                </div>
            )}
            <Form {...resetForm}>
                <form onSubmit={resetForm.handleSubmit(onResetSubmit)} className="space-y-6">
                    <FormField
                        control={resetForm.control}
                        name="securityCode"
                        render={({ field }) => (
                            <FormItem className="animate-slide-in" style={{ animationDelay: '0.3s' }}>
                                <FormLabel className="text-sm font-medium">Security Code</FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="Enter code"
                                        {...field}
                                        className="h-12 bg-white/50 dark:bg-black/20 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl transition-all duration-300"
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={resetForm.control}
                        name="newPassword"
                        render={({ field }) => (
                            <FormItem className="animate-slide-in" style={{ animationDelay: '0.4s' }}>
                                <FormLabel className="text-sm font-medium">New Password</FormLabel>
                                <FormControl>
                                    <Input
                                        type="password"
                                        {...field}
                                        className="h-12 bg-white/50 dark:bg-black/20 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl transition-all duration-300"
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {error && (
                        <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg p-3 animate-slide-in">
                            {error}
                        </div>
                    )}
                    <Button
                        type="submit"
                        className="w-full h-12 bg-gradient-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/25 hover:scale-[1.02] transition-all duration-300 text-base font-semibold rounded-xl animate-slide-in"
                        style={{ animationDelay: '0.5s' }}
                        disabled={isLoading}
                    >
                        {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                        Reset Password
                    </Button>
                </form>
            </Form>
        </div>
    );
}
