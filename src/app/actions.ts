"use server";

import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSession, destroySession, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { field, moneyInput, optionalMoneyInput, rawField, urlOrEmpty } from "@/lib/validation";

export type ActionState = { error?: string; success?: string } | undefined;

const emailSchema = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const packageNames = ["Basic", "Standard", "Premium"] as const;

export async function registerAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const name = field(formData, "name");
  const email = field(formData, "email").toLowerCase();
  const password = rawField(formData, "password");
  const role = field(formData, "role");

  if (name.length < 2 || name.length > 80) return { error: "Enter a name between 2 and 80 characters." };
  if (!emailSchema.test(email) || email.length > 254) return { error: "Enter a valid email address." };
  if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) return { error: "Use a password between 12 characters and 72 UTF-8 bytes." };
  if (role !== "BUYER" && role !== "SELLER") return { error: "Choose a buyer or seller account." };

  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash, role },
      select: { id: true },
    });
    await createSession(user.id);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "An account with that email already exists." };
    }
    throw error;
  }
  redirect("/dashboard");
}

export async function loginAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const email = field(formData, "email").toLowerCase();
  const password = rawField(formData, "password");
  if (!emailSchema.test(email) || Buffer.byteLength(password, "utf8") > 72) return { error: "Email or password is incorrect." };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { error: "Email or password is incorrect." };
  }
  await createSession(user.id);
  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function contactAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  if (field(formData, "website")) return { success: "Thanks for reaching out. We’ll be in touch soon." };

  const name = field(formData, "name");
  const email = field(formData, "email").toLowerCase();
  const subject = field(formData, "subject");
  const message = field(formData, "message");
  if (name.length < 2 || name.length > 100) return { error: "Name must be between 2 and 100 characters." };
  if (!emailSchema.test(email) || email.length > 254) return { error: "Enter a valid email address." };
  if (subject.length < 3 || subject.length > 140) return { error: "Subject must be between 3 and 140 characters." };
  if (message.length < 10 || message.length > 5000) return { error: "Message must be between 10 and 5,000 characters." };

  await prisma.contactSubmission.create({ data: { name, email, subject, message } });
  return { success: "Thanks for reaching out. We’ll be in touch soon." };
}

