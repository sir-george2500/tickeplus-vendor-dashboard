import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    description?: string;
    loading?: boolean;
}

export function StatCard({
    title,
    value,
    icon: Icon,
    trend,
    description,
    loading = false,
}: StatCardProps) {
    if (loading) {
        return (
            <div className="rounded-xl border bg-card text-card-foreground shadow p-6 animate-pulse">
                <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                    <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
                <div className="space-y-2">
                    <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-40"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-xl border bg-card text-card-foreground shadow p-6 transition-all hover:shadow-md">
            <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                <h3 className="tracking-tight text-sm font-medium text-muted-foreground">
                    {title}
                </h3>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="space-y-1">
                <div className="text-2xl font-bold">{value}</div>
                {(trend || description) && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {trend && (
                            <span
                                className={cn(
                                    "font-medium",
                                    trend.isPositive ? "text-green-600" : "text-red-600"
                                )}
                            >
                                {trend.isPositive ? "+" : ""}
                                {trend.value}%
                            </span>
                        )}
                        {description && <span>{description}</span>}
                    </div>
                )}
            </div>
        </div>
    );
}
