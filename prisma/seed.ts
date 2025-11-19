import { UserRole } from "@/lib/types/prisma";
import { BusinessUnit, PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seed...");

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    throw new Error("ADMIN_PASSWORD environment variable is required for seeding");
  }
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: "admin@sales.com" },
    update: {},
    create: {
      username: "Admin",
      email: "admin@sales.com",
      password: hashedPassword,
      role: UserRole.ADMIN,
      businessUnit: BusinessUnit.PIXEVISION,
      salesTarget: 0,
    },
  });

  console.log("Admin user created:", {
    id: admin.id,
    username: admin.username,
    email: admin.email,
    role: admin.role,
    businessUnit: admin.businessUnit,
  });

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
