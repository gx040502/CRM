"use server";

import prisma from "@/lib/prisma";
import { LoginFormData } from "@/schemas/auth";
import { NodeEnvEnum } from "@/types/enums/node-env";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function login(data: LoginFormData) {
  const { email, password } = data;

  if (!email || !password) return { error: "Email and password are required" };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { error: "Invalid email or password" };

  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) return { error: "Invalid email or password" };

  const cookieStore = await cookies();
  cookieStore.set("user_id", user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === NodeEnvEnum.PRODUCTION,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  redirect("/dashboard");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("user_id");

  redirect("/");
}
