import { NextRequest, NextResponse } from "next/server";
import { dbQuery, mockDb } from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

function getUserId(req: NextRequest): string | null {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.split(" ")[1];
  const payload = verifyToken(token);
  return payload?.userId || null;
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = getUserId(req) || "mock-user-id";
    const { id } = await params;
    const { reason } = await req.json();

    const refundResult = await dbQuery<any>(
      async () => {
        const booking = await prisma.booking.findUnique({
          where: { id },
          include: { slot: true },
        });

        if (!booking) {
          throw new Error("Booking not found");
        }

        if (booking.userId !== userId) {
          throw new Error("Unauthorized to cancel this booking");
        }

        if (booking.status === "CANCELLED") {
          throw new Error("Booking already cancelled");
        }

        return prisma.$transaction(async (tx) => {
          // 1. Update Booking status to CANCELLED
          const updatedBooking = await tx.booking.update({
            where: { id },
            data: {
              status: "CANCELLED",
              paymentStatus: "REFUNDED",
            },
          });

          // 2. Free up slot
          if (booking.slotId) {
            await tx.bookingSlot.update({
              where: { id: booking.slotId },
              data: { isBooked: false, status: "AVAILABLE" },
            });
          }

          // 3. Create Refund Request
          const refund = await tx.refundRequest.create({
            data: {
              bookingId: id,
              userId,
              amount: booking.finalAmount,
              reason: reason || "User cancelled",
              status: "APPROVED",
              processedAt: new Date(),
            },
          });

          // 4. Create Refund Transaction
          await tx.transaction.create({
            data: {
              bookingId: id,
              userId,
              amount: -booking.finalAmount,
              type: "REFUND",
              status: "COMPLETED",
              description: `Refund for booking ${booking.bookingNumber}`,
            },
          });

          // 5. Update user rewards (deduct points or keep, let's just log transaction)
          return { booking: updatedBooking, refund };
        });
      },
      () => {
        // Fallback Mock cancellation
        const bookingIdx = mockDb.bookings.findIndex((b) => b.id === id);
        if (bookingIdx === -1) {
          throw new Error("Booking not found");
        }

        const booking = mockDb.bookings[bookingIdx];
        booking.status = "CANCELLED";
        booking.paymentStatus = "REFUNDED";

        mockDb.rewardsHistory.unshift({
          id: `rt-${Date.now()}`,
          points: -100,
          type: "REDEEMED",
          reason: "REFUND DEDUCTION",
          createdAt: new Date().toISOString(),
        });

        mockDb.playerStats.rewardsPoints = Math.max(0, mockDb.playerStats.rewardsPoints - 100);

        return {
          booking,
          refund: {
            id: `ref-${Date.now()}`,
            amount: booking.finalAmount,
            reason: reason || "User cancelled",
            status: "PROCESSED",
            createdAt: new Date().toISOString(),
          },
        };
      }
    );

    return NextResponse.json({ success: true, data: refundResult });
  } catch (error: any) {
    console.error("Refund error:", error);
    return NextResponse.json({ error: error.message || "Failed to process refund" }, { status: 500 });
  }
}
