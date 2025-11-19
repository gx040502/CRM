import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// npx tsx prisma/seed-dev.ts
async function main() {
  const user = await prisma.user.findUnique({ where: { email: "admin@sales.com" } });
  if (!user) throw new Error("User not found. Please seed the user first.");

  console.log("Starting development seed...");

  const company = {
    name: "Fake Company",
    industry: "Software Development",
    website: "https://www.fakeCompany.com.my",
    address: "Kuala Lumpur, Malaysia",
    registrationNumber: "123456-A",
    contacts: [
      {
        name: "Alice Tan",
        email: "alice.tan@example.com",
        phone: "+60 12-345 6789",
        linkedIn: "https://www.linkedin.com/in/alicetan",
        jobTitle: "Marketing Manager",
        remark: "Interested in CRM automation tools.",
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
        ownerId: user.id,
        createdAt: new Date("2025-08-05"),
      },
    ],
  };

  await prisma.company.upsert({
    where: { name: company.name },
    update: {},
    create: {
      name: company.name,
      industry: company.industry,
      website: company.website,
      address: company.address,
      registrationNumber: company.registrationNumber,
      contacts: { create: company.contacts },
    },
  });

  console.log("Development seed complete!");
}

main()
  .catch((e) => {
    console.error("Error during development seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
