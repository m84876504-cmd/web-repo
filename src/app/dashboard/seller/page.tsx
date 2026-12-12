import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ArrowUpRight, CirclePlus, PackageCheck, Wallet } from "lucide-react";
import { logoutAction } from "@/app/actions";
import { ProposalForm, ServiceEditor } from "@/app/components";
import { PageIntro } from "@/app/site-shell";
import { DatabaseSetupNotice } from "@/app/setup-notice";
import { requireRole } from "@/lib/auth";
import { formatUsd } from "@/lib/format";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export default function SellerDashboard() {
  return <Suspense fallback={<div className="section section-padded"><p className="muted">Loading seller dashboard…</p></div>}><SellerContent /></Suspense>;
}

async function SellerContent() {
  await connection();
  if (!isDatabaseConfigured()) return <div className="section section-padded"><DatabaseSetupNotice /></div>;
  const seller = await requireRole("SELLER");
  const [categories, services, openRequests, earnings, orderCount] = await Promise.all([
    prisma.serviceCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    prisma.service.findMany({
      where: { sellerId: seller.id },
      include: { category: true, packages: { orderBy: { sortOrder: "asc" } }, extras: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.quoteRequest.findMany({
      where: { status: "OPEN" },
      include: {
        category: true,
        buyer: { select: { name: true } },
        proposals: { where: { sellerId: seller.id }, select: { id: true, quotationPrice: true, status: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.order.aggregate({ where: { sellerId: seller.id, status: { not: "CANCELLED" } }, _sum: { sellerEarning: true } }),
    prisma.order.count({ where: { sellerId: seller.id } }),
  ]);
  return (
    <div className="section section-padded dashboard-page">
      <div className="dashboard-topbar"><div><span className="eyebrow">Seller workspace</span><strong>Welcome, {seller.name}</strong></div><form action={logoutAction}><button className="text-button">Sign out</button></form></div>
      <PageIntro eyebrow="Your business, at a glance" title="Seller dashboard" description="Manage your services and packages, respond to custom project briefs, and track your earnings." />
      <nav className="dashboard-shortcuts" aria-label="Seller dashboard sections"><a href="#seller-services">Services &amp; packages</a><a href="#seller-requests">Project requests</a><a href="#create-service">Create a service <CirclePlus size={14} /></a></nav>
      <div className="stat-grid"><article className="stat-card"><span>Seller earnings</span><strong>{formatUsd(earnings._sum.sellerEarning ?? "0")}</strong><small>USD · excludes cancelled orders</small><Wallet size={19} /></article><article className="stat-card"><span>Orders received</span><strong>{orderCount}</strong><small>Across all your services</small><PackageCheck size={19} /></article><article className="stat-card"><span>Active listings</span><strong>{services.filter((service) => service.status === "PUBLISHED").length}</strong><small>Prices reflect your latest changes</small><ArrowUpRight size={19} /></article></div>
      <section className="dashboard-section" id="seller-services"><div className="section-heading"><div><span className="eyebrow">Your catalog</span><h2>Services &amp; packages</h2></div><span className="muted">{services.length} listing{services.length === 1 ? "" : "s"}</span></div>
        {services.map((service) => {
          const extrasText = service.extras.map((extra) => `${extra.title} | ${extra.price.toString()} | ${extra.deliveryDays}`).join("\n");
          const editorService = {
            id: service.id,
            title: service.title,
            description: service.description,
            categoryId: service.categoryId,
            pricingType: service.pricingType,
            status: service.status,
            extrasText,
            packages: service.packages.map((item) => ({
              name: item.name,
              description: item.description,
              price: item.price.toString(),
              deliveryDays: item.deliveryDays,
              revisionCount: item.revisionCount,
            })),
          };
          return <details className="listing-row" key={service.id}><summary><span><b>{service.title}</b><small>{service.category.name} · {service.status === "PUBLISHED" ? "Published" : "Draft"}</small></span><span className="listing-price">{formatUsd(service.basePrice)} <i>· edit</i></span></summary><ServiceEditor categories={categories} service={editorService} /></details>;
        })}
        <details className="new-listing" id="create-service"><summary><CirclePlus size={19} /> Create a new service</summary><ServiceEditor categories={categories} /></details>
      </section>
      <section className="dashboard-section" id="seller-requests"><div className="section-heading"><div><span className="eyebrow">Buyer opportunities</span><h2>Custom project requests</h2></div><span className="muted">Open briefs · all budgets in USD</span></div>
        {openRequests.length ? <div className="request-list">{openRequests.map((request) => <article className="request-card" key={request.id}><div className="request-meta"><span className="category-pill">{request.category?.name ?? "Other"}</span><small>{new Date(request.createdAt).toLocaleDateString("en-US")}</small></div><h3>{request.title}</h3><p>{request.description}</p><p className="request-requirements">{request.requirements}</p><div className="request-budget"><span>Budget</span><b>{request.budgetMin || request.budgetMax ? `${request.budgetMin ? formatUsd(request.budgetMin) : "Flexible"} – ${request.budgetMax ? formatUsd(request.budgetMax) : "Flexible"}` : "Not specified"}</b></div>{request.proposals[0] ? <p className="feedback feedback-success">Your proposal: {formatUsd(request.proposals[0].quotationPrice)} · {request.proposals[0].status.toLowerCase()}</p> : <ProposalForm requestId={request.id} />}</article>)}</div> : <div className="empty-state"><p>No open project briefs at the moment.</p><Link className="text-link" href="/services">See your published listings <ArrowUpRight size={16} /></Link></div>}
      </section>
    </div>
  );
}
