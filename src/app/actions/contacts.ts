"use server";

import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { BusinessUnit, LogAction } from "@/lib/types/prisma";
import { isManagerOrAdmin } from "@/lib/utils";
import { ContactFormData, contactSchema } from "@/schemas/contact";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logEvent } from "./logs";

export async function getContactList(businessUnit?: BusinessUnit) {
  try {
    const whereClause = businessUnit ? { owner: { businessUnit } } : {};

    const contacts = await prisma.contact.findMany({
      where: whereClause,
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
    const contact = await prisma.contact.findUnique({ where: { id } });

    return contact;
  } catch (error) {
    console.error("Error fetching contact:", error);
    return null;
  }
}
export type Contact = NonNullable<Awaited<ReturnType<typeof getContact>>>;

export async function getContactCoreRelations(id: number) {
  try {
    const contact = await prisma.contact.findUnique({
      where: { id },
      select: { company: true, owner: true, deals: true },
    });

    return contact;
  } catch (error) {
    console.error("Error fetching contact:", error);
    return null;
  }
}
export type ContactCoreRelations = NonNullable<Awaited<ReturnType<typeof getContactCoreRelations>>>;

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

    await logEvent(LogAction.CREATE, "Contact", contact.id.toString());
  } catch (error) {
    console.error("Error creating contact:", error);
    return { error: "Failed to create contact" };
  }

  redirect(`/contacts/${contact.id}`);
}

export async function updateContact(id: number, data: ContactFormData) {
  const user = await requireAuth();

  const validationResult = contactSchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { name, email, phone, jobTitle, linkedIn, remark, companyId } = validationResult.data;

  try {
    const existingContact = await prisma.contact.findUnique({ where: { id } });
    if (!existingContact) {
      return { error: "Contact not found" };
    }

    if (!isManagerOrAdmin(user.role) || user.id !== existingContact.ownerId) {
      return { error: "Unauthorized: Only managers and admins can update companies" };
    }

    // Check if email is being changed to one that already exists
    if (email !== existingContact.email) {
      const emailExists = await prisma.contact.findUnique({ where: { email } });
      if (emailExists) {
        return { error: "A contact with this email already exists" };
      }
    }

    await prisma.contact.update({
      where: { id },
      data: {
        name,
        email,
        phone: phone || null,
        jobTitle,
        linkedIn: linkedIn || null,
        remark: remark || null,
        companyId,
      },
    });

    await logEvent(LogAction.UPDATE, "Contact", existingContact.id.toString());

    revalidatePath(`/contacts/${id}`);
    return { success: true };
  } catch (error) {
    console.error("Error updating contact:", error);
    return { error: "Failed to update contact" };
  }
}
