import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    accelerateUrl: "prisma://aws-us-east-1.prisma-data.com/?api_key=mock",
  } as any);

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
