"use server";

import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ContactFormData, contactSchema } from "@/schemas/contact";
import { redirect } from "next/navigation";

export async function getContactList() {
  try {
    const contacts = await prisma.contact.findMany({
      orderBy: { name: "asc" },
      include: { company: { select: { name: true } }, deals: { orderBy: { createdAt: "desc" } } },
    });

    return contacts;
  } catch (error) {
    console.error("Error fetching contacts:", error);
    return [];
  }
}
export type ContactListWithCompany = NonNullable<Awaited<ReturnType<typeof getContactList>>>;

export async function getContact(id: number) {
  try {
    const contact = await prisma.contact.findUnique({
      where: { id },
      include: { company: true, owner: true, deals: true },
    });

    return contact;
  } catch (error) {
    console.error("Error fetching contact:", error);
    return null;
  }
}
export type ContactWithCompanyAndDeals = NonNullable<Awaited<ReturnType<typeof getContact>>>;

export async function getCompaniesForContactForm() {
  try {
    const companies = await prisma.company.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });

    return companies;
  } catch (error) {
    console.error("Error fetching companies:", error);
    return [];
  }
}

export async function createContact(data: ContactFormData) {
  const user = await requireAuth();

  const validationResult = contactSchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { name, email, phone, jobTitle, linkedIn, remark, companyId } = validationResult.data;

  let contact;
  try {
    const existingContact = await prisma.contact.findUnique({ where: { email } });
    if (existingContact) {
      return { error: "A contact with this email already exists" };
    }

    contact = await prisma.contact.create({
      data: {
        name,
        email,
        phone: phone || null,
        jobTitle,
        linkedIn: linkedIn || null,
        remark: remark || null,
        companyId,
        ownerId: user.id,
      },
    });
  } catch (error) {
    console.error("Error creating contact:", error);
    return { error: "Failed to create contact" };
  }

  redirect(`/contacts/${contact.id}`);
}
