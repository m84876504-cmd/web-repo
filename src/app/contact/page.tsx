import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Clock3, Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { ContactForm } from "../components";
import { PageIntro } from "../site-shell";
import { DatabaseSetupNotice } from "../setup-notice";
import { getBusinessSettings } from "@/lib/data";
import { isDatabaseConfigured } from "@/lib/prisma";

export default function ContactPage() {
  return <div className="section section-padded contact-page"><Suspense fallback={<div className="page-intro"><span className="eyebrow">We’re here to help</span><h1>Let’s talk about it.</h1></div>}><ContactDetails /></Suspense></div>;
}

async function ContactDetails() {
  await connection();
  if (!isDatabaseConfigured()) {
    return <><PageIntro eyebrow="We’re here to help" title="Let’s talk about it." description="Contact details and message storage are managed through the WebCraft database." /><DatabaseSetupNotice /></>;
  }
  const settings = await getBusinessSettings();
  const channels: { icon: LucideIcon; label: string; value: string; href: string }[] = [];
  if (settings.officialEmail) channels.push({ icon: Mail, label: "Official email", value: settings.officialEmail, href: `mailto:${settings.officialEmail}` });
  if (settings.supportEmail) channels.push({ icon: Mail, label: "Customer support", value: settings.supportEmail, href: `mailto:${settings.supportEmail}` });
  if (settings.phoneNumber) channels.push({ icon: Phone, label: "Call our team", value: settings.phoneNumber, href: `tel:${settings.phoneNumber}` });
  if (settings.whatsappNumber) channels.push({ icon: MessageCircle, label: "WhatsApp", value: settings.whatsappNumber, href: `https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}` });
  if (settings.businessAddress) channels.push({ icon: MapPin, label: "Business address", value: settings.businessAddress, href: "" });
  if (settings.businessLocation) channels.push({ icon: MapPin, label: "Business location", value: settings.businessLocation, href: "" });
  if (settings.businessHours) channels.push({ icon: Clock3, label: "Business hours", value: settings.businessHours, href: "" });
  return (
    <>
      <PageIntro eyebrow="We’re here to help" title="Let’s talk about it." description={settings.contactPageIntro || "Tell us what you’re working on, ask a question, or just say hello. We’ll get back to you as soon as we can."} />
      <div className="contact-layout"><div className="contact-left"><div className="contact-info-card"><span className="eyebrow">Get in touch</span><h2>A real conversation<br />can change everything.</h2><p>Choose the contact option that works for you, or send us a message using the form.</p>
        {channels.length ? <><div className="contact-channels">{channels.map(({ icon: Icon, label, value, href }) => <div className="contact-channel" key={label}><span className="contact-icon"><Icon size={18} /></span><span><small>{label}</small>{href ? <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined}>{value}</a> : <b>{value}</b>}</span></div>)}</div><small className="muted">Only configured contact options are shown.</small></> : <p className="details-placeholder">Official contact details haven’t been added yet. Please use the contact form and the WebCraft team will respond.</p>}
      </div><div className="contact-note"><span>✳</span><p>Have a project in mind? <Link href="/get-a-quote">Tell us what you need</Link> and hear directly from sellers.</p></div></div>
      <div className="contact-form-card"><span className="eyebrow">Send a message</span><h2>How can we help?</h2><p>We typically respond within one business day.</p><ContactForm /></div></div>
    </>
  );
}
