"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Plus,
    Search,
    Calendar,
    MapPin,
    DollarSign,
    Users,
    MoreVertical,
    Edit,
    Trash2,
    Copy,
    XCircle,
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Event {
    _id: string;
    name: string;
    category: string;
    eventType: string;
    startingTime: string;
    endingTime: string;
    location: string;
    imageUrl: string;
    isCanceled: boolean;
    tickets: Array<{ name: string; price: number }>;
}

export default function EventsPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [events, setEvents] = useState<Event[]>([]);
    const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<"all" | "active" | "past" | "cancelled">("all");

    useEffect(() => {
        async function fetchEvents() {
            if (!user?._id) return;

            try {
                const response = await api.get(`/events?owner=${user._id}`);
                const eventsData = response.data.data || [];
                setEvents(eventsData);
                setFilteredEvents(eventsData);
            } catch (error) {
                console.error("Failed to fetch events:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchEvents();
    }, [user]);

    // Filter events
    useEffect(() => {
        const now = new Date();
        let filtered = events;

        // Status filter
        if (statusFilter === "active") {
            filtered = filtered.filter(
                (event) => !event.isCanceled && new Date(event.endingTime) > now
            );
        } else if (statusFilter === "past") {
            filtered = filtered.filter((event) => new Date(event.endingTime) <= now);
        } else if (statusFilter === "cancelled") {
            filtered = filtered.filter((event) => event.isCanceled);
        }

        // Search filter
        if (searchQuery) {
            filtered = filtered.filter((event) =>
                event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                event.location.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        setFilteredEvents(filtered);
    }, [events, searchQuery, statusFilter]);

    const getEventStatus = (event: Event) => {
        const now = new Date();
        const startTime = new Date(event.startingTime);
        const endTime = new Date(event.endingTime);

        if (event.isCanceled) return { label: "Cancelled", color: "bg-red-100 text-red-800" };
        if (endTime < now) return { label: "Past", color: "bg-gray-100 text-gray-800" };
        if (startTime > now) return { label: "Upcoming", color: "bg-blue-100 text-blue-800" };
        return { label: "Active", color: "bg-green-100 text-green-800" };
    };

    const handleDelete = async (eventId: string) => {
        if (!confirm("Are you sure you want to delete this event?")) return;

        try {
            await api.delete(`/events/${eventId}`);
            setEvents(events.filter((e) => e._id !== eventId));
        } catch (error) {
            console.error("Failed to delete event:", error);
            alert("Failed to delete event. It may have existing orders.");
        }
    };

    const handleCancel = async (eventId: string) => {
        if (!confirm("Are you sure you want to cancel this event?")) return;

        try {
            await api.put(`/events/cancel-event/${eventId}`);
            setEvents(
                events.map((e) => (e._id === eventId ? { ...e, isCanceled: true } : e))
            );
        } catch (error) {
            console.error("Failed to cancel event:", error);
            alert("Failed to cancel event");
        }
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="h-8 bg-gray-200 rounded w-48 animate-pulse"></div>
                <div className="grid gap-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-32 bg-gray-200 rounded animate-pulse"></div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Events</h2>
                    <p className="text-muted-foreground">
                        Manage your events and track their performance
                    </p>
                </div>
                <Button onClick={() => router.push("/dashboard/events/create")} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create Event
                </Button>
            </div>

            {/* Search and Filters */}
            <div className="flex gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search events..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <div className="flex gap-2">
                    {["all", "active", "past", "cancelled"].map((status) => (
                        <Button
                            key={status}
                            variant={statusFilter === status ? "default" : "outline"}
                            onClick={() => setStatusFilter(status as typeof statusFilter)}
                            className="capitalize"
                        >
                            {status}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Events List */}
            {filteredEvents.length === 0 ? (
                <div className="border-2 border-dashed rounded-lg p-12 text-center">
                    <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No events found</h3>
                    <p className="text-muted-foreground mb-4">
                        {searchQuery || statusFilter !== "all"
                            ? "Try adjusting your filters"
                            : "Get started by creating your first event"}
                    </p>
                    {!searchQuery && statusFilter === "all" && (
                        <Button onClick={() => router.push("/dashboard/events/create")}>
                            <Plus className="h-4 w-4 mr-2" />
                            Create Event
                        </Button>
                    )}
                </div>
            ) : (
                <div className="grid gap-4">
                    {filteredEvents.map((event) => {
                        const status = getEventStatus(event);
                        return (
                            <div
                                key={event._id}
                                className="border rounded-lg p-6 hover:shadow-md transition-shadow"
                            >
                                <div className="flex gap-4">
                                    {/* Event Image */}
                                    <img
                                        src={event.imageUrl || "/placeholder-event.jpg"}
                                        alt={event.name}
                                        className="w-32 h-32 object-cover rounded-lg"
                                    />

                                    {/* Event Details */}
                                    <div className="flex-1">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <h3 className="text-xl font-semibold">{event.name}</h3>
                                                    <span
                                                        className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}
                                                    >
                                                        {status.label}
                                                    </span>
                                                </div>
                                                <div className="space-y-1 text-sm text-muted-foreground">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="h-4 w-4" />
                                                        {new Date(event.startingTime).toLocaleDateString()} -{" "}
                                                        {new Date(event.endingTime).toLocaleDateString()}
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <MapPin className="h-4 w-4" />
                                                        {event.location}
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <DollarSign className="h-4 w-4" />
                                                        {event.tickets.length} ticket type(s)
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="sm">
                                                        <MoreVertical className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem
                                                        onClick={() => router.push(`/dashboard/events/${event._id}/edit`)}
                                                    >
                                                        <Edit className="h-4 w-4 mr-2" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => router.push(`/dashboard/events/${event._id}`)}
                                                    >
                                                        <Users className="h-4 w-4 mr-2" />
                                                        View Details
                                                    </DropdownMenuItem>
                                                    {!event.isCanceled && (
                                                        <DropdownMenuItem onClick={() => handleCancel(event._id)}>
                                                            <XCircle className="h-4 w-4 mr-2" />
                                                            Cancel Event
                                                        </DropdownMenuItem>
                                                    )}
                                                    <DropdownMenuItem
                                                        onClick={() => handleDelete(event._id)}
                                                        className="text-red-600"
                                                    >
                                                        <Trash2 className="h-4 w-4 mr-2" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
