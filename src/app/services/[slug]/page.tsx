import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowLeft, Check, Clock3, MessageSquareText, Star } from "lucide-react";
import { createOrderAction } from "@/app/actions";
import { formatUsd } from "@/lib/format";
import { DatabaseSetupNotice } from "@/app/setup-notice";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export default function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<div className="section section-padded"><p className="muted">Loading service…</p></div>}><ServiceDetail params={params} /></Suspense>;
}

async function ServiceDetail({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  if (!isDatabaseConfigured()) return <div className="section section-padded"><DatabaseSetupNotice /></div>;
  const { slug } = await params;
  const service = await prisma.service.findUnique({
    where: { slug, status: "PUBLISHED" },
    include: {
      category: true,
      seller: { select: { name: true, rating: true, ratingCount: true } },
      packages: { orderBy: { sortOrder: "asc" } },
      extras: { orderBy: { title: "asc" } },
    },
  });
  if (!service) notFound();

  return (
    <div className="section section-padded detail-page">
      <Link href="/services" className="back-link"><ArrowLeft size={16} /> All services</Link>
      <div className="detail-heading"><div><span className="category-pill">{service.category.name}</span><h1>{service.title}</h1><p className="detail-byline">by {service.seller?.name ?? "WebCraft marketplace"} <span>·</span> <Star size={15} fill="currentColor" /> {service.seller?.ratingCount ? Number(service.seller.rating).toFixed(1) : "New"}</p></div><div className="detail-heading-price"><small>Starting at</small><strong>{service.pricingType === "HOURLY" && service.hourlyRate ? `${formatUsd(service.hourlyRate)}/hr` : formatUsd(service.basePrice)}</strong><small>All prices in USD</small></div></div>
      <div className="detail-layout">
        <div className="detail-main">
          <section className="detail-panel"><span className="eyebrow">About this service</span><h2>Made for the work you need done.</h2><p className="preserve-lines">{service.description}</p><div className="detail-highlights"><span><Clock3 size={17} /> {service.deliveryDays} day standard delivery</span><span><Check size={17} /> Customizable package scope</span><span><MessageSquareText size={17} /> Direct seller collaboration</span></div></section>
          <section className="package-section"><div className="section-heading"><div><span className="eyebrow">Choose your scope</span><h2>Packages &amp; pricing</h2></div></div>
            <div className="package-grid">{service.packages.map((item, index) => <article className={`package-card ${index === 1 ? "package-featured" : ""}`} key={item.id}>
              {index === 1 && <span className="package-tag">POPULAR</span>}<h3>{item.name}</h3><p className="package-description">{item.description}</p><div className="package-price">{formatUsd(item.price)}<small>{service.pricingType === "HOURLY" ? " / hour" : " USD"}</small></div>
              <ul><li><Check size={15} /> Delivery in {item.deliveryDays} days</li><li><Check size={15} /> {item.revisionCount} revisions</li><li><Check size={15} /> Seller-defined project scope</li></ul>
              <form action={createOrderAction} className="package-order-form"><input type="hidden" name="packageId" value={item.id} />
                {service.pricingType === "HOURLY" && <label className="hours-field">Hours to book<input name="hours" type="number" min="1" max="1000" step="1" defaultValue="1" required /><small>Optional extras are added once to the hourly subtotal.</small></label>}
                {service.extras.length > 0 && <fieldset className="extras-list"><legend>Optional extras</legend>{service.extras.map((extra) => <label key={extra.id}><input type="checkbox" name="extraIds" value={extra.id} />{extra.title}<span>+{formatUsd(extra.price)}</span></label>)}</fieldset>}
                <button className="button button-primary package-button">Order this package</button>
              </form>
            </article>)}</div>
          </section>
        </div>
        <aside className="detail-aside"><div className="seller-panel"><div className="seller-avatar">{service.seller?.name.slice(0, 1).toUpperCase() ?? "W"}</div><span className="eyebrow">Your seller</span><h3>{service.seller?.name ?? "WebCraft marketplace"}</h3><p>Independent digital talent, ready to help your project move forward.</p><div className="seller-stat"><span>Rating</span><strong>{service.seller?.ratingCount ? `${Number(service.seller.rating).toFixed(1)} / 5` : "New seller"}</strong></div><div className="seller-stat"><span>Delivery</span><strong>{service.deliveryDays} days</strong></div></div><div className="quote-callout"><span className="eyebrow">Need something different?</span><h3>Get a custom quote</h3><p>Share your specific requirements and receive a proposal for the work you have in mind.</p><Link className="button button-outline" href="/get-a-quote">Request a quote</Link></div></aside>
      </div>
    </div>
  );
}
