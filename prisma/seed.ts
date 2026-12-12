import { Prisma, PrismaClient, PricingType } from "@prisma/client";
import bcrypt from "bcryptjs";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required to seed Neon PostgreSQL.");

neonConfig.webSocketConstructor = ws;
const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });

const catalog: {
  category: string;
  slug?: string;
  description: string;
  highlights: string;
  iconKey: string;
  imagePath: string;
  items: [string, string, PricingType][];
}[] = [
  {
    category: "Website development",
    description: "Business websites, landing pages, e-commerce stores, and CMS builds.",
    highlights: "WordPress · Next.js · E-commerce",
    iconKey: "code",
    imagePath: "/images/categories/website-development.jpg",
    items: [["Business Website", "150", "FIXED"], ["E-commerce Website", "300", "FIXED"], ["Landing Page", "50", "FIXED"], ["WordPress Website", "100", "FIXED"], ["Next.js Website", "200", "FIXED"], ["Website Bug Fixing", "15", "FIXED"]],
  },
  {
    category: "SEO & digital marketing",
    slug: "seo-marketing",
    description: "Technical and on-page SEO, audits, and social media marketing.",
    highlights: "SEO audits · Search · Social",
    iconKey: "search",
    imagePath: "/images/categories/seo-marketing.jpg",
    items: [["SEO Audit", "30", "FIXED"], ["On-Page SEO", "50", "FIXED"], ["Technical SEO", "75", "FIXED"], ["Monthly SEO Service", "150", "FIXED"], ["Social Media Management", "50", "FIXED"]],
  },
  {
    category: "Brand & visual design",
    description: "Logos, graphic design, and user experiences shaped around your product.",
    highlights: "Logo · Graphics · UI/UX",
    iconKey: "palette",
    imagePath: "/images/categories/brand-design.jpg",
    items: [["Logo Design", "20", "FIXED"], ["Graphic Design", "15", "FIXED"], ["UI/UX Design", "50", "FIXED"]],
  },
  {
    category: "Mobile app development",
    description: "Mobile app work for Android, iOS, and Flutter projects.",
    highlights: "Android · iOS · Flutter",
    iconKey: "mobile",
    imagePath: "/images/categories/mobile-apps.jpg",
    items: [["Android App Development", "300", "FIXED"], ["iOS App Development", "400", "FIXED"], ["Flutter App Development", "300", "FIXED"]],
  },
  {
    category: "AI & chatbots",
    description: "Chatbot concepts for customer support and business information.",
    highlights: "AI chatbots · WhatsApp",
    iconKey: "bot",
    imagePath: "/images/categories/ai-chatbots.jpg",
    items: [["AI Chatbot Development", "100", "FIXED"], ["Restaurant Chatbot", "150", "FIXED"], ["School Management Chatbot", "200", "FIXED"], ["College Management Chatbot", "250", "FIXED"], ["University Information Chatbot", "300", "FIXED"], ["Organization Chatbot", "150", "FIXED"], ["WhatsApp Chatbot", "100", "FIXED"]],
  },
  {
    category: "Software & systems",
    description: "Database, API, CRM, ERP, and management-system development.",
    highlights: "Databases · APIs · Business systems",
    iconKey: "workflow",
    imagePath: "/images/categories/software-systems.jpg",
    items: [["Database Development", "50", "FIXED"], ["API Development", "50", "FIXED"], ["School Management System", "300", "FIXED"], ["College Management System", "400", "FIXED"], ["Restaurant Management System", "250", "FIXED"], ["CRM Development", "300", "FIXED"], ["ERP Development", "500", "FIXED"]],
  },
  {
    category: "Video & motion",
    description: "Video editing and motion graphics for digital content.",
    highlights: "Video editing · Motion graphics",
    iconKey: "video",
    imagePath: "/images/categories/video-motion.jpg",
    items: [["Video Editing", "20", "FIXED"], ["Motion Graphics", "50", "FIXED"]],
  },
  {
    category: "Writing & learning",
    slug: "writing-content",
    description: "Technical and website content, plus tutoring for digital skills.",
    highlights: "Website copy · Technical writing · Tutoring",
    iconKey: "layers",
    imagePath: "/images/categories/writing-learning.jpg",
    items: [["Technical Writing", "20", "FIXED"], ["Website Content Writing", "15", "FIXED"], ["Academic Tutoring", "10", "HOURLY"], ["Programming Tutoring", "15", "HOURLY"]],
  },
  {
    category: "3D & animation",
    description: "3D models, product visualization, character design, and animation.",
    highlights: "3D modeling · Characters · Rendering",
    iconKey: "3d",
    imagePath: "/images/categories/3d-modeling.jpg",
    items: [["3D Modeling", "30", "FIXED"], ["3D Character Modeling", "50", "FIXED"], ["3D Product Modeling", "30", "FIXED"], ["3D Animation", "100", "FIXED"], ["3D Product Animation", "100", "FIXED"], ["3D Rendering", "25", "FIXED"]],
  },
];

