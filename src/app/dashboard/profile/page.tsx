"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import api from "@/lib/api";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
    FormDescription,
} from "@/components/ui/form";
import { User, Mail, Phone, Building, MapPin, Loader2, Camera } from "lucide-react";

const profileSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    phone: z.string().optional(),
    businessName: z.string().optional(),
    aboutOrganizer: z.string().optional(),
    address: z.string().optional(),
    country: z.string().optional(),
});

export default function ProfilePage() {
    const { user } = useAuth();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string>("");

    const form = useForm<z.infer<typeof profileSchema>>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            name: user?.name || "",
            email: user?.email || "",
            phone: user?.phone || "",
            businessName: user?.businessName || "",
            aboutOrganizer: user?.aboutOrganizer || "",
            address: user?.address || "",
            country: user?.country || "",
        },
    });

    useEffect(() => {
        if (user) {
            form.reset({
                name: user.name || "",
                email: user.email || "",
                phone: user.phone || "",
                businessName: user.businessName || "",
                aboutOrganizer: user.aboutOrganizer || "",
                address: user.address || "",
                country: user.country || "",
            });
            if (user.avatar) {
                setAvatarPreview(user.avatar);
            }
        }
    }, [user, form]);

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Please select an image file");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError("Image must be less than 2MB");
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setAvatarPreview(reader.result as string);
        };
        reader.readAsDataURL(file);

        // Upload avatar
        try {
            const formData = new FormData();
            formData.append("avatar", file);
            formData.append("email", user?.email || "");

            await api.post("/user/uploadAvatar", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            console.error("Failed to upload avatar:", err);
            setError("Failed to upload avatar");
        }
    };

    async function onSubmit(values: z.infer<typeof profileSchema>) {
        if (!user?.email) return;

        setIsLoading(true);
        setError(null);
        setSuccess(false);

        try {
            await api.patch(`/user/update/${user.email}`, values);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            console.error("Failed to update profile:", err);
            if (axios.isAxiosError(err) && err.response) {
                setError(err.response.data?.message || "Failed to update profile");
            } else {
                setError("Failed to update profile");
            }
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-white dark:bg-background relative overflow-hidden pb-20">
            {/* Floating gradient shapes - matching Auth page */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div
                    className="absolute rounded-full opacity-30"
                    style={{
                        width: "400px",
                        height: "400px",
                        background: "linear-gradient(45deg, oklch(0.65 0.25 280), oklch(0.70 0.20 320))",
                        filter: "blur(60px)",
                        top: "-100px",
                        left: "-100px",
                        animation: "floatShape 20s infinite ease-in-out",
                    }}
                />
                <div
                    className="absolute rounded-full opacity-35"
                    style={{
                        width: "350px",
                        height: "350px",
                        background: "linear-gradient(45deg, oklch(0.60 0.20 250), oklch(0.70 0.15 200))",
                        filter: "blur(60px)",
                        bottom: "-80px",
                        right: "-80px",
                        animation: "floatShape 20s infinite ease-in-out",
                        animationDelay: "-5s",
                    }}
                />
            </div>

            <div className="relative z-10 max-w-4xl mx-auto p-6 space-y-6">
                {/* Header */}
                <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-primary via-purple-500 to-secondary bg-clip-text text-transparent">
                        Profile Settings
                    </h2>
                    <p className="text-muted-foreground mt-2">
                        Manage your account information and preferences
                    </p>
                </div>

                {/* Success/Error Messages */}
                {success && (
                    <div className="backdrop-blur-xl bg-green-500/10 border border-green-500/20 rounded-2xl p-4 text-green-700 dark:text-green-400 animate-fade-in">
                        Profile updated successfully!
                    </div>
                )}
                {error && (
                    <div className="backdrop-blur-xl bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-red-700 dark:text-red-400 animate-fade-in">
                        {error}
                    </div>
                )}

                {/* Avatar Section */}
                <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
                    <h3 className="text-lg font-semibold mb-6">Profile Picture</h3>
                    <div className="flex items-center gap-6">
                        <div className="relative group">
                            <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-purple-500 to-blue-500 p-1">
                                <div className="w-full h-full rounded-full overflow-hidden bg-white dark:bg-gray-900 flex items-center justify-center">
                                    {avatarPreview ? (
                                        <img
                                            src={avatarPreview}
                                            alt="Avatar"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <User className="w-16 h-16 text-muted-foreground" />
                                    )}
                                </div>
                            </div>
                            <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 rounded-full cursor-pointer transition-opacity">
                                <Camera className="w-8 h-8 text-white" />
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleAvatarChange}
                                    className="hidden"
                                />
                            </label>
                        </div>
                        <div>
                            <p className="font-medium">{user?.name || "Vendor"}</p>
                            <p className="text-sm text-muted-foreground">
                                Click on the image to upload a new profile picture
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                                PNG, JPG up to 2MB
                            </p>
                        </div>
                    </div>
                </div>

                {/* Profile Form */}
                <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
                    <h3 className="text-lg font-semibold mb-6">Personal Information</h3>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <div className="grid gap-6 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-2">
                                                <User className="w-4 h-4" />
                                                Full Name
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    className="backdrop-blur-sm bg-white/50 dark:bg-black/50 border-white/30"
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="email"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-2">
                                                <Mail className="w-4 h-4" />
                                                Email
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    disabled
                                                    className="backdrop-blur-sm bg-white/50 dark:bg-black/50 border-white/30"
                                                />
                                            </FormControl>
                                            <FormDescription className="text-xs">
                                                Email cannot be changed
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="phone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-2">
                                                <Phone className="w-4 h-4" />
                                                Phone Number
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    placeholder="+1 (555) 123-4567"
                                                    className="backdrop-blur-sm bg-white/50 dark:bg-black/50 border-white/30"
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="businessName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-2">
                                                <Building className="w-4 h-4" />
                                                Business Name
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    placeholder="Your Company Name"
                                                    className="backdrop-blur-sm bg-white/50 dark:bg-black/50 border-white/30"
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="aboutOrganizer"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>About</FormLabel>
                                        <FormControl>
                                            <textarea
                                                {...field}
                                                placeholder="Tell us about yourself or your business..."
                                                className="w-full min-h-[120px] rounded-xl backdrop-blur-sm bg-white/50 dark:bg-black/50 border border-white/30 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="grid gap-6 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="address"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-2">
                                                <MapPin className="w-4 h-4" />
                                                Address
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    placeholder="123 Main St"
                                                    className="backdrop-blur-sm bg-white/50 dark:bg-black/50 border-white/30"
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="country"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Country</FormLabel>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    placeholder="Liberia"
                                                    className="backdrop-blur-sm bg-white/50 dark:bg-black/50 border-white/30"
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="flex gap-4 pt-4">
                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                                >
                                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Save Changes
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => router.back()}
                                    className="backdrop-blur-sm bg-white/50 dark:bg-black/50 border-white/30"
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </Form>
                </div>
            </div>
        </div>
    );
}
