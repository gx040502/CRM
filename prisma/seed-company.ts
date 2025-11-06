import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding companies...");

  const companiesData = [
    {
      name: "ASPL",
      industry: "Software Development",
      website: "https://www.aspl.com.my",
      address: "Kuala Lumpur, Malaysia",
      registrationNumber: "123456-A",
    }
  ];

  
  for (const company of companiesData) {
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
  }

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
