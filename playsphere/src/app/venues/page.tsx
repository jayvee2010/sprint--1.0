"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  MapPin,
  Star,
  Filter,
  SlidersHorizontal,
  X,
  ChevronDown,
  Grid3X3,
  List,
  Dumbbell,
  Clock,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton, CardSkeleton } from "@/components/ui/skeleton";
import { cn, formatPrice, formatDistance } from "@/lib/utils";
import { useFilterStore } from "@/store/authStore";
import { VenueType } from "@/types";

const SPORTS = [
  "Football", "Cricket", "Basketball", "Badminton",
  "Volleyball", "Tennis", "Pickleball", "Table Tennis", "Futsal",
];

const AMENITIES = [
  "Parking", "Washrooms", "Lockers", "Floodlights",
  "Equipment", "Drinking Water", "Seating", "Cafeteria", "First Aid",
];

const SORT_OPTIONS = [
  { value: "distance", label: "Nearest" },
  { value: "rating", label: "Highest Rated" },
  { value: "price_asc", label: "Lowest Price" },
  { value: "price_desc", label: "Highest Price" },
  { value: "popular", label: "Most Popular" },
];

function FilterPanel({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const {
    selectedSport,
    setSelectedSport,
    priceRange,
    setPriceRange,
    amenities,
    toggleAmenity,
    resetFilters,
  } = useFilterStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          transition={{ type: "spring", damping: 25 }}
          className="fixed inset-y-0 right-0 z-40 w-full max-w-sm bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-y-auto"
        >
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </h2>
              <button
                onClick={onClose}
                className="h-8 w-8 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Sport Filter */}
            <div className="mb-6">
              <h3 className="text-sm font-medium mb-3">Sport</h3>
              <div className="flex flex-wrap gap-2">
                {SPORTS.map((sport) => (
                  <button
                    key={sport}
                    onClick={() => setSelectedSport(selectedSport === sport ? null : sport)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-medium border transition-all",
                      selectedSport === sport
                        ? "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-700 dark:text-emerald-300"
                        : "border-zinc-200 text-zinc-600 hover:border-zinc-300 dark:border-zinc-700 dark:text-zinc-400"
                    )}
                  >
                    {sport}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="mb-6">
              <h3 className="text-sm font-medium mb-3">
                Price Range: ₹{priceRange[0]} – ₹{priceRange[1]}
              </h3>
              <div className="flex gap-2 items-center">
                <input
                  type="range"
                  min={0}
                  max={5000}
                  step={100}
                  value={priceRange[0]}
                  onChange={(e) =>
                    setPriceRange([parseInt(e.target.value), priceRange[1]])
                  }
                  className="flex-1 accent-emerald-500"
                />
                <input
                  type="range"
                  min={0}
                  max={5000}
                  step={100}
                  value={priceRange[1]}
                  onChange={(e) =>
                    setPriceRange([priceRange[0], parseInt(e.target.value)])
                  }
                  className="flex-1 accent-emerald-500"
                />
              </div>
            </div>

            {/* Amenities */}
            <div className="mb-6">
              <h3 className="text-sm font-medium mb-3">Amenities</h3>
              <div className="grid grid-cols-2 gap-2">
                {AMENITIES.map((amenity) => (
                  <button
                    key={amenity}
                    onClick={() => toggleAmenity(amenity)}
                    className={cn(
                      "px-3 py-2 rounded-lg text-xs font-medium border transition-all text-left",
                      amenities.includes(amenity)
                        ? "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-700 dark:text-emerald-300"
                        : "border-zinc-200 text-zinc-600 hover:border-zinc-300 dark:border-zinc-700 dark:text-zinc-400"
                    )}
                  >
                    {amenity}
                  </button>
                ))}
              </div>
            </div>

            <Button
              variant="ghost"
              className="w-full text-sm text-zinc-500"
              onClick={resetFilters}
            >
              Reset All Filters
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function VenuesPage() {
  const [venues, setVenues] = useState<VenueType[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const { searchQuery, setSearchQuery, sortBy, setSortBy, selectedSport, priceRange, amenities } = useFilterStore();

  useEffect(() => {
    const fetchVenues = async () => {
      try {
        const res = await fetch("/api/venues");
        if (res.ok) {
          const data = await res.json();
          setVenues(data.data || []);
        }
      } catch {
        // Fallback: use empty state
      } finally {
        setLoading(false);
      }
    };
    fetchVenues();
  }, []);

  // Apply filters and sorting
  const filteredVenues = venues.filter((venue) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        venue.name.toLowerCase().includes(q) ||
        venue.location.toLowerCase().includes(q) ||
        venue.city.toLowerCase().includes(q) ||
        venue.courts?.some((c) => c.sport.label.toLowerCase().includes(q));
      if (!matchesSearch) return false;
    }
    if (selectedSport) {
      const hasSport = venue.courts?.some(
        (c) => c.sport.label.toLowerCase() === selectedSport.toLowerCase()
      );
      if (!hasSport) return false;
    }
    if (priceRange[0] > 0 || priceRange[1] < 5000) {
      const minPrice = Math.min(...(venue.courts?.map((c) => c.pricePerHour) || [0]));
      if (minPrice < priceRange[0] || minPrice > priceRange[1]) return false;
    }
    if (amenities.length > 0) {
      const venueAmenityNames = venue.amenities?.map((a) => a.name.toLowerCase()) || [];
      const hasAll = amenities.every((a) => venueAmenityNames.includes(a.toLowerCase()));
      if (!hasAll) return false;
    }
    return true;
  });

  // Sort venues
  const sortedVenues = [...filteredVenues].sort((a, b) => {
    switch (sortBy) {
      case "rating":
        return (b.rating || 0) - (a.rating || 0);
      case "price_asc":
        return Math.min(...(a.courts?.map((c) => c.pricePerHour) || [0])) - Math.min(...(b.courts?.map((c) => c.pricePerHour) || [0]));
      case "price_desc":
        return Math.min(...(b.courts?.map((c) => c.pricePerHour) || [0])) - Math.min(...(a.courts?.map((c) => c.pricePerHour) || [0]));
      case "popular":
        return (b.reviewCount || 0) - (a.reviewCount || 0);
      default:
        return (a.distance || 0) - (b.distance || 0);
    }
  });

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-b from-emerald-50/50 to-white dark:from-zinc-900/50 dark:to-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-3xl font-bold tracking-tight mb-2">
              Discover Venues
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 mb-6">
              Find the perfect turf near you
            </p>

            {/* Search & Filter Bar */}
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search venues, sports, or locations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-zinc-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setFilterOpen(true)}
                className="relative"
              >
                <Filter className="h-4 w-4" />
              </Button>
              <div className="hidden sm:flex items-center gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-11 rounded-xl border border-zinc-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-100"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Results */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : venues.length === 0 ? (
          <div className="text-center py-20">
            <MapPin className="h-12 w-12 mx-auto text-zinc-300 mb-4" />
            <h3 className="text-lg font-medium mb-2">No venues found</h3>
            <p className="text-sm text-zinc-500 mb-4">
              Try adjusting your filters or search query
            </p>
            <Button variant="outline">View All Venues</Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedVenues.map((venue, index) => (
              <motion.div
                key={venue.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/venues/${venue.id}`}>
                  <Card hover className="overflow-hidden p-0 h-full">
                    {/* Image */}
                    <div className="relative h-48 bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                      {venue.coverImage ? (
                        <img
                          src={venue.coverImage}
                          alt={venue.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Dumbbell className="h-12 w-12 text-zinc-300 dark:text-zinc-600" />
                        </div>
                      )}
                      <div className="absolute top-3 left-3">
                        <Badge variant="primary" size="sm">
                          {venue.courts?.[0]?.sport?.label || "Multi-Sport"}
                        </Badge>
                      </div>
                      {venue.featured && (
                        <div className="absolute top-3 right-3">
                          <Badge variant="premium" size="sm">
                            Featured
                          </Badge>
                        </div>
                      )}
                      {venue.verified && (
                        <div className="absolute bottom-3 left-3">
                          <Badge variant="success" size="sm">
                            ✓ Verified
                          </Badge>
                        </div>
                      )}
                    </div>

                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="font-semibold text-zinc-900 dark:text-white">
                          {venue.name}
                        </h3>
                        <div className="flex items-center gap-1 text-sm">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span className="font-medium">{venue.rating.toFixed(1)}</span>
                          <span className="text-zinc-400">({venue.reviewCount})</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 text-sm text-zinc-500 mb-3">
                        <MapPin className="h-3.5 w-3.5" />
                        <span className="truncate">{venue.location}</span>
                        {venue.distance !== undefined && (
                          <>
                            <span className="mx-1">·</span>
                            <span>{formatDistance(venue.distance)}</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                          <Wallet className="h-3.5 w-3.5" />
                          <span>₹{Math.min(...venue.courts.map(c => c.pricePerHour))}/hr</span>
                        </div>
                        <div className="flex items-center gap-1 text-zinc-500">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{venue.openingTime}-{venue.closingTime}</span>
                        </div>
                      </div>

                      {/* Amenities */}
                      {venue.amenities && venue.amenities.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {venue.amenities.slice(0, 4).map((amenity) => (
                            <span
                              key={amenity.name}
                              className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                            >
                              {amenity.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Filter Panel */}
      <FilterPanel isOpen={filterOpen} onClose={() => setFilterOpen(false)} />

      {/* Overlay */}
      <AnimatePresence>
        {filterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/20 backdrop-blur-sm"
            onClick={() => setFilterOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
