import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding companies...");

  const companiesData = [
    {
      name: "ASPL",
      industry: "Software Development",
      website: "https://www.aspl.com.my",
      address: "Kuala Lumpur, Malaysia",
      registrationNumber: "123456-A",
    },
    {
      name: "PixeVision",
      industry: "Creative Design & Technology",
      website: "https://www.pixevision.com",
      address: "Penang, Malaysia",
      registrationNumber: "123456-B",
    },
    {
      name: "OpenRE",
      industry: "Real Estate Technology",
      website: "https://www.openre.com",
      address: "Johor Bahru, Malaysia",
      registrationNumber: "123456-C",
    },
    {
      name: "NextGen Solutions",
      industry: "Consulting & IT Services",
      website: "https://www.nextgensolutions.com",
      address: "Selangor, Malaysia",
      registrationNumber: "123456-D",
    },
    {
      name: "FinSure",
      industry: "Financial Services",
      website: "https://www.finsure.my",
      address: "Kedah, Malaysia",
      registrationNumber: "123456-E",
    },
  ];

  // Use upsert to avoid duplicates when re-seeding
  for (const company of companiesData) {
    await prisma.company.upsert({
      where: { name: company.name }, // assumes `name` is unique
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

  console.log("✅ Company seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding companies:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
