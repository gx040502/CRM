"use server";

import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  AccountFormData,
  accountSchema,
  ApiKeyFormData,
  geminiKeySchema,
  PasswordFormData,
  passwordSchema,
} from "@/schemas/settings";
import { UserPreferences } from "@/types/user-preferences";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export async function getGeminiKey(id: string) {
  try {
    const userGeminiKey = await prisma.user.findUnique({
      where: { id },
      select: { geminiKey: true },
    });
    return userGeminiKey?.geminiKey ?? null;
  } catch (error) {
    console.error("Error getting account gemini key:", error);
    return null;
  }
}

export async function updateAccount(id: string, data: AccountFormData) {
  const validationResult = accountSchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { username, email } = validationResult.data;

  try {
    const existingAccount = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
        NOT: { id },
      },
      select: { id: true, username: true, email: true },
    });

    if (existingAccount) {
      if (existingAccount.username === username) {
        return { error: "A user with this username already exists" };
      }

      if (existingAccount.email === email) {
        return { error: "A user with this email already exists" };
      }
    }

    await prisma.user.update({
      where: { id },
      data: { username, email },
    });

    revalidatePath(`/settings`);
    return { success: true };
  } catch (error) {
    console.error("Error updating account:", error);
    return { error: "Failed to update account" };
  }
}

export async function updateAccountPassword(id: string, data: PasswordFormData) {
  const validationResult = passwordSchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { oldPassword, newPassword } = validationResult.data;

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id },
      select: { password: true },
    });

    if (!dbUser) {
      return { error: "User not found" };
    }

    // Verify old password
    const isMatch = await bcrypt.compare(oldPassword, dbUser.password);
    if (!isMatch) {
      return { error: "Old password is incorrect" };
    }

    // Hash and update new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
    });

    revalidatePath("/settings");
    return { success: true };
  } catch (error) {
    console.error("Error updating password:", error);
    return { error: "Failed to update password" };
  }
}

export async function updateGemini(id: string, data: ApiKeyFormData) {
  const validationResult = geminiKeySchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { error: firstError || "Validation failed" };
  }

  const { geminiKey } = validationResult.data;

  try {
    await prisma.user.update({
      where: { id },
      data: { geminiKey },
    });

    revalidatePath(`/settings`);
    return { success: true };
  } catch (error) {
    console.error("Error updating Gemini key:", error);
    return { error: "Failed to update Gemini key" };
  }
}

export async function updateUserPreferences(updates: Partial<UserPreferences>) {
  const user = await requireAuth();

  try {
    const currentPreference = (user.preferences as UserPreferences) || {};

    const newLayoutPrefs = {
      ...(currentPreference.layouts ?? {}),
      ...(updates.layouts ?? {}),
    };

    const newPreference: UserPreferences = {
      ...currentPreference,
      ...updates,
      layouts: newLayoutPrefs,
    };

    await prisma.user.update({
      where: { id: user.id },
      data: { preferences: newPreference as object },
    });

    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    console.error("Error updating user preferences:", error);
    return { error: "Failed to update preferences" };
  }
}
