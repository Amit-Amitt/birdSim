import { prisma, PlanType } from "@birdsim/db";

export class PlanRepository {
  static async getAll(includeInactive = false) {
    return prisma.plan.findMany({
      where: includeInactive ? {} : { isActive: true },
      include: { country: true, region: true },
      orderBy: { name: "asc" },
    });
  }

  static async getBySlug(slug: string) {
    return prisma.plan.findUnique({
      where: { slug },
      include: { country: true, region: true },
    });
  }

  static async getById(id: string) {
    return prisma.plan.findUnique({
      where: { id },
      include: { country: true, region: true },
    });
  }

  static async create(data: {
    name: string;
    slug: string;
    description?: string | null;
    planType: PlanType;
    dataAmount: number;
    dataUnit?: string;
    validityDays: number;
    networkType?: string;
    price: number;
    currency?: string;
    providerId: string;
    activationType?: string;
    coverageDescription?: string | null;
    isPopular?: boolean;
    isFeatured?: boolean;
    isActive?: boolean;
    countryId?: string | null;
    regionId?: string | null;
  }) {
    return prisma.plan.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        planType: data.planType,
        dataAmount: data.dataAmount,
        dataUnit: data.dataUnit || "GB",
        validityDays: data.validityDays,
        networkType: data.networkType || "4G/5G",
        price: data.price,
        currency: data.currency || "USD",
        providerId: data.providerId || "esim-go",
        activationType: data.activationType || "INSTANT",
        coverageDescription: data.coverageDescription || null,
        isPopular: data.isPopular || false,
        isFeatured: data.isFeatured || false,
        isActive: data.isActive !== undefined ? data.isActive : true,
        countryId: data.countryId || null,
        regionId: data.regionId || null,
      },
    });
  }

  static async update(
    id: string,
    data: {
      name?: string;
      slug?: string;
      description?: string | null;
      planType?: PlanType;
      dataAmount?: number;
      dataUnit?: string;
      validityDays?: number;
      networkType?: string;
      price?: number;
      currency?: string;
      providerId?: string;
      activationType?: string;
      coverageDescription?: string | null;
      isPopular?: boolean;
      isFeatured?: boolean;
      isActive?: boolean;
      countryId?: string | null;
      regionId?: string | null;
    }
  ) {
    return prisma.plan.update({
      where: { id },
      data,
    });
  }

  static async delete(id: string) {
    return prisma.plan.delete({
      where: { id },
    });
  }
}
