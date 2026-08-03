import { NextRequest, NextResponse } from "next/server";
import { dbQuery, mockDb } from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { CommunityType } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const womenOnly = searchParams.get("womenOnly") === "true";
    const sport = searchParams.get("sport");

    const communities = await dbQuery<any>(
      async () => {
        const where: any = {};
        if (womenOnly) where.womenOnly = true;
        if (sport) where.sport = { name: sport.toLowerCase() };

        return prisma.community.findMany({
          where,
          include: {
            sport: true,
            _count: { select: { members: true } },
          },
          orderBy: { createdAt: "desc" },
        });
      },
      () => {
        return mockDb.communities
          .filter((c) => {
            if (womenOnly && !c.womenOnly) return false;
            if (sport && c.sportName?.toLowerCase() !== sport.toLowerCase()) return false;
            return true;
          });
      }
    );

    return NextResponse.json({ success: true, data: communities });
  } catch (error: any) {
    console.error("GET communities error:", error);
    return NextResponse.json({ error: "Failed to fetch communities" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, description, coverImage, sportId, womenOnly } = await req.json();

    if (!name) {
      return NextResponse.json({ error: "Community name is required" }, { status: 400 });
    }

    const newCommunity = await dbQuery<any>(
      async () => {
        return prisma.community.create({
          data: {
            name,
            description,
            coverImage,
            sportId,
            womenOnly: !!womenOnly,
          },
          include: { sport: true },
        });
      },
      () => {
        const mockComm: CommunityType = {
          id: `com-${Date.now()}`,
          name,
          description,
          coverImage: coverImage || "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800",
          memberCount: 1,
          sportName: "Multi-Sport",
          womenOnly: !!womenOnly,
        };
        mockDb.communities.unshift(mockComm);
        return mockComm;
      }
    );

    return NextResponse.json({ success: true, data: newCommunity });
  } catch (error: any) {
    console.error("POST community error:", error);
    return NextResponse.json({ error: error.message || "Failed to create community" }, { status: 500 });
  }
}
