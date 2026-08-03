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

export async function POST(req: NextRequest) {
  try {
    const userId = getUserId(req) || "mock-user-id";
    const { steps, calories, distance, activeMinutes, date } = await req.json();

    const dateObj = date ? new Date(date) : new Date();
    const dateStr = dateObj.toISOString().split("T")[0];

    const result = await dbQuery<any>(
      async () => {
        const healthLog = await prisma.healthData.upsert({
          where: {
            userId_date: {
              userId,
              date: dateObj,
            },
          },
          update: {
            steps: steps || 0,
            calories: calories || 0.0,
            distance: distance || 0.0,
            activeMinutes: activeMinutes || 0,
            source: "GOOGLE_FIT",
          },
          create: {
            userId,
            date: dateObj,
            steps: steps || 0,
            calories: calories || 0.0,
            distance: distance || 0.0,
            activeMinutes: activeMinutes || 0,
            source: "GOOGLE_FIT",
          },
        });

        // Convert steps to points (1 point per 100 steps)
        const earnedPoints = Math.floor((steps || 0) / 100);
        if (earnedPoints > 0) {
          await prisma.playerProfile.update({
            where: { userId },
            data: {
              rewardsPoints: { increment: earnedPoints },
              healthPoints: { increment: steps },
            },
          });

          await prisma.rewardTransaction.create({
            data: {
              userId,
              points: earnedPoints,
              type: "EARNED",
              reason: "FITNESS",
            },
          });
        }

        return { healthLog, earnedPoints };
      },
      () => {
        // Fallback Mock Health Log
        const earnedPoints = Math.floor((steps || 0) / 100);

        const logIndex = mockDb.healthLogs.findIndex((log) => log.date === dateStr);
        const newLog = {
          date: dateStr,
          steps: steps || 0,
          calories: calories || 0,
          distance: distance || 0,
          workouts: 1,
          activeMinutes: activeMinutes || 0,
        };

        if (logIndex !== -1) {
          mockDb.healthLogs[logIndex] = newLog;
        } else {
          mockDb.healthLogs.unshift(newLog);
        }

        mockDb.playerStats.rewardsPoints += earnedPoints;
        mockDb.playerStats.healthPoints += steps || 0;
        mockDb.rewardsHistory.unshift({
          id: `rt-${Date.now()}`,
          points: earnedPoints,
          type: "EARNED",
          reason: "FITNESS",
          createdAt: new Date().toISOString(),
        });

        return { healthLog: newLog, earnedPoints };
      }
    );

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    console.error("Fit sync error:", error);
    return NextResponse.json({ error: error.message || "Failed to sync fitness data" }, { status: 500 });
  }
}
