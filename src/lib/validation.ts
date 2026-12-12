import { z } from "zod";

export const moneyInput = z
  .string()
  .trim()
  .regex(/^\d{1,10}(\.\d{1,2})?$/, "Enter a valid USD amount.")
  .refine((value) => Number(value) > 0, "Amount must be greater than zero.");

export const optionalMoneyInput = z
  .string()
  .trim()
  .regex(/^$|^\d{1,10}(\.\d{1,2})?$/, "Enter a valid USD amount.");

export function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export function rawField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export function urlOrEmpty(value: string) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
