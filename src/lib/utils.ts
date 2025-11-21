import { LogAction, UserRole } from "@/lib/types/prisma";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isManagerOrAdmin(role: UserRole): boolean {
  return role === UserRole.MANAGER || role === UserRole.ADMIN;
}

export function isAdmin(role: UserRole): boolean {
  return role === UserRole.ADMIN;
}

export function formatPhoneNumber(value: string) {
  let digits = value.replaceAll(/\D/g, "");

  if (digits.startsWith("60")) digits = digits.slice(2);
  digits = digits.slice(0, 9);

  if (!digits) return "+60 ";
  if (digits.length <= 2) return `+60 ${digits}`;
  if (digits.length <= 5) return `+60 ${digits.slice(0, 2)}-${digits.slice(2)}`;
  return `+60 ${digits.slice(0, 2)}-${digits.slice(2, 5)} ${digits.slice(5)}`;
}

export function formatMYRCurrency(amount: number) {
  return `RM ${amount.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function buildLogMessage(action: LogAction, entity: string, username: string) {
  return `${entity} ${action.toLowerCase()}d by ${username}`;
}