export async function saveServiceAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("SELLER");
  const id = field(formData, "id");
  const title = field(formData, "title");
  const description = field(formData, "description");
  const categoryId = field(formData, "categoryId");
  const pricingType = field(formData, "pricingType");
  const status = field(formData, "status");

  if (title.length < 5 || title.length > 100) return { error: "Service title must be between 5 and 100 characters." };
  if (description.length < 30 || description.length > 5000) return { error: "Description must be between 30 and 5,000 characters." };
  if (pricingType !== "FIXED" && pricingType !== "HOURLY") return { error: "Choose fixed or hourly pricing." };
  if (status !== "DRAFT" && status !== "PUBLISHED") return { error: "Choose a valid publishing status." };
  if (!await prisma.serviceCategory.findUnique({ where: { id: categoryId }, select: { id: true } })) {
    return { error: "Choose a valid service category." };
  }

  const packages = packageNames.map((name, index) => {
    const price = field(formData, `package${name}Price`);
    const deliveryDays = Number(field(formData, `package${name}Delivery`));
    const revisionCount = Number(field(formData, `package${name}Revisions`));
    const packageDescription = field(formData, `package${name}Description`);
    return { name, price, deliveryDays, revisionCount, description: packageDescription, sortOrder: index };
  });
  for (const item of packages) {
    if (!moneyInput.safeParse(item.price).success) return { error: `Enter a valid USD price for the ${item.name} package.` };
    if (!Number.isInteger(item.deliveryDays) || item.deliveryDays < 1 || item.deliveryDays > 365) {
      return { error: `Delivery time for ${item.name} must be 1–365 days.` };
    }
    if (!Number.isInteger(item.revisionCount) || item.revisionCount < 0 || item.revisionCount > 100) {
      return { error: `Revision limit for ${item.name} must be 0–100.` };
    }
    if (item.description.length < 3 || item.description.length > 500) {
      return { error: `Add a short description for the ${item.name} package.` };
    }
  }
  const startingPrice = packages
    .map((item) => new Prisma.Decimal(item.price))
    .reduce((lowest, price) => (price.lessThan(lowest) ? price : lowest));

  const extrasText = field(formData, "extras");
  const extras = extrasText
    ? extrasText.split(/\r?\n/).map((line) => {
        const [titleValue, priceValue, daysValue, ...rest] = line.split("|").map((part) => part.trim());
        return { title: titleValue, price: priceValue, deliveryDays: Number(daysValue), rest };
      })
    : [];
  if (extras.length > 10 || extras.some((extra) =>
    !extra.title || extra.title.length > 80 || extra.rest.length > 0 ||
    !moneyInput.safeParse(extra.price).success ||
    !Number.isInteger(extra.deliveryDays) || extra.deliveryDays < 0 || extra.deliveryDays > 365
  )) {
    return { error: "Extras must use one line each: name | USD price | extra days (up to 10)." };
  }

  const prior = id
    ? await prisma.service.findFirst({ where: { id, sellerId: user.id }, select: { id: true, slug: true } })
    : null;
  if (id && !prior) return { error: "That service could not be found in your listings." };
  const slug = prior?.slug ?? `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${randomUUID().slice(0, 8)}`;
  const serviceData = {
    title,
    description,
    categoryId,
    pricingType,
    basePrice: startingPrice,
    hourlyRate: pricingType === "HOURLY" ? startingPrice : null,
    deliveryDays: Math.min(...packages.map((item) => item.deliveryDays)),
    revisionCount: Math.max(...packages.map((item) => item.revisionCount)),
    status,
    currency: "USD",
  } as const;

  const service = await prisma.$transaction(async (tx) => {
    const record = prior
      ? await tx.service.update({ where: { id: prior.id }, data: serviceData })
      : await tx.service.create({ data: { ...serviceData, sellerId: user.id, slug } });
    for (const item of packages) {
      await tx.servicePackage.upsert({
        where: { serviceId_name: { serviceId: record.id, name: item.name } },
        create: {
          serviceId: record.id,
          name: item.name,
          description: item.description,
          price: new Prisma.Decimal(item.price),
          deliveryDays: item.deliveryDays,
          revisionCount: item.revisionCount,
          sortOrder: item.sortOrder,
        },
        update: {
          description: item.description,
          price: new Prisma.Decimal(item.price),
          deliveryDays: item.deliveryDays,
          revisionCount: item.revisionCount,
          sortOrder: item.sortOrder,
        },
      });
    }
    await tx.serviceExtra.deleteMany({ where: { serviceId: record.id } });
    if (extras.length) {
      await tx.serviceExtra.createMany({
        data: extras.map((extra) => ({
          serviceId: record.id,
          title: extra.title,
          price: new Prisma.Decimal(extra.price),
          deliveryDays: extra.deliveryDays,
        })),
      });
    }
    return record;
  });

  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath(`/services/${service.slug}`);
  revalidatePath("/dashboard/seller");
  return { success: "Service and package pricing saved." };
}

