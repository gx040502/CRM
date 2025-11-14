import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// npx tsx prisma/seed-contact.ts
async function main() {
  console.log("Starting contact seed...");

  const company = await prisma.company.findUnique({ where: { registrationNumber: "123456-A" } });
  if (!company) throw new Error("Company not found. Please seed the company first.");

  const user = await prisma.user.findUnique({ where: { email: "admin@sales.com" } });
  if (!user) throw new Error("User not found. Please seed the user first.");

  const contactsData = [
    {
      name: "Alice Tan",
      email: "alice.tan@example.com",
      phone: "+60 12-345 6789",
      linkedIn: "https://www.linkedin.com/in/alicetan",
      jobTitle: "Marketing Manager",
      remark: "Interested in CRM automation tools.",
      companyId: company.id,
      ownerId: user.id,
      createdAt: new Date("2025-10-10"),
    },
    {
      name: "David Wong",
      email: "david.wong@example.com",
      phone: "+60 19-444 3333",
      linkedIn: "https://www.linkedin.com/in/davidwong",
      jobTitle: "Product Designer",
      remark: "Recently introduced to CRM platform.",
      companyId: company.id,
      ownerId: user.id,
      createdAt: new Date("2025-08-05"),
    },
  ];

  for (const contact of contactsData) {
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
        companyId: contact.companyId,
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
