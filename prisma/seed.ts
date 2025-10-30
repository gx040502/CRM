import { PrismaClient, UserRole } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seed...");

  // Hash the password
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
      name: "Admin",
      email: "admin@sales.com",
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
  });

  console.log("Admin user created:", {
    name: admin.name,
    id: admin.id,
    email: admin.email,
    role: admin.role,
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