export async function createOrderAction(formData: FormData) {
  const buyer = await requireRole("BUYER");
  const packageId = field(formData, "packageId");
  const serviceHours = field(formData, "hours");
  const extraIds = formData.getAll("extraIds").filter((value): value is string => typeof value === "string");
  const servicePackage = await prisma.servicePackage.findUnique({
    where: { id: packageId },
    include: { service: true },
  });
  if (!servicePackage || servicePackage.service.status !== "PUBLISHED") {
    throw new Error("This service package is no longer available.");
  }
  const quantity = servicePackage.service.pricingType === "HOURLY" ? Number(serviceHours) : 1;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
    throw new Error("Hourly orders must include between 1 and 1,000 whole hours.");
  }
  const extras = extraIds.length
    ? await prisma.serviceExtra.findMany({
        where: { id: { in: extraIds }, serviceId: servicePackage.serviceId },
      })
    : [];
  if (extras.length !== new Set(extraIds).size) throw new Error("One or more selected extras are invalid.");

  const settings = await prisma.businessSettings.upsert({
    where: { id: "main" },
    create: { id: "main", businessName: "WebCraft" },
    update: {},
  });
  const unitPrice = new Prisma.Decimal(servicePackage.price);
  const subtotal = extras.reduce(
    (total, extra) => total.add(extra.price),
    unitPrice.mul(quantity),
  );
  const commissionPercent = settings.platformCommission;
  const commission = subtotal.mul(commissionPercent).div(100).toDecimalPlaces(2);
  const serviceFee = subtotal.mul(settings.optionalServiceFee).div(100).toDecimalPlaces(2);
  const order = await prisma.order.create({
    data: {
      buyerId: buyer.id,
      sellerId: servicePackage.service.sellerId,
      serviceId: servicePackage.serviceId,
      packageId: servicePackage.id,
      serviceTitle: servicePackage.service.title,
      packageTitle: servicePackage.name,
      currency: "USD",
      unitPrice,
      quantity,
      subtotal,
      serviceFee,
      serviceFeePercent: settings.optionalServiceFee,
      totalAmount: subtotal.add(serviceFee),
      platformCommission: commission,
      commissionPercent,
      sellerEarning: subtotal.sub(commission),
      extras: {
        create: extras.map((extra) => ({
          extraId: extra.id,
          title: extra.title,
          price: extra.price,
          currency: "USD",
        })),
      },
    },
  });
  revalidatePath("/dashboard/buyer");
  revalidatePath("/dashboard/seller");
  revalidatePath("/dashboard/admin");
  redirect(`/dashboard/buyer?order=${order.id}`);
}

export async function createQuoteAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const buyer = await requireRole("BUYER");
  const title = field(formData, "title");
  const description = field(formData, "description");
  const requirements = field(formData, "requirements");
  const categoryId = field(formData, "categoryId");
  const budgetMin = field(formData, "budgetMin");
  const budgetMax = field(formData, "budgetMax");

  if (title.length < 5 || title.length > 120) return { error: "Project title must be between 5 and 120 characters." };
  if (description.length < 20 || description.length > 2000) return { error: "Describe your project in at least 20 characters." };
  if (requirements.length < 20 || requirements.length > 5000) return { error: "Requirements must be between 20 and 5,000 characters." };
  if (!optionalMoneyInput.safeParse(budgetMin).success || !optionalMoneyInput.safeParse(budgetMax).success) {
    return { error: "Enter valid USD budget amounts." };
  }
  if (budgetMin && budgetMax && new Prisma.Decimal(budgetMin).greaterThan(budgetMax)) {
    return { error: "Maximum budget must be greater than or equal to minimum budget." };
  }
  const category = await prisma.serviceCategory.findUnique({ where: { id: categoryId }, select: { id: true } });
  if (!category) return { error: "Choose a valid project category." };

  await prisma.quoteRequest.create({
    data: {
      title,
      description,
      requirements,
      buyerId: buyer.id,
      categoryId,
      budgetMin: budgetMin ? new Prisma.Decimal(budgetMin) : null,
      budgetMax: budgetMax ? new Prisma.Decimal(budgetMax) : null,
      currency: "USD",
    },
  });
  revalidatePath("/dashboard/buyer");
  revalidatePath("/dashboard/seller");
  redirect("/dashboard/buyer?quote=submitted");
}

