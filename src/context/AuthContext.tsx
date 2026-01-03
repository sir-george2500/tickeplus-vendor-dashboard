"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";

interface User {
    _id: string;
    name: string;
    email: string;
    role: string;
    businessName?: string;
    avatar?: string;
    phone?: string;
    aboutOrganizer?: string;
    address?: string;
    country?: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (token: string, user: User) => void;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem("token");
            if (token) {
                try {
                    // Verify token and get user data
                    // We can use the /api/v2/user/me endpoint if it exists, or just decode if we trust it (not recommended)
                    // For now, let's assume we persist user data or fetch it.
                    // Since we don't have a dedicated /me endpoint documented in the plan, 
                    // we might rely on the login response storing user data or a new endpoint.
                    // Let's try to fetch from a validate endpoint or similar.
                    // The userController has validateToken which returns user.
                    const response = await api.get("/user/validate-token");
                    if (response.data.success) {
                        setUser(response.data.user);
                    }
                } catch (error) {
                    console.error("Auth check failed", error);
                    localStorage.removeItem("token");
                }
            }
            setLoading(false);
        };

        checkAuth();
    }, []);

    const login = (token: string, userData: User) => {
        console.log("[AuthContext] Login called with token:", token ? "exists" : "missing");
        console.log("[AuthContext] User data:", userData);
        localStorage.setItem("token", token);
        setUser(userData);
        console.log("[AuthContext] Redirecting to /dashboard");
        router.push("/dashboard");
    };

    const logout = async () => {
        try {
            await api.get("/user/logout");
        } catch (error) {
            console.error("Logout failed", error);
        }
        localStorage.removeItem("token");
        setUser(null);
        router.push("/login");
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                logout,
                isAuthenticated: !!user,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
