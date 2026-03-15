import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCZK(amount: number): string {
  return new Intl.NumberFormat("cs-CZ", {
    style: "currency",
    currency: "CZK",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("cs-CZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat("cs-CZ", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
}

export function calculateLineTotal(
  quantity: number,
  unitPrice: number,
  discount: number
): number {
  return quantity * unitPrice * (1 - discount / 100);
}

export const CATEGORY_LABELS: Record<string, string> = {
  zednictvi: "Zednictví",
  elektro: "Elektro",
  instalaterstvi: "Instalatérství",
  malirstvi: "Malířství",
  podlahy: "Podlahy",
  sadrokartony: "Sádrokartony",
  bouraci: "Bourací práce",
};

export const STATUS_LABELS: Record<string, string> = {
  koncept: "Koncept",
  odeslano: "Odesláno",
  schvaleno: "Schváleno",
  zamitnuto: "Zamítnuto",
};

export const STATUS_COLORS: Record<string, string> = {
  koncept: "bg-gray-100 text-gray-800",
  odeslano: "bg-blue-100 text-blue-800",
  schvaleno: "bg-green-100 text-green-800",
  zamitnuto: "bg-red-100 text-red-800",
};
