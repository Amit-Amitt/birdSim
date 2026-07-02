import { prisma } from "@birdsim/db";

export class MarketplaceRepository {
  /**
   * Fetches all active countries sorted alphabetically
   */
  static async getCountries() {
    return prisma.country.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });
  }

  /**
   * Fetches a country details and plans using slug route parameter
   */
  static async getCountryBySlug(slug: string) {
    return prisma.country.findFirst({
      where: { slug, isActive: true },
      include: {
        plans: {
          where: { isActive: true },
          orderBy: { price: "asc" },
        },
      },
    });
  }

  /**
   * Fetches all active regions sorted alphabetically
   */
  static async getRegions() {
    return prisma.region.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });
  }

  /**
   * Fetches region details and plans using slug route parameter
   */
  static async getRegionBySlug(slug: string) {
    return prisma.region.findFirst({
      where: { slug, isActive: true },
      include: {
        plans: {
          where: { isActive: true },
          orderBy: { price: "asc" },
        },
      },
    });
  }

  /**
   * Fetches a specific plan by slug
   */
  static async getPlanBySlug(slug: string) {
    return prisma.plan.findFirst({
      where: { slug, isActive: true },
      include: {
        country: true,
        region: true,
      },
    });
  }

  /**
   * Filters and sorts plans dynamically based on query parameters
   */
  static async filterPlans(params: {
    cheapest?: boolean;
    mostPopular?: boolean;
    featured?: boolean;
    regionSlug?: string;
    countrySlug?: string;
    minDataAmountGb?: number;
    maxPriceCents?: number;
    sortBy?: "price_asc" | "price_desc" | "popularity";
  }) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { isActive: true };

    if (params.mostPopular) {
      where.isPopular = true;
    }
    if (params.featured) {
      where.isFeatured = true;
    }
    if (params.regionSlug) {
      where.region = { slug: params.regionSlug };
    }
    if (params.countrySlug) {
      where.country = { slug: params.countrySlug };
    }
    if (params.minDataAmountGb !== undefined) {
      // Multiply by 1024 as dataAmount is in MB in the database
      where.dataAmount = { gte: params.minDataAmountGb * 1024 };
    }
    if (params.maxPriceCents !== undefined) {
      where.price = { lte: params.maxPriceCents };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let orderBy: any = {};
    if (params.sortBy === "price_asc" || params.cheapest) {
      orderBy = { price: "asc" };
    } else if (params.sortBy === "price_desc") {
      orderBy = { price: "desc" };
    } else if (params.sortBy === "popularity" || params.mostPopular) {
      orderBy = { isPopular: "desc" };
    } else {
      orderBy = { createdAt: "desc" };
    }

    return prisma.plan.findMany({
      where,
      orderBy,
      include: {
        country: true,
        region: true,
      },
    });
  }

  /**
   * Performs global query lookup across countries, regions, and plan names
   */
  static async globalSearch(query: string) {
    if (!query) return { countries: [], regions: [], plans: [] };

    const countries = await prisma.country.findMany({
      where: {
        isActive: true,
        name: { contains: query, mode: "insensitive" },
      },
      take: 5,
    });

    const regions = await prisma.region.findMany({
      where: {
        isActive: true,
        name: { contains: query, mode: "insensitive" },
      },
      take: 5,
    });

    const plans = await prisma.plan.findMany({
      where: {
        isActive: true,
        name: { contains: query, mode: "insensitive" },
      },
      take: 10,
      include: {
        country: true,
        region: true,
      },
    });

    return { countries, regions, plans };
  }
}
