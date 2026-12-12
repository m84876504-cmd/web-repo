import Link from "next/link";
import { ArrowUpRight, Clock3, Star } from "lucide-react";
import { formatUsd } from "@/lib/format";

export type ServiceCardData = {
  title: string;
  slug: string;
  category: { name: string };
  seller: { name: string; rating: { toString(): string }; ratingCount: number } | null;
  basePrice: { toString(): string };
  pricingType: "FIXED" | "HOURLY";
  hourlyRate: { toString(): string } | null;
  deliveryDays: number;
};

export type PricingGuideData = {
  serviceName: string;
  startingPrice: { toString(): string };
  pricingType: "FIXED" | "HOURLY";
  category: { name: string };
};

export function ServiceCard({ service }: { service: ServiceCardData }) {
  const price = service.pricingType === "HOURLY" && service.hourlyRate ? service.hourlyRate : service.basePrice;
  return (
    <article className="service-card">
      <div className="service-card-top"><span className="category-pill">{service.category.name}</span><span className="rating"><Star size={14} fill="currentColor" /> {service.seller?.ratingCount ? Number(service.seller.rating).toFixed(1) : "New"}</span></div>
      <h3><Link href={`/services/${service.slug}`}>{service.title}</Link></h3>
      <p className="service-seller">by {service.seller?.name ?? "WebCraft marketplace"}</p>
      <div className="service-card-meta"><span><Clock3 size={15} /> {service.deliveryDays} day delivery</span><span className="service-price">{service.pricingType === "HOURLY" ? `${formatUsd(price)}/hr` : `From ${formatUsd(price)}`}</span></div>
      <Link href={`/services/${service.slug}`} className="service-link">View service <ArrowUpRight size={16} /></Link>
    </article>
  );
}

export function PricingGuideCard({ guideline }: { guideline: PricingGuideData }) {
  return (
    <article className="price-guide-card">
      <span className="category-pill">{guideline.category.name}</span>
      <h3>{guideline.serviceName}</h3>
      <small>{guideline.pricingType === "HOURLY" ? "Suggested hourly rate" : "Suggested starting price"}</small>
      <strong className="price-guide-value">
        {formatUsd(guideline.startingPrice)}
        {guideline.pricingType === "HOURLY" && <small> / hour</small>}
      </strong>
    </article>
  );
}
