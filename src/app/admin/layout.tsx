"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/login");
    } else if (!loading && !isAdmin) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, isAdmin, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-background relative overflow-hidden">
      {/* Floating gradient shapes — admin theme (warm tones) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute rounded-full opacity-20"
          style={{
            width: "500px",
            height: "500px",
            background:
              "linear-gradient(45deg, oklch(0.60 0.22 25), oklch(0.65 0.20 40))",
            filter: "blur(80px)",
            top: "-150px",
            left: "-150px",
            animation: "floatShape 25s infinite ease-in-out",
          }}
        />
        <div
          className="absolute rounded-full opacity-25"
          style={{
            width: "400px",
            height: "400px",
            background:
              "linear-gradient(45deg, oklch(0.65 0.18 50), oklch(0.70 0.15 70))",
            filter: "blur(80px)",
            bottom: "-100px",
            right: "-100px",
            animation: "floatShape 25s infinite ease-in-out",
            animationDelay: "-8s",
          }}
        />
        <div
          className="absolute rounded-full opacity-15"
          style={{
            width: "350px",
            height: "350px",
            background:
              "linear-gradient(45deg, oklch(0.62 0.20 15), oklch(0.68 0.18 35))",
            filter: "blur(80px)",
            top: "40%",
            right: "20%",
            animation: "floatShape 25s infinite ease-in-out",
            animationDelay: "-15s",
          }}
        />
      </div>

      <div className="relative z-10 flex h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto">
            <div className="p-6">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
