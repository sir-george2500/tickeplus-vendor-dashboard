"use client";

import { useState, useEffect } from "react";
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
import { Loader2, CheckCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

const formSchema = z.object({
    activationCode: z.string().min(4, "Activation code is required"),
});

export function VerifyAccountForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email");

    const [isLoading, setIsLoading] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        mode: "onChange",
        defaultValues: {
            activationCode: "",
        },
    });

    useEffect(() => {
        if (!email) {
            router.push("/register");
        }
    }, [email, router]);

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.post("/user/verifyActivationCode", {
                email,
                activationCode: values.activationCode,
            });
            if (response.data.success) {
                setSuccess(true);
                setTimeout(() => {
                    router.push("/login?verified=true");
                }, 2000);
            } else {
                setError(response.data.message || "Verification failed");
            }
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message || "Invalid activation code");
            } else {
                setError("Something went wrong");
            }
        } finally {
            setIsLoading(false);
        }
    }

    async function handleResendCode() {
        setIsResending(true);
        setError(null);
        try {
            const response = await api.post("/user/resend-activation-code", { email });
            if (response.data.success) {
                setError(null);
                // Show success message temporarily
                const successMsg = "Activation code resent to your email!";
                setError(successMsg);
                setTimeout(() => setError(null), 3000);
            }
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message || "Failed to resend code");
            }
        } finally {
            setIsResending(false);
        }
    }

    if (success) {
        return (
            <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up text-center">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">Account Verified!</h2>
                <p className="text-muted-foreground mb-4">Redirecting you to login...</p>
            </div>
        );
    }

    return (
        <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold mb-2">Verify Your Account</h2>
                <p className="text-sm text-muted-foreground">
                    We&apos;ve sent a verification code to <span className="font-semibold">{email}</span>
                </p>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                        control={form.control}
                        name="activationCode"
                        render={({ field }) => (
                            <FormItem className="animate-slide-in" style={{ animationDelay: '0.3s' }}>
                                <FormLabel className="text-sm font-medium">Activation Code</FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="Enter 6-digit code"
                                        {...field}
                                        className="h-12 bg-white/50 dark:bg-black/20 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl transition-all duration-300 text-center text-lg tracking-widest"
                                        maxLength={6}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {error && (
                        <div className={`text-sm ${error.includes('resent') ? 'text-green-600 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : 'text-destructive bg-destructive/10 border-destructive/20'} border rounded-lg p-3 animate-slide-in`}>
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
                        Verify Account
                    </Button>

                    <div className="text-center text-sm animate-slide-in" style={{ animationDelay: '0.5s' }}>
                        <span className="text-muted-foreground">Didn&apos;t receive the code? </span>
                        <button
                            type="button"
                            onClick={handleResendCode}
                            disabled={isResending}
                            className="font-semibold text-primary hover:text-primary/80 transition-colors disabled:opacity-50"
                        >
                            {isResending ? "Resending..." : "Resend Code"}
                        </button>
                    </div>
                </form>
            </Form>
        </div>
    );
}
