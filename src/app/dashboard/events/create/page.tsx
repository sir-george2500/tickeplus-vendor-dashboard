"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import api from "@/lib/api";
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
import { Loader2, Plus, Trash2, Upload, ArrowLeft } from "lucide-react";

// Validation schema
const formSchema = z
  .object({
    name: z
      .string()
      .min(3, "Event name must be at least 3 characters")
      .max(100, "Event name cannot exceed 100 characters"),
    category: z.string().min(1, "Category is required"),
    eventType: z.string().min(1, "Event type is required"),
    startingTime: z
      .string()
      .min(1, "Start time is required")
      .refine(
        (val) => new Date(val) > new Date(),
        "Start time must be in the future",
      ),
    endingTime: z.string().min(1, "End time is required"),
    description: z
      .string()
      .min(10, "Description must be at least 10 characters")
      .max(2000, "Description cannot exceed 2000 characters"),
    location: z
      .string()
      .min(3, "Location is required")
      .max(200, "Location cannot exceed 200 characters"),
    tickets: z
      .array(
        z.object({
          name: z
            .string()
            .min(1, "Ticket name is required")
            .max(50, "Ticket name cannot exceed 50 characters"),
          price: z
            .number()
            .min(0, "Price must be 0 or greater")
            .max(100000, "Price cannot exceed 100,000"),
          quantity: z
            .number()
            .int("Quantity must be a whole number")
            .min(1, "Quantity must be at least 1")
            .max(50000, "Quantity cannot exceed 50,000"),
        }),
      )
      .min(1, "At least one ticket type is required"),
    isFeatured: z.boolean(),
  })
  .refine(
    (data) => {
      if (!data.startingTime || !data.endingTime) return true;
      return new Date(data.endingTime) > new Date(data.startingTime);
    },
    {
      message: "End time must be after start time",
      path: ["endingTime"],
    },
  );

export default function CreateEventPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string>("");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      category: "",
      eventType: "",
      startingTime: "",
      endingTime: "",
      description: "",
      location: "",
      tickets: [{ name: "General Admission", price: 0, quantity: 100 }],
      isFeatured: false,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "tickets",
  });

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "image" | "banner",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (type === "image") {
        setImageFile(file);
        setImagePreview(reader.result as string);
      } else {
        setBannerFile(file);
        setBannerPreview(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user?._id) {
      setError("User not authenticated");
      return;
    }

    if (!imageFile) {
      setError("Event image is required");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Create FormData for multipart upload
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("category", values.category);
      formData.append("eventType", values.eventType);
      formData.append("startingTime", values.startingTime);
      formData.append("endingTime", values.endingTime);
      formData.append("description", values.description);
      formData.append("location", values.location);
      formData.append("tickets", JSON.stringify(values.tickets));
      formData.append("isFeatured", values.isFeatured.toString());
      formData.append("owner", user._id);
      formData.append("aboutOrganizer", user.aboutOrganizer || "");
      formData.append("image", imageFile);
      if (bannerFile) {
        formData.append("bannerImage", bannerFile);
      }

      const response = await api.post("/events/add-event", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data) {
        router.push("/dashboard/events");
      }
    } catch (err: any) {
      console.error("Failed to create event:", err);
      setError(err.response?.data?.message || "Failed to create event");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Create Event</h2>
          <p className="text-muted-foreground">
            Fill in the details to create a new event
          </p>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 text-destructive">
          <p className="font-medium">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Info Section */}
          <div className="rounded-xl border bg-card p-6 space-y-6">
            <h3 className="text-lg font-semibold">Basic Information</h3>

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Name*</FormLabel>
                  <FormControl>
                    <Input placeholder="Summer Music Festival" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category*</FormLabel>
                    <FormControl>
                      <Input placeholder="Music, Sports, Tech..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="eventType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event Type*</FormLabel>
                    <FormControl>
                      <Input placeholder="Concert, Conference..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description*</FormLabel>
                  <FormControl>
                    <textarea
                      placeholder="Describe your event..."
                      className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Date & Time Section */}
          <div className="rounded-xl border bg-card p-6 space-y-6">
            <h3 className="text-lg font-semibold">Date & Time</h3>

            <div className="grid gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="startingTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date & Time*</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endingTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Date & Time*</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Location Section */}
          <div className="rounded-xl border bg-card p-6 space-y-6">
            <h3 className="text-lg font-semibold">Location</h3>

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Venue*</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Madison Square Garden, New York"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Include venue name, city, and country
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Tickets Section */}
          <div className="rounded-xl border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Ticket Types</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ name: "", price: 0, quantity: 100 })}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Ticket Type
              </Button>
            </div>

            {fields.map((field, index) => (
              <div key={field.id} className="p-4 border rounded-lg space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Ticket Type {index + 1}</h4>
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <FormField
                    control={form.control}
                    name={`tickets.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ticket Name*</FormLabel>
                        <FormControl>
                          <Input placeholder="VIP, Regular..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`tickets.${index}.price`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price (USD)*</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseFloat(e.target.value) || 0)
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`tickets.${index}.quantity`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantity*</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            placeholder="100"
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseInt(e.target.value) || 1)
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Images Section */}
          <div className="rounded-xl border bg-card p-6 space-y-6">
            <h3 className="text-lg font-semibold">Images</h3>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Event Image */}
              <div className="space-y-4">
                <FormLabel>Event Image* (Required)</FormLabel>
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  {imagePreview ? (
                    <div className="space-y-4">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setImageFile(null);
                          setImagePreview("");
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div>
                      <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mb-2">
                        Click to upload event image
                      </p>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageChange(e, "image")}
                        className="max-w-xs mx-auto"
                      />
                      <p className="text-xs text-muted-foreground mt-2">
                        PNG, JPG up to 5MB
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Banner Image */}
              <div className="space-y-4">
                <FormLabel>Banner Image (Optional)</FormLabel>
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  {bannerPreview ? (
                    <div className="space-y-4">
                      <img
                        src={bannerPreview}
                        alt="Banner Preview"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setBannerFile(null);
                          setBannerPreview("");
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div>
                      <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mb-2">
                        Click to upload banner
                      </p>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageChange(e, "banner")}
                        className="max-w-xs mx-auto"
                      />
                      <p className="text-xs text-muted-foreground mt-2">
                        PNG, JPG up to 5MB
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Settings Section */}
          <div className="rounded-xl border bg-card p-6 space-y-6">
            <h3 className="text-lg font-semibold">Settings</h3>

            <FormField
              control={form.control}
              name="isFeatured"
              render={({ field }) => (
                <FormItem className="flex items-center gap-2">
                  <FormControl>
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={field.onChange}
                      className="h-4 w-4 rounded border-gray-300"
                    />
                  </FormControl>
                  <div>
                    <FormLabel className="text-sm font-normal cursor-pointer">
                      Feature this event on homepage
                    </FormLabel>
                    <FormDescription>
                      Featured events get more visibility
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Event
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isLoading}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
