import "server-only";

import { prisma } from "@/lib/prisma";

export const publicServiceInclude = {
  category: { select: { name: true, slug: true } },
  seller: { select: { name: true, rating: true, ratingCount: true } },
  packages: { orderBy: { sortOrder: "asc" as const } },
  extras: { orderBy: { title: "asc" as const } },
};

export async function getBusinessSettings() {
  return prisma.businessSettings.upsert({
    where: { id: "main" },
    create: { id: "main", businessName: "WebCraft" },
    update: {},
  });
}

export async function getCategories() {
  return prisma.serviceCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
}

export async function getPublishedServices() {
  return prisma.service.findMany({
    where: { status: "PUBLISHED" },
    include: publicServiceInclude,
    orderBy: [{ updatedAt: "desc" }, { title: "asc" }],
  });
}
