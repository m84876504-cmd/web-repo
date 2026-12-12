import { Suspense } from "react";
import { connection } from "next/server";
import { PageIntro } from "../site-shell";
import { getBusinessSettings } from "@/lib/data";
import { DatabaseSetupNotice } from "../setup-notice";
import { isDatabaseConfigured } from "@/lib/prisma";

export default function AboutPage() {
  return <Suspense fallback={<div className="page-placeholder"><p>Loading WebCraft information…</p></div>}><AboutContent /></Suspense>;
}

async function AboutContent() {
  await connection();
  if (!isDatabaseConfigured()) return <div className="section section-padded"><PageIntro eyebrow="About WebCraft" title="A better way to build online." description="WebCraft brings buyers and independent digital service sellers together to make ambitious ideas easier to move forward." /><DatabaseSetupNotice /></div>;
  const settings = await getBusinessSettings();
  return (
    <div className="section section-padded">
      <PageIntro eyebrow={`About ${settings.businessName}`} title="A better way to build online." description={settings.companyIntroduction || "WebCraft connects businesses and individuals with independent digital professionals for design, development, and marketing projects."} />
      <div className="about-audience"><span className="eyebrow">Who we serve</span><p>Small businesses, startups, and individuals seeking digital services.</p></div>
      <div className="why-grid"><article><span>01</span><h3>Built around clear work</h3><p>Services show current USD prices, delivery terms, revisions, and optional extras before a buyer places an order.</p></article><article><span>02</span><h3>Open to custom projects</h3><p>Buyers can describe a brief, set a budget, and review a tailored proposal from a seller.</p></article><article><span>03</span><h3>Made for collaboration</h3><p>WebCraft gives buyers and sellers a shared place to keep pricing and project details together.</p></article></div>
    </div>
  );
}
