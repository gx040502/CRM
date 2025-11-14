import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// npx tsx prisma/seed-company.ts
async function main() {
  console.log("Seeding companies...");

  const company = {
    name: "Fake Company",
    industry: "Software Development",
    website: "https://www.fakeCompany.com.my",
    address: "Kuala Lumpur, Malaysia",
    registrationNumber: "123456-A",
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
    },
  });

  console.log("Company seeding complete!");
}

main()
  .catch((e) => {
    console.error("Error seeding companies:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
