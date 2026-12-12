import { Suspense } from "react";
import { connection } from "next/server";
import { logoutAction, updateContactStatusAction, updateGuidelinesAction, updateOrderStatusAction } from "@/app/actions";
import { BusinessSettingsForm } from "@/app/components";
import { DatabaseSetupNotice } from "@/app/setup-notice";
import { requireRole } from "@/lib/auth";
import { formatUsd } from "@/lib/format";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export default function AdminDashboard() {
  return <Suspense fallback={<div className="section section-padded"><p className="muted">Loading admin dashboard…</p></div>}><AdminContent /></Suspense>;
}

async function AdminContent() {
  await connection();
  if (!isDatabaseConfigured()) return <div className="section section-padded"><DatabaseSetupNotice /></div>;
  const admin = await requireRole("ADMIN");
  const [settings, guidelines, contacts, orders, aggregates, serviceCount, sellerCount] = await Promise.all([
    prisma.businessSettings.upsert({ where: { id: "main" }, create: { id: "main", businessName: "WebCraft" }, update: {} }),
    prisma.pricingGuideline.findMany({ include: { category: true }, orderBy: [{ category: { name: "asc" } }, { serviceName: "asc" }] }),
    prisma.contactSubmission.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 100 }),
    prisma.order.findMany({ include: { buyer: { select: { name: true, email: true } }, seller: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 100 }),
    prisma.order.aggregate({ where: { status: { not: "CANCELLED" } }, _sum: { totalAmount: true, serviceFee: true, platformCommission: true, sellerEarning: true } }),
    prisma.service.count({ where: { status: "PUBLISHED" } }),
    prisma.user.count({ where: { role: "SELLER" } }),
  ]);
  return (
    <div className="section section-padded dashboard-page admin-page">
      <div className="dashboard-topbar"><div><span className="eyebrow">WebCraft administration</span><strong>Welcome, {admin.name}</strong></div><form action={logoutAction}><button className="text-button">Sign out</button></form></div>
      <section className="admin-dashboard-hero" aria-labelledby="admin-dashboard-title">
        <div className="admin-dashboard-copy">
          <span className="eyebrow">Marketplace control center</span>
          <h1 id="admin-dashboard-title">Welcome back, <span>{admin.name}</span></h1>
          <p>Keep business details, pricing guidance, customer messages, and marketplace activity moving from one workspace.</p>
          <div className="admin-dashboard-actions">
            <a className="button button-primary" href="#contact-requests">Review messages <span aria-hidden="true">→</span></a>
            <a className="button button-outline" href="#business-settings">Manage business profile</a>
          </div>
          <div className="admin-dashboard-points"><span><i /> Current marketplace totals</span><span><i /> Clear business controls</span></div>
        </div>
        <div className="admin-dashboard-art" aria-hidden="true">
          <svg className="admin-art-backdrop" viewBox="0 0 480 340" fill="none">
            <defs><linearGradient id="admin-art-gradient" x1="30" y1="25" x2="430" y2="310" gradientUnits="userSpaceOnUse"><stop stopColor="#dedaff" /><stop offset="1" stopColor="#f4e9f4" /></linearGradient></defs>
            <circle cx="250" cy="170" r="145" fill="url(#admin-art-gradient)" />
            <circle cx="250" cy="170" r="116" stroke="#b7afff" strokeOpacity=".55" />
            <circle cx="250" cy="170" r="88" stroke="#c9c4ff" strokeOpacity=".7" />
            <path d="M37 265C108 227 131 133 210 118c66-13 98 69 151 49 29-11 45-42 73-64" stroke="#6b5de7" strokeLinecap="round" strokeWidth="2" strokeDasharray="5 8" />
            <circle cx="210" cy="118" r="6" fill="#6b5de7" />
            <circle cx="361" cy="167" r="6" fill="#d76caa" />
          </svg>
          <div className="admin-art-window">
            <div className="admin-art-window-top"><span><i /><i /><i /></span><b>WEBCRAFT / OVERVIEW</b><span className="admin-art-live"><i /> CURRENT</span></div>
            <div className="admin-art-window-title"><small>Marketplace snapshot</small><strong>Your workspace, at a glance</strong></div>
            <div className="admin-art-metrics">
              <div><span className="admin-art-metric-icon">S</span><small>Published services</small><b>{serviceCount}</b></div>
              <div><span className="admin-art-metric-icon admin-art-metric-alt">P</span><small>Seller accounts</small><b>{sellerCount}</b></div>
            </div>
            <div className="admin-art-workflow"><span><i>01</i> Business information</span><span><i>02</i> Pricing guidance</span><span><i>03</i> Customer care</span></div>
          </div>
          <div className="admin-art-float admin-art-float-top"><span>↗</span><b>Marketplace tools</b></div>
          <div className="admin-art-float admin-art-float-bottom"><span>✓</span><b>Manage with clarity</b></div>
        </div>
      </section>
      <nav className="dashboard-shortcuts" aria-label="Admin dashboard sections"><a href="#business-settings">Business settings</a><a href="#pricing-guidelines">Pricing guidelines</a><a href="#contact-requests">Contact requests</a><a href="#transactions">Transactions</a></nav>
      <div className="stat-grid stat-grid-four"><article className="stat-card"><span>Gross order volume</span><strong>{formatUsd(aggregates._sum.totalAmount ?? "0")}</strong><small>USD · excludes cancelled orders</small></article><article className="stat-card"><span>Platform commissions</span><strong>{formatUsd(aggregates._sum.platformCommission ?? "0")}</strong><small>USD · captured at order time</small></article><article className="stat-card"><span>Optional service fees</span><strong>{formatUsd(aggregates._sum.serviceFee ?? "0")}</strong><small>USD · captured at order time</small></article><article className="stat-card"><span>Seller earnings</span><strong>{formatUsd(aggregates._sum.sellerEarning ?? "0")}</strong><small>USD · {serviceCount} services / {sellerCount} sellers</small></article></div>
      <section className="dashboard-section" id="business-settings"><div className="section-heading"><div><span className="eyebrow">Official information</span><h2>Contact &amp; business settings</h2></div></div><p className="section-note">Only configured business contact and social details are shown publicly. Blank fields remain blank—no personal details are generated.</p><BusinessSettingsForm settings={{
        businessName: settings.businessName,
        companyIntroduction: settings.companyIntroduction,
        officialEmail: settings.officialEmail,
        supportEmail: settings.supportEmail,
        phoneNumber: settings.phoneNumber,
        whatsappNumber: settings.whatsappNumber,
        businessAddress: settings.businessAddress,
        businessLocation: settings.businessLocation,
        businessHours: settings.businessHours,
        websiteUrl: settings.websiteUrl,
        facebookUrl: settings.facebookUrl,
        instagramUrl: settings.instagramUrl,
        linkedinUrl: settings.linkedinUrl,
        youtubeUrl: settings.youtubeUrl,
        xUrl: settings.xUrl,
        tiktokUrl: settings.tiktokUrl,
        whatsappBusinessUrl: settings.whatsappBusinessUrl,
        contactPageIntro: settings.contactPageIntro,
        platformCommission: settings.platformCommission.toString(),
        optionalServiceFee: settings.optionalServiceFee.toString(),
      }} /></section>
      <section className="dashboard-section" id="pricing-guidelines"><div className="section-heading"><div><span className="eyebrow">Starting prices</span><h2>Pricing guidelines</h2></div><span className="muted">Editable suggestions · USD</span></div><p className="section-note">These are database-managed starting estimates, not guaranteed market rates. Sellers set the actual prices for their own services.</p>
        <form action={updateGuidelinesAction}><div className="table-scroll"><table><thead><tr><th>Service guideline</th><th>Category</th><th>Pricing model</th><th>Starting price (USD)</th></tr></thead><tbody>{guidelines.map((item) => <tr key={item.id}><td><b>{item.serviceName}</b></td><td>{item.category.name}</td><td><select name={`type_${item.id}`} defaultValue={item.pricingType}><option value="FIXED">Fixed project</option><option value="HOURLY">Hourly</option></select></td><td><input className="table-money" type="number" min="0.01" step="0.01" name={`price_${item.id}`} defaultValue={item.startingPrice.toString()} required /></td></tr>)}</tbody></table></div><button className="button button-primary admin-save">Save pricing guidelines</button></form>
      </section>
      <section className="dashboard-section" id="contact-requests"><div className="section-heading"><div><span className="eyebrow">Customer care</span><h2>Contact requests</h2></div><span className="muted">{contacts.length} latest submissions</span></div>
        {contacts.length ? <div className="contact-request-list">{contacts.map((item) => <article className="contact-request" key={item.id}><div className="request-meta"><span className={`status-pill status-${item.status.toLowerCase()}`}>{item.status.replace("_", " ")}</span><small>{new Date(item.createdAt).toLocaleString("en-US")}</small></div><h3>{item.subject}</h3><p className="contact-sender">{item.name} · <a href={`mailto:${item.email}`}>{item.email}</a></p><p className="preserve-lines">{item.message}</p><form action={updateContactStatusAction} className="inline-form"><input type="hidden" name="id" value={item.id} /><select name="status" defaultValue={item.status}><option value="NEW">New</option><option value="IN_REVIEW">In review</option><option value="RESOLVED">Resolved</option></select><button className="button button-secondary button-small">Update status</button></form></article>)}</div> : <div className="empty-state"><p>No contact submissions yet.</p></div>}
      </section>
      <section className="dashboard-section" id="transactions"><div className="section-heading"><div><span className="eyebrow">Financial activity</span><h2>Recent transactions</h2></div><span className="muted">All amounts in USD · prices preserved at checkout</span></div>
        {orders.length ? <div className="table-scroll"><table><thead><tr><th>Order</th><th>Buyer / seller</th><th>Buyer total</th><th>Commission</th><th>Service fee</th><th>Seller earning</th><th>Status</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><b>{order.serviceTitle}</b><small>{order.packageTitle}{order.quantity > 1 ? ` · ${order.quantity} hours × ${formatUsd(order.unitPrice)}/hr` : ""} · {new Date(order.createdAt).toLocaleDateString("en-US")}</small></td><td>{order.buyer.name}<small>{order.seller?.name ?? "WebCraft marketplace"}</small></td><td className="money-cell">{formatUsd(order.totalAmount)}</td><td className="money-cell">{formatUsd(order.platformCommission)}<small>{order.commissionPercent.toString()}%</small></td><td className="money-cell">{formatUsd(order.serviceFee)}<small>{order.serviceFeePercent.toString()}%</small></td><td className="money-cell">{formatUsd(order.sellerEarning)}</td><td><form action={updateOrderStatusAction} className="inline-form"><input type="hidden" name="id" value={order.id} /><select name="status" defaultValue={order.status}><option value="PLACED">Placed</option><option value="IN_PROGRESS">In progress</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option></select><button className="text-button">Save</button></form></td></tr>)}</tbody></table></div> : <div className="empty-state"><p>Transaction records will appear here after the first order.</p></div>}
      </section>
    </div>
  );
}
