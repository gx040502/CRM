"use server";

import prisma from "@/lib/prisma";
import { hash } from "bcryptjs";
import { addUserSchema } from "@/schemas/add-user-schema";

export async function createUser(formData: any) {
  try {
    const result = addUserSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.flatten().fieldErrors }; 
    }
    const { username, email, role, company, password } = result.data;
    const existingUsername = await prisma.user.findUnique({ where: { username } });
    const existingEmail = await prisma.user.findUnique({ where: { email } });
    const hashedPassword = await hash(password, 10);

    if (existingUsername) return { error: { username: ["Username already exists"] } };
    if (existingEmail) return { error: { email: ["Email already in use"] } };
    await prisma.user.create({
      data: { username, email, password: hashedPassword, role, company },
    });
    return { success: true };
  } catch (err: any) {
    console.error(err);
    return { error: { _general: [err.message || "Something went wrong"] } };
  }
}
