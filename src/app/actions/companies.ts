"use server";

import prisma from "@/lib/prisma";
import { CompanyFormData, companySchema } from "@/schemas/company";
import { redirect } from "next/navigation";

export async function getCompanyList() {
  try {
    const companies = await prisma.company.findMany({
      orderBy: { name: "asc" },
    });

    return companies;
  } catch (error) {
    console.error("Error fetching companies:", error);
    return [];
  }
}

export async function getCompany(id: number) {
  try {
    const company = await prisma.company.findUnique({
      where: { id },
      include: { contacts: { include: { deals: true } } },
    });

    return company;
  } catch (error) {
    console.error("Error fetching companies:", error);
    return null;
  }
}
export type CompanyWithContactsAndDeals = NonNullable<Awaited<ReturnType<typeof getCompany>>>;

export async function createCompany(data: CompanyFormData, options?: { noRedirect?: boolean }) {
  const validationResult = companySchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { name, industry, website, address, registrationNumber } = validationResult.data;

  let company;
  try {
    const existingCompany = await prisma.company.findFirst({
      where: { name },
    });
    if (existingCompany) {
      return { error: "A company with this name already exists" };
    }

    company = await prisma.company.create({
      data: {
        name,
        registrationNumber,
        industry: industry || null,
        website: website || null,
        address: address || null,
      },
    });
  } catch (error) {
    console.error("Error creating company:", error);
    return { error: "Failed to create company" };
  }

  if (options?.noRedirect) {
    return { success: true, company };
  }

  redirect(`/companies/${company.id}`);
}
