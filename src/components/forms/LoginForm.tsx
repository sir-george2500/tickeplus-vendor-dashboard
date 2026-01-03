"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/context/AuthContext";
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
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";

const formSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

export function LoginForm() {
    const { login } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        mode: "onChange",
        defaultValues: {
            email: "",
            password: "",
        },
    });

    async function onSubmit(values: z.infer<typeof formSchema>) {
        console.log("[LoginForm] Starting login with:", values.email);
        setIsLoading(true);
        setError(null);
        try {
            console.log("[LoginForm] Calling API...");
            const response = await api.post("/user/login-user", values);
            console.log("[LoginForm] Response:", response.data);

            if (response.data.success !== false) {
                const { token, user } = response.data;
                console.log("[LoginForm] Login successful, calling context login");
                await login(token, user);
                console.log("[LoginForm] Context login complete");
            } else {
                console.log("[LoginForm] Login failed:", response.data.message);
                setError(response.data.message || "Login failed");
            }
        } catch (err) {
            console.error("[LoginForm] Error during login:", err);
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message || "Invalid credentials");
            } else {
                setError("Something went wrong");
            }
        } finally {
            console.log("[LoginForm] Login complete, setting loading to false");
            setIsLoading(false);
        }
    }

    return (
        <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                        control={form.control}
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
                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem className="animate-slide-in" style={{ animationDelay: '0.4s' }}>
                                <div className="flex items-center justify-between mb-2">
                                    <FormLabel className="text-sm font-medium">Password</FormLabel>
                                    <Link
                                        href="/forgot-password"
                                        className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>
                                <FormControl>
                                    <div className="relative">
                                        <Input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Enter your password"
                                            {...field}
                                            className="h-12 bg-white/50 dark:bg-black/20 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl pr-12 transition-all duration-300"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="absolute right-1 top-1/2 -translate-y-1/2 h-10 w-10 hover:bg-primary/10 rounded-lg transition-colors"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </Button>
                                    </div>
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
                        Sign In
                    </Button>
                </form>
            </Form>
            <div className="text-center text-sm mt-6 animate-slide-in" style={{ animationDelay: '0.6s' }}>
                <span className="text-muted-foreground">Don&apos;t have an account? </span>
                <Link href="/register" className="font-semibold text-primary hover:text-primary/80 transition-colors">
                    Sign up
                </Link>
            </div>
        </div>
    );
}
