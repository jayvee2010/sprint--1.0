import jwt from "jsonwebtoken";
import { prisma } from "./prisma";
import { UserRole } from "@/types";

const JWT_SECRET = process.env.JWT_SECRET || "playsphere-dev-secret";

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

export async function authenticateUser(
  firebaseUid: string,
  email: string,
  displayName?: string | null,
  photoURL?: string | null
) {
  let user = await prisma.user.findUnique({
    where: { firebaseUid },
    include: { playerProfile: true, ownerProfile: true },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        firebaseUid,
        displayName: displayName || email.split("@")[0],
        photoURL,
        role: "PLAYER",
        playerProfile: {
          create: {
            bio: null,
            city: null,
            state: null,
          },
        },
      },
      include: { playerProfile: true, ownerProfile: true },
    });
  }

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role as UserRole,
  });

  return { user, token };
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    include: {
      playerProfile: {
        include: {
          achievements: true,
          badges: true,
          identities: { include: { sport: true } },
        },
      },
      ownerProfile: { include: { venues: true } },
      sportsPreferences: { include: { sport: true } },
    },
  });
}

export function getAuthHeader(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("playsphere_token");
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

export async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const headers = {
    ...getAuthHeader(),
    "Content-Type": "application/json",
    ...options.headers,
  };
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || `HTTP ${res.status}`);
  }
  return res.json();
}
