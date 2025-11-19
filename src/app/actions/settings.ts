"use server";

import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { BusinessUnit, LogAction } from "@/lib/types/prisma";
import {
  AccountFormData,
  accountSchema,
  ApiKeyFormData,
  geminiKeySchema,
  PasswordFormData,
  passwordSchema,
} from "@/schemas/settings";
import { NodeEnvEnum } from "@/types/enums/node-env";
import { UserPreferences } from "@/types/user-preferences";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { logEvent } from "./logs";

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
    const existingUser = await prisma.user.findUnique({
      where: { id },
      select: { id: true, password: true },
    });
    if (!existingUser) {
      return { error: "User not found" };
    }

    const conflictUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
        NOT: { id },
      },
      select: { id: true, username: true, email: true },
    });

    if (conflictUser) {
      if (conflictUser.username === username) {
        return { error: "A user with this username already exists" };
      }

      if (conflictUser.email === email) {
        return { error: "A user with this email already exists" };
      }
    }

    await prisma.user.update({
      where: { id },
      data: { username, email },
    });

    await logEvent(LogAction.UPDATE, "Settings", existingUser.id);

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
    const existingUser = await prisma.user.findUnique({
      where: { id },
      select: { id: true, password: true },
    });
    if (!existingUser) {
      return { error: "User not found" };
    }

    // Verify old password
    const isMatch = await bcrypt.compare(oldPassword, existingUser.password);
    if (!isMatch) {
      return { error: "Old password is incorrect" };
    }

    // Hash and update new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
    });

    await logEvent(LogAction.UPDATE, "Settings", existingUser.id);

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
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) return { error: "User not found" };

    await prisma.user.update({
      where: { id },
      data: { geminiKey },
    });

    await logEvent(LogAction.UPDATE, "Settings", existingUser.id);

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

export async function setSelectedBusinessUnit(businessUnit: BusinessUnit) {
  try {
    (await cookies()).set("selected-business-unit", businessUnit, {
      httpOnly: false,
      secure: process.env.NODE_ENV === NodeEnvEnum.PRODUCTION,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });

    revalidatePath("/", "layout");
  } catch (error) {
    console.error("Error setting selected organisation:", error);
    throw error;
  }
}

export async function getSelectedBusinessUnit(businessUnit: BusinessUnit) {
  try {
    const cookieStore = await cookies();
    const selected = cookieStore.get("selected-business-unit")?.value as BusinessUnit | undefined;

    if (selected && Object.values(BusinessUnit).includes(selected)) {
      return selected;
    }

    return businessUnit;
  } catch (error) {
    console.error("Error getting selected organisation:", error);
    return businessUnit;
  }
}
