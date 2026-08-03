import { VenueType, BookingType, PlayerStats, SportsIdentityType, AchievementType, CommunityType, NotificationType, RewardTransactionType, HealthDataType } from "@/types";

// In-memory mock database store for when postgres is offline
export class MockDatabase {
  private static instance: MockDatabase;

  public sports = [
    { id: "s1", name: "football", label: "Football", color: "#4CAF50" },
    { id: "s2", name: "badminton", label: "Badminton", color: "#7E57C2" },
    { id: "s3", name: "cricket", label: "Cricket", color: "#26C6DA" },
    { id: "s4", name: "tennis", label: "Tennis", color: "#FFEE58" },
    { id: "s5", name: "pickleball", label: "Pickleball", color: "#FF7043" },
    { id: "s6", name: "basketball", label: "Basketball", color: "#FF8F00" },
  ];

  public venues: VenueType[] = [
    {
      id: "v1",
      name: "Greenfield Sports Arena",
      description: "State of the art sports complex in Kharadi. Features high-quality artificial grass for football and premium synthetic courts for badminton. Fully floodlit with ample parking.",
      location: "Kharadi, Pune",
      latitude: 18.5524,
      longitude: 73.9535,
      city: "Pune",
      state: "Maharashtra",
      pincode: "411014",
      area: "Kharadi",
      images: [],
      coverImage: "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&q=80&w=800",
      rating: 4.8,
      reviewCount: 142,
      openingTime: "06:00",
      closingTime: "23:00",
      featured: true,
      verified: true,
      courts: [
        {
          id: "c1",
          venueId: "v1",
          sportId: "s1",
          name: "Football Arena 1 (7v7)",
          surface: "Artificial grass",
          indoor: false,
          pricePerHour: 1500,
          sport: { name: "football", label: "Football", icon: null, color: "#4CAF50" },
        },
        {
          id: "c2",
          venueId: "v1",
          sportId: "s2",
          name: "Badminton Court A (Wooden)",
          surface: "Wood",
          indoor: true,
          pricePerHour: 800,
          sport: { name: "badminton", label: "Badminton", icon: null, color: "#7E57C2" },
        },
      ],
      amenities: [
        { id: "a1", name: "Parking", available: true, notes: "Free parking up to 30 cars" },
        { id: "a2", name: "Washrooms", available: true, notes: null },
        { id: "a3", name: "Lockers", available: true, notes: "Complimentary lockers" },
        { id: "a4", name: "Floodlights", available: true, notes: null },
      ],
    },
    {
      id: "v2",
      name: "Apex Indoor Turf",
      description: "Premium indoor sports facility offering weather-proof futsal and multi-sport court. Fully air-conditioned lounge and clean changing rooms.",
      location: "Kothrud, Pune",
      latitude: 18.5074,
      longitude: 73.8077,
      city: "Pune",
      state: "Maharashtra",
      pincode: "411038",
      area: "Kothrud",
      images: [],
      coverImage: "https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&q=80&w=800",
      rating: 4.6,
      reviewCount: 89,
      openingTime: "07:00",
      closingTime: "22:00",
      featured: false,
      verified: true,
      courts: [
        {
          id: "c4",
          venueId: "v2",
          sportId: "s1",
          name: "Futsal Arena (Indoor)",
          surface: "Synthetic turf",
          indoor: true,
          pricePerHour: 1800,
          sport: { name: "football", label: "Football", icon: null, color: "#4CAF50" },
        },
      ],
      amenities: [
        { id: "a5", name: "Parking", available: true, notes: "Paid parking" },
        { id: "a6", name: "Washrooms", available: true, notes: null },
        { id: "a7", name: "Cafeteria", available: true, notes: "Healthy snacks" },
      ],
    },
  ];

  public bookings: BookingType[] = [];
  public communities: CommunityType[] = [
    {
      id: "com1",
      name: "Pune Football Association",
      description: "The largest hub for Football enthusiasts in Pune. Find matches, create teams, and schedule leagues.",
      coverImage: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800",
      memberCount: 245,
      sportName: "Football",
      womenOnly: false,
    },
    {
      id: "com2",
      name: "Women's Pickleball Hub",
      description: "A safe and exclusive space for women pickleball players in Pune. Weekly tournaments, play matches, and socialize.",
      coverImage: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=800",
      memberCount: 112,
      sportName: "Pickleball",
      womenOnly: true,
    },
  ];

