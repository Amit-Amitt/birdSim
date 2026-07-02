import { prisma } from "@birdsim/db";

export class CountryRepository {
  static async getAll(includeInactive = false) {
    return prisma.country.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: { name: "asc" },
    });
  }

  static async getBySlug(slug: string) {
    return prisma.country.findUnique({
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
    return prisma.country.findUnique({
      where: { id },
    });
  }

  static async create(data: {
    name: string;
    isoCode: string;
    slug: string;
    flag?: string | null;
    description?: string | null;
    heroImage?: string | null;
    isActive?: boolean;
  }) {
    return prisma.country.create({
      data: {
        name: data.name,
        isoCode: data.isoCode,
        slug: data.slug,
        flag: data.flag || null,
        description: data.description || null,
        heroImage: data.heroImage || null,
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
    });
  }

  static async update(
    id: string,
    data: {
      name?: string;
      isoCode?: string;
      slug?: string;
      flag?: string | null;
      description?: string | null;
      heroImage?: string | null;
      isActive?: boolean;
    }
  ) {
    return prisma.country.update({
      where: { id },
      data,
    });
  }

  static async delete(id: string) {
    return prisma.country.delete({
      where: { id },
    });
  }
}
