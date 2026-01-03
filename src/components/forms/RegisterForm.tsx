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
import { Eye, EyeOff, Loader2, CheckCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const formSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    businessName: z.string().min(2, "Business Name is required"),
    phoneNumber: z.string().min(10, "Phone Number is required"),
    address: z.string().min(5, "Address is required"),
    country: z.string().min(2, "Country is required"),
});

export function RegisterForm() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [registeredEmail, setRegisteredEmail] = useState("");

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        mode: "onChange",
        defaultValues: {
            name: "",
            email: "",
            password: "",
            businessName: "",
            phoneNumber: "",
            address: "",
            country: "",
        },
    });

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.post("/user/create-organizer", values);
            if (response.data.success !== false) {
                setRegisteredEmail(values.email);
                setSuccess(true);
                setTimeout(() => {
                    router.push(`/verify-account?email=${encodeURIComponent(values.email)}`);
                }, 2000);
            } else {
                setError(response.data.message || "Registration failed");
            }
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message || "Registration failed");
            } else {
                setError("Something went wrong");
            }
        } finally {
            setIsLoading(false);
        }
    }

    if (success) {
        return (
            <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up text-center">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">Registration Successful!</h2>
                <p className="text-muted-foreground mb-4">
                    We&apos;ve sent a verification code to <span className="font-semibold">{registeredEmail}</span>
                </p>
                <p className="text-sm text-muted-foreground">Redirecting to verification...</p>
            </div>
        );
    }

    return (
        <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="animate-slide-in" style={{ animationDelay: '0.2s' }}>
                                    <FormLabel className="text-sm font-medium">Full Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="John Doe" {...field} className="h-11 bg-white/50 dark:bg-black/20 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl transition-all duration-300" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem className="animate-slide-in" style={{ animationDelay: '0.25s' }}>
                                    <FormLabel className="text-sm font-medium">Email</FormLabel>
                                    <FormControl>
                                        <Input placeholder="you@example.com" {...field} className="h-11 bg-white/50 dark:bg-black/20 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl transition-all duration-300" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem className="animate-slide-in" style={{ animationDelay: '0.3s' }}>
                                <FormLabel className="text-sm font-medium">Password</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <Input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Enter your password"
                                            {...field}
                                            className="h-11 bg-white/50 dark:bg-black/20 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl pr-12 transition-all duration-300"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 hover:bg-primary/10 rounded-lg transition-colors"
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

                    <FormField
                        control={form.control}
                        name="businessName"
                        render={({ field }) => (
                            <FormItem className="animate-slide-in" style={{ animationDelay: '0.35s' }}>
                                <FormLabel className="text-sm font-medium">Business Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="Acme Events" {...field} className="h-11 bg-white/50 dark:bg-black/20 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl transition-all duration-300" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <FormField
                            control={form.control}
                            name="phoneNumber"
                            render={({ field }) => (
                                <FormItem className="animate-slide-in" style={{ animationDelay: '0.4s' }}>
                                    <FormLabel className="text-sm font-medium">Phone Number</FormLabel>
                                    <FormControl>
                                        <Input placeholder="+231 770 123 456" {...field} className="h-11 bg-white/50 dark:bg-black/20 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl transition-all duration-300" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="country"
                            render={({ field }) => (
                                <FormItem className="animate-slide-in" style={{ animationDelay: '0.45s' }}>
                                    <FormLabel className="text-sm font-medium">Country</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Liberia" {...field} className="h-11 bg-white/50 dark:bg-black/20 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl transition-all duration-300" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                            <FormItem className="animate-slide-in" style={{ animationDelay: '0.5s' }}>
                                <FormLabel className="text-sm font-medium">Address</FormLabel>
                                <FormControl>
                                    <Input placeholder="123 Broad Street, Monrovia" {...field} className="h-11 bg-white/50 dark:bg-black/20 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl transition-all duration-300" />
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
                        style={{ animationDelay: '0.65s' }}
                        disabled={isLoading}
                    >
                        {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                        Register
                    </Button>
                </form>
            </Form>
            <div className="text-center text-sm mt-6 animate-slide-in" style={{ animationDelay: '0.7s' }}>
                <span className="text-muted-foreground">Already have an account? </span>
                <Link href="/login" className="font-semibold text-primary hover:text-primary/80 transition-colors">
                    Sign in
                </Link>
            </div>
        </div>
    );
}
