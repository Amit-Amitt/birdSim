import { PrismaClient, Role, PlanType, DiscountType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // 1. Clean existing data (optional, but good for idempotent seeds)
  // Disable foreign key checks / clean in order
  console.log("Cleaning existing data...");
  await prisma.notificationLog.deleteMany({});
  await prisma.alert.deleteMany({});
  await prisma.systemMetric.deleteMany({});
  await prisma.auditLog.deleteMany({});
  await prisma.analyticsEvent.deleteMany({});
  await prisma.refreshToken.deleteMany({});
  await prisma.session.deleteMany({});
  await prisma.account.deleteMany({});
  await prisma.transaction.deleteMany({});
  await prisma.referral.deleteMany({});
  await prisma.affiliate.deleteMany({});
  await prisma.topUp.deleteMany({});
  await prisma.eSim.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.coupon.deleteMany({});
  await prisma.plan.deleteMany({});
  await prisma.region.deleteMany({});
  await prisma.country.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Create Users
  console.log("Seeding users...");
  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@birdsim.com",
      passwordHash: "$2a$10$DR4KEnWxjAs0ste3ugR0suLwOxSzqii6DFnR3zPe.lBoFVVJQduza", // password: adminpassword
      role: Role.ADMIN,
      emailVerified: new Date(),
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: "John Doe",
      email: "john@birdsim.com",
      passwordHash: "$2a$10$4mocMbw2oR4ESp9SYaHts.zCIwRXbdApsH0qp8YKn.tRrV8dwc72O", // password: userpassword
      role: Role.USER,
      emailVerified: new Date(),
    },
  });

  console.log(`Seeded admin: ${admin.email} and user: ${customer.email}`);

  // 3. Create Countries
  console.log("Seeding countries...");
  const us = await prisma.country.create({
    data: {
      name: "United States",
      isoCode: "US",
      slug: "united-states",
      flag: "🇺🇸",
      description: "Stay connected across the USA with high-speed 5G eSIMs.",
      heroImage: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?q=80&w=800",
      isActive: true,
    },
  });

  const jp = await prisma.country.create({
    data: {
      name: "Japan",
      isoCode: "JP",
      slug: "japan",
      flag: "🇯🇵",
      description: "Explore Japan with ultra-fast connectivity in Tokyo, Kyoto, and beyond.",
      heroImage: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=800",
      isActive: true,
    },
  });

  const gb = await prisma.country.create({
    data: {
      name: "United Kingdom",
      isoCode: "GB",
      slug: "united-kingdom",
      flag: "🇬🇧",
      description: "High-speed mobile data coverage across England, Scotland, Wales, and Northern Ireland.",
      heroImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=800",
      isActive: true,
    },
  });

  const sg = await prisma.country.create({
    data: {
      name: "Singapore",
      isoCode: "SG",
      slug: "singapore",
      flag: "🇸🇬",
      description: "Lightning-fast 5G data eSIM for the Garden City.",
      heroImage: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?q=80&w=800",
      isActive: true,
    },
  });

  console.log("Seeded 4 countries.");

  // 4. Create Regions
  console.log("Seeding regions...");
  const europe = await prisma.region.create({
    data: {
      name: "Europe",
      slug: "europe",
      description: "Seamless data coverage across 30+ European nations, including EU and non-EU states.",
      isActive: true,
    },
  });

  const asia = await prisma.region.create({
    data: {
      name: "Asia Pacific",
      slug: "asia-pacific",
      description: "Connect in 15+ popular Asian destinations with a single eSIM.",
      isActive: true,
    },
  });

  console.log("Seeded 2 regions.");

  // 5. Create Plans
  console.log("Seeding plans...");
  // US Plans
  await prisma.plan.createMany({
    data: [
      {
        name: "USA Starter 1GB",
        slug: "usa-starter-1gb",
        description: "Great for quick trips and essential maps/messaging.",
        planType: PlanType.COUNTRY,
        dataAmount: 1024,
        dataUnit: "GB",
        validityDays: 7,
        networkType: "5G / 4G LTE",
        price: 450, // $4.50
        providerId: "MOCK-US-1GB",
        countryId: us.id,
      },
      {
        name: "USA Popular 5GB",
        slug: "usa-popular-5gb",
        description: "Our most popular plan for tourists exploring the US.",
        planType: PlanType.COUNTRY,
        dataAmount: 5120,
        dataUnit: "GB",
        validityDays: 15,
        networkType: "5G / 4G LTE",
        price: 1250, // $12.50
        providerId: "MOCK-US-5GB",
        isPopular: true,
        countryId: us.id,
      },
      {
        name: "USA Unlimited 10GB",
        slug: "usa-unlimited-10gb",
        description: "Heavy data usage plan for streaming and video calling.",
        planType: PlanType.COUNTRY,
        dataAmount: 10240,
        dataUnit: "GB",
        validityDays: 30,
        networkType: "5G / 4G LTE",
        price: 2200, // $22.00
        providerId: "MOCK-US-10GB",
        countryId: us.id,
      },
    ],
  });

  // Japan Plans
  await prisma.plan.createMany({
    data: [
      {
        name: "Japan Explorer 3GB",
        slug: "japan-explorer-3gb",
        description: "Perfect for navigation and social sharing in Japan.",
        planType: PlanType.COUNTRY,
        dataAmount: 3072,
        dataUnit: "GB",
        validityDays: 10,
        networkType: "5G / Softbank & Docomo",
        price: 890, // $8.90
        providerId: "MOCK-JP-3GB",
        countryId: jp.id,
      },
      {
        name: "Japan Super 10GB",
        slug: "japan-super-10gb",
        description: "High-speed connection for digital nomads in Japan.",
        planType: PlanType.COUNTRY,
        dataAmount: 10240,
        dataUnit: "GB",
        validityDays: 30,
        networkType: "5G / Softbank & Docomo",
        price: 2400, // $24.00
        providerId: "MOCK-JP-10GB",
        isPopular: true,
        countryId: jp.id,
      },
    ],
  });

  // UK & Singapore
  await prisma.plan.create({
    data: {
      name: "UK Traveler 5GB",
      slug: "uk-traveler-5gb",
      description: "UK wide high speed internet on EE/O2 networks.",
      planType: PlanType.COUNTRY,
      dataAmount: 5120,
      dataUnit: "GB",
      validityDays: 15,
      networkType: "5G / 4G LTE",
      price: 1000, // $10.00
      providerId: "MOCK-UK-5GB",
      countryId: gb.id,
    },
  });

  await prisma.plan.create({
    data: {
      name: "Singapore Express 5GB",
      slug: "singapore-express-5gb",
      description: "Lightning-fast Singtel network data eSIM.",
      planType: PlanType.COUNTRY,
      dataAmount: 5120,
      dataUnit: "GB",
      validityDays: 10,
      networkType: "5G / Singtel",
      price: 900, // $9.00
      providerId: "MOCK-SG-5GB",
      countryId: sg.id,
    },
  });

  // Regional Europe Plans
  await prisma.plan.createMany({
    data: [
      {
        name: "Europe Explorer 5GB",
        slug: "europe-explorer-5gb",
        description: "Covers EU, UK, and Switzerland. Excellent for multi-country travel.",
        planType: PlanType.REGIONAL,
        dataAmount: 5120,
        dataUnit: "GB",
        validityDays: 14,
        networkType: "5G / Multi-Network",
        price: 1500, // $15.00
        providerId: "MOCK-EU-5GB",
        regionId: europe.id,
      },
      {
        name: "Europe Max 20GB",
        slug: "europe-max-20gb",
        description: "Ultimate regional plan covering 30+ European nations.",
        planType: PlanType.REGIONAL,
        dataAmount: 20480,
        dataUnit: "GB",
        validityDays: 30,
        networkType: "5G / Multi-Network",
        price: 3800, // $38.00
        providerId: "MOCK-EU-20GB",
        isPopular: true,
        isFeatured: true,
        regionId: europe.id,
      },
    ],
  });

  // Regional Asia Plans
  await prisma.plan.createMany({
    data: [
      {
        name: "Asia Basic 5GB",
        slug: "asia-basic-5gb",
        description: "Seamless roaming in Japan, Korea, Singapore, Thailand, etc.",
        planType: PlanType.REGIONAL,
        dataAmount: 5120,
        dataUnit: "GB",
        validityDays: 10,
        networkType: "5G / 4G LTE",
        price: 1800, // $18.00
        providerId: "MOCK-ASIA-5GB",
        regionId: asia.id,
      },
    ],
  });

  console.log("Seeded plans successfully.");

  // 6. Create Coupons
  console.log("Seeding coupons...");
  await prisma.coupon.createMany({
    data: [
      {
        code: "WELCOME10",
        discountType: DiscountType.PERCENTAGE,
        discountValue: 10,
        isActive: true,
        maxUsage: 1000,
      },
      {
        code: "BIRDSIM5",
        discountType: DiscountType.FIXED,
        discountValue: 500, // $5.00 off
        isActive: true,
        maxUsage: 500,
      },
    ],
  });
  console.log("Seeded coupons.");

  console.log("🌱 Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
