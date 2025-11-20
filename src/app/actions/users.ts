"use server";

import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { BusinessUnit, LogAction, UserRole } from "@/lib/types/prisma";
import { isManagerOrAdmin } from "@/lib/utils";
import { UserEditFormData, userEditSchema, UserFormData, userSchema } from "@/schemas/user";
import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logEvent } from "./logs";
import { getSelectedBusinessUnit } from "./settings";

export async function getUserList(businessUnit: BusinessUnit) {
  try {
    const users = await prisma.user.findMany({
      where: { businessUnit },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        businessUnit: true,
        salesTarget: true,
      },
      orderBy: { username: "asc" },
    });

    return users;
  } catch (error) {
    console.error("Error fetching contacts:", error);
    return [];
  }
}
export type UserList = NonNullable<Awaited<ReturnType<typeof getUserList>>>;

export async function getUser(id: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        businessUnit: true,
        salesTarget: true,
      },
    });

    return user;
  } catch (error) {
    console.error("Error fetching contacts:", error);
    return null;
  }
}
export type User = NonNullable<Awaited<ReturnType<typeof getUser>>>;

export async function createUser(data: UserFormData) {
  const currentUser = await requireAuth();
  if (!isManagerOrAdmin(currentUser.role)) {
    return { error: "Unauthorized: Only managers and admins can create users" };
  }

  const validationResult = userSchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { username, email, salesTarget, role, password } = validationResult.data;

  let user;
  let userBusinessUnit = currentUser.businessUnit;
  try {
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
      select: { id: true, username: true, email: true },
    });
    if (existingUser) {
      if (existingUser.username === username) {
        return { error: "A user with this username already exists" };
      }

      if (existingUser.email === email) {
        return { error: "A user with this email already exists" };
      }
    }

    const hashedPassword = await hash(password, 10);

    if (currentUser.role === UserRole.ADMIN) {
      userBusinessUnit = await getSelectedBusinessUnit(currentUser.businessUnit);
    }

    user = await prisma.user.create({
      data: {
        username,
        email,
        salesTarget,
        password: hashedPassword,
        role,
        businessUnit: userBusinessUnit,
      },
    });

    await logEvent(LogAction.CREATE, "User", user.id.toString());
  } catch (error) {
    console.error("Error creating user:", error);
    return { error: "Failed to create user" };
  }

  redirect(`/users/${user.id}`);
}

export async function updateUser(id: string, data: UserEditFormData) {
  const user = await requireAuth();
  if (!isManagerOrAdmin(user.role)) {
    return { error: "Unauthorized: Only managers and admins can create users" };
  }

  const validationResult = userEditSchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { username, email, role } = validationResult.data;

  try {
    // Check if username or email is already taken by another user
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
        NOT: { id },
      },
      select: { id: true, username: true, email: true },
    });

    if (existingUser) {
      if (existingUser.username === username) {
        return { error: "A user with this username already exists" };
      }

      if (existingUser.email === email) {
        return { error: "A user with this email already exists" };
      }
    }

    await prisma.user.update({
      where: { id },
      data: {
        username,
        email,
        role,
      },
    });

    await logEvent(LogAction.UPDATE, "User", user.id.toString());

    revalidatePath(`/users/${id}`);
    return { success: true };
  } catch (error) {
    console.error("Error updating user:", error);
    return { error: "Failed to update user" };
  }
}

export async function getUserCardStats(id: string) {
  try {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const totalContacts = await prisma.contact.count({
      where: { ownerId: id },
    });
    const contactsThisMonth = await prisma.contact.count({
      where: { ownerId: id, createdAt: { gte: firstDayOfMonth } },
    });

    return {
      totalContacts,
      contactsThisMonth,
    };
  } catch (error) {
    console.error("Error fetching users stats", error);
    return {
      totalContacts: 0,
      contactsThisMonth: 0,
    };
  }
}
export type UserCardStats = Awaited<ReturnType<typeof getUserCardStats>>;

export async function getUserTableData(id: string) {
  try {
    const userContacts = await prisma.contact.findMany({
      where: { ownerId: id },
      select: {
        id: true,
        name: true,
        email: true,
        jobTitle: true,
        company: { select: { name: true } },
      },
    });

    const userDeals = await prisma.deal.findMany({
      where: { ownerId: id },
      select: {
        id: true,
        name: true,
        stage: true,
        expectedValue: true,
        actualValue: true,
        closeDate: true,
      },
    });

    return {
      userContacts,
      userDeals,
    };
  } catch (error) {
    console.error("Error fetching users stats", error);
    return {
      userContacts: [],
      userDeals: [],
    };
  }
}
export type UserTableData = Awaited<ReturnType<typeof getUserTableData>>;
