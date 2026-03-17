"use client";

import { Settings } from "lucide-react";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center">
            <Settings className="h-5 w-5 text-white" />
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 bg-clip-text text-transparent">
            Admin Settings
          </h2>
        </div>
        <p className="text-muted-foreground">Configure platform settings</p>
      </div>

      <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-12 shadow-2xl text-center">
        <Settings className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-40" />
        <h3 className="text-lg font-semibold mb-2">Settings Coming Soon</h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Platform configuration options such as payment gateway settings, email
          templates, and feature toggles will be available here.
        </p>
      </div>
    </div>
  );
}
