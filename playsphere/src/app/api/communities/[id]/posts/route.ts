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

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const posts = await dbQuery<any>(
      async () => {
        return prisma.post.findMany({
          where: { communityId: id },
          include: {
            author: { select: { id: true, displayName: true, photoURL: true } },
            likes: true,
            comments: {
              include: { author: { select: { id: true, displayName: true, photoURL: true } } },
              orderBy: { createdAt: "asc" },
            },
          },
          orderBy: { createdAt: "desc" },
        });
      },
      () => {
        return mockDb.posts.filter((p) => p.communityId === id);
      }
    );

    return NextResponse.json({ success: true, data: posts });
  } catch (error: any) {
    console.error("GET community posts error:", error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = getUserId(req) || "mock-user-id";
    const { id } = await params;
    const { content, type } = await req.json();

    if (!content) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    const newPost = await dbQuery<any>(
      async () => {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        const post = await prisma.post.create({
          data: {
            communityId: id,
            authorId: userId,
            content,
            type: type || "POST",
          },
          include: {
            author: { select: { id: true, displayName: true, photoURL: true } },
            likes: true,
            comments: true,
          },
        });

        // Award reward points for community post
        await prisma.playerProfile.update({
          where: { userId },
          data: { rewardsPoints: { increment: 20 } },
        });
        await prisma.rewardTransaction.create({
          data: {
            userId,
            points: 20,
            type: "EARNED",
            reason: "COMMUNITY",
          },
        });

        return post;
      },
      () => {
        const mockPost = {
          id: `p-${Date.now()}`,
          communityId: id,
          authorName: "Rahul Sharma",
          content,
          likes: 0,
          comments: [],
          type: type || "POST",
          createdAt: new Date().toISOString(),
        };
        mockDb.posts.unshift(mockPost);

        // Update mock reward stats
        mockDb.playerStats.rewardsPoints += 20;
        mockDb.rewardsHistory.unshift({
          id: `rt-${Date.now()}`,
          points: 20,
          type: "EARNED",
          reason: "COMMUNITY",
          createdAt: new Date().toISOString(),
        });

        return mockPost;
      }
    );

    return NextResponse.json({ success: true, data: newPost });
  } catch (error: any) {
    console.error("POST community post error:", error);
    return NextResponse.json({ error: error.message || "Failed to create post" }, { status: 500 });
  }
}
