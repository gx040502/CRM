"use server";

import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  ApiKeyFormData,
  geminiKeySchema,
  UserInfoFormData,
  userInfoSchema,
} from "@/schemas/settings";

export async function updateGemini(data: ApiKeyFormData) {
  const user = await requireAuth();

  const validationResult = geminiKeySchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { success: false, error: firstError || "Validation failed" };
  }

  const { geminiKey } = validationResult.data;
  const updatedGemini = await prisma.user.update({
    where: { id: user.id },
    data: { geminiKey },
  });
  return { success: true, user: updatedGemini };
}

export async function updateUser(data: UserInfoFormData) {
  const user = await requireAuth();

  const validationResult = userInfoSchema.safeParse(data);
  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message;
    return { success: false, error: firstError || "Validation failed" };
  }

  const { username, email, company } = validationResult.data;
  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: { username, email, company },
  });
  return { success: true, user: updatedUser };
}
