import { Suspense } from "react";
import { connection } from "next/server";
import { QuoteRequestForm } from "../components";
import { PageIntro } from "../site-shell";
import { DatabaseSetupNotice } from "../setup-notice";
import { requireRole } from "@/lib/auth";
import { getCategories } from "@/lib/data";
import { isDatabaseConfigured } from "@/lib/prisma";

export default function GetQuotePage() {
  return <Suspense fallback={<div className="section section-padded"><p className="muted">Preparing your project brief…</p></div>}><QuoteRequestContent /></Suspense>;
}

async function QuoteRequestContent() {
  await connection();
  if (!isDatabaseConfigured()) return <div className="section section-padded quote-request-page"><PageIntro eyebrow="Start with a brief" title="What are you building?" description="Share your idea, set an estimated budget, and receive proposals from sellers who can make it happen." /><DatabaseSetupNotice /></div>;
  await requireRole("BUYER");
  const categories = await getCategories();
  return <div className="section section-padded quote-request-page"><PageIntro eyebrow="Start with a brief" title="What are you building?" description="Share your idea, set an estimated budget, and receive proposals from sellers who can make it happen." /><div className="form-card quote-form-card"><QuoteRequestForm categories={categories} /></div></div>;
}