  public posts = [
    {
      id: "p1",
      communityId: "com1",
      authorName: "Rahul Sharma",
      content: "Anyone up for a 7v7 friendly match at Greenfield Sports Arena this Friday at 7 PM? Need 4 more players!",
      likes: 12,
      comments: [
        { id: "c1", authorName: "Karan Malhotra", content: "I am in! Let me know if you book Court 1." },
      ],
      type: "MATCH_INVITE",
      createdAt: new Date().toISOString(),
    },
  ];

  public playerStats: PlayerStats = {
    totalMatches: 48,
    totalWins: 32,
    totalLosses: 16,
    winRate: 66.7,
    streak: 5,
    level: 12,
    rewardsPoints: 850,
    healthPoints: 2400,
    totalSpend: 12500,
  };

  public sportsIdentities: SportsIdentityType[] = [
    { id: "si1", sportName: "Football", skillLevel: "Advanced", matchesPlayed: 32, wins: 20, losses: 12, winRate: 62.5, streak: 4 },
    { id: "si2", sportName: "Badminton", skillLevel: "Intermediate", matchesPlayed: 16, wins: 12, losses: 4, winRate: 75.0, streak: 2 },
  ];

  public achievements: AchievementType[] = [
    { id: "ac1", name: "Unstoppable", description: "Won 5 matches in a row", icon: null, category: "Streak", unlockedAt: new Date().toISOString() },
    { id: "ac2", name: "Fitness Guru", description: "Synced Google Fit for 4 weeks", icon: null, category: "Fitness", unlockedAt: new Date().toISOString() },
    { id: "ac3", name: "Local Legend", description: "Played at 3 different venues", icon: null, category: "Milestone", unlockedAt: new Date().toISOString() },
  ];

  public notifications: NotificationType[] = [
    { id: "n1", type: "BOOKING_REMINDER", title: "Upcoming Booking", body: "Football at Greenfield Sports Arena today at 6 PM", isRead: false, createdAt: new Date().toISOString() },
    { id: "n2", type: "REWARD", title: "Points Earned!", body: "You earned 50 points for syncing Google Fit", isRead: false, createdAt: new Date().toISOString() },
  ];

  public rewardsHistory: RewardTransactionType[] = [
    { id: "rt1", points: 100, type: "EARNED", reason: "BOOKING", createdAt: new Date().toISOString() },
    { id: "rt2", points: 50, type: "EARNED", reason: "FITNESS", createdAt: new Date().toISOString() },
  ];

  public healthLogs: HealthDataType[] = [
    { date: new Date(Date.now() - 24*3600*1000).toISOString().split("T")[0], steps: 8500, calories: 420, distance: 6.2, workouts: 1, activeMinutes: 45 },
    { date: new Date().toISOString().split("T")[0], steps: 11200, calories: 580, distance: 8.4, workouts: 2, activeMinutes: 70 },
  ];

  public news = [
    {
      id: "news1",
      title: "India qualifies for Futsal Continental Cup finals",
      description: "A historic achievement for Indian indoor football as they defeat heavyweights in Asian qualifiers.",
      source: "SportsNet India",
      imageUrl: "https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&q=80&w=300",
      sportName: "Football",
      publishedAt: new Date().toISOString(),
    },
    {
      id: "news2",
      title: "Pickleball surges in popularity in Pune communities",
      description: "Over 40 new courts built in past 6 months as recreational leagues grow exponentially.",
      source: "Pune Chronicles",
      imageUrl: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=300",
      sportName: "Pickleball",
      publishedAt: new Date().toISOString(),
    },
  ];

  private constructor() {}

  public static getInstance(): MockDatabase {
    if (!MockDatabase.instance) {
      MockDatabase.instance = new MockDatabase();
    }
    return MockDatabase.instance;
  }
}
