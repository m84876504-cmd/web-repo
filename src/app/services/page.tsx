import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Search } from "lucide-react";
import { PageIntro } from "../site-shell";
import { PricingGuideCard, ServiceCard } from "../service-card";
import { DatabaseSetupNotice } from "../setup-notice";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export default function ServicesPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  return <Suspense fallback={<div className="section section-padded"><p className="muted">Loading services…</p></div>}><ServiceResults searchParams={searchParams} /></Suspense>;
}

async function ServiceResults({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  await connection();
  if (!isDatabaseConfigured()) return <div className="section section-padded"><PageIntro eyebrow="The marketplace" title="Find the right service." description="Clear pricing, thoughtful packages, and independent talent ready to help you move forward." /><DatabaseSetupNotice /></div>;
  const params = await searchParams;
  const query = params.q?.trim().slice(0, 100) ?? "";
  const categorySlug = params.category?.trim().slice(0, 100) ?? "";
  const [services, categories, guidelines] = await Promise.all([
    prisma.service.findMany({
      where: {
        status: "PUBLISHED",
        ...(query ? { title: { contains: query, mode: "insensitive" } } : {}),
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      },
      include: {
        category: { select: { name: true, slug: true } },
        seller: { select: { name: true, rating: true, ratingCount: true } },
        packages: { orderBy: { sortOrder: "asc" } },
        extras: true,
      },
      orderBy: [{ updatedAt: "desc" }, { title: "asc" }],
    }),
    prisma.serviceCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    prisma.pricingGuideline.findMany({
      where: {
        ...(query ? { serviceName: { contains: query, mode: "insensitive" } } : {}),
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      },
      include: { category: { select: { name: true } } },
      orderBy: [{ category: { name: "asc" } }, { serviceName: "asc" }],
    }),
  ]);
  return (
    <div className="section section-padded catalog-page">
      <PageIntro eyebrow="The marketplace" title="Find the right service." description="Explore suggested starting prices and published seller packages. Final prices depend on each project’s scope and requirements." />
      <form className="catalog-search" action="/services">
        <Search size={18} /><input name="q" defaultValue={query} aria-label="Search services" placeholder="What are you looking for?" />
        {categorySlug && <input type="hidden" name="category" value={categorySlug} />}
        <button className="button button-primary button-small">Search</button>
      </form>
      <div className="category-filters"><Link className={!categorySlug ? "filter-active" : ""} href="/services">All services</Link>{categories.map((category) => <Link className={categorySlug === category.slug ? "filter-active" : ""} href={`/services?category=${category.slug}`} key={category.id}>{category.name}</Link>)}</div>
      <section className="price-guide-section" id="price-guide">
        <div className="section-heading">
          <div><span className="eyebrow">Starting price examples</span><h2>Plan your project budget</h2><p>These guides help with early planning; they are not published seller offers.</p></div>
          <span className="muted">{guidelines.length} examples · USD</span>
        </div>
        <p className="price-guide-disclaimer">These prices are initial examples only. Actual prices must depend on project complexity, scope, seller expertise, delivery time, and buyer requirements.</p>
        {guidelines.length
          ? <div className="price-guide-grid">{guidelines.map((guideline) => <PricingGuideCard key={guideline.id} guideline={guideline} />)}</div>
          : <div className="empty-state"><p>No starting-price examples match this search or category.</p></div>}
      </section>
      <section className="seller-listings-section">
        <div className="section-heading">
          <div><span className="eyebrow">Published by sellers</span><h2>Available packages</h2><p>Only listings published by sellers can be ordered as marketplace packages.</p></div>
        </div>
        {services.length
          ? <div className="service-grid">{services.map((service) => <ServiceCard key={service.id} service={service} />)}</div>
          : <div className="empty-state"><h3>No seller packages are published yet.</h3><p>Request a custom proposal or join as a seller to publish a service.</p><Link className="button button-secondary" href="/get-a-quote">Get a custom quote</Link></div>}
      </section>
    </div>
  );
}
