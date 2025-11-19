"use server";

import prisma from "@/lib/prisma";
import { UserRole } from "@/lib/types/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function getSession() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session_token")?.value;
  if (!sessionToken) return null;

  const session = await prisma.session.findUnique({
    where: { token: sessionToken },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          businessUnit: true,
          preferences: true,
        },
      },
    },
  });

  // Check if session exists and is not expired
  if (!session || session.expiresAt < new Date()) {
    // Clean up expired session
    if (session) {
      await prisma.session.delete({ where: { id: session.id } });
    }
    return null;
  }

  return session.user;
}
export type SessionUser = NonNullable<Awaited<ReturnType<typeof getSession>>>;

export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    redirect("/");
  }

  return session;
}

export async function requireRoles(allowedRoles: UserRole[], redirectUrl: string = "/dashboard") {
  const user = await requireAuth();

  if (!allowedRoles.includes(user.role)) {
    redirect(redirectUrl);
  }

  return user;
}
