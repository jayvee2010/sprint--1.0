import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Clear existing data in correct dependency order
  await prisma.couponRedemption.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.rewardTransaction.deleteMany();
  await prisma.healthData.deleteMany();
  await prisma.matchStat.deleteMany();
  await prisma.match.deleteMany();
  await prisma.feedback.deleteMany();
  await prisma.venueReview.deleteMany();
  await prisma.calendarEvent.deleteMany();
  await prisma.qRCode.deleteMany();
  await prisma.sessionUsage.deleteMany();
  await prisma.sessionBundle.deleteMany();
  await prisma.giftCardRedeemed.deleteMany();
  await prisma.giftCard.deleteMany();
  await prisma.refundRequest.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.bookingPlayer.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.bookingSlot.deleteMany();
  await prisma.pricingRule.deleteMany();
  await prisma.courtImage.deleteMany();
  await prisma.court.deleteMany();
  await prisma.fAQ.deleteMany();
  await prisma.venueAmenity.deleteMany();
  await prisma.communityEvent.deleteMany();
  await prisma.like.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.communityMember.deleteMany();
  await prisma.community.deleteMany();
  await prisma.friendship.deleteMany();
  await prisma.friendRequest.deleteMany();
  await prisma.sportPreference.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.aIInsight.deleteMany();
  await prisma.leaderboardEntry.deleteMany();
  await prisma.newsArticle.deleteMany();
  await prisma.sportsIdentity.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.playerVenueStats.deleteMany();
  await prisma.playerProfile.deleteMany();
  await prisma.ownerProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.sport.deleteMany();
  await prisma.venue.deleteMany();

  console.log("All tables cleared.");

  // 1. Create Sports
  const sportsData = [
    { name: "football", label: "Football", icon: "Activity", color: "#4CAF50" },
    { name: "badminton", label: "Badminton", icon: "Activity", color: "#7E57C2" },
    { name: "cricket", label: "Cricket", icon: "Activity", color: "#26C6DA" },
    { name: "tennis", label: "Tennis", icon: "Activity", color: "#FFEE58" },
    { name: "pickleball", label: "Pickleball", icon: "Activity", color: "#FF7043" },
    { name: "basketball", label: "Basketball", icon: "Activity", color: "#FF8F00" },
    { name: "volleyball", label: "Volleyball", icon: "Activity", color: "#E91E63" },
  ];

  const sportsMap: Record<string, any> = {};
  for (const sport of sportsData) {
    const s = await prisma.sport.create({ data: sport });
    sportsMap[sport.name] = s;
  }
  console.log("Sports seeded.");

  // 2. Create Users (Player, Owner, Admin)
  const passwordHash = await bcrypt.hash("password123", 12);

  const admin = await prisma.user.create({
    data: {
      email: "admin@playsphere.com",
      displayName: "PlaySphere Admin",
      passwordHash,
      role: "ADMIN",
    },
  });

  const owner = await prisma.user.create({
    data: {
      email: "owner@playsphere.com",
      displayName: "Karan Malhotra",
      phone: "+91 98765 43210",
      passwordHash,
      role: "OWNER",
      ownerProfile: {
        create: {
          businessName: "Malhotra Turf Holdings",
          phone: "+91 98765 43210",
          verified: true,
        },
      },
    },
    include: { ownerProfile: true },
  });

  const player = await prisma.user.create({
    data: {
      email: "player@playsphere.com",
      displayName: "Rahul Sharma",
      phone: "+91 90123 45678",
      passwordHash,
      role: "PLAYER",
      playerProfile: {
        create: {
          bio: "Passionate footballer, regular badminton player. Love weekend tournaments!",
          city: "Pune",
          state: "Maharashtra",
          level: 12,
          streak: 5,
          rewardsPoints: 850,
          healthPoints: 2400,
          totalMatches: 48,
          totalWins: 32,
          totalLosses: 16,
          totalSpend: 12500,
        },
      },
    },
    include: { playerProfile: true },
  });

  console.log("Users seeded.");

  // 3. Sports Identities, Badges, Achievements for Player
  if (player.playerProfile) {
    const pId = player.playerProfile.id;

    // Identities
    await prisma.sportsIdentity.create({
      data: {
        playerId: pId,
        sportId: sportsMap["football"].id,
        skillLevel: "Advanced",
        matchesPlayed: 32,
        wins: 20,
        losses: 12,
        winRate: 62.5,
        streak: 4,
      },
    });

    await prisma.sportsIdentity.create({
      data: {
        playerId: pId,
        sportId: sportsMap["badminton"].id,
        skillLevel: "Intermediate",
        matchesPlayed: 16,
        wins: 12,
        losses: 4,
        winRate: 75.0,
        streak: 2,
      },
    });

    // Badges
    await prisma.badge.createMany({
      data: [
        { playerId: pId, name: "Early Bird", description: "Played a match before 7 AM", tier: "Bronze" },
        { playerId: pId, name: "Goal Machine", description: "Scored 10+ goals in Football matches", tier: "Silver" },
        { playerId: pId, name: "Century Club", description: "Played 50+ total hours", tier: "Gold" },
      ],
    });

    // Achievements
    await prisma.achievement.createMany({
      data: [
        { playerId: pId, name: "Unstoppable", description: "Won 5 matches in a row", category: "Streak" },
        { playerId: pId, name: "Fitness Guru", description: "Synced Google Fit for 4 weeks", category: "Fitness" },
        { playerId: pId, name: "Local Legend", description: "Played at 3 different venues", category: "Milestone" },
      ],
    });
  }

  // 4. Create Venues
  const venue1 = await prisma.venue.create({
    data: {
      ownerId: owner.ownerProfile?.id,
      name: "Greenfield Sports Arena",
      description: "State of the art sports complex in Kharadi. Features high-quality artificial grass for football and premium synthetic courts for badminton. Fully floodlit with ample parking.",
      aiDescription: "Discover Greenfield Sports Arena in Kharadi, Pune, where high-octane sporting action meets top-tier amenities. Highly rated for its pristine artificial grass and synthetic badminton courts, it's the perfect arena for night tournaments and casual weekend play.",
      location: "Kharadi, Pune",
      latitude: 18.5524,
      longitude: 73.9535,
      city: "Pune",
      state: "Maharashtra",
      pincode: "411014",
      area: "Kharadi",
      phone: "+91 20 6789 0123",
      email: "info@greenfieldsports.com",
      coverImage: "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&q=80&w=800",
      rating: 4.8,
      reviewCount: 142,
      featured: true,
      verified: true,
      openingTime: "06:00",
      closingTime: "23:00",
      amenities: {
        createMany: {
          data: [
            { name: "Parking", available: true, notes: "Free parking up to 30 cars" },
            { name: "Washrooms", available: true },
            { name: "Lockers", available: true, notes: "Complimentary lockers" },
            { name: "Floodlights", available: true },
            { name: "Drinking Water", available: true },
            { name: "Seating", available: true },
            { name: "First Aid", available: true },
          ],
        },
      },
      faqs: {
        createMany: {
          data: [
            { question: "What is the cancellation policy?", answer: "Cancellations made 24 hours in advance receive a full refund. Same-day cancellations receive a 50% refund." },
            { question: "Do you rent rackets?", answer: "Yes, badminton rackets and football shoes are available for rent at the reception." },
          ],
        },
      },
    },
  });

  const venue2 = await prisma.venue.create({
    data: {
      ownerId: owner.ownerProfile?.id,
      name: "Apex Indoor Turf",
      description: "Premium indoor sports facility offering weather-proof futsal and multi-sport court. Fully air-conditioned lounge and clean changing rooms.",
      aiDescription: "Beat the heat and rain at Apex Indoor Turf, Pune's favorite indoor sports dome. Providing premium air-conditioned comfort, seamless indoor futsal courts, and pristine showers, it sets the bar for professional corporate sports events.",
      location: "Kothrud, Pune",
      latitude: 18.5074,
      longitude: 73.8077,
      city: "Pune",
      state: "Maharashtra",
      pincode: "411038",
      area: "Kothrud",
      phone: "+91 20 4455 6677",
      email: "play@apexturf.com",
      coverImage: "https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&q=80&w=800",
      rating: 4.6,
      reviewCount: 89,
      featured: false,
      verified: true,
      openingTime: "07:00",
      closingTime: "22:00",
      amenities: {
        createMany: {
          data: [
            { name: "Parking", available: true, notes: "Paid parking" },
            { name: "Washrooms", available: true },
            { name: "Floodlights", available: true },
            { name: "Cafeteria", available: true, notes: "Healthy snacks and shakes" },
          ],
        },
      },
    },
  });

  console.log("Venues seeded.");

  // 5. Create Courts
  const court1 = await prisma.court.create({
    data: {
      venueId: venue1.id,
      sportId: sportsMap["football"].id,
      name: "Football Arena 1 (7v7)",
      surface: "Artificial grass",
      indoor: false,
      pricePerHour: 1500,
    },
  });

  const court2 = await prisma.court.create({
    data: {
      venueId: venue1.id,
      sportId: sportsMap["badminton"].id,
      name: "Badminton Court A (Wooden)",
      surface: "Wood",
      indoor: true,
      pricePerHour: 800,
    },
  });

  const court3 = await prisma.court.create({
    data: {
      venueId: venue1.id,
      sportId: sportsMap["badminton"].id,
      name: "Badminton Court B (Synthetic)",
      surface: "Synthetic",
      indoor: true,
      pricePerHour: 700,
    },
  });

  const court4 = await prisma.court.create({
    data: {
      venueId: venue2.id,
      sportId: sportsMap["football"].id,
      name: "Futsal Arena (Indoor)",
      surface: "Synthetic turf",
      indoor: true,
      pricePerHour: 1800,
    },
  });

  const court5 = await prisma.court.create({
    data: {
      venueId: venue1.id,
      sportId: sportsMap["pickleball"].id,
      name: "Pickleball Pro Court",
      surface: "Acrylic",
      indoor: false,
      pricePerHour: 900,
    },
  });

  console.log("Courts seeded.");

  // 6. Create Booking Slots (generate slots for today)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const hours = [7, 8, 9, 10, 16, 17, 18, 19, 20, 21];

  for (const hr of hours) {
    const startStr = `${hr.toString().padStart(2, "0")}:00`;
    const endStr = `${(hr + 1).toString().padStart(2, "0")}:00`;

    // Venue 1 slots
    await prisma.bookingSlot.create({
      data: {
        venueId: venue1.id,
        courtId: court1.id,
        date: today,
        startTime: startStr,
        endTime: endStr,
        price: court1.pricePerHour,
        isBooked: hr === 18 || hr === 19, // Booked 6-8 PM
        status: hr === 18 || hr === 19 ? "BOOKED" : "AVAILABLE",
      },
    });

    await prisma.bookingSlot.create({
      data: {
        venueId: venue1.id,
        courtId: court2.id,
        date: today,
        startTime: startStr,
        endTime: endStr,
        price: court2.pricePerHour,
        isBooked: hr === 9,
        status: hr === 9 ? "BOOKED" : "AVAILABLE",
      },
    });
  }

  console.log("Booking slots seeded.");

  // 7. Create Sample Booking for Player
  const slotToBook = await prisma.bookingSlot.findFirst({
    where: {
      venueId: venue1.id,
      courtId: court1.id,
      startTime: "18:00",
    },
  });

  if (slotToBook) {
    const booking = await prisma.booking.create({
      data: {
        userId: player.id,
        venueId: venue1.id,
        courtId: court1.id,
        slotId: slotToBook.id,
        date: today,
        startTime: "18:00",
        endTime: "19:00",
        totalAmount: 1500,
        finalAmount: 1500,
        status: "CONFIRMED",
        paymentStatus: "PAID",
        paymentMethod: "UPI",
        qrCodeData: `VERIFY-${player.id}-${venue1.id}-${today.getTime()}`,
        players: {
          createMany: {
            data: [
              { name: "Rahul Sharma", phone: player.phone, isCreator: true },
              { name: "Sumit Goel", phone: "+91 91111 22222" },
            ],
          },
        },
      },
    });

    // Create matching transaction
    await prisma.transaction.create({
      data: {
        bookingId: booking.id,
        userId: player.id,
        amount: 1500,
        type: "BOOKING",
        status: "COMPLETED",
        paymentMethod: "UPI",
        description: "Booking at Greenfield Sports Arena - Football Arena 1 (7v7)",
      },
    });
  }

  // 8. Create Community Forums
  const comm1 = await prisma.community.create({
    data: {
      name: "Pune Football Association",
      description: "The largest hub for Football enthusiasts in Pune. Find matches, create teams, and schedule leagues.",
      coverImage: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800",
      sportId: sportsMap["football"].id,
      womenOnly: false,
      members: {
        createMany: {
          data: [
            { userId: player.id, role: "MODERATOR" },
            { userId: admin.id, role: "ADMIN" },
          ],
        },
      },
    },
  });

  const comm2 = await prisma.community.create({
    data: {
      name: "Women's Pickleball Hub",
      description: "A safe and exclusive space for women pickleball players in Pune. Weekly tournaments, play matches, and socialize.",
      coverImage: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=800",
      sportId: sportsMap["pickleball"].id,
      womenOnly: true,
      members: {
        create: {
          userId: admin.id,
          role: "ADMIN",
        },
      },
    },
  });

  console.log("Communities seeded.");

  // 9. Create Post and Comment in Pune Football Association
  const post = await prisma.post.create({
    data: {
      communityId: comm1.id,
      authorId: player.id,
      content: "Anyone up for a 7v7 friendly match at Greenfield Sports Arena this Friday at 7 PM? Need 4 more players!",
      type: "MATCH_INVITE",
      comments: {
        create: {
          authorId: admin.id,
          content: "I am in! Let me know if you book Court 1.",
        },
      },
    },
  });

  console.log("Posts and comments seeded.");

  // 10. Create News Articles
  await prisma.newsArticle.createMany({
    data: [
      {
        title: "India qualifies for Futsal Continental Cup finals",
        description: "A historic achievement for Indian indoor football as they defeat heavyweights in Asian qualifiers.",
        source: "SportsNet India",
        imageUrl: "https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&q=80&w=300",
        sportId: sportsMap["football"].id,
      },
      {
        title: "Pickleball surges in popularity in Pune communities",
        description: "Over 40 new courts built in past 6 months as recreational leagues grow exponentially.",
        source: "Pune Chronicles",
        imageUrl: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=300",
        sportId: sportsMap["pickleball"].id,
      },
    ],
  });

  // 11. Create Leaderboard Entries
  await prisma.leaderboardEntry.createMany({
    data: [
      { userId: player.id, sportId: sportsMap["football"].id, category: "CITY", score: 240, period: "ALL_TIME", rank: 14 },
      { userId: player.id, sportId: sportsMap["badminton"].id, category: "ALL_TIME", score: 180, period: "ALL_TIME", rank: 25 },
    ],
  });

  // 12. Create Health Data logs
  await prisma.healthData.createMany({
    data: [
      { userId: player.id, date: new Date(today.getTime() - 24*3600*1000), steps: 8500, calories: 420, distance: 6.2, workouts: 1, activeMinutes: 45, source: "GOOGLE_FIT" },
      { userId: player.id, date: today, steps: 11200, calories: 580, distance: 8.4, workouts: 2, activeMinutes: 70, source: "GOOGLE_FIT" },
    ],
  });

  console.log("Leaderboards and health data seeded.");
  console.log("Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
