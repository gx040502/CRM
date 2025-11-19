"use server";

import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { UserCompany } from "@/lib/types/prisma";
import { isManagerOrAdmin } from "@/lib/utils";
import { UserEditFormData, userEditSchema, UserFormData, userSchema } from "@/schemas/user";
import { NodeEnv } from "@/types/enums/node-env";
import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function getUserList(company: UserCompany) {
  try {
    const users = await prisma.user.findMany({
      where: { company },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        company: true,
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
        company: true,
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

  const { username, email, salesTarget, role, company, password } = validationResult.data;

  let user;
  try {
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
      select: { id: true, username: true, email: true },
    });
    if (existingUser) {
      const error: Record<string, string[]> = {};

      if (existingUser.username === username) {
        error.username = ["Username already exists"];
      }

      if (existingUser.email === email) {
        error.email = ["Email already in use"];
      }

      return { error };
    }

    const hashedPassword = await hash(password, 10);

     user = await prisma.user.create({
      data: { 
        username, 
        email, 
        salesTarget, 
        password: hashedPassword, 
        role, 
        company 
      },
    });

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

  const { username, email, role, company } = validationResult.data;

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
        company,
      },
    });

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

export async function setSelectedCompany(company: string) {
  try {
    (await cookies()).set("selected-company", company, {
      httpOnly: false,
      secure: process.env.NODE_ENV === NodeEnv.PRODUCTION,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });
  } catch (error) {
    console.error("Error setting selected company:", error);
    throw error;
  }
}

export async function getSelectedCompany(userCompany: UserCompany): Promise<UserCompany> {
  try {
    const cookieStore = await cookies();
    const selected = cookieStore.get("selected-company")?.value as UserCompany | undefined;

    if (selected && Object.values(UserCompany).includes(selected)) {
      return selected;
    }

    return userCompany;
  } catch (error) {
    console.error("Error getting selected company:", error);
    return userCompany;
  }
}
