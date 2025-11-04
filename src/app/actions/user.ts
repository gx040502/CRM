"use server";

import prisma from "@/lib/prisma";
import { UserFormData, userSchema } from "@/schemas/user";
import { hash } from "bcryptjs";
import { redirect } from "next/navigation";

export async function getUserList() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        company: true,
      },
      orderBy: { username: "asc" },
    });

    return users;
  } catch (error) {
    console.error("Error fetching contacts:", error);
    return [];
  }
}
export type UserListWithoutPassword = NonNullable<Awaited<ReturnType<typeof getUserList>>>;

export async function getUser(id: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, username: true, email: true, role: true, company: true },
    });

    return user;
  } catch (error) {
    console.error("Error fetching contacts:", error);
    return null;
  }
}
export type UserWithoutPassword = NonNullable<Awaited<ReturnType<typeof getUser>>>;

export async function createUser(data: UserFormData) {
  const validationResult = userSchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { username, email, role, company, password } = validationResult.data;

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
      data: { username, email, password: hashedPassword, role, company },
    });
  } catch (error) {
    console.error("Error creating user:", error);
    return { error: "Failed to create user" };
  }

  redirect(`/users/${user.id}`);
}
