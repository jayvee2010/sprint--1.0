import { prisma } from "./prisma";
import { MockDatabase } from "./mockDb";

export const mockDb = MockDatabase.getInstance();

export async function dbQuery<T>(
  prismaFn: () => Promise<T>,
  mockFn: () => T | Promise<T>
): Promise<T> {
  try {
    // Try Prisma first
    return await prismaFn();
  } catch (error: any) {
    // Never silently substitute shared demo data in production.
    if (process.env.NODE_ENV !== "development" || process.env.ENABLE_MOCK_DB !== "true") throw error;
    // If database connection fails (or tables don't exist yet)
    const errorMsg = error?.message || "";
    if (
      errorMsg.includes("Can't reach database server") ||
      errorMsg.includes("P1001") ||
      errorMsg.includes("P2021") || // Table does not exist
      errorMsg.includes("relation") || // postgres table/relation missing
      errorMsg.includes("does not exist") ||
      errorMsg.includes("connect")
    ) {
      console.warn("Prisma offline. Falling back to Mock Database.");
      return await mockFn();
    }
    // Re-throw if it's a validation or logic error (P2002, etc.)
    throw error;
  }
}
