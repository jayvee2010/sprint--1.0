export type UserRole = "PLAYER" | "OWNER" | "ADMIN";

export type BookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "RESCHEDULED";

export type PaymentStatus = "PENDING" | "PAID" | "REFUNDED" | "PARTIALLY_REFUNDED" | "FAILED";

export interface VenueType {
  id: string;
  name: string;
  description: string | null;
  location: string;
  latitude: number;
  longitude: number;
  city: string;
  state: string | null;
  pincode: string | null;
  area: string | null;
  images: string[];
  coverImage: string | null;
  rating: number;
  reviewCount: number;
  openingTime: string;
  closingTime: string;
  featured: boolean;
  verified: boolean;
  courts: CourtType[];
  amenities: AmenityType[];
  distance?: number;
  phone?: string | null;
  email?: string | null;
}

export interface CourtType {
  id: string;
  venueId: string;
  sportId: string;
  name: string;
  surface: string | null;
  indoor: boolean;
  pricePerHour: number;
  sport: {
    name: string;
    label: string;
    icon: string | null;
    color: string | null;
  };
}

export interface AmenityType {
  id: string;
  name: string;
  available: boolean;
  notes: string | null;
}

export interface BookingSlotType {
  id: string;
  courtId: string;
  date: string;
  startTime: string;
  endTime: string;
  price: number;
  isBooked: boolean;
  status: string;
}

export interface BookingType {
  id: string;
  bookingNumber: string;
  userId?: string;
  venueId: string;
  courtId: string;
  date: string;
  startTime: string;
  endTime: string;
  totalAmount: number;
  discount: number;
  finalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  venue: { name: string; location: string };
  court: { name: string; sport: { name: string; label: string } };
  players: { name: string; phone: string | null }[];
}

export interface PlayerStats {
  totalMatches: number;
  totalWins: number;
  totalLosses: number;
  winRate: number;
  streak: number;
  level: number;
  rewardsPoints: number;
  healthPoints: number;
  totalSpend: number;
}

export interface SportsIdentityType {
  id: string;
  sportName: string;
  skillLevel: string;
  matchesPlayed: number;
  wins: number;
  losses: number;
  winRate: number;
  streak: number;
}

export interface AchievementType {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  category: string;
  unlockedAt: string;
}

export interface LeaderboardEntryType {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string | null;
  score: number;
  rank: number;
}

export interface CommunityType {
  id: string;
  name: string;
  description: string | null;
  coverImage: string | null;
  memberCount: number;
  sportName?: string;
  womenOnly: boolean;
}

export interface NotificationType {
  id: string;
  type: string;
  title: string;
  body: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface RewardTransactionType {
  id: string;
  points: number;
  type: string;
  reason: string;
  createdAt: string;
}

export interface HealthDataType {
  steps: number;
  calories: number;
  distance: number;
  workouts: number;
  activeMinutes: number;
  date: string;
}

export interface AIInsightType {
  id: string;
  type: string;
  title: string;
  content: string;
  createdAt: string;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Filter types
export interface VenueFilters {
  sport?: string;
  city?: string;
  area?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  amenities?: string[];
  indoor?: boolean;
  outdoor?: boolean;
  availableNow?: boolean;
  sortBy?: "price_asc" | "price_desc" | "distance" | "rating" | "popular";
}
