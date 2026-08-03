import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, password, role } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "Name, email and password are required" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        displayName: name,
        phone,
        passwordHash,
        role: role === "OWNER" ? "OWNER" : "PLAYER",
        playerProfile:
          role === "OWNER"
            ? undefined
            : { create: { bio: null, city: null, state: null } },
        ownerProfile:
          role === "OWNER"
            ? { create: { businessName: name + "'s Venue", phone } }
            : undefined,
      },
      include: {
        playerProfile: true,
        ownerProfile: true,
      },
    });

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role as "PLAYER" | "OWNER" | "ADMIN",
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        role: user.role,
        phone: user.phone,
        playerProfile: user.playerProfile,
      },
      token,
    });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
