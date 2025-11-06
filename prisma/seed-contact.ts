import { ContactStatus, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting contact seed...");

  const companies = await prisma.company.findMany();
  const users = await prisma.user.findMany();

  if (companies.length === 0) {
    throw new Error("No companies found. Please seed companies first.");
  }
  if (users.length === 0) {
    throw new Error("No users found. Please seed users first.");
  }

  const adminUser = users.find((u) => u.email === "admin@sales.com");

  if (!adminUser) {
    throw new Error("Admin user not found. Please seed the admin user first.");
  }

  const contactsData = [
    {
      name: "Alice Tan",
      email: "alice.tan@example.com",
      phone: "+60 12-345 6789",
      linkedIn: "https://www.linkedin.com/in/alicetan",
      jobTitle: "Marketing Manager",
      remark: "Interested in CRM automation tools.",
      companyId: companies.find((c) => c.name === "ASPL")?.id,
      ownerId: adminUser.id,
      createdAt: new Date("2025-10-10"),
    },
    {
      name: "David Wong",
      email: "david.wong@example.com",
      phone: "+60 19-444 3333",
      linkedIn: "https://www.linkedin.com/in/davidwong",
      jobTitle: "Product Designer",
      remark: "Recently introduced to CRM platform.",
      companyId: companies.find((c) => c.name === "ASPL")?.id,
      ownerId: adminUser.id,
      createdAt: new Date("2025-08-05"),
    },

  ];

  for (const contact of contactsData) {
    if (!contact.companyId) {
      console.warn(`Skipping ${contact.name} (company not found)`);
      continue;
    }

    await prisma.contact.upsert({
      where: { email: contact.email },
      update: {},
      create: {
        name: contact.name,
        email: contact.email,
        phone: contact.phone,
        linkedIn: contact.linkedIn,
        jobTitle: contact.jobTitle,
        remark: contact.remark,
        companyId: contact.companyId!,
        ownerId: contact.ownerId,
        createdAt: contact.createdAt,
      },
    });

    console.log(`Seeded contact: ${contact.name}`);
  }

  console.log("Contact seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error during contact seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