export async function submitProposalAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const seller = await requireRole("SELLER");
  const requestId = field(formData, "requestId");
  const price = field(formData, "quotationPrice");
  const deliveryDays = Number(field(formData, "deliveryDays"));
  const solution = field(formData, "solution");
  if (!moneyInput.safeParse(price).success) return { error: "Enter a valid proposed price in USD." };
  if (!Number.isInteger(deliveryDays) || deliveryDays < 1 || deliveryDays > 365) return { error: "Delivery time must be 1–365 days." };
  if (solution.length < 20 || solution.length > 3000) return { error: "Solution must be between 20 and 3,000 characters." };
  const request = await prisma.quoteRequest.findUnique({ where: { id: requestId }, select: { id: true, status: true } });
  if (!request || request.status !== "OPEN") return { error: "This project is no longer accepting proposals." };

  await prisma.quoteProposal.upsert({
    where: { requestId_sellerId: { requestId, sellerId: seller.id } },
    create: {
      requestId,
      sellerId: seller.id,
      quotationPrice: new Prisma.Decimal(price),
      deliveryDays,
      solution,
      currency: "USD",
    },
    update: {
      quotationPrice: new Prisma.Decimal(price),
      deliveryDays,
      solution,
      status: "PENDING",
    },
  });
  revalidatePath("/dashboard/seller");
  revalidatePath("/dashboard/buyer");
  return { success: "Your quotation has been sent to the buyer." };
}

export async function respondToProposalAction(formData: FormData) {
  const buyer = await requireRole("BUYER");
  const proposalId = field(formData, "proposalId");
  const decision = field(formData, "decision");
  if (decision !== "ACCEPTED" && decision !== "REJECTED") throw new Error("Invalid proposal decision.");
  const proposal = await prisma.quoteProposal.findUnique({
    where: { id: proposalId },
    include: { request: true },
  });
  if (!proposal || proposal.request.buyerId !== buyer.id || proposal.status !== "PENDING") {
    throw new Error("This quotation is unavailable.");
  }
  if (decision === "REJECTED") {
    await prisma.quoteProposal.update({ where: { id: proposalId }, data: { status: "REJECTED" } });
  } else {
    await prisma.$transaction(async (tx) => {
      const requestClaim = await tx.quoteRequest.updateMany({
        where: { id: proposal.requestId, buyerId: buyer.id, status: "OPEN" },
        data: { status: "ACCEPTED" },
      });
      if (requestClaim.count !== 1) throw new Error("This project has already been accepted or closed.");
      const proposalClaim = await tx.quoteProposal.updateMany({
        where: { id: proposal.id, status: "PENDING" },
        data: { status: "ACCEPTED" },
      });
      if (proposalClaim.count !== 1) throw new Error("This quotation is no longer available.");
      const settings = await tx.businessSettings.upsert({
        where: { id: "main" },
        create: { id: "main", businessName: "WebCraft" },
        update: {},
      });
      const commission = proposal.quotationPrice.mul(settings.platformCommission).div(100).toDecimalPlaces(2);
      const serviceFee = proposal.quotationPrice.mul(settings.optionalServiceFee).div(100).toDecimalPlaces(2);
      await tx.quoteProposal.updateMany({
        where: { requestId: proposal.requestId, status: "PENDING", id: { not: proposal.id } },
        data: { status: "REJECTED" },
      });
      await tx.order.create({
        data: {
          buyerId: buyer.id,
          sellerId: proposal.sellerId,
          serviceTitle: proposal.request.title,
          packageTitle: "Custom quote",
          currency: "USD",
          unitPrice: proposal.quotationPrice,
          quantity: 1,
          subtotal: proposal.quotationPrice,
          serviceFee,
          serviceFeePercent: settings.optionalServiceFee,
          totalAmount: proposal.quotationPrice.add(serviceFee),
          platformCommission: commission,
          commissionPercent: settings.platformCommission,
          sellerEarning: proposal.quotationPrice.sub(commission),
        },
      });
    });
  }
  revalidatePath("/dashboard/buyer");
  revalidatePath("/dashboard/seller");
  redirect("/dashboard/buyer");
}

