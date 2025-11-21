"use server";

import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { LogAction } from "@/lib/types/prisma";
import { isManagerOrAdmin } from "@/lib/utils";
import { CompanyFormData, companySchema } from "@/schemas/company";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logEvent } from "./logs";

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
export type CompanyList = NonNullable<Awaited<ReturnType<typeof getCompanyList>>>;

export async function getCompany(id: number) {
  try {
    const company = await prisma.company.findUnique({ where: { id } });

    return company;
  } catch (error) {
    console.error("Error fetching companies:", error);
    return null;
  }
}
export type Company = NonNullable<Awaited<ReturnType<typeof getCompany>>>;

export async function getCompanyCoreRelations(id: number) {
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
export type CompanyCoreRelations = NonNullable<Awaited<ReturnType<typeof getCompanyCoreRelations>>>;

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
      where: { OR: [{ name }, { registrationNumber }] },
    });
    if (existingCompany) {
      return { error: "A company with this name or registration number already exists" };
    }

    company = await prisma.company.create({
      data: {
        name,
        registrationNumber,
        industry: industry,
        website: website || null,
        address: address || null,
      },
    });

    await logEvent(LogAction.CREATE, "Company", company.id.toString());
  } catch (error) {
    console.error("Error creating company:", error);
    return { error: "Failed to create company" };
  }

  if (options?.noRedirect) {
    return { success: true, company };
  }

  redirect(`/companies/${company.id}`);
}

export async function updateCompany(id: number, data: CompanyFormData) {
  const user = await requireAuth();
  if (!isManagerOrAdmin(user.role)) {
    return { error: "Unauthorized: Only managers and admins can update companies" };
  }

  const validationResult = companySchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { name, industry, website, address, registrationNumber } = validationResult.data;

  try {
    const existingCompany = await prisma.company.findUnique({ where: { id } });
    if (!existingCompany) {
      return { error: "Company not found" };
    }

    // Check if another company with the same name exists
    const duplicateCompany = await prisma.company.findFirst({
      where: {
        name,
        id: { not: id },
      },
    });
    if (duplicateCompany) {
      return { error: "A company with this name already exists" };
    }

    await prisma.company.update({
      where: { id },
      data: {
        name,
        registrationNumber,
        industry: industry,
        website: website || null,
        address: address || null,
      },
    });

    await logEvent(LogAction.UPDATE, "Company", existingCompany.id.toString());

    revalidatePath(`/companies/${id}`);
    return { success: true };
  } catch (error) {
    console.error("Error updating company:", error);
    return { error: "Failed to update company" };
  }
}
