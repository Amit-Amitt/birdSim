import { prisma } from "@birdsim/db";

export class RegionRepository {
  static async getAll(includeInactive = false) {
    return prisma.region.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: { name: "asc" },
    });
  }

  static async getBySlug(slug: string) {
    return prisma.region.findUnique({
      where: { slug },
      include: {
        plans: {
          where: { isActive: true },
          orderBy: { price: "asc" },
        },
      },
    });
  }

  static async getById(id: string) {
    return prisma.region.findUnique({
      where: { id },
    });
  }

  static async create(data: {
    name: string;
    slug: string;
    description?: string | null;
    isActive?: boolean;
  }) {
    return prisma.region.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
    });
  }

  static async update(
    id: string,
    data: {
      name?: string;
      slug?: string;
      description?: string | null;
      isActive?: boolean;
    }
  ) {
    return prisma.region.update({
      where: { id },
      data,
    });
  }

  static async delete(id: string) {
    return prisma.region.delete({
      where: { id },
    });
  }
}