export async function updateBusinessSettingsAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole("ADMIN");
  const keys = [
    "businessName", "companyIntroduction", "officialEmail", "supportEmail", "phoneNumber",
    "whatsappNumber", "businessAddress", "businessLocation", "businessHours", "websiteUrl",
    "facebookUrl", "instagramUrl", "linkedinUrl", "youtubeUrl", "xUrl", "tiktokUrl",
    "whatsappBusinessUrl", "contactPageIntro",
  ] as const;
  const values = Object.fromEntries(keys.map((key) => [key, field(formData, key)]));
  for (const key of ["websiteUrl", "facebookUrl", "instagramUrl", "linkedinUrl", "youtubeUrl", "xUrl", "tiktokUrl", "whatsappBusinessUrl"] as const) {
    if (!urlOrEmpty(values[key])) return { error: `${key} must be an http or https URL.` };
  }
  for (const key of ["officialEmail", "supportEmail"] as const) {
    if (values[key] && !emailSchema.test(values[key])) return { error: `Enter a valid ${key === "officialEmail" ? "official" : "support"} email.` };
  }
  if (values.businessName.length < 2 || values.businessName.length > 100) return { error: "Business name must be between 2 and 100 characters." };
  const commission = field(formData, "platformCommission");
  const fee = field(formData, "optionalServiceFee");
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(commission) || Number(commission) > 100) {
    return { error: "Platform commission must be between 0 and 100 percent." };
  }
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(fee) || Number(fee) > 100) {
    return { error: "Optional service fee must be between 0 and 100 percent." };
  }
  await prisma.businessSettings.upsert({
    where: { id: "main" },
    create: {
      id: "main",
      ...values,
      platformCommission: new Prisma.Decimal(commission),
      optionalServiceFee: new Prisma.Decimal(fee),
    },
    update: {
      ...values,
      platformCommission: new Prisma.Decimal(commission),
      optionalServiceFee: new Prisma.Decimal(fee),
    },
  });
  revalidatePath("/");
  revalidatePath("/contact");
  revalidatePath("/dashboard/admin");
  return { success: "Business and pricing settings saved." };
}

export async function updateGuidelinesAction(formData: FormData) {
  await requireRole("ADMIN");
  const guidelines = await prisma.pricingGuideline.findMany({ select: { id: true } });
  const updates = guidelines.map(({ id }) => {
    const value = field(formData, `price_${id}`);
    const type = field(formData, `type_${id}`);
    if (!moneyInput.safeParse(value).success || (type !== "FIXED" && type !== "HOURLY")) {
      throw new Error("All pricing guideline amounts must be valid USD values.");
    }
    return prisma.pricingGuideline.update({
      where: { id },
      data: { startingPrice: new Prisma.Decimal(value), pricingType: type },
    });
  });
  await prisma.$transaction(updates);
  revalidatePath("/dashboard/admin");
}

export async function updateContactStatusAction(formData: FormData) {
  await requireRole("ADMIN");
  const id = field(formData, "id");
  const status = field(formData, "status");
  if (status !== "NEW" && status !== "IN_REVIEW" && status !== "RESOLVED") throw new Error("Invalid contact status.");
  await prisma.contactSubmission.update({ where: { id }, data: { status } });
  revalidatePath("/dashboard/admin");
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireRole("ADMIN");
  const id = field(formData, "id");
  const status = field(formData, "status");
  if (status !== "PLACED" && status !== "IN_PROGRESS" && status !== "COMPLETED" && status !== "CANCELLED") {
    throw new Error("Invalid order status.");
  }
  await prisma.order.update({ where: { id }, data: { status } });
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/seller");
  revalidatePath("/dashboard/buyer");
}

