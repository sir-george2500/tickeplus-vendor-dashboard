"use client";

import { useAuth } from "@/context/AuthContext";
import { Bell, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  const { user, isAdmin } = useAuth();

  return (
    <header className="flex h-20 items-center justify-between backdrop-blur-xl bg-white/40 dark:bg-black/40 border-b border-white/20 px-8">
      <div>
        <p className="text-sm text-muted-foreground">Welcome back,</p>
        <h2 className="text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 bg-clip-text text-transparent">
          {user?.name || user?.businessName || "User"}
        </h2>
      </div>
      <div className="flex items-center gap-4">
        {/* Role Badge */}
        {isAdmin && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/20">
            <Shield className="h-3.5 w-3.5 text-red-500" />
            <span className="text-xs font-semibold text-red-600 dark:text-red-400">
              {user?.role === "super_admin" ? "Super Admin" : "Admin"}
            </span>
          </div>
        )}
        {!isAdmin && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20">
            <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">
              Vendor
            </span>
          </div>
        )}

        <Button
          variant="ghost"
          size="sm"
          className="relative backdrop-blur-sm bg-white/30 dark:bg-black/30 hover:bg-white/50 dark:hover:bg-black/50 rounded-full h-10 w-10 p-0"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full border-2 border-white" />
        </Button>
        <div className="flex items-center gap-3 backdrop-blur-sm bg-white/30 dark:bg-black/30 rounded-full px-4 py-2">
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt="Avatar"
              className="h-8 w-8 rounded-full object-cover ring-2 ring-purple-500/30"
            />
          ) : (
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-semibold text-sm">
              {user?.name?.charAt(0) || "U"}
            </div>
          )}
          <span className="text-sm font-medium hidden md:block">
            {user?.name || "User"}
          </span>
        </div>
      </div>
    </header>
  );
}
