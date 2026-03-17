"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Calendar,
  Settings,
  LogOut,
  User,
  DollarSign,
  ShoppingCart,
  Megaphone,
  Users,
  Store,
  BarChart3,
  Shield,
  Banknote,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

const vendorNavigation = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Events", href: "/dashboard/events", icon: Calendar },
  { name: "Orders", href: "/dashboard/orders", icon: ShoppingCart },
  { name: "Earnings", href: "/dashboard/earnings", icon: DollarSign },
  { name: "Marketing", href: "/dashboard/marketing", icon: Megaphone },
  { name: "Profile", href: "/dashboard/profile", icon: User },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

const adminNavigation = [
  { name: "Overview", href: "/admin", icon: LayoutDashboard },
  { name: "Vendors", href: "/admin/vendors", icon: Store },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Events", href: "/admin/events", icon: Calendar },
  { name: "Payouts", href: "/admin/payouts", icon: Banknote },
  { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { logout, isAdmin } = useAuth();

  const navigation = isAdmin ? adminNavigation : vendorNavigation;
  const brandLabel = isAdmin ? "Tick8 Admin" : "Tick8 Plus";

  return (
    <div className="flex h-full w-64 flex-col backdrop-blur-xl bg-white/40 dark:bg-black/40 border-r border-white/20">
      {/* Logo/Brand */}
      <div className="flex h-20 items-center px-6 border-b border-white/20 gap-3">
        {isAdmin && (
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-red-500 to-orange-500">
            <Shield className="h-4 w-4 text-white" />
          </div>
        )}
        <h1
          className={cn(
            "text-xl font-bold bg-clip-text text-transparent",
            isAdmin
              ? "bg-gradient-to-r from-red-500 via-orange-500 to-amber-500"
              : "bg-gradient-to-r from-purple-600 via-purple-500 to-blue-600",
          )}
        >
          {brandLabel}
        </h1>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <nav className="space-y-2">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href || pathname?.startsWith(item.href + "/");
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                  isActive
                    ? isAdmin
                      ? "bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg shadow-red-500/30"
                      : "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/30"
                    : "text-gray-700 dark:text-gray-300 hover:bg-white/60 dark:hover:bg-black/60",
                )}
              >
                <item.icon
                  className={cn(
                    "h-5 w-5 transition-transform group-hover:scale-110",
                    isActive && "drop-shadow-lg",
                  )}
                />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <Button
          variant="ghost"
          className="justify-start gap-3 text-red-600 hover:bg-red-50/50 dark:hover:bg-red-950/50 hover:text-red-700 rounded-xl transition-all duration-200"
          onClick={logout}
        >
          <LogOut className="h-5 w-5" />
          Logout
        </Button>
      </div>
    </div>
  );
}
