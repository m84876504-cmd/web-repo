import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  ArrowRight,
  Bot,
  Code2,
  Cuboid,
  Layers3,
  Palette,
  Search,
  Smartphone,
  Video,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { DatabaseSetupNotice } from "./setup-notice";
import { getCategories } from "@/lib/data";
import { isDatabaseConfigured } from "@/lib/prisma";

const categoryIcons: Record<string, LucideIcon> = {
  bot: Bot,
  code: Code2,
  layers: Layers3,
  mobile: Smartphone,
  palette: Palette,
  search: Search,
  video: Video,
  workflow: Workflow,
  "3d": Cuboid,
};

const processSteps = [
  {
    number: "01",
    title: "Tell us what you need",
    description: "Share your goals, audience, and what you want the work to achieve.",
  },
  {
    number: "02",
    title: "Shape the scope",
    description: "Review the requirements, deliverables, timing, and a suitable budget.",
  },
  {
    number: "03",
    title: "Make and review",
    description: "Work through the agreed scope and keep project communication clear.",
  },
  {
    number: "04",
    title: "Launch the next step",
    description: "Review the finished work and decide what support or improvements come next.",
  },
];

const faqs = [
  {
    question: "What services can I explore?",
    answer:
      "WebCraft’s current catalogue covers websites, SEO and marketing, design, mobile apps, AI chatbots, software systems, video, and content. The services page separates suggested price examples from packages actually published by sellers.",
  },
  {
    question: "Are the listed starting prices final quotes?",
    answer:
      "No. They are initial planning examples only. Actual pricing depends on project complexity, scope, seller expertise, delivery time, and your requirements.",
  },
  {
    question: "How do I start a project?",
    answer:
      "Send a message through the contact page or WhatsApp with a short description of your goals. Include only information you are comfortable sharing.",
  },
  {
    question: "Can I browse independent service sellers?",
    answer:
      "Yes. The services area includes marketplace price guides and, when available, packages published by independent sellers. Only published packages can be ordered through the marketplace flow.",
  },
  {
    question: "Can I pay online through WebCraft?",
    answer:
      "Not yet. WebCraft records order details but does not currently collect or process payments. Buyers and sellers must agree separately on payment arrangements.",
  },
];

