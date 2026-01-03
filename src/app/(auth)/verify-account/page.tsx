import { Suspense } from "react";
import { VerifyAccountForm } from "@/components/forms/VerifyAccountForm";

function LoadingFallback() {
  return (
    <div className="backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 rounded-3xl p-8 shadow-2xl animate-pulse">
      <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-4 w-48 mx-auto"></div>
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-6 w-64 mx-auto"></div>
      <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
      <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
    </div>
  );
}

export default function VerifyAccountPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <VerifyAccountForm />
    </Suspense>
  );
}
