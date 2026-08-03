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

export async function GET(req: NextRequest) {
  try {
    const userId = getUserId(req) || "mock-user-id";

    const rewardsData = await dbQuery<any>(
      async () => {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          include: {
            playerProfile: true,
            rewards: { orderBy: { createdAt: "desc" } },
          },
        });

        // Get active coupons available for redemption
        const coupons = await prisma.coupon.findMany({
          where: { isActive: true },
        });

        return {
          points: user?.playerProfile?.rewardsPoints || 0,
          history: user?.rewards || [],
          coupons,
        };
      },
      () => {
        return {
          points: mockDb.playerStats.rewardsPoints,
          history: mockDb.rewardsHistory,
          coupons: [
            { id: "c_10", code: "TURF100", description: "₹100 Off Turf Bookings", discountType: "FIXED", discountValue: 100, minAmount: 500 },
            { id: "c_25", code: "TURF250", description: "₹250 Off Turf Bookings", discountType: "FIXED", discountValue: 250, minAmount: 1000 },
            { id: "c_50", code: "FREEPLAY", description: "₹500 Off (Exclusive Club)", discountType: "FIXED", discountValue: 500, minAmount: 1500 },
          ],
        };
      }
    );

    return NextResponse.json({ success: true, data: rewardsData });
  } catch (error: any) {
    console.error("GET rewards error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch rewards" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = getUserId(req) || "mock-user-id";
    const { couponCode, pointsCost } = await req.json();

    if (!couponCode || !pointsCost) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const redemption = await dbQuery<any>(
      async () => {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          include: { playerProfile: true },
        });

        if (!user || !user.playerProfile || user.playerProfile.rewardsPoints < pointsCost) {
          throw new Error("Insufficient reward points");
        }

        return prisma.$transaction(async (tx) => {
          // 1. Deduct points
          await tx.playerProfile.update({
            where: { id: user.playerProfile!.id },
            data: { rewardsPoints: { decrement: pointsCost } },
          });

          // 2. Insert transaction
          const rewardTx = await tx.rewardTransaction.create({
            data: {
              userId,
              points: -pointsCost,
              type: "REDEEMED",
              reason: `REDEEMED COUPON ${couponCode}`,
            },
          });

          return rewardTx;
        });
      },
      () => {
        if (mockDb.playerStats.rewardsPoints < pointsCost) {
          throw new Error("Insufficient reward points");
        }

        mockDb.playerStats.rewardsPoints -= pointsCost;

        const rewardTx = {
          id: `rt-${Date.now()}`,
          points: -pointsCost,
          type: "REDEEMED",
          reason: `REDEEMED COUPON ${couponCode}`,
          createdAt: new Date().toISOString(),
        };

        mockDb.rewardsHistory.unshift(rewardTx);
        return rewardTx;
      }
    );

    return NextResponse.json({ success: true, data: redemption });
  } catch (error: any) {
    console.error("Redeem rewards error:", error);
    return NextResponse.json({ error: error.message || "Failed to redeem points" }, { status: 500 });
  }
}
