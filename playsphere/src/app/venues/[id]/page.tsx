"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Star,
  Clock,
  Wallet,
  ChevronLeft,
  Share2,
  Heart,
  Shield,
  Check,
  CalendarDays,
  Users,
  Phone,
  Mail,
  Globe,
  ParkingCircle,
  Utensils,
  ShowerHead,
  Lock,
  Dumbbell,
  Award,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { cn, formatPrice, formatTime, getTimeSlots } from "@/lib/utils";
import { VenueType } from "@/types";

const AMENITY_ICONS: Record<string, any> = {
  Parking: MapPin,
  Washrooms: ShowerHead,
  Lockers: Lock,
  Floodlights: Sparkles,
  Equipment: Dumbbell,
  "Drinking Water": Award,
  Seating: Users,
  Cafeteria: Utensils,
  "First Aid": Shield,
};

export default function VenueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [venue, setVenue] = useState<VenueType | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [slots, setSlots] = useState<any[]>([]);
  const [showBookingForm, setShowBookingForm] = useState(false);

  useEffect(() => {
    const fetchVenue = async () => {
      try {
        const res = await fetch(`/api/venues/${id}`);
        if (res.ok) {
          const data = await res.json();
          setVenue(data.data);
        }
      } catch {
        toast.error("Failed to load venue");
      } finally {
        setLoading(false);
      }
    };
    fetchVenue();
  }, [id]);

  useEffect(() => {
    if (venue && selectedDate) {
      const timeSlots = getTimeSlots(venue.openingTime, venue.closingTime);
      setSlots(
        timeSlots.map((time) => ({
          time,
          isBooked: Math.random() > 0.7,
          price: venue.courts?.[0]?.pricePerHour || 500,
        }))
      );
    }
  }, [venue, selectedDate]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <div className="h-64 sm:h-96 skeleton" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div className="h-8 w-64 skeleton rounded-lg" />
          <div className="h-4 w-96 skeleton rounded-lg" />
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 skeleton rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!venue) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Venue not found</h2>
          <p className="text-zinc-500 mb-4">This venue doesn&apos;t exist or has been removed.</p>
          <Link href="/venues">
            <Button variant="outline">Back to Venues</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Back button */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
        <Link
          href="/venues"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to venues
        </Link>
      </div>

      {/* Hero Image */}
      <div className="relative h-48 sm:h-64 lg:h-96 mt-2 mx-4 sm:mx-6 lg:mx-8 rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        {venue.coverImage ? (
          <img
            src={venue.coverImage}
            alt={venue.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Dumbbell className="h-16 w-16 text-zinc-300 dark:text-zinc-600" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
              {venue.name}
            </h1>
            <div className="flex items-center gap-2 text-white/80 text-sm mt-1">
              <MapPin className="h-4 w-4" />
              {venue.location}
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="icon" className="bg-white/20 backdrop-blur-sm text-white hover:bg-white/30">
              <Heart className="h-4 w-4" />
            </Button>
            <Button variant="secondary" size="icon" className="bg-white/20 backdrop-blur-sm text-white hover:bg-white/30">
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Star, value: venue.rating.toFixed(1), label: `${venue.reviewCount} reviews` },
                { icon: Clock, value: `${venue.openingTime}-${venue.closingTime}`, label: "Open hours" },
                { icon: Wallet, value: formatPrice(Math.min(...(venue.courts?.map(c => c.pricePerHour) || [0]))), label: "Starting from" },
              ].map((stat) => (
                <Card key={stat.label} className="p-4 text-center">
                  <stat.icon className="h-5 w-5 mx-auto mb-1 text-emerald-500" />
                  <div className="text-sm font-semibold">{stat.value}</div>
                  <div className="text-xs text-zinc-500">{stat.label}</div>
                </Card>
              ))}
            </div>

            {/* Description */}
            <div>
              <h2 className="text-lg font-semibold mb-2">About</h2>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {venue.description || "Premium sports venue with state-of-the-art facilities. Book your slot now!"}
              </p>
            </div>

            {/* Courts/Sports */}
            <div>
              <h2 className="text-lg font-semibold mb-4">Sports & Courts</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {venue.courts?.map((court) => (
                  <Card key={court.id} className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="h-10 w-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                        <Dumbbell className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="font-medium">{court.name}</h3>
                        <p className="text-xs text-zinc-500">{court.sport.label}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 text-sm text-zinc-500">
                      <span>{court.surface || "Standard"}</span>
                      <span>·</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        {formatPrice(court.pricePerHour)}/hr
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Amenities */}
            <div>
              <h2 className="text-lg font-semibold mb-4">Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {venue.amenities?.map((amenity) => {
                  const Icon = AMENITY_ICONS[amenity.name] || Shield;
                  return (
                    <div
                      key={amenity.id}
                      className="flex items-center gap-2 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50"
                    >
                      <Icon className="h-4 w-4 text-emerald-500" />
                      <span className="text-sm">{amenity.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-24 space-y-4">
              <Card className="p-5">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-emerald-500" />
                  Book a Slot
                </h3>

                {/* Date picker */}
                <div className="mb-4">
                  <label className="text-xs font-medium text-zinc-500 mb-1.5 block">
                    Select Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-100"
                  />
                </div>

                {/* Time slots */}
                <div className="mb-4">
                  <label className="text-xs font-medium text-zinc-500 mb-1.5 block">
                    Available Slots
                  </label>
                  <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                    {slots.map((slot) => (
                      <button
                        key={slot.time}
                        onClick={() => !slot.isBooked && setSelectedSlot(slot.time)}
                        disabled={slot.isBooked}
                        className={cn(
                          "p-2 rounded-lg text-xs font-medium border transition-all",
                          slot.isBooked
                            ? "bg-zinc-100 text-zinc-300 border-zinc-200 cursor-not-allowed dark:bg-zinc-800 dark:text-zinc-600 dark:border-zinc-700"
                            : selectedSlot === slot.time
                            ? "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-700 dark:text-emerald-300"
                            : "border-zinc-200 text-zinc-700 hover:border-emerald-300 dark:border-zinc-700 dark:text-zinc-300"
                        )}
                      >
                        <div>{formatTime(slot.time)}</div>
                        <div className="text-[10px] text-emerald-500">
                          {formatPrice(slot.price)}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  className="w-full gap-2"
                  disabled={!selectedSlot}
                  onClick={() => setShowBookingForm(true)}
                >
                  {selectedSlot
                    ? `Book at ${formatTime(selectedSlot)}`
                    : "Select a time slot"}
                </Button>
              </Card>

              {/* Contact Info */}
              <Card className="p-5 space-y-3">
                <h3 className="font-semibold text-sm">Contact</h3>
                {venue.phone && (
                  <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                    <Phone className="h-4 w-4" />
                    {venue.phone}
                  </div>
                )}
                {venue.email && (
                  <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                    <Mail className="h-4 w-4" />
                    {venue.email}
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
