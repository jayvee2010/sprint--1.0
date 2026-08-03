"use client";

import { create } from "zustand";
import { UserRole } from "@/types";

interface UserProfile {
  id: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  role: UserRole;
  phone: string | null;
  playerProfile?: {
    id: string;
    level: number;
    rewardsPoints: number;
    healthPoints: number;
    totalMatches: number;
    totalWins: number;
  } | null;
}

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  setUser: (user: UserProfile | null, token: string | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user, token) => {
    if (token) {
      localStorage.setItem("playsphere_token", token);
    }
    set({
      user,
      token,
      isAuthenticated: !!user,
      isLoading: false,
    });
  },

  setLoading: (isLoading) => set({ isLoading }),

  logout: () => {
    localStorage.removeItem("playsphere_token");
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },
}));

// UI Store
interface UIState {
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  theme: "light" | "dark" | "system";

  toggleMobileMenu: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setTheme: (theme: "light" | "dark" | "system") => void;
}

export const useUIStore = create<UIState>((set) => ({
  isMobileMenuOpen: false,
  isSearchOpen: false,
  theme: "system",

  toggleMobileMenu: () =>
    set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),
  setSearchOpen: (open) => set({ isSearchOpen: open }),
  setTheme: (theme) => {
    localStorage.setItem("playsphere_theme", theme);
    set({ theme });
  },
}));

// Filter Store
interface FilterState {
  searchQuery: string;
  selectedSport: string | null;
  selectedCity: string | null;
  priceRange: [number, number];
  minRating: number;
  amenities: string[];
  sortBy: string;
  availableNow: boolean;

  setSearchQuery: (query: string) => void;
  setSelectedSport: (sport: string | null) => void;
  setSelectedCity: (city: string | null) => void;
  setPriceRange: (range: [number, number]) => void;
  setMinRating: (rating: number) => void;
  toggleAmenity: (amenity: string) => void;
  setSortBy: (sort: string) => void;
  setAvailableNow: (available: boolean) => void;
  resetFilters: () => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  searchQuery: "",
  selectedSport: null,
  selectedCity: null,
  priceRange: [0, 5000],
  minRating: 0,
  amenities: [],
  sortBy: "distance",
  availableNow: false,

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedSport: (selectedSport) => set({ selectedSport }),
  setSelectedCity: (selectedCity) => set({ selectedCity }),
  setPriceRange: (priceRange) => set({ priceRange }),
  setMinRating: (minRating) => set({ minRating }),
  toggleAmenity: (amenity) =>
    set((state) => ({
      amenities: state.amenities.includes(amenity)
        ? state.amenities.filter((a) => a !== amenity)
        : [...state.amenities, amenity],
    })),
  setSortBy: (sortBy) => set({ sortBy }),
  setAvailableNow: (availableNow) => set({ availableNow }),
  resetFilters: () =>
    set({
      searchQuery: "",
      selectedSport: null,
      selectedCity: null,
      priceRange: [0, 5000],
      minRating: 0,
      amenities: [],
      sortBy: "distance",
      availableNow: false,
    }),
}));