export default function Home() {
  return (
    <>
      <section className="agency-hero">
        <div className="agency-hero-copy">
          <div className="hero-proof"><span className="proof-dot" /> WEBCRAFT · DIGITAL SERVICES</div>
          <h1>Digital work to move your business <span>forward.</span></h1>
          <p>
            Websites, design, search, marketing, and software for small businesses, startups, and
            individuals.
          </p>
          <div className="hero-actions">
            <Link href="/contact" className="button button-primary">Discuss your project <ArrowRight size={17} /></Link>
            <Link href="/services" className="button button-outline">Explore services</Link>
          </div>
          <div className="hero-points">
            <span>Clear project scope</span><i /><span>Starting-price guidance</span><i /><span>Direct contact</span>
          </div>
        </div>
        <div className="agency-hero-art" aria-hidden="true">
          <div className="agency-art-orbit agency-art-orbit-one" />
          <div className="agency-art-orbit agency-art-orbit-two" />
          <svg className="agency-hero-visual" viewBox="0 0 520 430" fill="none">
            <defs>
              <linearGradient id="agency-panel-gradient" x1="84" y1="110" x2="397" y2="260" gradientUnits="userSpaceOnUse"><stop stopColor="#f1efff" /><stop offset="1" stopColor="#f8e9f3" /></linearGradient>
              <linearGradient id="agency-art-gradient" x1="278" y1="142" x2="376" y2="243" gradientUnits="userSpaceOnUse"><stop stopColor="#7b6df0" /><stop offset="1" stopColor="#c179d8" /></linearGradient>
              <filter id="agency-device-shadow" x="30" y="24" width="470" height="395" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse"><feFlood floodOpacity="0" result="BackgroundImageFix" /><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" /><feOffset dy="16" /><feGaussianBlur stdDeviation="13" /><feComposite in2="hardAlpha" operator="out" /><feColorMatrix type="matrix" values="0 0 0 0 .18 0 0 0 0 .15 0 0 0 0 .38 0 0 0 .16 0" /><feBlend in2="BackgroundImageFix" result="effect1_dropShadow" /><feBlend in="SourceGraphic" in2="effect1_dropShadow" result="shape" /></filter>
              <clipPath id="agency-screen-clip"><rect x="83" y="61" width="333" height="250" rx="15" /></clipPath>
            </defs>
            <circle cx="266" cy="210" r="177" fill="#f0eeff" />
            <circle cx="266" cy="210" r="148" stroke="#bdb6fa" strokeOpacity=".6" />
            <circle cx="266" cy="210" r="119" stroke="#d3cef9" strokeOpacity=".85" />
            <g filter="url(#agency-device-shadow)" transform="rotate(-5 250 185)">
              <rect x="83" y="61" width="333" height="250" rx="15" fill="white" />
              <g clipPath="url(#agency-screen-clip)">
                <path d="M83 76c0-8.284 6.716-15 15-15h303v31H83V76Z" fill="#fbfaff" />
                <circle cx="100" cy="76" r="3" fill="#d0cced" />
                <circle cx="111" cy="76" r="3" fill="#d0cced" />
                <circle cx="122" cy="76" r="3" fill="#d0cced" />
                <rect x="101" y="104" width="27" height="7" rx="3.5" fill="#5b50d6" />
                <rect x="294" y="105" width="28" height="4" rx="2" fill="#d3d2df" />
                <rect x="331" y="105" width="23" height="4" rx="2" fill="#d3d2df" />
                <rect x="363" y="101" width="37" height="12" rx="6" fill="#171d2d" />
                <rect x="101" y="132" width="297" height="151" rx="9" fill="url(#agency-panel-gradient)" />
                <circle cx="355" cy="188" r="44" fill="url(#agency-art-gradient)" />
                <circle cx="375" cy="165" r="12" fill="#f8d5e9" />
                <path d="M316 229c17-34 60-37 82 0v36h-82v-36Z" fill="#fff" fillOpacity=".82" />
                <rect x="122" y="159" width="112" height="8" rx="4" fill="#28304a" />
                <rect x="122" y="176" width="89" height="6" rx="3" fill="#71788b" />
                <rect x="122" y="189" width="102" height="6" rx="3" fill="#a0a4b1" />
                <rect x="122" y="211" width="67" height="19" rx="6" fill="#5b50d6" />
                <rect x="201" y="217" width="42" height="6" rx="3" fill="#fff" fillOpacity=".8" />
                <rect x="100" y="294" width="89" height="5" rx="2.5" fill="#e1dfec" />
                <rect x="198" y="294" width="57" height="5" rx="2.5" fill="#eceaf4" />
              </g>
              <rect x="83.5" y="61.5" width="332" height="249" rx="14.5" stroke="#e9e7f2" />
            </g>
            <g filter="url(#agency-device-shadow)" transform="rotate(7 393 311)">
              <rect x="347" y="212" width="91" height="166" rx="17" fill="#20243a" />
              <rect x="353" y="220" width="79" height="149" rx="12" fill="white" />
              <rect x="380" y="226" width="24" height="3" rx="1.5" fill="#d6d5e0" />
              <rect x="363" y="240" width="59" height="48" rx="8" fill="#efedff" />
              <circle cx="392" cy="258" r="13" fill="#8a7df0" />
              <path d="M371 282c3-10 12-15 21-15s18 5 21 15" fill="#c6c0ff" />
              <rect x="364" y="299" width="44" height="5" rx="2.5" fill="#363c50" />
              <rect x="364" y="311" width="51" height="4" rx="2" fill="#d2d3dc" />
              <rect x="364" y="320" width="43" height="4" rx="2" fill="#e2e2e9" />
              <rect x="364" y="335" width="58" height="19" rx="6" fill="#5b50d6" />
            </g>
            <path d="m91 334 5 10 10 5-10 5-5 10-5-10-10-5 10-5 5-10Z" fill="#d477bc" />
            <circle cx="449" cy="121" r="5" fill="#6a5de2" />
          </svg>
          <div className="agency-float-card agency-float-top"><span>01</span><b>Built around your brief</b></div>
          <div className="agency-float-card agency-float-bottom"><span>02</span><b>Made for real-world use</b></div>
        </div>
      </section>

      <section className="agency-trust-strip" aria-label="WebCraft approach">
        <span>Thoughtful digital work</span><i /><span>Transparent starting guidance</span><i /><span>Human project conversations</span>
      </section>

      <section className="section section-padded agency-services" id="services">
        <div className="section-heading">
          <div>
            <span className="eyebrow">What we can help with</span>
            <h2>Digital services for your next step</h2>
            <p>Explore the areas WebCraft’s marketplace and independent professionals cover.</p>
          </div>
          <Link href="/services" className="text-link">Browse services &amp; prices <ArrowRight size={16} /></Link>
        </div>
        <Suspense fallback={        <div className="agency-category-loading" aria-label="Loading service categories">{Array.from({ length: 9 }, (_, index) => <div className="agency-category-skeleton" key={index} />)}</div>}>
          <ServicePillarCards />
        </Suspense>
        <p className="agency-pricing-note">
          Prices shown in the catalogue are early examples, not fixed offers. Final scope and pricing
          depend on the project.
        </p>
      </section>

      <section className="agency-about" id="about">
        <div className="agency-about-art" aria-hidden="true">
          <div className="agency-about-panel">
            <span>THE WEBCRAFT APPROACH</span>
            <strong>Useful work.<br />Clear direction.</strong>
            <div><i /><i /><i /></div>
          </div>
          <span className="agency-about-stamp">IDEAS<br />INTO WORK</span>
        </div>
        <div className="agency-about-copy">
          <span className="eyebrow">About WebCraft</span>
          <h2>A practical partner for your digital work.</h2>
          <p>
            WebCraft connects businesses and individuals with independent digital professionals
            for design, development, and marketing projects.
          </p>
          <p className="agency-audience"><b>Who we serve</b><br />Small businesses, startups, and individuals seeking digital services.</p>
          <Link href="/about" className="text-link">More about WebCraft <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section className="section section-padded agency-process" id="process">
        <div className="section-heading">
          <div>
            <span className="eyebrow">A clear way to begin</span>
            <h2>From first conversation to finished work</h2>
            <p>Every project starts with understanding what you need and agreeing on the scope.</p>
          </div>
          <Link href="/contact" className="text-link">Start a conversation <ArrowRight size={16} /></Link>
        </div>
        <div className="agency-process-grid">
          {processSteps.map((step) => (
            <article className="agency-process-step" key={step.number}>
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="agency-marketplace">
        <div>
          <span className="eyebrow">Explore the marketplace</span>
          <h2>Compare starting guidance and published packages.</h2>
          <p>
            Browse example budgets for planning, then explore actual seller packages when they are
            available.
          </p>
        </div>
        <div className="agency-marketplace-actions">
          <Link href="/services" className="button button-light">Browse services <ArrowRight size={16} /></Link>
          <Link href="/register" className="agency-secondary-link">Offer a service as a seller <ArrowRight size={15} /></Link>
        </div>
      </section>

      <section className="section section-padded agency-faq" id="faqs">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Good to know</span>
            <h2>Questions before you begin?</h2>
            <p>Here are a few practical details about how WebCraft works today.</p>
          </div>
          <Link href="/contact" className="text-link">Ask us directly <ArrowRight size={16} /></Link>
        </div>
        <div className="agency-faq-list">
          {faqs.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}<span>+</span></summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="agency-final-cta">
        <span className="eyebrow">Have a project in mind?</span>
        <h2>Let&apos;s make the next step clear.</h2>
        <p>Tell us what you are trying to build, improve, or grow.</p>
        <Link href="/contact" className="button button-light">Contact WebCraft <ArrowRight size={16} /></Link>
      </section>
    </>
  );
}

async function ServicePillarCards() {
  await connection();
  if (!isDatabaseConfigured()) {
    return <DatabaseSetupNotice />;
  }

  const categories = await getCategories();
  return (
    <div className="agency-service-grid">
      {categories.map((category) => {
        const Icon = categoryIcons[category.iconKey] ?? Layers3;
        return (
          <Link className="agency-service-card" href={`/services?category=${category.slug}`} key={category.id}>
            <span className="agency-service-visual" aria-hidden="true">
              {category.imagePath && (
                <Image
                  src={category.imagePath}
                  alt=""
                  fill
                  sizes="(max-width: 780px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              )}
              <span className="agency-service-visual-shade" />
              <span className="agency-service-icon"><Icon size={20} /></span>
            </span>
            <span className="agency-service-card-body">
              <h3>{category.name}</h3>
              <span className="agency-service-description">{category.description}</span>
              {category.highlights && <small>{category.highlights}</small>}
              <span className="agency-service-link">Explore category <ArrowRight size={15} /></span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