const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;
const isExampleAdminEmail = adminEmail === "admin@example.com";
const shouldCreateAdmin = Boolean(adminEmail && adminPassword && !isExampleAdminEmail);

function validateAdminConfiguration() {
  if (isExampleAdminEmail) {
    console.warn("Skipping admin creation: replace the example ADMIN_EMAIL with your own before provisioning an admin.");
    return;
  }
  if (Boolean(adminEmail) !== Boolean(adminPassword)) {
    throw new Error("Set both ADMIN_EMAIL and ADMIN_PASSWORD to create the initial admin account.");
  }
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function main() {
  validateAdminConfiguration();
  const existingAdminAccount = shouldCreateAdmin && adminEmail
    ? await prisma.user.findUnique({ where: { email: adminEmail }, select: { id: true } })
    : null;
  if (shouldCreateAdmin && adminPassword && !existingAdminAccount &&
      (adminPassword.length < 12 || Buffer.byteLength(adminPassword, "utf8") > 72)) {
    throw new Error("ADMIN_PASSWORD must contain at least 12 characters and no more than 72 UTF-8 bytes.");
  }

  await prisma.businessSettings.upsert({
    where: { id: "main" },
    create: { id: "main", businessName: "WebCraft" },
    update: {},
  });
  for (const [sortOrder, group] of catalog.entries()) {
    const categorySlug = group.slug ?? slugify(group.category);
    const category = await prisma.serviceCategory.upsert({
      where: { slug: categorySlug },
      create: {
        name: group.category,
        slug: categorySlug,
        description: group.description,
        highlights: group.highlights,
        iconKey: group.iconKey,
        imagePath: group.imagePath,
        sortOrder,
      },
      update: {
        name: group.category,
        description: group.description,
        highlights: group.highlights,
        iconKey: group.iconKey,
        imagePath: group.imagePath,
        sortOrder,
      },
    });
    for (const [serviceName, amount, type] of group.items) {
      await prisma.pricingGuideline.upsert({
        where: { slug: slugify(serviceName) },
        create: {
          serviceName,
          slug: slugify(serviceName),
          categoryId: category.id,
          startingPrice: new Prisma.Decimal(amount),
          pricingType: type,
        },
        update: {
          categoryId: category.id,
          startingPrice: new Prisma.Decimal(amount),
          pricingType: type,
        },
      });
    }
  }

  const legacyCategory = await prisma.serviceCategory.findUnique({
    where: { slug: "education-tutoring" },
    select: { id: true },
  });
  if (legacyCategory) {
    await prisma.serviceCategory.deleteMany({
      where: {
        id: legacyCategory.id,
        services: { none: {} },
        guidelines: { none: {} },
      },
    });
  }

  if (shouldCreateAdmin && adminEmail && adminPassword && !existingAdminAccount) {
    await prisma.user.create({
      data: {
        name: process.env.ADMIN_NAME?.trim() || "WebCraft Admin",
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPassword, 12),
        role: "ADMIN",
      },
    });
  }
}

main()
  .catch((error: unknown) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
