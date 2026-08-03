import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sport = searchParams.get("sport");
    const city = searchParams.get("city");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const featured = searchParams.get("featured");
    const limit = parseInt(searchParams.get("limit") || "50");
    const page = parseInt(searchParams.get("page") || "1");

    const where: any = { isActive: true };

    if (sport) {
      where.courts = { some: { sport: { name: sport.toLowerCase() } } };
    }
    if (city) {
      where.city = { contains: city, mode: "insensitive" };
    }
    if (featured === "true") {
      where.featured = true;
    }
    if (minPrice || maxPrice) {
      where.courts = {
        ...where.courts,
        some: {
          ...(where.courts?.some || {}),
          pricePerHour: {
            ...(minPrice ? { gte: parseFloat(minPrice) } : {}),
            ...(maxPrice ? { lte: parseFloat(maxPrice) } : {}),
          },
        },
      };
    }

    const [venues, total] = await Promise.all([
      prisma.venue.findMany({
        where,
        include: {
          courts: {
            include: { sport: true },
            where: { isActive: true },
          },
          amenities: true,
        },
        orderBy: [{ featured: "desc" }, { rating: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.venue.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: venues,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Venues fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch venues" },
      { status: 500 }
    );
  }
}
