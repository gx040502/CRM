"use server";

import prisma from "@/lib/prisma";
import { LoginFormData } from "@/schemas/auth";
import { NodeEnvEnum } from "@/types/enums/node-env";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function login(data: LoginFormData) {
  const { username, password } = data;
  if (!username || !password) return { error: "Email and password are required" };

  try {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) return { error: "Invalid email or password" };

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) return { error: "Invalid email or password" };

    await prisma.session.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });

    // Create a new session
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        expiresAt: new Date(Date.now() + 60 * 60 * 24 * 7 * 1000), // 7 days
      },
    });

    const cookieStore = await cookies();
    cookieStore.set("session_token", session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === NodeEnvEnum.PRODUCTION,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
  } catch (error) {
    console.error("Error during login:", error);
    return { error: "Failed to login" };
  }

  redirect("/dashboard");
}

export async function logout() {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session_token")?.value;
    if (sessionToken) {
      await prisma.session.deleteMany({ where: { token: sessionToken } });
    }

    cookieStore.delete("session_token");

    redirect("/");
  } catch (error) {
    console.error("Error during logout:", error);
    return { error: "Failed to logout" };
  }
}
