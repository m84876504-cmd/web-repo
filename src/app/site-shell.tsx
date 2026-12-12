import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowUpRight, Menu, MessageCircle, Phone } from "lucide-react";
import { getBusinessSettings } from "@/lib/data";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

function HeaderLinks({ mobile = false }: { mobile?: boolean }) {
  return (
    <nav className={mobile ? "mobile-nav-links" : "main-nav"} aria-label={mobile ? "Mobile navigation" : "Main navigation"}>
      <Link href="/about">About</Link>
      <Link href="/services">Services</Link>
      <Link href="/#process">Our process</Link>
      <Link href="/contact">Contact</Link>
      {mobile && <><Link href="/login">Sign in</Link><Link href="/register">Join as a seller</Link></>}
    </nav>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/" aria-label="WebCraft home"><span className="brand-mark">W</span><span><Suspense fallback="WebCraft"><HeaderBusinessName /></Suspense><span className="brand-dot">.</span></span></Link>
        <HeaderLinks />
        <details className="mobile-nav">
          <summary aria-label="Open navigation menu"><Menu size={19} /><span>Menu</span></summary>
          <HeaderLinks mobile />
        </details>
        <div className="header-actions">
          <Link className="header-login" href="/login">Sign in</Link>
          <Link className="button button-small button-primary" href="/contact">Discuss a project <ArrowUpRight size={15} /></Link>
        </div>
      </div>
    </header>
  );
}

async function HeaderBusinessName() {
  await connection();
  if (!isDatabaseConfigured()) return "WebCraft";
  const settings = await getBusinessSettings();
  return settings.businessName;
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Suspense fallback={<div className="footer-inner muted">WebCraft · A better way to build online.</div>}>
        <FooterDetails />
      </Suspense>
    </footer>
  );
}

export function FloatingContactActions() {
  return (
    <Suspense fallback={<FloatingContactLinks />}>
      <FloatingContactDetails />
    </Suspense>
  );
}

function FloatingContactLinks({ whatsappHref }: { whatsappHref?: string | null } = {}) {
  return (
    <div className="floating-contact-actions">
      <Link className="floating-contact-link floating-contact-link-contact" href="/contact">
        <Phone size={16} aria-hidden="true" />
        Contact Us
      </Link>
      {whatsappHref && (
        <a
          className="floating-contact-link floating-contact-link-whatsapp"
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={16} aria-hidden="true" />
          WhatsApp Us
        </a>
      )}
    </div>
  );
}

async function FloatingContactDetails() {
  await connection();
  if (!isDatabaseConfigured()) return <FloatingContactLinks />;

  const settings = await getBusinessSettings();
  const whatsappDigits = settings.whatsappNumber.replace(/\D/g, "");
  const whatsappHref = settings.whatsappBusinessUrl || (whatsappDigits ? `https://wa.me/${whatsappDigits}` : null);
  return <FloatingContactLinks whatsappHref={whatsappHref} />;
}

async function FooterDetails() {
  await connection();
  if (!isDatabaseConfigured()) {
    return (
      <div className="footer-inner">
        <div className="footer-about"><Link className="brand brand-light" href="/"><span className="brand-mark">W</span><span>WebCraft<span className="brand-dot">.</span></span></Link><p>WebCraft connects businesses and individuals with independent digital professionals for design, development, and marketing projects.</p></div>
        <div className="footer-column"><h3>Explore</h3><Link href="/services">Services &amp; pricing</Link><Link href="/get-a-quote">Custom marketplace brief</Link><Link href="/register">Join as a seller</Link><Link href="/contact">Contact us</Link></div>
        <div className="footer-column"><h3>WebCraft</h3><Link href="/about">About WebCraft</Link><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms &amp; conditions</Link></div>
        <div className="footer-bottom"><span>Connect Neon to load configured business details and categories.</span><span>© {new Date().getFullYear()} WebCraft</span></div>
      </div>
    );
  }
  const [settings, categories] = await Promise.all([
    getBusinessSettings(),
    prisma.serviceCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], take: 6 }),
  ]);
  const socials = [
    ["Facebook", settings.facebookUrl],
    ["Instagram", settings.instagramUrl],
    ["LinkedIn", settings.linkedinUrl],
    ["YouTube", settings.youtubeUrl],
    ["X", settings.xUrl],
    ["TikTok", settings.tiktokUrl],
    ["WhatsApp", settings.whatsappBusinessUrl],
  ].filter((item): item is [string, string] => Boolean(item[1]));

  return (
    <div className="footer-inner">
      <div className="footer-about">
        <Link className="brand brand-light" href="/"><span className="brand-mark">W</span><span>{settings.businessName}<span className="brand-dot">.</span></span></Link>
        <p>{settings.companyIntroduction || "WebCraft connects businesses and individuals with independent digital professionals for design, development, and marketing projects."}</p>
        {settings.officialEmail && <a href={`mailto:${settings.officialEmail}`}>{settings.officialEmail}</a>}
        {settings.supportEmail && <a href={`mailto:${settings.supportEmail}`}>Support: {settings.supportEmail}</a>}
        {settings.whatsappNumber && <a href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp: {settings.whatsappNumber}</a>}
        {socials.length > 0 && <div className="social-links">{socials.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer">{name}</a>)}</div>}
      </div>
      <div className="footer-column"><h3>Services &amp; marketplace</h3>{categories.map((category) => <Link href={`/services?category=${category.slug}`} key={category.id}>{category.name}</Link>)}<Link href="/get-a-quote">Custom project brief</Link><Link href="/register">Join as a seller</Link></div>
      <div className="footer-column"><h3>WebCraft</h3><Link href="/about">About WebCraft</Link><Link href="/contact">Contact us</Link><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms &amp; conditions</Link></div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</span><span>Built for better work.</span></div>
    </div>
  );
}

export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="page-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>;
}
