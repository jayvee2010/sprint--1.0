import { NextRequest, NextResponse } from "next/server";
import { dbQuery, mockDb } from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { BookingStatus, PaymentStatus, BookingType } from "@/types";

// Get user ID from Authorization header
function getUserId(req: NextRequest): string | null {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.split(" ")[1];
  const payload = verifyToken(token);
  return payload?.userId || null;
}

// GET user bookings
export async function GET(req: NextRequest) {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const bookings = await dbQuery<any>(
      async () => {
        return prisma.booking.findMany({
          where: { userId },
          include: {
            venue: { select: { name: true, location: true } },
            court: { select: { name: true, sport: { select: { name: true, label: true } } } },
            players: true,
          },
          orderBy: { date: "desc" },
        });
      },
      () => {
        return mockDb.bookings.filter((b) => b.userId === userId || b.userId === "mock-user-id");
      }
    );

    return NextResponse.json({ success: true, data: bookings });
  } catch (error: any) {
    console.error("GET bookings error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch bookings" }, { status: 500 });
  }
}

// POST create booking
export async function POST(req: NextRequest) {
  try {
    const userId = getUserId(req) || "mock-user-id"; // Fallback for testing/unauthenticated dev
    const { venueId, courtId, slotId, date, startTime, endTime, totalAmount, players } = await req.json();

    if (!venueId || !courtId || !date || !startTime || !endTime || !totalAmount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const newBooking = await dbQuery<any>(
      async () => {
        // Run Prisma transaction to create booking, update slot, insert transaction
        return prisma.$transaction(async (tx) => {
          // If slotId is provided, mark it booked
          if (slotId) {
            await tx.bookingSlot.update({
              where: { id: slotId },
              data: { isBooked: true, status: "BOOKED" },
            });
          }

          const booking = await tx.booking.create({
            data: {
              userId,
              venueId,
              courtId,
              slotId,
              date: new Date(date),
              startTime,
              endTime,
              totalAmount,
              finalAmount: totalAmount,
              status: "CONFIRMED" as BookingStatus,
              paymentStatus: "PAID" as PaymentStatus,
              paymentMethod: "UPI",
              qrCodeData: `VERIFY-${userId}-${venueId}-${Date.now()}`,
              players: {
                createMany: {
                  data: players?.map((p: any) => ({
                    name: p.name,
                    phone: p.phone || null,
                    isCreator: p.isCreator || false,
                  })) || [{ name: "Rahul Sharma", isCreator: true }],
                },
              },
            },
            include: {
              venue: { select: { name: true, location: true } },
              court: { select: { name: true, sport: { select: { name: true, label: true } } } },
              players: true,
            },
          });

          // Insert Transaction
          await tx.transaction.create({
            data: {
              bookingId: booking.id,
              userId,
              amount: totalAmount,
              type: "BOOKING",
              status: "COMPLETED",
              paymentMethod: "UPI",
              description: `Booking at ${booking.venue.name} - ${booking.court.name}`,
            },
          });

          // Update player profile total spend and matches
          const user = await tx.user.findUnique({
            where: { id: userId },
            include: { playerProfile: true },
          });

          if (user?.playerProfile) {
            await tx.playerProfile.update({
              where: { id: user.playerProfile.id },
              data: {
                totalMatches: { increment: 1 },
                totalSpend: { increment: totalAmount },
                rewardsPoints: { increment: 100 }, // Earn 100 reward points
              },
            });

            // Insert reward transaction
            await tx.rewardTransaction.create({
              data: {
                userId,
                points: 100,
                type: "EARNED",
                reason: "BOOKING",
                referenceId: booking.id,
              },
            });
          }

          return booking;
        });
      },
      () => {
        // Fallback Mock booking creation
        const bookingId = `b-${Date.now()}`;
        const venue = mockDb.venues.find((v) => v.id === venueId) || mockDb.venues[0];
        const court = venue.courts.find((c) => c.id === courtId) || venue.courts[0];

        const mockBooking: BookingType = {
          id: bookingId,
          bookingNumber: `BK-${Math.floor(100000 + Math.random() * 900000)}`,
          venueId,
          courtId,
          date,
          startTime,
          endTime,
          totalAmount,
          discount: 0,
          finalAmount: totalAmount,
          status: "CONFIRMED" as BookingStatus,
          paymentStatus: "PAID" as PaymentStatus,
          venue: { name: venue.name, location: venue.location },
          court: { name: court.name, sport: { name: court.sport.name, label: court.sport.label } },
          players: players || [{ name: "Rahul Sharma", phone: null }],
        };

        mockDb.bookings.unshift(mockBooking);

        // Update mock statistics
        mockDb.playerStats.totalMatches += 1;
        mockDb.playerStats.totalSpend += totalAmount;
        mockDb.playerStats.rewardsPoints += 100;
        mockDb.rewardsHistory.unshift({
          id: `rt-${Date.now()}`,
          points: 100,
          type: "EARNED",
          reason: "BOOKING",
          createdAt: new Date().toISOString(),
        });

        // Add verification QR Code
        mockDb.notifications.unshift({
          id: `n-${Date.now()}`,
          type: "BOOKING",
          title: "Booking Confirmed!",
          body: `Fitted for ${court.sport.label} at ${venue.name} at ${startTime}`,
          isRead: false,
          createdAt: new Date().toISOString(),
        });

        return mockBooking;
      }
    );

    return NextResponse.json({ success: true, data: newBooking });
  } catch (error: any) {
    console.error("POST booking error:", error);
    return NextResponse.json({ error: error.message || "Failed to create booking" }, { status: 500 });
  }
}
